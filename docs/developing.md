# Developing Sporteefied (P1 Foundation)

> $0-first local setup. No secrets required for the basic foundation.

## Prerequisites
- Node.js >= 20 (tested with Node 22)
- npm >= 10

## Install
```bash
npm install
```

## Run (local)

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
npm install --workspace @sporteefied/android
npm run start --workspace @sporteefied/android
```
Set `EXPO_PUBLIC_API_BASE_URL` in `apps/android/.env` (see `.env.example`). For Android emulator use `http://10.0.2.2:4000`; for a physical device use your machine LAN IP.

## Quality checks
```bash
npm run typecheck
npm run test
npm run build
```

## Workspace layout
- `apps/web` — Next.js web app
- `apps/android` — Expo / React Native Android app
- `services/api` — TypeScript API service (Express, v1 foundation)
- `services/ingestion|notifications|moderation` — service scaffolds (P2+)
- `packages/types|validation|api-client|business-logic|design-tokens|config` — shared packages
- `database/migrations|seeds|policies` — DB assets (P1-06/P1-07+)
- `docs/` — plan/specs/skills
- `skills/` — imported AI skill packs

## Environment / secrets
- Never commit `.env` files or secrets.
- Copy `.env.example` files to local env files.
- Supabase/Vercel/Firebase credentials are set via platform env stores / GitHub Actions secrets (P1-08/P1-12).

## P1 status (foundation)
- [x] P1-01 Git repository (existing)
- [x] P1-02 Monorepo workspaces scaffolded
- [x] P1-03 TypeScript strict base config
- [x] P1-04 Lint/format config (Prettier; Next lint on web build)
- [x] P1-05 Test runner foundation (node:test + tsx; API tests passing)
- [x] P1-10 API foundation (`/health`, `/api/v1`, error model)
- [x] P1-11 Basic structured error/logging foundation
- [ ] P1-06 Database environment (requires Supabase project setup)
- [ ] P1-07 Migration workflow
- [ ] P1-08 Authentication
- [ ] P1-09 Role/permission model
- [ ] P1-12 Deployment environments (requires Vercel/Supabase env config)
