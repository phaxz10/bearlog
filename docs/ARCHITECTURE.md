# Architecture

This document explains how BearLog is put together and why the main design
decisions were made. For a feature overview and setup, see the
[README](../README.md).

## Overview

BearLog is a single Next.js (App Router) application backed by Supabase. There
is no separate API service: route handlers and server actions in the Next.js
app are the backend, and Supabase Postgres is the source of truth. The product
has three surfaces:

1. **Dashboard** (`/dashboard/*`) — authenticated authoring of projects and posts.
2. **Public changelog** (`/u/<slug>`, `/u/<slug>/rss.xml`) — anonymous, SEO-indexed.
3. **Embeddable widget** (`public/widget.js` + `/api/widget/<slug>`) — runs on third-party sites.

## Rendering & data-flow model

- **Server Components by default.** Pages fetch data directly from Supabase on
  the server and render HTML; client components are used only where interaction
  requires them (forms, the Markdown/CSS editors, the theme toggle).
- **Server Actions for mutations.** Dashboard writes (create/update/delete
  posts and projects) go through `"use server"` actions that re-validate input
  with Zod and re-check ownership before touching the database
  (e.g. [`app/dashboard/[slug]/settings/actions.ts`](../app/dashboard/%5Bslug%5D/settings/actions.ts)).
- **Route Handlers for integrations and the public API** — webhooks, the
  CORS-enabled widget endpoint, subscribe/confirm/unsubscribe, and billing.
- **Client islands** use TanStack Query for request state and `react-hook-form`
  + Zod for form state.

## The three Supabase clients

Trust level dictates which client a piece of code may use. This separation is
the backbone of the security model.

| Client | File | Auth context | Used for |
| --- | --- | --- | --- |
| Browser | [`lib/supabase/client.ts`](../lib/supabase/client.ts) | The signed-in user (anon key) | Client components needing live auth state |
| Server (SSR) | [`lib/supabase/server.ts`](../lib/supabase/server.ts) | The signed-in user, via synced cookies | Server components & actions acting *as the user* — RLS applies |
| Admin | [`lib/supabase/admin.ts`](../lib/supabase/admin.ts) | Service role (bypasses RLS) | **Only** unauthenticated public reads (widget API, public changelog) |

The admin client is intentionally confined to public read paths. User-scoped
work always goes through the SSR client so that Row Level Security — not
application code alone — is the thing standing between one tenant's data and
another's.

## Multi-tenancy & Row Level Security

Every domain table lives under a project, which is owned by a user:

```
users → projects → changelog_posts → reactions
                 → subscribers
```

RLS policies ([`supabase/migrations/`](../supabase/migrations)) enforce that:

- a user can read/write a row **only** if it belongs to one of their projects
  (ownership is resolved through a `project_id → projects.user_id = auth.uid()`
  subquery, mirrored for nested tables like reactions);
- **published** posts (and their reactions) are world-readable, so the public
  page and widget work without auth;
- service-role-only tables (e.g. `waitlist`, written by a server route) have RLS
  enabled with no public policy, so they are invisible to the anon key.

Because the publishable/anon key ships in the deployed frontend by design, RLS
is what makes that safe: without a matching policy, the auto-generated REST API
returns nothing.

## Security architecture

- **BYOK secret encryption.** Pro users supply their own Resend API key. It is
  encrypted with AES-256-GCM — random 12-byte IV, authentication tag stored
  alongside the ciphertext — before being written to `projects.email_api_key`,
  and decrypted only in-memory at send time
  ([`lib/crypto.ts`](../lib/crypto.ts)). The plaintext key never leaves the
  server and the encrypted value is never returned to a client.
- **Webhook authenticity.** The Lemon Squeezy webhook recomputes the HMAC of
  the raw request body and compares it to the `X-Signature` header with a
  constant-time comparison before doing anything with the payload.
- **Injection defense.** Post bodies are converted to HTML through a
  remark→rehype pipeline that includes `rehype-sanitize`; the result is what the
  widget injects via `innerHTML`. User CSS passes through a `css-tree` parser
  that strips dangerous at-rules, properties, and value patterns
  ([`lib/security/sanitize-custom-css.ts`](../lib/security/sanitize-custom-css.ts))
  before being placed in a `<style>` tag.
- **Dashboard lockdown.** [`middleware.ts`](../middleware.ts) can gate
  `/dashboard` and `/onboarding` to an email allowlist via env config — useful
  for a private beta.

## Billing flow

1. The client calls `POST /api/billing/checkout`; the server builds a Lemon
   Squeezy checkout URL embedding the user id as custom data
   ([`lib/billing/lemonsqueezy.ts`](../lib/billing/lemonsqueezy.ts)).
2. The user completes payment on Lemon Squeezy's hosted checkout.
3. Lemon Squeezy calls the webhook; after signature verification the handler
   maps the event back to a user (custom data → customer id → subscription id)
   and updates their subscription state idempotently.
4. Feature access is derived from that state through
   [`lib/billing/entitlements.ts`](../lib/billing/entitlements.ts).

## Email flow (double opt-in)

Subscribing is a confirmed opt-in:

1. `POST /api/subscribe/<slug>` creates a subscriber with a random
   `confirmation_token` and a persistent `unsub_token`, then emails a
   confirmation link using the project owner's decrypted Resend key.
2. `GET /api/confirm?token=…` validates the token and activates the subscriber.
3. Every email includes a one-click unsubscribe link carrying the `unsub_token`;
   `GET /api/unsubscribe?token=…` removes the subscriber. Tokens are random and
   unguessable, so these endpoints need no session.

## Trade-offs

- **No dedicated service layer.** Route handlers and actions talk to Supabase
  fairly directly. This keeps the code small and readable at this scale; a
  larger system would benefit from a repository/service boundary.
- **The admin client for public reads** is simple and fast but means those code
  paths must be careful never to over-return sensitive columns — a constraint
  that would be easy to violate as the project grows.
- **Deliberately omitted:** rate limiting, an audit log, org/team accounts, and
  multi-region. These are the obvious next steps if the project were revived.
