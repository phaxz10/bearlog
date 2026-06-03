# BearLog

> A multi-tenant **changelog / "what's new" SaaS** for indie developers and small teams — write release notes in Markdown, publish them to a hosted public page + RSS feed, and drop an embeddable widget into your own app. Built on Next.js 16 (App Router) and Supabase, with subscription billing, transactional email, and a bring-your-own-key email model.

![CI](https://github.com/<your-username>/bearlog/actions/workflows/ci.yml/badge.svg)

> [!NOTE]
> **Status: archived.** BearLog was built as a hands-on project for learning AI-assisted, full-stack product development. It is published as a portfolio/reference codebase and is no longer actively maintained. See [What I'd do differently](#what-id-do-differently) for an honest post-mortem.

![BearLog landing page](public/hero.webp)

---

## What it does

A user signs in, creates a **project**, and writes **changelog posts** in Markdown. Each project gets three distribution channels for free:

- a **hosted public changelog** at `/u/<slug>` (SEO metadata + category filters),
- an **RSS feed** at `/u/<slug>/rss.xml`, and
- an **embeddable JavaScript widget** (a floating "What's New" button) that any site can drop in with one script tag.

A **Pro** tier (via Lemon Squeezy subscription) unlocks email notifications to subscribers (using the project owner's own Resend key), custom CSS for the public page and widget, custom domains, subscriber export, and branding removal.

![Embeddable widget](public/widget-mock.png)

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | **Next.js 16** (App Router, React Server Components, Server Actions) |
| Language | **TypeScript** (strict) on **React 19** |
| Data / auth / storage | **Supabase** (Postgres + Row Level Security, Auth, Storage) |
| Styling | **Tailwind CSS 4**, **shadcn/ui** (Radix primitives) |
| Forms / state | **react-hook-form** + **Zod**, **TanStack Query** |
| Billing | **Lemon Squeezy** (checkout + signature-verified webhooks) |
| Email | **Resend** (per-project bring-your-own-key, encrypted at rest) |
| Content | **remark / rehype** Markdown pipeline with `rehype-sanitize`; **Monaco** editor for custom CSS |
| Tooling | **Biome** (lint + format), **Vitest**, **pnpm**, GitHub Actions CI |

## Architecture at a glance

```mermaid
flowchart LR
  subgraph Client
    D[Dashboard<br/>authoring]
    P[Public page<br/>/u/slug]
    W[widget.js<br/>embedded on customer sites]
  end

  subgraph "Next.js (App Router)"
    SA[Server Actions<br/>+ Route Handlers]
    MW[middleware<br/>dashboard lockdown]
  end

  subgraph Supabase
    DB[(Postgres + RLS)]
    AUTH[Auth]
    ST[Storage]
  end

  D --> SA
  P --> SA
  W -->|CORS GET /api/widget/slug| SA
  SA -->|browser / SSR / service-role clients| DB
  SA --> AUTH
  SA --> ST
  SA -->|webhook| LS[Lemon Squeezy]
  SA -->|send| RS[Resend]
```

Three deliberately-scoped Supabase clients are used depending on trust level: a **browser** client for the signed-in user, an **SSR** client that syncs auth cookies in server components, and a **service-role** client used only for public, unauthenticated reads (the widget API, the public changelog). See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full write-up.

## Data model

```mermaid
erDiagram
  users ||--o{ projects : owns
  projects ||--o{ changelog_posts : has
  projects ||--o{ subscribers : has
  changelog_posts ||--o{ reactions : receives
  waitlist {
    uuid id
    text email
  }
  users {
    uuid id PK
    bool is_pro
  }
  projects {
    uuid id PK
    uuid user_id FK
    text slug
    bool is_private
  }
  changelog_posts {
    uuid id PK
    uuid project_id FK
    post_status status
  }
  subscribers {
    uuid id PK
    uuid project_id FK
    text unsub_token
  }
```

Tenancy is enforced at the database layer with **Row Level Security** — a user can only ever read or write rows that belong to their own projects, while published posts are world-readable. Policies live in [`supabase/migrations/`](supabase/migrations).

## Security & design highlights

These are the parts worth a closer look:

- **Multi-tenant isolation via RLS** — ownership is enforced in Postgres, not just in application code ([migration](supabase/migrations/20260225035449_create_app_flow_tables.sql)).
- **Encryption at rest for BYOK secrets** — each project's email provider key is encrypted with **AES-256-GCM** (random IV + auth tag) before it touches the database, and decrypted only at send time ([lib/crypto.ts](lib/crypto.ts)).
- **Signature-verified webhooks** — the Lemon Squeezy webhook validates the HMAC signature with a timing-safe comparison *before* parsing the body ([webhook handler](app/api/webhooks/lemonsqueezy/route.ts)).
- **Defense-in-depth against injection** — user Markdown is sanitized server-side through `rehype-sanitize`, and user-supplied CSS is run through a `css-tree`-based sanitizer that strips `@import`, `expression()`, and `javascript:` URLs before it is ever rendered ([lib/security/sanitize-custom-css.ts](lib/security/sanitize-custom-css.ts)).
- **Validated boundaries** — every API route and server action validates its input with Zod, and the dashboard can be locked to an email allowlist via [middleware](middleware.ts).
- **Secrets stay server-side** — the encrypted email key is used only to compute booleans for the client; it is never serialized into a page or API response.

## Getting started

### Prerequisites

- Node.js 20+
- pnpm
- A Supabase project (or the Supabase CLI for local development)

### Setup

```bash
pnpm install
cp .env.example .env   # then fill in the values below
```

Run the database migrations against your linked Supabase project:

```bash
pnpm db:link
pnpm db:push
```

Start the dev server:

```bash
pnpm dev
```

Open <http://localhost:3000>.

### Environment variables

See [`.env.example`](.env.example) for the full template.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key (public by design; guarded by RLS) |
| `SUPABASE_SECRET_KEY` | Service-role key — **server only** |
| `NEXT_PUBLIC_APP_URL` | App base URL |
| `ENCRYPTION_KEY` | 32-byte hex key used to encrypt stored email API keys |
| `LEMON_SQUEEZY_*` | Billing API key, store/variant IDs, and webhook secret |
| `NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL` | Hosted checkout URL |
| `DASHBOARD_LOCKDOWN` / `DASHBOARD_ALLOWED_EMAILS` | Optional email allowlist for the dashboard |

## Scripts

| Script | Description |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm lint` | Biome lint + format check |
| `pnpm format` | Apply Biome formatting |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` / `pnpm test:watch` | Run the Vitest suite |
| `pnpm db:*` | Supabase CLI helpers (link, push, pull, gen types, new migration) |

## Testing

Unit tests (Vitest) cover the security- and logic-critical pure functions — the AES-GCM crypto round-trip and tamper detection, the CSS sanitizer, project-slug generation, billing entitlements, the checkout-URL builder, and the public changelog view helpers. CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs lint, type check, and tests on every push and PR.

```bash
pnpm test
```

## Project structure

```
app/          Next.js routes, pages, server actions, and API route handlers
components/    UI — shadcn/ui primitives, dashboard, and public-page components
lib/          Domain logic — auth, billing, email, projects, public, security,
              the three Supabase clients, crypto, and the widget builder
public/        Static assets + the embeddable widget script (widget.js)
supabase/      SQL migrations (schema, RLS, storage policies)
docs/          Architecture notes
```

## What I'd do differently

An honest retrospective on a learning project:

- **Tests are a starting point, not a safety net.** The suite covers pure logic; the data-access and route layers still lean on manual checks. Integration tests against a local Supabase + end-to-end tests of the auth/billing flows would be the next investment.
- **A couple of dashboard forms grew too large** (the project- and widget-settings forms) and should be decomposed into smaller, individually-testable pieces.
- **No rate limiting** on the public endpoints (waitlist, subscribe, widget) — fine for a side project, not for production.
- **Single-region, single-tenant-per-row** — deliberately simple; multi-region or org/team accounts would need schema and policy changes.

## License

[MIT](LICENSE).
