# BearLog

BearLog is a landing page and waitlist app for a changelog SaaS aimed at indie developers.

This repository currently includes:

- A Next.js App Router marketing site (`app/page.tsx`)
- A waitlist form flow (hero + final CTA)
- A Supabase-backed `/api/waitlist` endpoint with duplicate-safe inserts/updates
- Supabase migration(s) for the `waitlist` table

## Tech stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS 4
- Biome (lint + formatting)
- Supabase (database + API integration)

## Prerequisites

- Node.js 20+
- pnpm (recommended)
- Supabase project (or local Supabase CLI setup)

## Quick start

1. Install dependencies:

```bash
pnpm install
```

2. Create local env file:

```bash
cp .env.example .env
# PowerShell (Windows)
# Copy-Item .env.example .env
```

3. Fill in `.env` values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `NEXT_PUBLIC_APP_URL`

4. Run database migration(s):

```bash
pnpm db:link
pnpm db:push
```

5. Start the app:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Environment variables

See `.env.example` for the full template.

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Supabase anon/publishable key
- `SUPABASE_SECRET_KEY`: service role key used by server routes
- `NEXT_PUBLIC_APP_URL`: app base URL (for local dev, use `http://localhost:3000`)

## Available scripts

- `pnpm dev` - Start dev server
- `pnpm build` - Build for production
- `pnpm start` - Run production build
- `pnpm lint` - Run Biome checks
- `pnpm format` - Format code with Biome
- `pnpm supabase` - Run Supabase CLI
- `pnpm db:link` - Link project to Supabase
- `pnpm db:types` - Generate Supabase TypeScript types
- `pnpm db:pull` - Pull schema from linked project
- `pnpm db:push` - Push local migrations
- `pnpm db:migrate:new` - Create a new migration

## Project structure

- `app/` - Next.js routes, pages, and API routes
- `components/` - Reusable UI components
- `lib/` - Shared utilities (including Supabase clients)
- `supabase/migrations/` - SQL migrations
- `guide/` - Product, copy, and implementation planning docs

## Current API

- `POST /api/waitlist`
  - Body: `{ "email": string, "source": "hero" | "final_cta" }`
  - Validates input with Zod
  - Inserts new email or updates existing email source

## Notes

- Keep `SUPABASE_SECRET_KEY` server-side only.
- Waitlist duplicate submissions return success and update source.
