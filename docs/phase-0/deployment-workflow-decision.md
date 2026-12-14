# Sporteefied — Phase 0 Deployment & Workflow Decision Record

> Status: **Draft (proposed, not final)**  
> Date: 2026-12-13  
> Decision: P0-10 — Select deployment and development workflow  
> Constraint: **$0 production path** (no paid required hosting/service/API). Free tiers only, with documented limits and fallbacks.

## 1. Context

Sporteefied is a new global web+Android product with backend, ingestion workers, DB/auth/storage, and push notifications. README requires $0-compatible choices, no provider secrets in clients, and no premature coding before Phase 0.

## 2. Options considered (free-tier oriented)

| Area | Option A (recommended default) | Option B | $0 notes |
|---|---|---|---|
| Web hosting | Vercel free tier (Next.js native) | Cloudflare Pages | Both have free tiers; verify build/edge/function limits |
| API/backend | Next.js API routes / server actions initially + separate worker services | Supabase Edge Functions / Cloudflare Workers | Keep business logic portable; avoid lock-in |
| Database + Auth + Storage | Supabase free tier (Postgres, Auth, Storage, Realtime) | Neon Postgres + Clerk/Auth.js + R2/S3-compatible free tier | Supabase bundles reduce ops; verify quotas (DB size, storage, egress, MAU) |
| Scheduled ingestion | GitHub Actions cron (free for public repo limits; private repo quota applies) | Cloudflare Workers Cron / Supabase scheduled functions | Must stay within schedule/minute quotas; use conditional GET/dedupe |
| Push | Firebase Cloud Messaging (FCM) | None (in-app only MVP) | FCM free; Android push needs Firebase project config |
| Android build | Expo EAS free tier | Local Gradle builds | EAS simplifies CI; free tier has build queue/limits |
| Search | Postgres FTS | Meilisearch self-hosted later | $0, no new service |
| Monitoring | Sentry free tier + structured logs | Self-hosted | Sentry free quotas; avoid PII |
| Analytics | Umami/Plausible self-hosted later or Vercel Analytics free where available | PostHog free tier | Must be privacy-minimal |
| Repo/CI | GitHub + GitHub Actions | GitLab | Repo already on GitHub |

## 3. Proposed default ($0) stack

- **Monorepo:** GitHub (`apps/web`, `apps/android`, `services/api|ingestion|notifications|moderation`, `packages/*`, `database/*`).
- **Web:** Next.js + TypeScript + Tailwind, deployed to Vercel free tier.
- **Mobile:** React Native + Expo + TypeScript, EAS builds, FCM for push.
- **DB/Auth/Storage/Realtime:** Supabase free tier (Postgres + Auth + Storage + Realtime) as initial platform.
- **Ingestion/jobs:** Node/TS workers triggered by GitHub Actions cron and/or platform scheduler; idempotent jobs.
- **CI:** GitHub Actions (lint, typecheck, test, build, migration checks, secret/dependency scan).
- **Environments:** `dev` (local), `staging` (free preview), `prod` (free tier). Secrets in platform env stores/GitHub Actions secrets, never committed.

## 4. $0 limit/guardrails (must track)

| Service | Limit/risk | Guardrail |
|---|---|---|
| Supabase free | DB size, storage, egress, auth MAU, realtime connections | small payloads, cache, prune logs, monitor usage |
| Vercel free | function/runtime/build limits, bandwidth | ISR/cache, lightweight APIs, avoid heavy SSR |
| GitHub Actions | cron frequency/minutes | 15-min cadence minimum for MVP, conditional fetch, dedupe |
| FCM | token lifecycle/ops | token cleanup, user prefs |
| EAS free | build queue/limits | local builds fallback |
| Provider APIs/RSS | rate limits/ToS | cache, backoff, source allowlist, rights register |

## 5. Workflow decisions

- **Branching:** short-lived feature branches from active arena branch as needed; PRs for review/CI (when normal dev starts).
- **Commits:** small, scoped, with task ID.
- **Definition of Done:** implementation + acceptance + tests + docs + verified + committed.
- **Secrets:** `.env.example` only; real secrets in env stores; gitleaks/secret scan in CI.
- **Migrations:** versioned SQL migrations; staging apply before prod.
- **Observability:** structured logs + Sentry free tier; ingestion job dashboard (admin).

## 6. Consequences

**Positive:** minimal/no cash cost, fast startup, one TS-heavy stack, simple local dev.  
**Negative/risks:** free-tier ceilings, vendor quotas, cron reliability, lock-in if overusing platform-specific features.  
**Mitigations:** provider-independent adapters, portable Postgres schema, cache-first ingestion, quota monitoring, fallback options documented.

## 7. Open decisions / confirmations needed

- Confirm Supabase project as initial platform (connected app available) vs alternatives.
- Confirm Vercel for web deployment (connected app available).
- Confirm public vs private repo (affects GitHub Actions minutes/cron).
- Confirm custom domain need (domain cost may conflict with strict $0).
- Confirm Google Play developer account ($25 one-time fee is an external real-world cost; infra can still be $0).

## 8. Decision status

**Proposed default accepted for planning:** Yes (Phase 0).  
**Production-final:** No — re-confirm at P1/P7 with quota and rights checks.
