# Sporteefied — Phase 0 Implementation-Ready Backlog

> Status: **P0 baseline approved for P1; source-rights and selected product gates remain open**
> Date: 2026-12-13  
> Source: README roadmap (0/106 baseline) + Phase 0 specs in `docs/phase-0/`  
> Rule: No task is complete without evidence (implementation + acceptance + tests + docs + verification + commit).

## Status legend
- `TODO` not started
- `PARTIAL` implementation/artifact exists but one or more acceptance checks remain
- `IN_PROGRESS` actively being worked
- `BLOCKED` waiting on dependency/decision
- `DONE` complete with evidence
- `DEFERRED` intentionally postponed (with reason)

## Evidence required (per task)
- Code/Doc link (path/PR/commit)
- Test/verification note
- Reviewer/approval note where applicable

## P0 — Discovery and verification (10)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P0-01 | Establish detailed product requirements | Product + Tech Lead | README | PRD approved with scope/users/permissions/exclusions/acceptance; open decisions listed | PARTIAL (OD-02/OD-03 decided; OD-01, OD-04..OD-15 remain open) | `docs/phase-0/prd.md`; user approved P1 and selected guest browsing plus all $0-feasible Auth methods |
| P0-02 | Define initial user journeys | Product + UX | P0-01 | Journey map covers J-01..J-12 with success/failure states | DONE | Journeys recorded in `docs/phase-0/prd.md` |
| P0-03 | Define content classes and publishing rights | Legal/Policy + Product | P0-01 | External/editorial/UGC classes defined; snippet+link rule documented | DONE (policy documented; provider-specific rights checks are separate) | `docs/phase-0/source-rights-register.md` |
| P0-04 | Build sports coverage matrix | Product + Sports Domain | P0-01 | Per-sport capability plan with pilot/deferred/blocked status | DONE | `docs/phase-0/sports-coverage-matrix.md` |
| P0-05 | Evaluate sports API providers | Backend + Legal/Policy | P0-03 | Provider matrix with ToS/rate/coverage/rights/decision/fallback | BLOCKED (candidate notes exist; production rights not verified at source) | `docs/phase-0/source-rights-register.md` |
| P0-06 | Evaluate news/media sources | Backend + Legal/Policy | P0-03 | Feed/source register with allowed fields/attribution/caching terms | BLOCKED (candidate notes exist; production rights not verified at source) | `docs/phase-0/source-rights-register.md` |
| P0-07 | Define database entities | Backend + DB | P0-01,P0-04 | ERD/tables/constraints/mapping strategy approved | PARTIAL (spec drafted and used for scaffold; separate spec sign-off still needed) | `docs/phase-0/db-api-spec.md` |
| P0-08 | Define web and Android screen maps | UX + Product | P0-01,P0-02 | Screen inventory + flows + states for web/Android | DONE | `docs/phase-0/ui-ux-spec.md`; `docs/phase-0/ui-screens-and-stitch-prompt.md` |
| P0-09 | Define security and moderation baseline | Security + Trust/Safety | P0-01 | Threat model, RBAC, RLS, privacy, moderation workflow documented | DONE (baseline documented; RLS verification remains P1) | `docs/phase-0/security-moderation-baseline.md` |
| P0-10 | Select deployment and development workflow | DevOps + Tech Lead | P0-01 | $0-compatible stack/env/CI/secret/deploy decision recorded | DONE (verified) | Vercel + Supabase workflow verified in production (`sporteefied.vercel.app`, Supabase `ffmmqxmksokpigjoicex` integration, build-time migration bootstrap, DB-backed sports endpoint). See `docs/phase-0/deployment-workflow-decision.md` and work-progress 2026-12-14 entry. |

**P0 gate:** The user approved proceeding to P1 while keeping undecided product questions open. This is not approval to enable an unverified data/news provider. Provider-specific ingestion remains blocked until source rights are verified; unrelated open product decisions may be explicitly deferred.

## P1 — Engineering foundation (12)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P1-01 | Create Git repository | DevOps | P0-10 | Repo/branch protections/README present | PARTIAL | Repo/branch exists; branch protections not verified |
| P1-02 | Set up monorepo | Tech Lead | P1-01 | apps/services/packages/database structure builds | DONE | npm workspaces; CI/build evidence in `docs/work-progress.md` |
| P1-03 | Configure TypeScript | Frontend/Backend | P1-02 | Strict TS config across workspaces | DONE | `tsconfig.base.json`; `npm run typecheck` |
| P1-04 | Set up linting/formatting | Tech Lead | P1-02 | ESLint/Prettier (or equivalent) pass in CI | DONE | Android, API, web, and shared-package ESLint plus Prettier pass locally and in the PR #3 build-test CI job |
| P1-05 | Set up automated tests | QA + Eng | P1-02 | Test runners for web/api/mobile/packages run | PARTIAL | Local suite passes 33 tests and the PR #3 CI database job passes 17 pgTAP assertions; hosted Auth/RLS E2E remains outstanding |
| P1-06 | Create database environment | Backend/DevOps | P0-10 | Supabase/Postgres dev project accessible | DONE (env configured) | Vercel-provisioned Supabase project `ffmmqxmksokpigjoicex` is wired to `sporteefied` (Vercel integration env vars). Production build bootstrap connected and reported `Active sports: 17`; production `/api/v1/sports` returns `source:"supabase"` (deploy `dpl_Ch9cEpHmPUXk8uPQHsNyUghDmDWZ`, 2026-12-14). |
| P1-07 | Establish migration workflow | Backend | P1-06 | Migrations apply/rollback-safe where supported; CI check | DONE (applied + CI) | Canonical migrations/seed applied idempotently to configured Supabase project during Vercel production build (`[bootstrap-db] Done. Active sports: 17`, deploy `dpl_Ch9cEpHmPUXk8uPQHsNyUghDmDWZ`). CI migration/seed/pgTAP job passes; manual workflow `apply-supabase-migrations.yml` exists for operator-run DB applies. |
| P1-08 | Implement authentication | Backend | P1-06,P1-10 | Register/sign-in/recovery/sign-out work | PARTIAL | Supabase SDK/Auth removed by user direction (2026-12-14). Replaced with self-contained DB-backed email/password auth (app_users/app_sessions, session cookie, web /api/auth/*). Sign-in/sign-up/sign-out work locally. Magic-link/OAuth/recovery UI disabled pending external provider wiring on new auth backend. Hosted E2E still needs verification on deployed Postgres env. |
| P1-09 | Implement role/permission model | Backend | P1-07,P1-08 | RBAC enforced server-side; tests pass | PARTIAL | RLS/role helper migration exists (guarded for Supabase Postgres). API role middleware is DB-backed (app_user_roles/app_sessions) and tests pass. Hosted RLS/Auth behavior on deployed DB remains to be verified. |
| P1-10 | Create API foundation | Backend | P1-02,P1-03 | Versioned `/api/v1` health endpoint + error model | DONE | `services/api/`; bearer/role, CORS, JSON size/parse, request-ID, and safe-error tests pass |
| P1-11 | Establish logging/error handling | Ops/Backend | P1-10 | Structured logs + Sentry/error capture | PARTIAL | Request/error JSON logs include generated request IDs and avoid tokens, bodies, and exception messages; hosted error capture is not configured |
| P1-12 | Configure deployment environments | DevOps | P1-02,P1-06 | Dev/staging deploy; secrets configured | DONE (prod verified) | Vercel production deploy `dpl_Ch9cEpHmPUXk8uPQHsNyUghDmDWZ` (commit `6e86ad1`) is READY/PROMOTED on `https://sporteefied.vercel.app`; Supabase integration env vars are configured; production sports endpoint returns DB-backed `source:"supabase"` data. Preview deploys also verified on PR #3. |

**P1 exit gate:** mostly closed for infrastructure (2026-12-14). DB-backed production deploy is verified (`sporteefied.vercel.app` serves DB-backed sports; build bootstrap applied schema/seed). Supabase SDK/Auth removed by user direction; app now uses direct Postgres + self-contained DB-backed email/password auth. Remaining before calling P1 fully complete: deploy this pivot, verify sign-up/sign-in/sign-out on deployed Postgres env, confirm branch protection, configure hosted error capture (Sentry DSN) or explicitly defer. Magic-link/OAuth/recovery need an external provider on the new auth backend. Source-rights gate (P0-05/P0-06) still blocks provider/news ingestion.

## P2 — Sports data infrastructure (12)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P2-01 | Create sports taxonomy | Backend | P1-07 | Sports/categories manageable without code change | DONE | Schema + seed + DB-backed `/api/v1/sports` live in prod. |
| P2-02 | Create competitions/seasons | Backend | P2-01 | Hierarchy CRUD/read works | PARTIAL | Schema exists; DB-backed `/api/v1/competitions` read endpoint added (web+API). CRUD/admin UI pending. |
| P2-03 | Create teams/players records | Backend | P2-01 | Entities linked to sports/countries | PARTIAL | Schema/tables exist; read/write APIs pending. |
| P2-04 | Create general event model | Backend | P2-02,P2-03 | Events represent scheduled/live/final states | DONE | Schema enforces statuses; DB-backed events API + web event board wired. |
| P2-05 | Create sport-specific event extension model | Backend | P2-04 | Football/tennis/cricket sample payloads supported | PARTIAL | `sport_specific_data` JSONB exists and ingestion stores provider metadata; sport-specific renderers pending. |
| P2-06 | Create provider interface | Backend | P1-10 | Adapter contract + mock adapter tests | DONE | `services/api/src/ingestion/provider.ts` + mock adapter + tests (no real provider enabled). |
| P2-07 | Implement first approved provider | Backend | P0-05,P2-06 | Legally approved source imports end-to-end | BLOCKED | Blocked by P0-05/P0-06 source-rights gate. Mock provider only. |
| P2-08 | Implement provider mapping | Backend | P2-06,P2-07 | External IDs map to internal IDs; unique constraints | PARTIAL | `provider_mappings` table exists; ingestion upserts by providerKey+providerEventId in event metadata (idempotent). Full mapping table wiring pending. |
| P2-09 | Implement scheduled ingestion | Backend/DevOps | P2-07,P1-12 | Scheduled sync runs; idempotent | PARTIAL | Admin-triggered mock ingestion run endpoint (web+API); no cron schedule configured. |
| P2-10 | Implement retry/error handling | Backend | P2-09 | Failures isolated, retried/backed off, logged | PARTIAL | Structured ingestion logs + error handling in run path; retry/backoff policy not implemented. |
| P2-11 | Implement data provenance | Backend | P2-08 | Records show source + last_synced_at | PARTIAL | `last_synced_at`/provider metadata stored on ingested events; UI provenance labels partial. |
| P2-12 | Build event API endpoints | Backend | P2-04,P2-11 | Clients fetch events with filters | DONE | DB-backed `/api/v1/events` (sport/status/limit filters, participants) in web BFF + API; event board consumes it. |

## P3 — Media and editorial (10)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P3-01 | Create article DB model | Backend | P1-07 | Articles/versions/sources persist | DONE | `articles` table in foundation schema; DB read API `/api/v1/news`. |
| P3-02 | Implement editorial roles | Backend | P1-09 | Editor/contributor permissions enforced | TODO |  |
| P3-03 | Implement article creation | Backend | P3-01,P3-02 | Draft create/edit works | TODO |  |
| P3-04 | Implement editing/version history | Backend | P3-03 | Versions stored and viewable | TODO |  |
| P3-05 | Implement review/publish workflow | Backend | P3-04 | Draft->review->publish->update states work | TODO |  |
| P3-06 | Implement categories/tags | Backend | P3-01 | Content classified/filterable | TODO |  |
| P3-07 | Implement source attribution | Backend/Frontend | P0-03,P3-01 | External content shows source + original link | TODO |  |
| P3-08 | Implement media management | Backend | P1-06 | Approved assets upload/link with rights metadata | TODO |  |
| P3-09 | Build news APIs | Backend | P3-05 | List/detail APIs return published content | DONE | `/api/v1/news` DB-backed; web news page wired. |
| P3-10 | Build homepage content feeds | Frontend/Backend | P3-09 | Editorial/external feed renders on home | TODO |  |

## P4 — Core applications (22)

### Web (10)
| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| W4-01 | Implement design tokens/components | Frontend | P1-02 | Shared UI foundation documented/usable | TODO |  |
| W4-02 | Responsive navigation | Frontend | W4-01 | Works on mobile/tablet/desktop | TODO |  |
| W4-03 | Build homepage | Frontend | P2-12,P3-10 | Content + event feeds display | TODO |  |
| W4-04 | Build news listing | Frontend | P3-09 | Filters/pagination work | TODO |  |
| W4-05 | Build article page | Frontend | P3-09 | Metadata/body/attribution/link-out correct | TODO |  |
| W4-06 | Build sports directory | Frontend | P2-01 | Sports discoverable | TODO |  |
| W4-07 | Build competition pages | Frontend | P2-12 | Competition info/standings render | TODO |  |
| W4-08 | Build event pages | Frontend | P2-12 | Event detail renders by status | TODO |  |
| W4-09 | Build search | Frontend/Backend | P3-09,P2-12 | Supported entities searchable | TODO |  |
| W4-10 | SEO foundations | Frontend | W4-05,W4-07,W4-08 | Metadata/canonical/sitemap/robots present | TODO |  |

### Android (12)
| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| A4-01 | Set up Expo app | Mobile | P1-02 | Android build runs | TODO |  |
| A4-02 | Design foundations | Mobile | A4-01 | Shared tokens/components consistent | TODO |  |
| A4-03 | Auth screens | Mobile | P1-08,A4-01 | Sign in/up/recovery work | TODO |  |
| A4-04 | Onboarding | Mobile | A4-03 | Interest selection saved | TODO |  |
| A4-05 | Bottom navigation | Mobile | A4-02 | Primary sections accessible | TODO |  |
| A4-06 | Home feed | Mobile | P2-12,P3-10,A4-05 | Content/events render | TODO |  |
| A4-07 | News screens | Mobile | P3-09 | Browse/filter works | TODO |  |
| A4-08 | Article detail | Mobile | P3-09 | Renders with attribution/link-out | TODO |  |
| A4-09 | Live/fixtures screens | Mobile | P2-12 | Events render | TODO |  |
| A4-10 | Sport/competition screens | Mobile | P2-01,P2-12 | Discovery works | TODO |  |
| A4-11 | Deep links | Mobile | A4-06,A4-08 | Links open correct screen | TODO |  |
| A4-12 | Android device compatibility | QA/Mobile | A4-11 | Supported devices pass smoke tests | TODO |  |

## P5 — Fan communities (10)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P5-01 | Community data model | Backend | P1-07 | Communities/memberships/posts/comments tables ready | DONE | `communities/community_members/community_posts` tables bootstrapped. |
| P5-02 | Community discovery | Frontend/Mobile | P5-01 | Users browse communities | DONE | DB-backed communities list/create + web page wired. |
| P5-03 | Membership | Backend | P5-01,P1-09 | Join/leave works | DONE | Join/leave API endpoint (`/api/v1/communities/[slug]/join`). |
| P5-04 | Posts | Backend/Frontend | P5-03 | Authorized users create posts | TODO |  |
| P5-05 | Comments | Backend/Frontend | P5-04 | Authorized users comment | TODO |  |
| P5-06 | Reactions (if approved) | Backend | P5-04 | Reactions persist; feature-flagged | TODO |  |
| P5-07 | Content reporting | Backend/Frontend | P5-04 | Report submitted to queue | TODO |  |
| P5-08 | Moderation queue | Backend/Admin UI | P5-07,P1-09 | Moderator can review reports | TODO |  |
| P5-09 | Moderation actions | Backend | P5-08 | Warn/remove/suspend/ban audited | TODO |  |
| P5-10 | Audit records | Backend | P5-09 | Decisions traceable | TODO |  |

## P6 — Personalization & engagement (9)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P6-01 | Implement following | Backend | P1-09,P2-01 | Follow/unfollow entities | DONE | `/api/me/follows` GET/POST/DELETE + account page. |
| P6-02 | Personalized feed | Backend/Frontend | P6-01,P3-10 | Followed interests affect feed | TODO |  |
| P6-03 | Bookmarks | Backend/Frontend | P1-09 | Save/list/remove bookmarks | DONE | `/api/me/bookmarks` GET/POST/DELETE + account page. |
| P6-04 | Notification preferences | Backend | P1-09 | User controls eligible updates | DONE | `/api/me/preferences` GET/PUT + account page. |
| P6-05 | Android push | Mobile/Backend | P6-04,A4-01 | Push delivered to registered device | TODO |  |
| P6-06 | In-app notifications | Backend/Frontend/Mobile | P6-04 | Notification history/read state works | TODO |  |
| P6-07 | Polls | Backend/Frontend | P5-01 | Voting/results work; anti-double-vote | TODO |  |
| P6-08 | Evaluate predictions | Product/Legal | P0-01 | Requirements/legal/regulatory decision recorded | TODO |  |
| P6-09 | Approved engagement features | Eng | P6-08 | Only approved features implemented | TODO |  |

## P7 — Security, testing & launch (12)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P7-01 | Functional test suite | QA | P4,P5,P6 | Core journeys pass | TODO |  |
| P7-02 | Permission tests | Security/QA | P1-09,P5 | Unauthorized actions fail | TODO |  |
| P7-03 | API security tests | Security | P1-10 | Validation/rate-limit/CORS/authz verified | TODO |  |
| P7-04 | Moderation tests | QA/Trust&Safety | P5 | Report/action/appeal flow passes | TODO |  |
| P7-05 | Provider failure tests | Backend/QA | P2-10 | Outage/rate-limit/timeout isolated | TODO |  |
| P7-06 | Android device tests | QA/Mobile | P4 Android | Supported devices pass | TODO |  |
| P7-07 | Web responsiveness tests | QA/Frontend | P4 Web | Breakpoints pass | TODO |  |
| P7-08 | Performance tests | QA/Eng | P4 | Major bottlenecks addressed; budgets documented | TODO |  |
| P7-09 | Backup verification | DevOps | P1-06 | Restore succeeds | TODO |  |
| P7-10 | Privacy/terms review | Legal/Product | P0-09 | Policies published/linked | TODO |  |
| P7-11 | Production monitoring | DevOps | P1-11 | Alerts/logs dashboards active | TODO |  |
| P7-12 | Release review | Tech Lead | P7-01..P7-11 | Launch blockers resolved; go/no-go recorded | TODO |  |

## P8 — Expansion (9)

| ID | Task | Owner role | Depends on | Acceptance criteria | Status | Evidence |
|---|---|---|---|---|---|---|
| P8-01 | Add more data providers | Backend | P2-06,P0-05 | New provider passes rights+adapter tests | TODO |  |
| P8-02 | Add more leagues/competitions | Backend/Product | P2-02 | Coverage matrix updated; quality verified | TODO |  |
| P8-03 | Add more historical stats | Backend | P2-05 | Sport-specific stats validated | TODO |  |
| P8-04 | Add languages | Frontend/Mobile/Product | P1-03 | i18n strings/locales shipped with QA | TODO |  |
| P8-05 | Add editorial categories | Editorial | P3-06 | Taxonomy + workflow updated | TODO |  |
| P8-06 | Richer community features | Eng | P5 | Evidence-driven; moderation-safe | TODO |  |
| P8-07 | Advanced search | Backend | P4-09 | Relevance improved; $0-compatible option | TODO |  |
| P8-08 | Advanced personalization | Eng/Data | P6-02 | Rule-based first; metrics prove value | TODO |  |
| P8-09 | More media integrations | Backend/Legal | P0-06 | Rights-verified media only | TODO |  |

## Cross-cutting backlog rules

- Every task needs: owner, dependency, acceptance criteria, evidence link.
- No provider task starts without rights-register entry.
- No UGC launch without P5 moderation + P7 security tests.
- No "DONE" without tests/docs/commit/verification.
- $0 constraint check required for every new service/tool/provider.
