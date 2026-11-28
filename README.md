# Strategic Unified Utility Network

Personal, non-commercial site for **Strategic Unified Utility Network**, RSI organization [SBIND](https://robertsspaceindustries.com/orgs/SBIND). It is a small Christian faith-based freelance industrial org (mining, salvage, cargo, and repairs).

This repository is the Phase 1 foundation: a Next.js app ready for Vercel Hobby, with Supabase magic-link sign-in and server-only clients for the game-data APIs. Public org pages, the member area, and the mining tracker are placeholders.

Unofficial fan site. Not affiliated with Cloud Imperium Games.

## What Phase 1 includes

- App shell with Home, About/Lore, Roster, Operations, Mining Tracker, and Media
- Home page that reads `GET /v2/organizations/SBIND` (name, logo, member count, headline)
- Roster page that reads `GET /v2/organizations/SBIND/members` (handle, display, rank, avatar)
- `/status`, which probes a cheap endpoint on each API from the server
- Email magic-link sign-in (`/sign-in`, `/auth/callback`, `/auth/confirm`, `/account`)
- Design tokens in [`app/theme.css`](app/theme.css)

Later phases will fill in lore, member operations (sign-ups, crew tracking, payout splits, an aUEC ledger), the personal mining tracker, and media from YouTube `@anjalasuun4138`.

## Requirements

- Node.js 22 or newer
- npm

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

The app builds and the pages render when keys are missing. Home, roster, and status explain what is not configured instead of crashing. Add keys to `.env.local` and restart the dev server to see live data.

```bash
npm test
npm run lint
npm run build
```

## Environment variables

| Name | Where it is used | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server. This project is `https://iyitlxmuonohfplaolem.supabase.co`. | Supabase project settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server. Put the legacy anon key or the newer publishable key (`sb_publishable_...`) here. | Supabase → Project Settings → API Keys |
| `UEX_API_TOKEN` | Server only. Bearer token for `https://api.uexcorp.uk/2.0/`. | [UEX API docs](https://uexcorp.space/api/documentation/) |
| `SC_API_KEY` | Server only. Sent as `x-api-key` to `https://api.starcitizen-api.com`. | [starcitizen-api.com](https://starcitizen-api.com) |
| `STARVEIN_API_KEY` | Server only. Bearer token for `https://starvein.app/api/v1`. | [STARVEIN API docs](https://starvein.app/en/api-docs) |
| `MOTHERLODE_API_KEY` | Server only. Bearer token for `https://cryon.rocks/api/public/v1/`. | [Motherlode developers](https://cryon.rocks/developers) |

The Star Citizen Wiki API (`https://api.star-citizen.wiki`) does not use a key.

Do not commit `.env.local`. Do not put a Supabase service-role or secret key in `NEXT_PUBLIC_` variables. The game-data clients live under `lib/api/` and import `server-only`, so they cannot be bundled into client components.

### Supabase auth

Email magic links are enabled by default. In the Supabase dashboard, open **Authentication → URL Configuration** and set:

- Site URL: `http://localhost:3847` locally, and the production URL once you have one
- Redirect URLs:
  - `http://localhost:3847/auth/callback`
  - `http://localhost:3847/auth/confirm`
  - `https://YOUR_DOMAIN/auth/callback`
  - `https://YOUR_DOMAIN/auth/confirm`

The default email link returns to `/auth/callback` with a `code`, which this app exchanges for a session. If that fails with a missing code verifier, switch the Magic Link email template to the token-hash form and point it at `/auth/confirm`:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Sign in</a>
```

New addresses can create an account. When the member list should be closed, turn off public sign-ups in the Supabase Auth settings. Profiles are not built yet. Row level security is required for every table: apply `supabase/migrations/20261128053000_enable_rls.sql` before adding one. See `SECURITY.md`.

### Star Citizen API quota

`lib/api/sc-url.ts` only builds `/v2/` URLs and refuses `refresh=true`. Cached reads do not spend the daily live-refresh quota. Do not add that query parameter.

### Caching

Upstream calls use Next.js `fetch` with `next: { revalidate }`:

| Data | Lifetime |
| --- | --- |
| Organization profile and roster | 6 hours |
| Status probes for keyed APIs | 15 minutes |
| Wiki default game version | 1 day |

A missing key skips the request. `/status` is the place to see OK, missing key, or error for each source.

## Deploy on Vercel Hobby

1. Import this project in Vercel. Framework preset: Next.js.
2. Use Node.js 22 or 24. The `engines` field asks for 22 or newer.
3. Add every variable from `.env.example` under Project Settings → Environment Variables, for Production (and Preview, if you want preview sign-in). Set them before the first production deploy so the build can see `NEXT_PUBLIC_` values.
4. Deploy. Hobby includes Fluid Compute and is enough for this site. No database, cron, or extra service is required in Phase 1.
5. After the deployment has a URL, add that origin’s `/auth/callback` and `/auth/confirm` paths to the Supabase redirect allow list, and set the Site URL.

Palette and fonts are in [`app/theme.css`](app/theme.css). Font files are loaded in `app/layout.tsx`.

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Organization home |
| `/about` | About and lore placeholder |
| `/roster` | Live member list |
| `/operations` | Member tools placeholder |
| `/mining` | Personal mining tracker placeholder |
| `/media` | YouTube and music placeholder |
| `/status` | API source checks |
| `/sign-in` | Magic-link request |
| `/account` | Confirms the session |
