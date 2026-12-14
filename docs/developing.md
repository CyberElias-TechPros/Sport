# Developing Sporteefied (P1 Foundation)

> $0-first local setup. No production secrets are required to build or test the web/API foundation. Hosted database work requires authorization to the relevant Supabase project.

## Prerequisites
- Node.js 22 or later (tested with Node 22)
- npm 10 or later
- Docker Desktop/Engine for the local Supabase stack

## Install
```bash
npm ci
```

## Run locally

### API
```bash
npm run dev:api
# http://localhost:4000/health
# http://localhost:4000/api/v1
# http://localhost:4000/api/v1/sports
```

### Web
```bash
npm run dev:web
# http://localhost:3000
```

### Android (Expo)
```bash
npm run start --workspace @sporteefied/android
```
Set `EXPO_PUBLIC_API_BASE_URL` in `apps/android/.env` (see `.env.example`). For an Android emulator use `http://10.0.2.2:4000`; for a physical device use the development machine's LAN IP. The web UI calls same-origin `/api/*` routes; an optional server-only `SPORT_API_INTERNAL_URL` lets the Next.js BFF proxy to Express during local development.

## Supabase local database and migrations

The CLI project is in `supabase/`; `supabase/migrations/` is the canonical, ordered migration history.

```bash
npm run db:start
npm run db:reset       # destructive to the local DB only; applies migrations + local seed
npm run db:lint
npm run db:test        # pgTAP RLS tests; uses the local database only
npm run db:stop
```

For a hosted Supabase project, authenticate using the CLI locally, link its project ref, review the SQL preview, then apply:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npm run db:push:dry-run
npm run db:push
```

Never run `db:reset` against production. Do not put Supabase passwords, access tokens, or service-role keys into Git or chat. The remote migration has not been applied/verified from this checkout. A read-only inventory of connected Supabase/Vercel projects found no project matching Sporteefied, so no external resources were modified; confirm the correct project before linking or deploying.

## Environment variables
- Optional Next.js server-to-Express proxy: `SPORT_API_INTERNAL_URL` (server-only; never a `NEXT_PUBLIC_` variable). The browser makes relative, same-origin requests to `/api/health` and `/api/v1/sports`, not calls to `localhost`.
- Web: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Android: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and optional comma-separated `EXPO_PUBLIC_SUPABASE_OAUTH_PROVIDERS`.
- Web OAuth list: optional comma-separated `NEXT_PUBLIC_SUPABASE_OAUTH_PROVIDERS`; list only providers enabled in the target Supabase project. Provider IDs are not secrets; OAuth client secrets belong only in Supabase.
- Express API: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for user-token verification.
- The legacy `*_ANON_KEY` alias is supported for existing integrations.
- Public/publishable keys are only safe with RLS enabled. Do not prefix a service-role key with `NEXT_PUBLIC_` or `EXPO_PUBLIC_`; the current P1 code does not require one.
- Mobile sessions use Expo SecureStore. Web session refresh uses Supabase SSR cookies.

OD-02/OD-03 decisions are now recorded: guests may browse public content; optional accounts use email/password, email OTP/code or magic link, and configurable Supabase OAuth providers. Local self-service signup is enabled with email confirmation and 6-digit email OTP. Before production, configure SMTP/email delivery, allowed callback URLs (`/auth/callback` on web and the `sporteefied://auth/callback` app scheme), and each OAuth provider in the actual Supabase project; provider credentials belong only in Supabase. Phone/SMS login is excluded because a delivery provider may introduce costs.

## Vercel web deployment checklist

The hosted Vercel project is outside this workspace's connected account, so these settings cannot be inspected or changed here. In that Vercel project, verify:
1. The connected GitHub repository is `CyberElias-TechPros/Sport` and the deployment branch is the intended branch.
2. The app is configured as the Next.js workspace under `apps/web`, with workspace files outside that directory available to the build.
3. Node.js runtime is 22.x and the deploy uses the root `package-lock.json` / npm workspaces.
4. Supabase URL and publishable key are assigned to the intended Production and Preview environments; add `NEXT_PUBLIC_SUPABASE_OAUTH_PROVIDERS` only for providers configured in that Supabase project. Add each production/preview `/auth/callback` URL to Supabase's allowed redirects. Redeploy after changing variables.
5. A public page loads without Supabase credentials. Test password, email link/code, recovery, OAuth, and sign-out only after email delivery, provider credentials, project URL/key, and migrations are configured.

Do not add secrets to the repository. A connected Marketplace integration does not itself prove that migrations, RLS, Auth, or app-level database reads have been tested.

## Quality checks
```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:web
npm run build:api
EXPO_OFFLINE=1 npm run build:android
# With Docker available:
npm run db:start
npm run db:reset
npm run db:test
npm run db:stop
```

The Android build exports the JavaScript bundle with Metro; it is not a signed APK/AAB or proof of installation on a device/emulator. Web tests cover provider parsing and safe redirects; Android tests cover OAuth provider configuration; shared packages and the API client/validation/business logic have unit tests. API tests cover auth/role middleware, CORS, body limits, safe errors, and request correlation. The local pgTAP suite checks guest visibility, profile isolation, role assignment, and nested event visibility; it runs in CI with a disposable Supabase stack and requires Docker locally. None of these tests exercise real hosted Auth/email/OAuth or a hosted database.

## Workspace layout
- `apps/web` — Next.js web app and SSR Supabase client
- `apps/android` — Expo / React Native app and SecureStore-backed Supabase client
- `services/api` — TypeScript API service (Express, v1 foundation and bearer-token/role middleware)
- `services/ingestion|notifications|moderation` — service scaffolds for later phases
- `packages/types|validation|api-client|business-logic|design-tokens|config` — shared packages
- `supabase/` — local Supabase CLI config, migrations, and development seeds
- `database/README.md` — database principles and hosted-project workflow
- `docs/` — plan/specs/skills
- `skills/` — imported AI skill packs

## P1 status (updated 2026-12-13)
- [x] P1-02 monorepo workspace scaffold and strict TypeScript base.
- [x] P1-10 versioned API foundation with safe errors, request IDs, JSON body limits, and CORS allowlisting.
- [x] P1-04 ESLint is configured for Android, API, web, and shared TypeScript packages; Prettier and all lint commands pass locally and are included in CI.
- [x] P1-05 all workspace test scripts now execute real tests; latest local run passed API (12), API client (7), validation (5), web (4), Android (2), business logic (1), design tokens (1), and types (1): 33 total.
- [x] P1-07 timestamped migration workflow plus a CI-only local Supabase job that resets a clean database and runs the pgTAP RLS suite.
- [x] P1-09 initial RLS policies, Auth profile/role bootstrap, role-check helper, and role middleware tests; `supabase/tests/rls_baseline.test.sql` adds database-level policy coverage.
- [x] P1-08 web/Android/API Supabase client foundations support SSR cookies, encrypted Android session storage, and bearer-token verification.
- [ ] P1-06 run migrations against the actual hosted project and verify app/environment connectivity. No matching Sporteefied project was found in the connected project inventory.
- [ ] P1-07 execute the local database migration/RLS suite in this sandbox (Docker is unavailable) and verify the intended hosted migration only after project confirmation. All four PR #3 database-job attempts applied migrations/seed but failed during pgTAP; the latest assertion/default-ACL fixes are awaiting another CI run.
- [ ] P1-08 configure email delivery, callbacks, and selected OAuth providers; test signup, sign-in, recovery, and sign-out against the authorized project.
- [ ] P1-09 rerun the pgTAP suite in CI, then verify RLS against the intended project; document first-admin bootstrap.
- [ ] P1-11 configure a hosted error-capture destination after the correct project/account is confirmed.
- [ ] P1-12 verify Vercel environment variables, production deployment, and the web-to-Supabase flow. The PR #3 Vercel preview check is Ready, but this does not verify production configuration or Auth/data connectivity.

P1 remains open. The PR build-test job and Vercel preview passed; all four database-job attempts failed during pgTAP after applying migrations/seed. The latest fixes address the assertion signatures and private-by-default function ACLs; another CI run is pending. Local pgTAP execution is blocked by missing Docker, and hosted Supabase/Auth/RLS plus production deployment remain unverified. Do not start P2 until the P1 exit gate is closed.
