import json, os, textwrap
from datetime import date

data = json.load(open('/tmp/skill_repos.json'))

# Preserve our intended order
ORDER = [
    "agent-execution","product-management-discovery","legal-licensing-compliance",
    "sports-domain-data-modeling","content-editorial-ops","ux-information-architecture",
    "ui-design-system","frontend-nextjs-react-typescript","mobile-react-native-expo",
    "backend-api-typescript","database-postgres-supabase","data-ingestion-etl-integrations",
    "search-engineering","realtime-notifications-engagement","auth-identity-rbac",
    "security-engineering","privacy-compliance-engineering","trust-safety-moderation",
    "devops-sre-free-tier","observability-operations","qa-test-engineering",
    "performance-engineering","accessibility-i18n","seo-discoverability",
    "analytics-measurement","technical-writing-docs","project-release-management",
    "free-tier-cost-stewardship","media-asset-pipeline","ml-personalization-optional",
]

PHASES = {
    "agent-execution":"P0-P8 (all phases)",
    "product-management-discovery":"P0 (primary), all phases",
    "legal-licensing-compliance":"P0 (primary), P2/P3/P5/P7 ongoing",
    "sports-domain-data-modeling":"P0,P2 (primary), P8",
    "content-editorial-ops":"P0,P3 (primary), P5/P8",
    "ux-information-architecture":"P0,P4 (primary), P5/P6",
    "ui-design-system":"P1,P4 (primary), P5/P6",
    "frontend-nextjs-react-typescript":"P1,P4 (primary), P3/P5/P6/P7",
    "mobile-react-native-expo":"P1,P4 (primary), P5/P6/P7",
    "backend-api-typescript":"P1-P7 (core)",
    "database-postgres-supabase":"P1,P2,P3,P5 (core), all",
    "data-ingestion-etl-integrations":"P2 (primary), P3/P8",
    "search-engineering":"P3,P4 (primary), P8",
    "realtime-notifications-engagement":"P4,P6 (primary), P2/P5",
    "auth-identity-rbac":"P1 (primary), P5/P6/P7",
    "security-engineering":"P1,P7 (primary), all phases",
    "privacy-compliance-engineering":"P0,P1,P7 (primary), all phases",
    "trust-safety-moderation":"P0,P5 (primary), P7/P8",
    "devops-sre-free-tier":"P1 (primary), P2-P8",
    "observability-operations":"P1,P2,P7 (primary), all phases",
    "qa-test-engineering":"P1-P7 (continuous)",
    "performance-engineering":"P4,P7 (primary), all phases",
    "accessibility-i18n":"P4 (primary), P3/P5/P6/P7",
    "seo-discoverability":"P3,P4 (primary), P7/P8",
    "analytics-measurement":"P1,P6,P7 (primary), P8",
    "technical-writing-docs":"P0 (primary), all phases",
    "project-release-management":"P0 (primary), all phases",
    "free-tier-cost-stewardship":"P0 (primary), all phases (non-negotiable)",
    "media-asset-pipeline":"P3,P4 (primary), P8",
    "ml-personalization-optional":"P8 only (optional, evidence-driven)",
}

CHECKLISTS = {
    "agent-execution": [
        "Read README/spec and extract confirmed vs open vs brainstorm decisions before acting.",
        "Map work to the 0/106 roadmap task IDs; pick the next unblocked task.",
        "State acceptance criteria and verification steps before implementation.",
        "Prefer smallest safe change; avoid scope creep beyond the phase gate.",
        "Use $0-compatible tools/services only; document any cost/risk tradeoff.",
        "Never put secrets/tokens/PII in code, logs, or chat; use env vars/secret stores.",
        "After changes: run tests/lint/build relevant to scope; capture evidence.",
        "Commit with clear message; update docs/status notes; report what was verified vs not.",
    ],
    "product-management-discovery": [
        "Produce/maintain PRD: users, workflows, permissions, exclusions, acceptance criteria.",
        "Maintain open-decisions log (README undecideds) with owner, options, impact, due phase.",
        "Define per-sport coverage matrix (news/scores/fixtures/standings/stats: now/deferred/none).",
        "Map user journeys per role (visitor/registered/contributor/editor/moderator/admin/service).",
        "Slice MVP by phase gate; reject features that violate P0/P1/P2 prerequisites.",
        "Define acceptance criteria per task (testable, observable).",
        "Track 0/106 roadmap status with evidence links (commit/test/doc).",
        "Review scope against 'free to access' and no-monetization-dependency rule.",
    ],
    "legal-licensing-compliance": [
        "Create source rights/licence register per provider/feed (ToS URL, license, commercial-use, redistribution, images, attribution, rate limits, free-tier production limits, review date).",
        "Classify every content item: external (snippet+link) / Sporteefied editorial / UGC.",
        "Enforce snippet+link-only for external news; never store/reproduce full article bodies or unlicensed images.",
        "Verify production-use rights before enabling any provider (block TheSportsDB-as-free-publishing, NewsAPI/GNews free-prod restrictions unless licensed).",
        "Draft/publish Terms, Privacy Policy, Community Rules, About/Publisher contact, attribution page before public launch.",
        "Implement copyright notice/takedown workflow and report handling.",
        "Confirm Google Play News policy requirements before Android release.",
        "Document GDPR-aware data handling (lawful basis, minimization, retention, deletion/export, DPA/subprocessors).",
        "Keep an audit trail for rights decisions and source changes.",
    ],
    "sports-domain-data-modeling": [
        "Define extensible sports taxonomy (sport/category/discipline) — no hardcoded football-only assumptions.",
        "Design shared event model + sport_specific_event_data extensions (football/tennis/cricket/motorsport/etc.).",
        "Model participants as flexible entities (team/player/pair/entrant) per event.",
        "Define status model (scheduled/live/completed/postponed/cancelled) with source timestamp/provenance.",
        "Distinguish unavailable data from zero values in schema and UI contracts.",
        "Model competitions/seasons/rounds/stages/standings with sport-aware tie-break support.",
        "Create provider-mapping table (provider, external_id -> internal_id, entity_type, last_synced).",
        "Never use external provider IDs as primary keys; enforce unique mapping constraints.",
        "Validate schema against at least 3 sports with different scoring models before P2 sign-off.",
    ],
    "content-editorial-ops": [
        "Define editorial workflow states: draft -> in_review -> scheduled -> published -> updated -> archived.",
        "Store article versions/history and editor attribution.",
        "Require source attribution + canonical/original link for every external-content record.",
        "Implement dedupe for syndicated headlines (canonical URL/hash/title-similarity).",
        "Define taxonomy: sport, competition, team, player, topic tags; keep consistent slugs.",
        "Enforce rights check before media upload/use (licensed/owned/linked-only).",
        "Separate editorial CMS permissions (contributor/editor/admin) per RBAC.",
        "Publish correction/update policy and timestamp visible 'updated at'.",
    ],
    "ux-information-architecture": [
        "Produce screen map for web + Android (all README-listed screens) with navigation links.",
        "Define primary nav (web top/side) and Android bottom nav (Home/Live/Discover/Community/Profile) consistency rules.",
        "Map user flows: onboarding->follow, browse->read(link-out), live->match detail, search->entity, post/comment/report, moderator review.",
        "Specify loading/empty/error/unavailable/offline-degraded states for every screen.",
        "Design trust signals: source name, timestamp, timezone, live/final badge, data provenance/last-updated.",
        "Ensure guest-browsing boundary is clear once decided (open decision).",
        "Validate IA against 'all sports' extensibility (no football-only hierarchy).",
        "Run accessibility and mobile-readability checks on wireframes.",
    ],
    "ui-design-system": [
        "Define design tokens (color, type, spacing, radius, elevation, motion) for dark-first + light theme.",
        "Set accessible contrast and focus-visible standards (WCAG AA baseline).",
        "Build reusable components: news/featured/live-score cards, status badges, tables/standings, team/player cards, stat panels, post/comment/poll, notifications, search/filters, skeletons, empty/error states.",
        "Design data-dense scoreboards readable on small screens (no horizontal trap).",
        "Create Sporteefied brand assets (wordmark/logo/icon) with free/open tools; document usage.",
        "Document component usage/props/states in Storybook or equivalent.",
        "Ensure no misleading 'LIVE' indicators or fabricated stats placeholders.",
        "Verify responsive breakpoints (mobile/tablet/desktop) and Android-native feel.",
    ],
    "frontend-nextjs-react-typescript": [
        "Initialize Next.js (App Router) + TypeScript strict + Tailwind; $0 deploy target (Vercel/Cloudflare Pages).",
        "Implement shared typed API client/contracts (packages/types, packages/api-client).",
        "Build SEO-friendly public pages (article/event/team/competition) with metadata/canonical/sitemap.",
        "Implement feeds/lists with pagination or incremental loading and proper cache policy.",
        "Handle loading/empty/error/unavailable states per component.",
        "Use next/image or optimized images only for permitted/licensed assets; prefer source links.",
        "Add auth-aware UI (guest vs signed-in) without leaking protected data.",
        "Meet Core Web Vitals budgets; run Lighthouse in CI.",
    ],
    "mobile-react-native-expo": [
        "Initialize Expo + TypeScript app; configure EAS build (free tier) and Android package.",
        "Implement bottom nav (Home/Live/Discover/Community/Profile) and deep links.",
        "Use secure token storage; handle auth/session expiry cleanly.",
        "Implement push notifications (FCM) with permission requested at appropriate moment and user prefs.",
        "Build offline-resilient cached screens for previously viewed content (resilience, not full offline).",
        "Handle intermittent connectivity, retries, and stale-data indicators.",
        "Test Android back behavior, screen sizes, and accessibility (TalkBack/labels).",
        "Prepare Play Store compliance: News app declaration, contact/about, attribution/link-out, UGC moderation if enabled.",
    ],
    "backend-api-typescript": [
        "Create versioned API (/api/v1) with typed request/response schemas and validation.",
        "Centralize business rules in backend; no provider secrets/keys in clients.",
        "Enforce authn/authz (RBAC + ownership) server-side on every protected operation.",
        "Implement pagination/filtering/sorting and consistent error model (safe messages).",
        "Add rate limiting and abuse controls (auth, posting, comments, reports).",
        "Implement idempotency for ingestion/webhook-like flows and audit logs for sensitive actions.",
        "Expose health/readiness endpoints and structured logs.",
        "Contract-test API against web and Android clients.",
    ],
    "database-postgres-supabase": [
        "Model domains: identity, sports, events/stats, editorial, community, personalization, ops.",
        "Implement shared event model + sport_specific_event_data (no sport-specific schema dead-end).",
        "Enforce external-ID-never-primary rule via provider_mappings (unique provider+external_id+entity_type).",
        "Add FKs, unique constraints, indexes for hot paths (feeds, lookups, mappings, dedupe).",
        "Enable RLS/least-privilege policies; separate service-role from anon/authenticated access.",
        "Store provenance (provider, fetched_at, last_synced_at) and consistent UTC timestamps.",
        "Use migrations for all schema changes; test rollback/forward in staging.",
        "Define retention/soft-delete policy (no hard delete of historical/editorial records without policy).",
    ],
    "data-ingestion-etl-integrations": [
        "Build provider adapter interface (getSports/getCompetitions/getEvents/getEventDetails or source-specific equivalent).",
        "Implement RSS/Atom + JSON API fetchers with conditional GET/ETag/Last-Modified caching.",
        "Normalize -> validate -> map IDs -> dedupe -> upsert -> record provenance/sync time.",
        "Respect robots/ToS/rate limits; backoff/retry with jitter; circuit-breaker per provider.",
        "Isolate provider failures (no app crash); log errors and expose ingestion health.",
        "Schedule via free cron (GitHub Actions/Cloudflare Workers/Vercel/Supabase functions) within quotas.",
        "Deduplicate news by canonical URL/hash/title similarity across sources.",
        "Keep source rights/licence check as a precondition before enabling a connector.",
    ],
    "search-engineering": [
        "Start with Postgres FTS ($0) for articles, teams, players, competitions, communities.",
        "Design indexes and ranking (recency + relevance + entity type) with filters.",
        "Define search API contract (query, filters, pagination, highlights) shared by web+Android.",
        "Handle empty/typo/ambiguous queries gracefully ('no results' UX, suggestions later).",
        "Keep PII out of public search indexes; enforce visibility/RBAC rules.",
        "Measure query latency and index size within free-tier DB limits.",
        "Plan optional migration path to Meilisearch/Typesense (self-hosted/free) only if needed.",
    ],
    "realtime-notifications-engagement": [
        "Define event types (score update, article publish, comment/reply, moderation action) and user preferences/opt-outs.",
        "Implement in-app notifications store + read/unread state.",
        "Integrate FCM push for Android; handle token lifecycle and invalidation.",
        "Use Supabase Realtime or polling fallback for live scores/community where feasible within limits.",
        "Implement deep links to exact entity screens (article/match/team/community/post).",
        "Add follows/bookmarks/polls with server-side validation and anti-abuse limits.",
        "Gate predictions behind product/legal decision (open decision).",
        "Respect quiet hours/rate limits to avoid notification spam.",
    ],
    "auth-identity-rbac": [
        "Implement signup/sign-in/recovery/email verification/session refresh/logout.",
        "Model roles: visitor, registered, contributor, editor, moderator, admin, system_service.",
        "Enforce RBAC/ownership server-side on every protected endpoint and DB policy.",
        "Store tokens securely (httpOnly cookies on web where appropriate; secure storage on mobile).",
        "Add rate limits/lockout protections for auth endpoints; audit admin actions.",
        "Support account lifecycle: profile update, deletion request/export basics (privacy).",
        "Handle session revocation and password/credential reset safely.",
        "Test unauthorized/forbidden paths (IDOR/BOLA) for each role.",
    ],
    "security-engineering": [
        "Threat model core flows: auth, UGC, ingestion, admin, provider secrets, file uploads.",
        "Enforce secure defaults: parameterized queries, input validation, output encoding, CSRF/CORS/CSP/secure headers.",
        "Keep provider secrets server-side only; rotate and store in env/secret manager.",
        "Add rate limiting/abuse detection on auth/post/comment/report endpoints.",
        "Test RLS/policies and authorization (IDOR/BOLA/privilege escalation).",
        "Scan dependencies and secrets in CI (free tools: Dependabot/npm audit/pip-audit/gitleaks).",
        "Audit log admin/moderation/security-sensitive actions.",
        "Verify backup restore and incident response runbook before launch.",
    ],
    "privacy-compliance-engineering": [
        "Create data map: what PII is collected, why, where stored, who can access, retention period.",
        "Collect minimum data; avoid exposing private user activity.",
        "Implement consent/notice flows where required; publish privacy policy/terms.",
        "Support account deletion and basic data export; define retention windows.",
        "Minimize PII in logs/analytics; anonymize/aggregate where possible.",
        "Review third-party processors (Supabase/Vercel/Firebase/Sentry/etc.) and document DPAs/terms.",
        "Apply GDPR-aware baseline for global audience (access/erasure/correction principles).",
        "Gate analytics/notifications behind user preferences.",
    ],
    "trust-safety-moderation": [
        "Define community rules (harassment, threats, hate, spam/scams, impersonation, illegal content, copyright, doxxing, manipulated content, disruption).",
        "Implement report -> queue -> review -> action/close -> record+notify workflow.",
        "Build moderator tools: queues/categories, content view/context, remove/restrict, warn/suspend/ban, notes, history.",
        "Add anti-abuse: rate limits, duplicate/spam detection, suspicious-action limits.",
        "Require moderation before open UGC participation at launch.",
        "Support appeals/review requests and auditable decisions.",
        "Use automated assist only with human review for context-sensitive cases.",
        "Expose clear user-facing enforcement notices and policy links.",
    ],
    "devops-sre-free-tier": [
        "Select $0 stack: Vercel/Cloudflare Pages (web), Supabase/Neon (DB), Workers/GH Actions cron (ingestion), FCM (push), Expo EAS free (builds).",
        "Configure dev/staging/prod envs and secrets (never committed).",
        "Set CI (GitHub Actions): lint, typecheck, tests, build, migration checks.",
        "Automate deploys (web) and build pipelines (Android) with rollback path.",
        "Configure DNS/HTTPS/CDN/caching headers on free tier.",
        "Implement DB migration deploy + backup/restore procedure.",
        "Document quotas/limits per service and alert thresholds; define fallbacks.",
    ],
    "observability-operations": [
        "Implement structured logs with correlation/request IDs (no PII/secrets).",
        "Set up error tracking (Sentry free tier) for web/mobile/backend/workers.",
        "Track ingestion job health: success/fail/retry/lag, last sync, provider status/freshness.",
        "Create dashboards/alerts for error spikes, job failures, quota exhaustion, stale data.",
        "Write runbooks: provider outage, bad feed/schema drift, DB quota, auth incident.",
        "Monitor uptime/latency within free-tier tooling (no invented SLA).",
        "Add audit-log review for admin/moderation actions.",
    ],
    "qa-test-engineering": [
        "Define test strategy per phase (unit/integration/contract/E2E/security/UI/device/perf/resilience/moderation).",
        "Automate lint/typecheck/unit/integration in CI (GitHub Actions free).",
        "Create provider fixtures/mocks for deterministic ingestion/adapter tests.",
        "Cover critical E2E journeys: read, register/follow, live event, search, post/comment, report/moderate, editor publish visible on web+Android.",
        "Run permission tests (unauth/role/ownership/IDOR) for protected endpoints.",
        "Test web responsiveness and Android device matrix.",
        "Test provider failure/timeout/rate-limit scenarios (app must not crash).",
        "Gate release on acceptance criteria + passing tests + documented evidence.",
    ],
    "performance-engineering": [
        "Set budgets: Core Web Vitals (web), app startup/list scroll (Android), API p95 latency, DB query limits.",
        "Optimize web: SSR/ISR/caching, code splitting, image/font optimization, avoid N+1 client fetches.",
        "Optimize mobile: FlatList virtualization, image caching, memoization, minimal re-renders.",
        "Optimize backend/DB: indexes, query plans, pagination, avoid N+1, connection pooling within free tier.",
        "Cache aggregated feeds/scores to protect provider rate limits and DB/egress quotas.",
        "Make ingestion efficient: conditional fetch, batching, dedupe before write.",
        "Load-test critical read endpoints/jobs at expected free-tier scale.",
        "Monitor regressions in CI (Lighthouse/ bundle size / query timing).",
    ],
    "accessibility-i18n": [
        "Apply semantic HTML/native accessibility roles/labels for all interactive components.",
        "Ensure keyboard navigation, focus order/visible focus, and screen-reader support (TalkBack/VoiceOver).",
        "Meet WCAG AA contrast for dark and light themes, including score/status colors.",
        "Make tables/scoreboards accessible (headers, captions, mobile alternatives).",
        "Externalize strings; support date/number/timezone/currency formatting per locale.",
        "Design RTL-ready layouts and avoid hardcoded directional styles.",
        "Test with axe/Lighthouse/manual keyboard/screen reader.",
        "Handle loading/empty/error states with accessible announcements.",
    ],
    "seo-discoverability": [
        "Make public pages crawlable (articles, sports, competitions, teams, players, events where appropriate).",
        "Implement metadata, Open Graph/Twitter cards, canonicals, sitemap, robots.txt.",
        "Use structured data where appropriate (Article/SportsEvent/Organization) without fake data.",
        "Ensure clean slugs, internal linking, and pagination/indexation rules.",
        "Preserve source attribution and outbound canonical/link to original publisher.",
        "Optimize Core Web Vitals and mobile usability (ranking signals).",
        "Avoid duplicate/thin pages from syndicated/external content; use noindex where needed.",
        "Validate in Search Console/Bing tools post-deploy (free).",
    ],
    "analytics-measurement": [
        "Define privacy-minimal event taxonomy (page view, article read, follow, search, alert opt-in, engagement).",
        "Use free/self-hosted analytics (Plausible/Umami/Matomo/PostHog free tier) within constraints.",
        "Avoid PII in events; anonymize IPs; respect consent/preferences.",
        "Track funnel: visit -> read -> register -> follow -> return/notify.",
        "Measure ingestion freshness and content coverage alongside product metrics.",
        "Create basic dashboards for DAU/WAU, top sports, source performance, errors (ops).",
        "Document metric definitions and owners.",
        "Review data retention and access controls for analytics.",
    ],
    "technical-writing-docs": [
        "Maintain Phase 0 docs: PRD, provider evaluation matrix, DB/API spec, UI/UX spec, engineering backlog.",
        "Write ADRs for key decisions (stack, provider model, event schema, auth, deployment).",
        "Document API contracts (OpenAPI or typed docs) and schema/migrations.",
        "Create runbooks: deploy, rollback, ingestion failure, provider outage, moderation incident.",
        "Publish user policies: Terms, Privacy, Community Rules, About/Attribution/Contact.",
        "Keep README/setup docs current for local dev and free-tier deployment.",
        "Record open decisions and resolutions with dates/evidence.",
        "Define doc ownership/review cadence.",
    ],
    "project-release-management": [
        "Map P0-P8 phases to GitHub milestones/issues with task IDs and dependencies.",
        "Use branch/PR workflow; require CI checks before merge.",
        "Define release process for web deploy and Android build (EAS) with versioning/changelog.",
        "Maintain risk/decision log and weekly status (done/blocked/next).",
        "Enforce Definition of Done (impl, acceptance, tests, docs, verified, committed).",
        "Triage bugs by severity and user impact; track regressions.",
        "Keep scope aligned to phase gates; defer P8 items until evidence-driven.",
        "Record evidence links for completed tasks (PR, test run, doc, deploy).",
    ],
    "free-tier-cost-stewardship": [
        "Maintain a $0 budget sheet: each service, free limit, current usage, alert threshold, fallback.",
        "Choose providers with production-legal free terms; reject 'dev/test only' for launch use.",
        "Minimize calls/egress: caching, conditional GET, dedupe, pagination, batched writes.",
        "Set cron frequencies within quotas; backoff on errors to avoid runaway usage.",
        "Monitor DB/storage/bandwidth/function minutes/build minutes monthly.",
        "Design graceful degradation when a quota/provider limit is hit (stale-but-labeled data).",
        "Avoid paid dependencies (managed search/ML/paid APIs) unless replaced by free alternative.",
        "Re-evaluate provider costs/terms before each phase launch.",
    ],
    "media-asset-pipeline": [
        "Define media rights policy: only licensed/owned/permitted assets; prefer source links/thumbnails when allowed.",
        "Never copy unlicensed publisher images/article bodies into Sporteefied storage.",
        "Optimize images (size/format/responsive) within free-tier bandwidth/storage.",
        "Use safe upload validation (type/size/malware scan where possible) for UGC/editorial uploads.",
        "Store media in S3-compatible/Supabase storage with access controls.",
        "Serve via CDN/caching headers; generate responsive variants where needed.",
        "Track storage usage against free-tier limits; purge orphaned/unused assets per policy.",
        "Provide alt text/captions and attribution metadata for media.",
    ],
    "ml-personalization-optional": [
        "Do not start ML before P6/P8 evidence; use rule-based personalization first (follows/recency/sport).",
        "Define success metric and privacy constraints before any model work.",
        "Only use $0-viable/open-source models/tools; no paid ML API dependency.",
        "For moderation assist, keep human review mandatory for context-sensitive actions.",
        "Evaluate bias/fairness and false positives/negatives on representative sports content.",
        "Log model decisions for audit/debug; provide fallback to rules when unavailable.",
        "Keep training/inference within free compute/storage limits (or defer).",
        "Document model/data sources, licenses, and retention.",
    ],
}

os.makedirs('/home/user/Sport/skills', exist_ok=True)
os.makedirs('/home/user/Sport/docs', exist_ok=True)

# master catalog md
lines = []
lines.append("# Sporteefied — Skills Catalog (Top 10 GitHub Repos per Skill)")
lines.append("")
lines.append(f"> Generated: {date.today().isoformat()}  ")
lines.append("> Purpose: top GitHub repositories/resources for each AI/agent skill needed to build Sporteefied from scratch to production on a $0 budget.  ")
lines.append("> Note: stars/descriptions are a snapshot from GitHub search at generation time; verify license/fitness before use.")
lines.append("")
lines.append("## Index")
for slug in ORDER:
    s = data[slug]
    lines.append(f"- [{s['id']} — {s['name']}](#{slug})")
lines.append("")

for slug in ORDER:
    s = data[slug]
    phase = PHASES.get(slug, "")
    lines.append(f"## {slug}")
    lines.append("")
    lines.append(f"**ID:** {s['id']}  ")
    lines.append(f"**Name:** {s['name']}  ")
    lines.append(f"**Phase:** {phase}  ")
    lines.append(f"**Description:** {s['description']}  ")
    lines.append(f"**Sporteefied relevance:** {s['sporteefied_relevance']}")
    lines.append("")
    lines.append("| # | Repo | Stars | Lang | License | Updated | Why relevant |")
    lines.append("|---:|---|---:|---|---|---|---|")
    for i, r in enumerate(s['repos'], 1):
        desc = (r.get('description') or '').replace('|','/').replace('\n',' ')
        lic = r.get('license') or ''
        lang = r.get('language') or ''
        upd = r.get('updated_at') or ''
        lines.append(f"| {i} | [{r['full_name']}]({r['html_url']}) | {r['stars']} | {lang} | {lic} | {upd} | {desc} |")
    lines.append("")

open('/home/user/Sport/docs/skills-catalog.md','w').write('\n'.join(lines))

# machine-readable catalog
catalog = {"generated": str(date.today()), "project": "Sporteefied", "constraint": "totally free to implement ($0) where possible", "skills": []}
for slug in ORDER:
    s = data[slug]
    catalog['skills'].append({
        "id": s['id'], "slug": slug, "name": s['name'], "phase": PHASES.get(slug,''),
        "description": s['description'], "sporteefied_relevance": s['sporteefied_relevance'],
        "repos": s['repos'],
    })
open('/home/user/Sport/skills/catalog.json','w').write(json.dumps(catalog, indent=2))

# per-skill SKILL.md
for slug in ORDER:
    s = data[slug]
    phase = PHASES.get(slug, "")
    checklist = CHECKLISTS.get(slug, [])
    d = []
    d.append(f"# Skill: {s['name']}")
    d.append("")
    d.append(f"- **ID:** {s['id']}")
    d.append(f"- **Slug:** `{slug}`")
    d.append(f"- **Phase:** {phase}")
    d.append(f"- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).")
    d.append("")
    d.append("## Purpose")
    d.append(s['description'])
    d.append("")
    d.append("## Sporteefied application")
    d.append(s['sporteefied_relevance'])
    d.append("")
    d.append("## Free-tier / $0 constraints")
    d.append("- Prefer open-source, self-hostable, or free-tier tools with documented limits.")
    d.append("- No secrets in frontend/client code. No paid API dependency for production-critical path.")
    d.append("- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).")
    d.append("- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.")
    d.append("- Document limits + fallback when a free ceiling is reached.")
    d.append("")
    d.append("## Checklist")
    for item in checklist:
        d.append(f"- [ ] {item}")
    d.append("")
    d.append("## Top 10 reference repos (GitHub)")
    d.append("")
    d.append("| # | Repo | Stars | License | Why relevant |")
    d.append("|---:|---|---:|---|---|")
    for i, r in enumerate(s['repos'], 1):
        desc = (r.get('description') or '').replace('|','/').replace('\n',' ')
        lic = r.get('license') or ''
        d.append(f"| {i} | [{r['full_name']}]({r['html_url']}) | {r['stars']} | {lic} | {desc} |")
    d.append("")
    d.append("## How to use in this project")
    d.append("- Use this skill when the current task matches its phase/scope.")
    d.append("- Copy relevant checklist items into the task/PR description and check them off with evidence.")
    d.append("- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.")
    d.append("- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.")
    d.append("")
    d.append("## Source")
    d.append("- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).")
    d.append("- Repo list snapshot generated from GitHub search on " + str(date.today()) + ".")
    os.makedirs(f'/home/user/Sport/skills/{slug}', exist_ok=True)
    open(f'/home/user/Sport/skills/{slug}/SKILL.md','w').write('\n'.join(d))

# index
idx = []
idx.append("# Sporteefied — Imported Skills Index")
idx.append("")
idx.append("This folder contains the AI-agent skills needed to implement Sporteefied from scratch to production on a **$0** budget.")
idx.append("")
idx.append("## How to use")
idx.append("- Start with `docs/plan-understanding.md` and `docs/ai-skills-required.md`.")
idx.append("- For each task, open the matching skill folder and follow its checklist.")
idx.append("- Use `docs/skills-catalog.md` / `skills/catalog.json` for the top reference repos per skill.")
idx.append("- Only mark work done with evidence (tests/acceptance/docs/commit) per README Definition of Done.")
idx.append("")
idx.append("## Skills")
idx.append("")
idx.append("| ID | Skill | Phase | Folder |")
idx.append("|---|---|---|---|")
for slug in ORDER:
    s=data[slug]
    idx.append(f"| {s['id']} | {s['name']} | {PHASES.get(slug,'')} | [`skills/{slug}/SKILL.md`](./{slug}/SKILL.md) |")
idx.append("")
open('/home/user/Sport/skills/README.md','w').write('\n'.join(idx))

print('ok')
print('catalog md lines', len(lines))
print('skills', len(ORDER))
