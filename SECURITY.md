# Security

This site is a public Next.js app for Strategic Unified Utility Network. The notes below describe what is already in the repository.

## Crawlers

`app/robots.ts` publishes a `robots.txt` that disallows known AI crawlers and scrapers (GPTBot, ClaudeBot, CCBot, Google-Extended, PerplexityBot, Bytespider, Firecrawl, anthropic-ai, cohere-ai, Amazonbot, Applebot-Extended, Diffbot, and the same set used by the proxy). Ordinary search crawlers such as Googlebot are still allowed.

The proxy (`proxy.ts`) returns **403** when the user agent is empty or matches that scraper list, including Firecrawl, `python-requests`, and headless browsers. `curl` is allowed so a health check against `/status` still works. Requests that identify as Vercel are allowed. The HTML also sends `noai, noimageai` in the robots meta tag.

## Headers

`next.config.ts` turns off `X-Powered-By` and sets:

- Content-Security-Policy, limited to this site, Supabase, RSI image hosts, and YouTube embeds
- Strict-Transport-Security
- `X-Frame-Options: DENY` and `frame-ancestors 'none'`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- a Permissions-Policy that turns off camera, microphone, geolocation, payment, and USB

Inline scripts are still allowed because Next.js and the theme boot script need them. Inline event handlers are not (`script-src-attr 'none'`).

## Rate limits

The proxy keeps a small in-memory counter per IP. It applies to `/status`, `/auth/*`, `/api/*`, and sign-in or sign-out posts. A single server instance enforces it; on Vercel Hobby each instance has its own memory, which is enough to slow casual abuse.

## Secrets

Game-data API tokens are read only in modules that import `server-only`. They are not `NEXT_PUBLIC_` variables. Upstream failures shown on the page are shortened so a response body or token cannot leak. The Supabase key that reaches the browser is the anon or publishable key. `lib/supabase/env.ts` refuses a service-role or `sb_secret_` key in that public variable. The service-role key is not used by this app.

## Database

`supabase/migrations/20261128053000_enable_rls.sql` enables and forces row level security on every existing `public` table, and adds a trigger so new tables get the same treatment. With no policy, the anon and authenticated roles cannot read or write a table. Apply the migration in the Supabase project (SQL editor or `supabase db push`) before adding tables. Every future table still needs an explicit policy for the roles that should access it.

## Scanning

Push and pull request checks run [gitleaks](https://github.com/gitleaks/gitleaks). Dependabot opens weekly update PRs for npm and GitHub Actions. `.gitignore` ignores env files, private keys, and certificate bundles. `.env.example` lists variable names only.
