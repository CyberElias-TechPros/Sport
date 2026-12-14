# Sporteefied — Plan Understanding (from README)

> Source of truth: `README.md` (142 KB, repo root). This document summarizes the plan as written there.
> Repo state at time of writing: only `README.md` + `.git` on branch `arena/827748f3-sport` (branched from `main` @ `5c1dcfea`). No application code yet.

## 1. What the README contains

The README is a mix of:
1. **Research / source material** — large lists of free/keyless sports APIs, free-tier APIs, RSS feeds (100+ potential sources), GitHub repos/tools, and legal/reposting caveats.
2. **An early MVP blueprint** — "Sporteefied" as a Next.js PWA + Supabase/Postgres + Cloudflare Worker cron ingestion + Android TWA (Bubblewrap), with a shared-backend/cached-feed model.
3. **The formal plan (baseline):** **“Sporteefied — Product Specification & Execution Roadmap”** (Phase 0 baseline, v1.0, 2026-12-13). This is the actual plan to execute against. The notes below follow it.

The README also notes a Phase 0 baseline Word document was "created" in the conversation context and a companion Excel workbook was not created (data analysis unavailable) — **those artifacts are not present in this repository**; only the README is.

## 2. Product identity & confirmed decisions

- **Name:** Sporteefied (preserved). 
- **Tagline:** “Every Sport. Every Story. Every Fan.” (also: “Where sports fans belong.”)
- **Proposition:** a global, multi-sport digital media + fan-community platform — not just a news site, live-score app, or social network, but one connected experience. *“A fan should be able to follow the sports they care about, discover what is happening across other sports, understand the stories behind events, and participate in communities with other fans.”*
- **Category:** Sports media and community platform.

| Decision | Confirmed direction |
|---|---|
| Product name | Sporteefied |
| Tagline | Every Sport. Every Story. Every Fan. |
| Audience | Global |
| Sports coverage | All sports |
| Monetization | Free (access) |
| Platforms | Web and Android |
| Development status | New project |
| Product category | Sports media and community platform |

## 3. Explicitly NOT decided (must remain open)

These must not be silently turned into requirements:
- Whether advertising will be permitted.
- Whether registration is required to read content.
- Whether users can publish independently or need approval.
- Whether private messaging, live chat and group conversations are required.
- Whether predictions involve points, leaderboards or prizes.
- Which languages are required at launch.
- Which sports data providers and publishers may legally supply content.
- Whether live video, audio commentary or streaming rights are in scope.
- Whether the platform will launch with an editorial team.
- Whether there will be a dedicated administration team and its staffing model.
- Guest browsing (proposed, not confirmed), registration methods, community publishing model, video hosting, launch-sports provider coverage, deployment environment.

**Free monetization interpretation:** free to access. Whether this also means no ads/sponsorships/other revenue is not confirmed. The architecture must not depend on any monetization method.

## 4. Product vision & scope

### 4.1 Pillars (direction; not all required in first release)
1. **Sports media** — news, articles, match reports, features, interviews, transfers, analysis, editorial coverage.
2. **Live sports & data** — fixtures, live scores where available, results, tables/standings, player statistics, match information.
3. **Fan communities** — sport/team/event-specific discussions, comments, polls, fan participation.
4. **Personalization** — followed sports/teams/players/competitions/topics; personalized feed.
5. **Multimedia & discovery** — video links, permitted highlights, images, interviews, content discovery.
6. **Engagement** — notifications, polls, quizzes, predictions, community participation.

### 4.2 “All sports” rule (critical)
- “All sports” = a broad, **extensible** sports taxonomy — **not** a promise of complete live data for every sport on day one.
- The system must support an extensible catalogue (team, bat-and-ball, racket, motorsport, combat, athletics, aquatic, winter, individual, mind, other disciplines).
- **A sport must be able to exist in the system even if no live-data provider currently supports it.** Editorial content and community features must not depend on the existence of a live-score API.

### 4.3 Capability scope
News, scores, fixtures, competitions, teams, players, statistics, transfers (editorial + structured where available), communities, comments, polls, predictions (optional, needs definition), video (permitted/links), search, notifications, administration.

### 4.4 User/role categories (permission categories, not headcount)
Visitor, Registered user, Contributor, Editor, Moderator, Administrator, System service. Principles: least privilege; server-side role validation; moderators without unrestricted DB access; admins with stronger auth + auditable actions; background services with dedicated narrowly-scoped credentials; visitors get no unnecessary access to private user data.

## 5. Platform requirements

### 5.1 Web (public destination + desktop)
- **Proposed nav:** Home, News, Live, Scores, Fixtures, Sports, Competitions, Teams, Players, Communities, Videos, Search, Profile (validate against actual content coverage).
- **Pages:** Homepage, News, Article, Live, Scores, Fixtures, Sport, Competition, Team, Player, Search, Community, User profile, Settings, Authentication, Administration.
- **Functional:** editorial (consistent format, featured/chronological, categories/tags/authors/related, scheduling/draft states, source attribution + original publisher links, pagination/incremental loading); sports data (status scheduled/live/completed/postponed/cancelled where supplied; sport-specific scoring/stats formats; timestamps+provider provenance; distinguish unavailable vs zero; standings only when available); community (create/edit/delete permitted posts, comments, reactions if enabled, report, moderation status, no unauthorized access to private/restricted content); personalization (follow/unfollow, bookmark/save, notification prefs, personalized feed from interests).
- **Quality:** responsive (mobile/tablet/desktop), SEO-friendly public pages, accessible keyboard/contrast, optimized images, clear loading/empty/unavailable/error states, timezone support, consistent date/number/event formatting, localization-ready.

### 5.2 Android (same core capabilities, native advantages)
- **Proposed bottom nav:** Home, Live, Discover, Community, Profile.
- **Screens:** Splash, Onboarding, Sign-in, Registration, Home, Live, Match details, News, Article details, Discover, Sport details, Competition details, Team details, Player details, Community, Create post, Notifications, Search, Profile, Settings.
- **Mobile-specific:** push notifications, deep links, share, Android back navigation, varied screen sizes, intermittent connectivity handling, secure local credential storage, cached previously-accessed screens where appropriate, notification permission requested at an appropriate point (not at first launch). Offline = resilience feature, not full-offline promise.
- **Platform parity:** same backend, content records, user identities, and business rules. No separate accounts or inconsistent follow preferences across platforms.

## 6. Recommended technical architecture (proposed, not deployed)

### 6.1 Stack (proposed)
| Layer | Proposed technology | Reason |
|---|---|---|
| Web | Next.js + React + TypeScript | Responsive web app + public content pages |
| Android | React Native + Expo + TypeScript | Shared language, faster cross-platform dev |
| Backend API | TypeScript service layer | Central business logic & integration control |
| Database | PostgreSQL | Relational data, strong consistency |
| Authentication | Supabase Auth or equivalent | Managed account infrastructure |
| Realtime | Supabase Realtime or equivalent | Event/community updates |
| File storage | S3-compatible object storage | User uploads & approved media |
| Background processing | Worker + scheduled jobs | Data ingestion & notifications |
| Push notifications | Firebase Cloud Messaging | Android push delivery |
| Search | PostgreSQL initially | Search without another dependency |
| Advanced search | Meilisearch or Typesense | Possible future scaling |
| Monitoring | Sentry and structured logs | Error & operational visibility |
| Analytics | Privacy-conscious event analytics | Product usage measurement |

### 6.2 Core architectural decision
**The backend must own the platform's business logic.** Web and Android must **never** communicate directly with sports-data providers using secret API credentials.

Flow: `Sporteefied Web / Android -> Sporteefied Backend/API (auth, business rules, permissions, API contracts) -> PostgreSQL / Storage / Background workers / Realtime-Push -> External providers & content sources`. This keeps the platform independent of any one provider.

### 6.3 Principles
Provider-independent data models; one authoritative Sporteefied DB; shared API contracts between web and Android; background processing for ingestion; explicit source attribution & licensing records; RBAC; auditable admin/moderation actions; versioned APIs & migration-safe DB changes; centralized error handling/observability; modular structure that can grow without rewrite.

### 6.4 Suggested project structure
```text
sporteefied/
├── apps/
│   ├── web/
│   └── android/
├── services/
│   ├── api/
│   ├── ingestion/
│   ├── notifications/
│   └── moderation/
├── packages/
│   ├── types/
│   ├── validation/
│   ├── api-client/
│   ├── business-logic/
│   ├── design-tokens/
│   └── config/
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── policies/
├── infrastructure/
│   ├── deployment/
│   ├── monitoring/
│   └── scripts/
└── documentation/
    ├── product/
    ├── architecture/
    ├── api/
    ├── security/
    └── operations/
```
Shared packages = platform-neutral. Native Android UI and web-specific UI remain separate.

> **Note (from earlier brainstorming in README):** a lighter MVP path was also sketched (Next.js PWA + Supabase + Cloudflare Worker cron + Android TWA via Bubblewrap). The formal Phase 0 spec above is the baseline; TWA vs. React Native/Expo is an architecture choice to confirm.

## 7. Database design (proposed)

**Central rule:** do not assume all sports share one structure (football goals/cards vs tennis sets/games vs cricket innings/wickets). Use a **shared event model with sport-specific extensions**.

### 7.1 Domains
- **Identity/access:** users, user_profiles, user_roles, role_permissions, user_sessions, user_preferences.
- **Sports info:** sports, sport_categories, countries, competitions, seasons, teams, players, team_memberships, competition_participants.
- **Events/stats:** events, event_participants, event_status_history, event_scores, event_statistics, event_periods, standings, sport_specific_event_data.
- **Media/editorial:** articles, article_versions, authors, categories, tags, article_tags, media_assets, content_sources, source_licences, external_content_links.
- **Community:** communities, community_memberships, posts, comments, reactions, polls, poll_options, poll_votes, content_reports, moderation_actions.
- **Personalization:** user_follows, bookmarks, notification_preferences, user_interests.
- **Operations:** providers, provider_credentials, provider_mappings, ingestion_jobs, ingestion_logs, audit_logs, notifications, device_tokens.

### 7.2 Key integrity rules
- **External IDs are never primary IDs.** Every imported external entity maps to an internal Sporteefied entity (prevents duplicates across providers).
- Unique constraints for provider mappings; FKs for core relationships; indexes for frequent queries.
- Consistent timestamps; provider provenance; last-synced tracking.
- Migrations for schema changes; no deleting historical/editorial records without explicit retention policy; change records for critical data.

## 8. Integrations & content/legal strategy (core constraint)

### 8.1 Principles
- Select sources that legally and reliably satisfy actual product requirements (not “connect the most APIs”).
- Before connecting any provider, document: supported sports/countries/competitions, historical/live availability, update frequency, rate limits, free-tier restrictions, commercial-use/redistribution/display rights, image/media rights, attribution, rate-limit behaviour, reliability, data quality, ToS/licence version, cost beyond free limits.
- A public GitHub repo is not automatically licensed for commercial redistribution. An API described as free may prohibit commercial use or public display.

### 8.2 Content classes (must be distinguished)
1. **External content** — permitted headlines, metadata, limited excerpts where allowed, attribution, and links to original publishers.
2. **Sporteefied editorial content** — original articles written or commissioned for the platform.
3. **User-generated content** — community posts, comments, polls, other permitted contributions.

A news API returning an article does **not** automatically grant permission to reproduce the article, its images, or its full text.

### 8.3 Provider adapter pattern
Common internal interface (e.g., `getSports/getCompetitions/getEvents/getEventDetails`) -> provider adapter translates to Sporteefied model -> ingestion service fetches/validates/maps external IDs/normalizes/dedupes/updates/stores provenance+sync time/logs failures+retries. Enables provider replacement without rebuilding UI.

### 8.4 Important provider findings (from README)
- TheSportsDB free access is for development/testing; publishing an app requires an appropriate paid plan.
- OpenLigaDB provides ODbL-licensed dataset (commercial use with attribution) but coverage and API reliability need consideration.
- Cricsheet provides historical cricket datasets under specified open-data licences.
- NewsAPI and GNews impose restrictions on their free tiers for production/commercial use.

### 8.5 Legal/reposting rule (repeated throughout README)
- Headlines/summaries/attribution/link-back are generally safe when permitted.
- **Full article bodies and images are restricted** (commercial license usually required). Never scrape/repost full bodies.
- Use snippet+link model; cache on backend (cron fetch -> store in DB -> serve app from cache), never call provider APIs directly from clients.

## 9. UI/UX, security, moderation, admin

- **UI/UX:** premium sports destination (not generic). Dark-first proposal with light option (branding/colours/logo/typography still need approval). Reusable components (nav, selectors, news/featured/live-score cards, status indicators, tables, team/player cards, stats panels, post/comment/poll, notifications, search/filters, skeletons, empty/error/unavailable states). Homepage prioritizes important stories, relevant live/upcoming events, followed interests, trending discussions, latest news, discovery — must not assume football always leads. No misleading live indicators; no fabricated stats/empty placeholders presented as real data; every screen has loading/empty/error/success states.
- **Security/privacy:** secure auth (verification/recovery/sessions), server-side role validation, strong admin protection, auth rate limits, session revocation; DB least-privilege + RLS where supported, no secrets in frontend, parameterized queries, input validation, migration reviews; API authn/authz/validation/rate limiting/abuse detection/safe errors/CORS/secrets mgmt; privacy (data minimization, settings, retention rules, deletion process, no exposing private activity, document 3rd-party sharing, privacy policy appropriate to operating jurisdictions incl. GDPR where applicable). Pre-launch verification across auth/authz/DB-perms/API/upload/deps/secrets/backup-restore/abuse-rate-limit/admin-access.
- **Moderation (required from first public UGC release):** published rules (harassment, threats, hate, spam/scams, impersonation, illegal content, copyright infringement, doxxing, manipulated/deceptive content, disruption) — final policy reviewed before UGC enabled. Workflow: report -> queue -> review -> close or action -> record+notify. Tooling: report queues/categories, review, remove/restrict, warn/suspend/ban, appeals/review, moderator notes, action history, audit trails. Automated moderation assists but is not the sole mechanism. Anti-abuse: rate limits, duplicate/spam detection, verification controls, escalation, audit logs.
- **Administration:** dashboard, editorial, content, sports, events, providers, ingestion, users, moderation, notifications, audit logs, settings — role-protected and audited.

## 10. API, quality, testing

- **API:** stable, versioned, documented contracts (illustrative `/api/v1/...` for sports/news/events/competitions/teams/players/standings/search/communities/posts/comments/reports/notifications/follows). All protected operations verify auth+permissions server-side.
- **Quality:** feature-complete = tested against expected behaviour (auth, extensible catalogue, validated/mapped provider data, correct attribution, search, personalization, community, moderation, notifications, web responsive, Android device-compatible, unauthorized access rejected, provider failures don’t crash app, logs/alerts expose failures). No invented uptime/latency SLA before infra/traffic assumptions are known.
- **Testing:** unit, integration, contract, E2E, security, UI, device, performance, resilience, moderation — integrated into every phase. Critical E2E journeys include: visitor reads story; register+select interests; follow team+see relevant content; open event; search player/competition; create post/comment; report content; moderator acts; editor publishes article visible on both platforms.

## 11. Phased roadmap & status

### Sequence
- **Phase 0 — Discovery & verification:** requirements, provider rights, technical baseline. Gate: no critical decision depends on an unverified API/licence/assumption/deployment constraint.
- **Phase 1 — Engineering foundation:** monorepo, TS, lint/tests, DB+migrations, auth, RBAC, versioned API, logging, dev/staging deploy. Gate: web & Android can talk to backend and auth against same user system.
- **Phase 2 — Sports data infrastructure:** extensible sports taxonomy/events (shared + sport-specific extensions), provider adapter + first approved provider + mapping + scheduled ingestion + retry/provenance + event APIs. Gate: at least one legally approved source works end-to-end; more providers addable without event-model redesign.
- **Phase 3 — Media & editorial:** article model, editorial roles, draft/review/publish/versioning, taxonomy, attribution, media, news APIs/home feeds.
- **Phase 4 — Core applications:** web (W4-01..W4-10) + Android (A4-01..A4-12) core browsing/discovery. Gate: same core content browsable from web and Android.
- **Phase 5 — Fan communities:** community model, discovery, membership, posts, comments, reactions (if approved), reporting, moderation queue/actions, audit records. Gate: participation + working moderation lifecycle.
- **Phase 6 — Personalization & engagement:** follows, personalized feed, bookmarks, notification prefs, Android push, in-app notifications, polls; predictions only after requirements/legal implications established.
- **Phase 7 — Security, testing & launch:** functional/permission/API-security/moderation/provider-failure/device/responsive/performance tests, backup verification, privacy+terms, production monitoring, release review.
- **Phase 8 — Expansion:** evidence-driven (more providers/leagues/stats/languages/editorial/community/search/personalization/Android/media). Do not add integrations just to add them.

### Baseline status
**0 / 106 tasks complete** (P0 0/10, P1 0/12, P2 0/12, P3 0/10, P4 0/22, P5 0/10, P6 0/9, P7 0/12, P8 0/9). No task complete without evidence. README tracker is illustrative/interactive-only, not a persisted project-management system.

### Definition of done (every task)
Implementation exists; acceptance criteria pass; relevant automated tests pass; errors/edge cases considered; docs updated where necessary; dependencies/integration behaviour verified; change committed to version control.

## 12. Risks & immediate next step

### Major risks + controls
| Risk | Control |
|---|---|
| Unlicensed news content | Source rights register and link-first publishing |
| Sports API restrictions | Licence checks before integration |
| Inconsistent sports models | Shared event model with sport-specific extensions |
| Provider outages | Adapters, caching and retry logic |
| Duplicate entities | Provider mappings and deduplication |
| Community abuse | Reporting and moderation before open participation |
| Excessive feature scope | Phased delivery and acceptance gates |
| Poor mobile performance | Device testing and performance monitoring |
| Weak access controls | Role-based authorization and security testing |
| Unclear free-service economics | Budget and provider cost review before launch |

### Recommended immediate execution order (Phase 0, before building screens)
1. **Sporteefied Product Requirements Document** — formal features/users/workflows/permissions/exclusions/acceptance criteria.
2. **Sports & content provider evaluation matrix** — verified sources/endpoints/coverage/rate limits/costs/licensing restrictions.
3. **Database & API technical specification** — entities/relationships/migrations/API contracts/provider-mapping strategy.
4. **Web & Android UI/UX specification** — screen-by-screen layouts/flows/components/responsive behaviour.
5. **Implementation-ready engineering backlog** — granular tasks, dependencies, acceptance tests, integration requirements, status tracking.

### Final direction
Build Sporteefied as a global, multi-sport media & community platform with its own content/identity/data/community infrastructure. Keep it **independent of any one provider/publisher**. Make sports and communities **extensible from the beginning**. **Build and verify foundations before broad coverage.** Next concrete step: Phase 0 — turn the spec into an implementation-ready PRD, provider verification matrix, database blueprint, and engineering backlog (without pretending unverified integrations or unfinished features already exist).
