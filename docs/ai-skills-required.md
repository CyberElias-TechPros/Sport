# Sporteefied — AI-Agent Skills Required (All Professional Angles)

> Purpose: a comprehensive map of the AI-agent skills/capabilities needed to fully implement **Sporteefied** from scratch to production, per the README plan.
> Constraint: **totally free to implement** ($0 tooling/hosting/services/licenses where possible). This constraint shapes every skill below.

## Framing

“Fully implemented from scratch to production” for Sporteefied means: Phase 0 decisions/specs verified → a working monorepo (Next.js web + React Native/Expo Android + TS backend/services + Postgres) → provider adapters + ingestion workers → editorial/news + sports data + community + moderation + notifications → security/testing/observability → deployed web + releasable Android, all running on the same backend/business rules/identity.

### The $0 (totally free) constraint — cross-cutting rules
- Prefer open-source tooling and free tiers (Supabase/Neon/Postgres free tier, Vercel/Cloudflare Pages/Workers free tier, GitHub Actions cron, Firebase FCM free, Expo/EAS free limits, Sentry free tier).
- Use keyless/RSS-first/public data where legally permitted; cache on backend (never call providers directly from clients).
- Enforce link-out/snippet-only news (no full-text/image republication). Distinguish external / editorial / UGC content classes.
- Never integrate a source that breaks “free + legal to operate” for production (e.g., TheSportsDB dev/test-only for publishing; NewsAPI/GNews free-tier production restrictions — per README findings).
- Design within free-tier ceilings (DB rows/storage/egress, function invocations, cron frequency, bandwidth, build minutes). Budget quotas; degrade gracefully.
- No paid APIs for production-required data; maintain license-compliant fallbacks.
- Architecture must not depend on any monetization method. Real-world caveat to plan for: custom domain or Google Play developer registration may carry external fees; infrastructure should still be $0-deployable.

---

## A. Cross-cutting AI-agent execution skills
| Skill | What it means for Sporteefied |
|---|---|
| Repo & context comprehension | Read large README/specs; extract confirmed vs open vs brainstorm; map plan to codebase state. |
| Decomposition & planning | Turn 0/106 roadmap into dependency-ordered, acceptance-testable work packages; phase gating (no screens before rights/data model settled). |
| Tool use & automation | shell/git/GitHub/gh, file edit, run/test/debug, web research, read docs; safe command use. |
| $0-constrained decision-making | Pick free-viable options, document tradeoffs, avoid lock-in that breaks free/provider-independent rules. |
| Debugging & root-cause analysis | Across web/mobile/backend/DB/workers/CI; reproduce, isolate, fix, regression-test. |
| Verification mindset | “Done” only with evidence (acceptance, tests, docs, committed). Never mark unverified work complete. |
| Communication & documentation | Crisp specs, ADRs, runbooks, handoff notes; surface risks/open decisions (don’t silently assume). |
| Security hygiene | No secrets in code/logs/chat; least privilege; safe handling of credentials/tokens. |

## B. Product, domain & legal skills

### B1. Product management & discovery
- PRD writing (features, users, workflows, permissions, exclusions, acceptance criteria).
- User-journey mapping (visitor/registered/contributor/editor/moderator/admin/system service).
- Scope control / MVP slicing (phase-gated delivery; resist “100+ sources day 1” bloat).
- Sports-coverage matrix (per sport: news/scores/fixtures/standings/stats available now vs deferred).
- Feature-flag & rollout planning; definition-of-done enforcement.
- Open-decision tracking (the README’s undecided items).

### B2. Legal, licensing, copyright & policy compliance (critical)
- Content-rights analysis: headlines/metadata/limited excerpts (linkable with attribution, when permitted) vs full text/images (restricted). Enforce snippet+link model.
- Source licensing due diligence: record ToS/licence per provider (commercial use, redistribution, display, image rights, attribution, rate limits, free-tier production limits). Maintain a rights/licence register.
- Data/API license literacy: ODbL/CC BY/dev-test-only/production restrictions; choose compliant sources.
- Privacy/compliance: data minimization, retention/deletion, privacy policy/terms; GDPR-aware (global audience) + regional considerations; consent where applicable.
- App-store & platform policy: Google Play News policy (declare news app, publisher/contact/about, clear source attribution + link-out), UGC/moderation requirements.
- Community/legal safety: UGC terms, reporting/appeals, copyright-infringement handling (notice/takedown), anti-impersonation.

### B3. Sports-domain expertise (multi-sport)
- Sports taxonomy modeling (sport/category/discipline; team vs individual vs pair/entrant).
- Sport-specific rules/scoring/stat semantics: football goals/cards, tennis sets/games, cricket innings/wickets/runs, motorsport timing/positions, etc.; meaning of “live”, “period”, stats per sport.
- Competition structures (league/knockout/season/round/stage), standings/tie-break concepts.
- Entity disambiguation (same names across sports/countries).
- Data-quality judgment (stale/missing/contradictory scores; unavailable vs zero).

### B4. Content strategy & editorial operations
- Editorial workflow design (draft → review → publish → update; version history).
- Attribution/source-provenance standards; canonical linking to original publishers.
- Taxonomy/tagging (sport, competition, team, player, topic), dedupe of syndicated stories.
- Moderation policy writing & enforcement playbooks (README rule categories).

## C. Design skills

### C1. UX research & information architecture
- IA for dense multi-sport product (home/live/scores/fixtures/sports/competitions/teams/players/communities/search/profile).
- User flows: onboarding/interest selection, follow, read article (link-out), follow live event, search, post/comment/report, moderation review.
- Mobile-vs-web navigation patterns (Android bottom nav; responsive web nav).
- Empty/loading/error/unavailable/offline-degraded state design (explicitly required).
- Trust/clarity UX: clear live-vs-final labels, timestamps/timezones, source attribution.

### C2. UI/visual design & design system
- Design tokens (color/type/spacing/radius/motion), dark-first + light theme, accessible contrast.
- Component system: news/featured/live-score cards, match status, tables/standings, team/player cards, stats panels, post/comment/poll, notifications, search/filters, skeletons.
- Responsive layout (mobile/tablet/desktop) and Android-native feel.
- Data-dense scoreboard/stat visualization readable on small screens.
- Brand identity execution (Sporteefied) with free/open tooling.

## D. Engineering skills

### D1. Frontend web (Next.js/React/TypeScript)
- Next.js App Router, server components/data fetching, routing, metadata/SEO.
- TypeScript strict modeling; shared types/contracts with backend/mobile.
- Tailwind (or equivalent) component implementation; responsive/accessible UI.
- Client caching, pagination/infinite feeds, optimistic UI where safe.
- PWA basics (optional MVP path) and web performance (Core Web Vitals, image optimization).

### D2. Android/mobile (React Native/Expo/TypeScript)
- Expo app structure, navigation (tabs/stack), deep linking, Android back behavior.
- Secure storage (tokens), permission handling (notifications at appropriate time).
- Push notification integration (FCM), in-app notification center.
- Offline-resilient/cached screens; network-state handling.
- Build/release with EAS (free-tier constraints), device compatibility testing, Play Store packaging/compliance.

### D3. Backend/API engineering (TypeScript service layer)
- API design (versioned REST/contract-first), validation, pagination/filtering/sorting.
- AuthN/AuthZ middleware (RBAC, resource ownership), rate limiting, abuse controls.
- Business-rule centralization (backend owns logic; clients don’t call providers directly).
- Error handling, idempotency, safe responses, audit logging.
- Background job orchestration & idempotent processing.

### D4. Database & data architecture (PostgreSQL/Supabase)
- Relational schema design for multi-sport + editorial + community + ops domains.
- Provider-mapping/dedup modeling (external IDs never primary); provenance & last_synced.
- Flexible event model + sport-specific extensions (JSONB/extension tables) without schema rewrites per sport.
- Migrations (forward/rollback-aware), indexing, constraints/FKs, query performance.
- Row-Level Security (RLS) / least-privilege policies; safe user-data access.
- Backup/restore awareness (free tier) and retention policies.

### D5. Data ingestion / ETL / integration engineering (core)
- RSS/Atom parsing, ToS-aware fetching, conditional GET/ETag caching, polling schedules.
- API adapter pattern (normalize → validate → map IDs → dedupe → upsert → record provenance/sync time).
- Rate-limit/backoff/retry/circuit-breaker handling; provider-outage isolation (no app crash).
- Deduplication (canonical URL/hash/title similarity) and conflict resolution across sources.
- Cron/scheduler design on free infra (GitHub Actions/Cloudflare Workers cron/Vercel cron/Supabase scheduled functions) with observability.
- Secret management (env vars/secret stores; never in frontend).
- Feed normalization across heterogeneous sports APIs (different schemas/units/timezones).

### D6. Search engineering
- Postgres full-text search (initial, $0) for articles/teams/players/competitions/communities.
- Indexing strategy, ranking, filters, typo-tolerance tradeoffs; migration path to Meilisearch/Typesense (free/self-hosted).

### D7. Realtime, notifications & engagement
- Realtime updates (Supabase Realtime/websockets/polling fallback) for scores/community where feasible.
- Push notifications (FCM) + in-app notification store, user preferences/opt-outs.
- Deep-link routing from notifications/links into exact web/app screens.
- Polls/reactions/bookmarks/follows mechanics (predictions only after legal/product definition).

### D8. Auth & identity
- Signup/sign-in/recovery/email verification/session management; secure token handling on web & mobile.
- RBAC (visitor/user/contributor/editor/moderator/admin/service) enforced server-side.
- Account lifecycle (deletion/export basics), session revocation, admin-strength controls.

## E. Security, privacy, trust & safety

### E1. Security engineering
- Threat modeling (auth, IDOR/BOLA, injection, XSS/CSRF/SSRF, mass assignment, file upload abuse, broken access control).
- Secure defaults: parameterized queries, input validation (shared schemas), CORS, CSP/headers, secure secrets, dependency/secret scanning.
- RLS/policy testing, permission tests, rate limiting & anti-abuse.
- Audit logging for admin/moderation actions; incident/runbook basics.

### E2. Privacy engineering
- Data map/minimization, consent/notice, retention & deletion workflows.
- PII handling in logs/analytics; least-privilege access to user data.
- Jurisdiction-aware baseline (GDPR-style principles) for global audience.

### E3. Trust & safety / moderation systems
- Report queue & action workflows, moderator tooling, appeals/review states.
- Anti-spam/brigading controls (rate limits, duplicate detection, trust signals).
- Automated-assist moderation (rules/filters; optional ML later) with human-review path.
- Auditability and enforcement consistency.

## F. DevOps, quality, production readiness (free-tier)

### F1. DevOps / SRE / infrastructure (zero-cost)
- Free-tier deployment architecture: Vercel/Cloudflare Pages (web), Supabase/Neon (DB/auth/storage), Cloudflare Workers/GitHub Actions (cron/ingestion), FCM (push), Expo/EAS (builds) — chosen to fit limits.
- Environment management (dev/staging/prod), secrets/config, CI/CD (GitHub Actions free).
- Domain/DNS/HTTPS setup; CDN/caching headers.
- Backup/restore procedures, migration deploy safety, rollback.
- Capacity/limit awareness (DB rows/storage/bandwidth, invocations, egress, cron frequency) to stay within $0.

### F2. Observability & operations
- Structured logging, error tracking (Sentry free tier) and alerting.
- Job/ingestion health dashboards (success/fail/retry/lag), provider status, data-freshness monitoring.
- Runbooks for provider outage, bad feed, schema drift, quota exhaustion.

### F3. QA & test engineering
- Test strategy across pyramid: unit, integration, contract, E2E, security, UI, device, performance, resilience, moderation.
- Automated tests (web/mobile/backend), fixtures/mocks for providers, deterministic ingestion tests.
- Device/responsive testing (Android matrix, screen sizes), accessibility testing.
- Release verification / regression checklists per phase.

### F4. Performance engineering
- Web perf (SSR/ISR/caching, image/font optimization, bundle size, Core Web Vitals).
- Mobile perf (list virtualization, image caching, startup time, network efficiency).
- API/DB perf (indexes, N+1 avoidance, pagination, query plans) and cache strategy to protect free-tier quotas.
- Ingestion efficiency (batching, conditional fetch, dedupe) to stay within rate limits.

### F5. Accessibility & internationalization
- WCAG-minded semantics/keyboard/focus/contrast/screen-reader support.
- Localization-ready strings/dates/numbers/timezones/RTL-readiness (global audience); multi-language architecture even if launch language undecided.

### F6. SEO & discoverability (web)
- Metadata, structured data where appropriate, sitemaps/robots, canonical URLs, crawlable public pages, performance/UX signals.
- Link-out/source attribution that preserves publisher relationship and compliance.

### F7. Analytics & measurement (privacy-conscious, free)
- Event taxonomy (reads, follows, searches, alerts, engagement) with minimal/anonymous data.
- Product metrics/dashboards (free/self-hosted or free tier) without violating privacy/cost constraints.

## G. Delivery, documentation & $0-stewardship

### G1. Technical writing & documentation
- PRD/specs, architecture/API docs, schema/migration docs, runbooks, contributor setup, source rights register, decision records.
- User-facing policies: terms, privacy, community rules, attribution/about page.

### G2. Project/release management & OSS workflow
- GitHub workflow (branches/PRs/reviews/CI), issue tracking, milestones mapped to P0–P8.
- Release management for web deploys and Android builds; versioning/changelog.
- Risk/decision log (README open decisions) kept explicit.

### G3. Free-tier / cost-stewardship (“FinOps for $0”)
- Map every component to a free plan, its hard limits, and a fallback.
- Quota/rate budgeting (API calls, DB/storage/egress, function minutes, cron frequency).
- Caching/aggregation to minimize external calls; graceful degradation when limits hit.
- License-compliance gate: never integrate a source that breaks “free + legal to operate” for production.

### G4. Media/asset pipeline
- Image handling within rights (prefer source links/thumbnails only when permitted; avoid unlicensed copying), optimization, responsive images, storage limits on free tier.

### G5. Phase-later / optional (only when justified & free)
- Recommendation/personalization ranking (rule-based first; ML only if $0-viable and evidence-driven).
- Spam/toxicity classification assistance (with human moderation).
- Advanced search (self-hosted) and richer analytics — only after foundation is stable.

---

## Skill-to-phase map (high level)

| Phase | Dominant skills |
|---|---|
| P0 Discovery & verification | B1,B2,B3,B4,C1,A (product/legal/domain/IA/decisions) |
| P1 Engineering foundation | D1-D4,D8,E1,F1,F3,G1,G2,G3 (stack, DB, auth, CI, envs) |
| P2 Sports data infrastructure | B3,D4,D5,F1,F2,F3,G3 (taxonomy, adapters, ingestion, provenance) |
| P3 Media & editorial | B2,B4,D3,D4,D6,F3 (content model, rights, attribution, CMS APIs) |
| P4 Core applications | C1,C2,D1,D2,D6,F4,F5,F6 (web+Android UX/UI/perf/SEO/a11y) |
| P5 Fan communities | B2,B4,D3,D7,E1,E3,F3 (UGC, moderation, safety) |
| P6 Personalization & engagement | D3,D7,D8,F2,F7,G3 (follows, notifications, prefs, analytics) |
| P7 Security, testing & launch | E1,E2,E3,F1-F6,G1,G2 (hardening, tests, privacy, ops) |
| P8 Expansion | all, evidence-driven (new sports/providers/languages/features) |

## Bottom line
To ship Sporteefied for $0, the agent must be strongest at (1) **legal/source-rights + provider evaluation**, (2) **provider-independent data modeling/ingestion**, (3) **full-stack web+mobile+backend+Postgres delivery**, and (4) **security/moderation/observability** — because the hardest constraints (per README) are licensing/redistribution limits, multi-sport data normalization, and free-tier reliability, not just building screens.
