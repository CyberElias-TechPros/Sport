# Sporteefied — Phase 0 Product Requirements Document (PRD)

> Status: **Draft (Phase 0 baseline)**  
> Date: 2026-12-13  
> Source: `README.md` (Sporteefied Product Specification & Execution Roadmap) + `docs/plan-understanding.md`  
> Rule: Do not invent requirements. Items not confirmed in the README are listed as **Open Decisions** and must not be implemented as assumptions.

## 1. Document purpose

This PRD defines the product scope, users, workflows, permissions, exclusions, and acceptance criteria for Sporteefied so Phase 1+ implementation can proceed without guessing. It is an implementation-governing document, not marketing copy.

## 2. Product summary

- **Name:** Sporteefied (fixed)
- **Tagline:** Every Sport. Every Story. Every Fan.
- **Positioning:** A global, multi-sport digital media and fan-community platform.
- **Core proposition:** A fan should be able to follow the sports they care about, discover what is happening across other sports, understand the stories behind events, and participate in communities with other fans.
- **Not:** a news-only site, a scores-only app, or a social network alone.

### Confirmed decisions

| Decision | Confirmed direction |
|---|---|
| Product name | Sporteefied |
| Tagline | Every Sport. Every Story. Every Fan. |
| Audience | Global |
| Sports coverage | All sports (extensible taxonomy; not complete live data for every sport day 1) |
| Monetization | Free access |
| Platforms | Web + Android |
| Development status | New project |
| Product category | Sports media and community platform |

## 3. Product decisions and remaining open items

| ID | Decision | Why it matters | Default for Phase 0 planning (not a product decision) |
|---|---|---|---|
| OD-01 | Advertising permitted? | Ad tech, privacy disclosures, UX, policy | Plan no ad dependency; keep layout/policy extensible |
| OD-02 | Registration required to read content? | Auth boundaries, SEO/indexing, growth | **DECIDED (2026-12-13):** guest browse public content; optional account for protected features; local self-service signup enabled |
| OD-03 | Registration methods (email/password, OAuth, etc.) | Identity integration, security, cost | **DECIDED (2026-12-13):** email/password, email OTP/magic link, and configurable Supabase OAuth providers; phone/SMS excluded until a $0-compliant delivery option is verified |
| OD-04 | Can users publish independently or need approval? | Moderation load, legal risk, workflow | No independent publishing assumed; moderation-gated model to be defined |
| OD-05 | Private messaging / live chat / group conversations? | Realtime, privacy, abuse, cost | Out of scope until decided |
| OD-06 | Predictions: points/leaderboards/prizes? | Engagement design, legal/regulatory | Out of scope until decided |
| OD-07 | Launch languages/locales | i18n, editorial workflow, moderation | Architecture must be localization-ready; launch locales TBD |
| OD-08 | Which sports-data providers/publishers are legally usable? | Rights, reliability, $0 viability | No provider enabled without rights verification (P0-05/06) |
| OD-09 | Live video/audio/streaming rights in scope? | Rights, infra cost, complexity | Out of scope; links/embeds only if rights permit |
| OD-10 | Editorial team at launch? | Content ops, workflow | CMS supports editorial roles; staffing TBD |
| OD-11 | Admin/moderation team staffing model? | Operations, SLA, tooling | Roles/tooling required; staffing TBD |
| OD-12 | Community publishing model details | UGC safety/legal | Define before P5; moderation required before open UGC |
| OD-13 | Video hosting approach | Storage/bandwidth/rights/cost | No self-hosted video assumed; free-tier limits apply |
| OD-14 | Launch sports/provider coverage | Realistic launch quality | “All sports” taxonomy from start; live-data coverage only where verified |
| OD-15 | Deployment environment | Hosting/cost/ops | $0-compatible path required; final selection in P0-10 |

## 4. Users, roles, and permissions

### 4.1 Role categories

| Role | Description | Core capabilities (high level) | Restrictions |
|---|---|---|---|
| Visitor | Unauthenticated user | Browse publicly available content | No private user data; no protected actions |
| Registered user | Authenticated fan | Manage profile, follow interests, participate where permitted | Can modify only own profile/content (subject to moderation) |
| Contributor | Approved content submitter (if enabled) | Submit/publish content per policy | No platform/security settings |
| Editor | Editorial staff | Create/edit/review/publish editorial content | No platform security settings by default |
| Moderator | Trust & safety staff | Review reports, enforce community rules | No unrestricted DB access |
| Administrator | Platform operator | Manage users, config, operations | Stronger auth; actions auditable |
| System service | Background worker/scheduler | Ingestion, sync, notifications, maintenance | Dedicated credentials; narrowly scoped permissions |

### 4.2 Permission principles

- Least privilege; server-side role validation on every protected operation.
- Visitors receive no unnecessary access to private user information.
- Registered users modify only their own profile/content, subject to moderation/policy.
- Editors do not automatically get platform security settings.
- Moderators get moderation tools, not unrestricted DB access.
- Administrators use stronger authentication and auditable actions.
- Background services use dedicated, narrowly scoped credentials.
- Web and Android use the same backend identities, roles, and business rules.

## 5. Scope

### 5.1 In scope (product capability direction)

| Capability | Requirement |
|---|---|
| News | Publish/discover sports-related stories |
| Scores | Display supported live and completed results |
| Fixtures | Display scheduled events |
| Competitions | Display competition details and standings |
| Teams | Team profiles and related information |
| Players | Player profiles and available statistics |
| Statistics | Sport-specific statistical information |
| Transfers | Transfer-related editorial coverage and structured data where available |
| Communities | Fan discussions and participation |
| Comments | User responses to permitted content |
| Polls | Community voting |
| Predictions | Optional engagement feature (requires OD-06) |
| Video | Display permitted video content or links (rights-constrained) |
| Search | Search across supported Sporteefied content |
| Notifications | Deliver relevant updates |
| Administration | Manage content, users, integrations, moderation |

### 5.2 Out of scope (unless later decided)

- Live video/audio streaming or rights-managed broadcasts (OD-09).
- Private messaging/live chat/group DMs (OD-05).
- Gambling/betting features; predictions with prizes/leaderboards until OD-06 resolved.
- Full-text republication of third-party articles or unlicensed image copying.
- Native provider-credential access from client apps.
- “All sports have complete live data at launch” (impossible/unsafe assumption).
- Paid infrastructure/services as a production requirement.

### 5.3 MVP boundary (Phase-gated)

Phase 0/1/2/3/4 deliver foundation + verifiable content/data surfaces. Communities (P5) launch only with moderation lifecycle. Personalization/engagement (P6) after core surfaces. No P8 expansion without evidence.

## 6. Core user journeys (initial)

| ID | Actor | Journey | Success criteria |
|---|---|---|---|
| J-01 | Visitor | Open Sporteefied home and read a sports story (link-out to original source when external) | Story displays headline/summary/attribution/timestamp; external link works |
| J-02 | Visitor/Registered | Browse live scores/fixtures and open event details | Event status/time/participants/score (if available) display; unavailable data labeled |
| J-03 | Visitor/Registered | Search for team/player/competition/article | Relevant results returned; empty state clear |
| J-04 | New user | Register/sign in and select sports interests (onboarding) | Account created; interests saved; feed reflects interests (when personalization enabled) |
| J-05 | Registered user | Follow a team/competition/player/sport | Follow saved; relevant content appears in personalized areas |
| J-06 | Registered user | Bookmark/save content and view later | Bookmark persists across web/Android for same account |
| J-07 | Registered user | Create a community post / comment (if enabled) | Content created only when permitted; moderation/rules enforced |
| J-08 | Registered user | Report inappropriate content | Report enters moderation queue with category/context |
| J-09 | Moderator | Review report and take action | Action recorded with audit trail; user/content state updated |
| J-10 | Editor | Create, review, publish, update article | Article versioned, attributed, visible on web+Android |
| J-11 | Admin | Manage provider config / ingestion health | Provider mapped; job status/errors visible; no secret leakage |
| J-12 | System service | Ingest provider/feed data on schedule | Data validated/mapped/deduped; provenance stored; failure isolated/retried |

## 7. Functional requirements

### 7.1 Web application

**Navigation (proposed):** Home, News, Live, Scores, Fixtures, Sports, Competitions, Teams, Players, Communities, Videos, Search, Profile. Final nav validated against actual content coverage.

**Pages (required capability):**

| Page | Functional requirements | Acceptance criteria |
|---|---|---|
| Homepage | Personalized or general feed, featured stories, live events, discovery | Loads with clear sections; empty states; no fabricated data |
| News | Article listings, categories, filters, pagination | Filters work; pagination/infinite load stable |
| Article | Headline, author, date, body, attribution, related content | External items show source + original link; no full-text scraping |
| Live | Current supported events and status indicators | Statuses labeled (scheduled/live/completed/postponed/cancelled) |
| Scores | Results and historical event info | Distinguish unavailable vs 0; timestamps shown |
| Fixtures | Upcoming events, date/competition filters | Timezone-aware display |
| Sport page | News/events/competitions for a sport | Sport exists even without live-data provider |
| Competition page | Overview, fixtures, results, standings, available stats | Standings only when available |
| Team page | Profile, events, results, news, squad where available | Provider-mapped entity; no duplicate team identity |
| Player page | Profile, stats, related stories where available | Sport-appropriate stat display |
| Search | Search articles/teams/players/competitions/community content | Scoped results; no private data leakage |
| Community | Discovery, posts, discussions, moderation controls | Gated by permissions/moderation state |
| User profile | Public profile, followed interests, permitted activity | Privacy-respecting; own-data edit only |
| Settings | Account, preferences, privacy, notification settings | Preferences persisted; deletion/request path available |
| Authentication | Registration, sign-in, recovery, sign-out | Secure sessions; rate-limited |
| Administration | Content, users, moderation, integrations, system health | RBAC + audit logs |

### 7.2 Android application

**Bottom nav (proposed):** Home, Live, Discover, Community, Profile.

**Screens (required capability):** Splash, Onboarding, Sign-in, Registration, Home, Live, Match details, News, Article details, Discover, Sport details, Competition details, Team details, Player details, Community, Create post, Notifications, Search, Profile, Settings.

**Mobile-specific requirements:**
- Push notifications (FCM) with permission requested at appropriate moment.
- Deep links to articles/matches/teams/communities.
- Share links to external apps.
- Android back-navigation support.
- Responsive across screen sizes.
- Graceful intermittent-connectivity handling.
- Secure local credential storage.
- Cached previously accessed screens where appropriate (resilience, not full offline).

### 7.3 Cross-platform parity

Same backend, content records, user identities, roles, and business rules. No separate accounts or inconsistent follows/preferences across platforms.

## 8. Content & data rules (non-negotiable)

### 8.1 Content classes

| Class | Allowed | Not allowed |
|---|---|---|
| External content | Permitted headlines, metadata, limited excerpts where allowed, attribution, link to original publisher | Full-text republication, unlicensed images/media copying |
| Sporteefied editorial | Original articles created/commissioned for platform | Publishing without rights/attribution for third-party material |
| User-generated content | Posts/comments/polls/permitted contributions | UGC without moderation/reporting controls at public launch |

### 8.2 Sports/data rules

- Extensible sports taxonomy; no hardcoded single-sport assumption.
- Shared event model + sport-specific extensions.
- External provider IDs are never primary IDs; use provider mappings.
- Store provenance, source timestamp, last_synced_at.
- Distinguish unavailable data from zero.
- Provider outages must not crash the app; stale/unavailable states must be explicit.

## 9. Non-functional requirements

| Category | Requirement |
|---|---|
| Security | Server-side authz/authn, RBAC, RLS/least privilege, no secrets in clients, rate limiting, audit logs |
| Privacy | Data minimization, retention/deletion path, privacy/terms, GDPR-aware baseline for global audience |
| Performance | Responsive UX; budgets set in P1/P7 after baseline; no invented SLA |
| Reliability | Provider failures isolated; retries/backoff; graceful degradation |
| Accessibility | WCAG AA baseline target, keyboard/screen-reader/focus/contrast |
| Localization | Localization-ready strings/dates/numbers/timezones/RTL-readiness |
| Observability | Structured logs, error tracking, ingestion/job health visibility |
| Cost | $0 production path; free-tier quota awareness; no paid required dependency |
| Maintainability | Typed contracts, migrations, tests, docs, ADRs |

## 10. Acceptance criteria (Phase 0 PRD gate)

- [ ] PRD includes confirmed decisions and all README open decisions (no silent assumptions).
- [ ] User roles/permissions and key journeys documented.
- [ ] Web + Android surface requirements documented.
- [ ] Content classes and link-out/snippet-only rule documented.
- [ ] Non-functional/cost/legal constraints documented.
- [ ] Scope exclusions documented.
- [ ] Document reviewed against README and marked draft for user confirmation.
