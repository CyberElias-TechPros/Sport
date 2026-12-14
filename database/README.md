# Database (PostgreSQL / Supabase)

This folder records Sporteefied's database principles. The executable Supabase project, ordered migrations, and local seed now live under `supabase/` so the official Supabase CLI can track them consistently.

## Principles
- PostgreSQL is the authoritative data store.
- External provider IDs are never primary keys; use `provider_mappings`.
- Store provenance (`provider_id`, `source_url`, `external_id`, `last_synced_at`).
- Timestamps in UTC.
- No hard delete for historical events/editorial records without a retention policy.
- RLS/least privilege for all user-facing access.
- Never put Supabase service-role credentials in browser/mobile clients. The current app/API uses public keys with RLS.

## Canonical files
- `supabase/config.toml` — local Supabase CLI configuration.
- `supabase/migrations/` — timestamped source-of-truth SQL migrations.
- `supabase/seeds/` — local development fixtures; not automatically applied by `db push`.

## Local migration workflow (P1-06/P1-07)
Prerequisites: Node.js 22+, npm, Docker Desktop/Engine.

```bash
npm ci
npm run db:start
npm run db:reset          # applies migrations and the local-only sports seed
npm run db:lint
npm run db:test           # pgTAP authorization tests against local Supabase
npm run db:stop
```

`npm run db:reset` is destructive to the **local** Supabase database. Do not point it at production.

## Link and apply to a hosted project
Authenticate locally with the Supabase CLI, then link the project reference from the Supabase dashboard. Do not paste passwords, access tokens, or secret keys into Git or chat.

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npm run db:push:dry-run  # review the pending migration list first
npm run db:push          # applies committed migrations to the linked project
```

Remote migration application has not been run from this repository. A read-only inventory of connected Supabase/Vercel projects found no project matching Sporteefied; no external resources were modified. Apply only after confirming the correct project and reviewing the dry run.

## Authentication and first administrator
- User decision (2026-12-13): anonymous visitors may read public content; an account is optional for browsing and required for protected/account features. Public self-service signup is enabled in local `supabase/config.toml`; mirror that choice in the authorized hosted project before enabling production registration.
- Web and Android support email/password, email OTP/magic links, password recovery, and configurable Supabase OAuth providers. Email delivery and each OAuth provider must be configured in the target project. OAuth client secrets stay in Supabase, never in the apps. Phone/SMS sign-in is not included because it requires a separately configured SMS provider and may incur cost.
- The auth trigger creates a profile and the ordinary `registered` role when a user is created through Supabase Auth.
- Anonymous SELECT policies expose only published/active public content; private profile rows and protected records remain subject to RLS.
- The first `admin` role must be bootstrapped manually by the project owner in Supabase SQL Editor for a known Auth user ID. Never expose an admin-grant endpoint to the browser.
- Keep Vercel's Supabase URL, publishable key, and OAuth provider IDs in the appropriate environment variables. No service-role key is required for the current P1 app/API path.
