import json, os, time, urllib.request, urllib.parse, sys

TOKEN = os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN')
# try to read from gh
if not TOKEN:
    import subprocess
    r = subprocess.run(['gh','auth','token'], capture_output=True, text=True)
    TOKEN = r.stdout.strip()

HEADERS = {'Authorization': f'token {TOKEN}', 'Accept': 'application/vnd.github+json', 'User-Agent': 'sporteefied-skill-finder'}

SKILLS = [
    {
        "id": "A",
        "slug": "agent-execution",
        "name": "AI Agent Execution & Workflow",
        "description": "Agentic planning, decomposition, tool use, debugging, verification, and safe autonomous execution for building software end-to-end.",
        "sporteefied_relevance": "Drive Phase 0-8 execution: read README/specs, decompose 0/106 tasks, use git/shell/CI, make $0-constrained decisions, verify with evidence, never leak secrets.",
        "queries": ["AI coding agent skills framework", "autonomous coding agent workflow tools"],
    },
    {
        "id": "B1",
        "slug": "product-management-discovery",
        "name": "Product Management & Discovery",
        "description": "PRDs, user journeys, scope/MVP slicing, acceptance criteria, roadmap/backlog management.",
        "sporteefied_relevance": "Phase 0 PRD, user flows, coverage matrix, open-decision log, phased 0/106 backlog with acceptance gates.",
        "queries": ["product requirements document template open source", "product management PRD user stories open source"],
    },
    {
        "id": "B2",
        "slug": "legal-licensing-compliance",
        "name": "Legal, Licensing, Copyright & Policy Compliance",
        "description": "Content rights, API/data licensing, copyright-safe aggregation, privacy/GDPR, app-store policies, ToS.",
        "sporteefied_relevance": "Snippet+link-only news, source rights/licence register, provider ToS checks (TheSportsDB/NewsAPI/GNews limits), Google Play News policy, privacy/terms for global audience.",
        "queries": ["open source license compliance tools", "privacy policy GDPR open source generator"],
    },
    {
        "id": "B3",
        "slug": "sports-domain-data-modeling",
        "name": "Sports Domain & Multi-Sport Data Modeling",
        "description": "Sports taxonomies, competition structures, sport-specific scoring/stats semantics, entity disambiguation.",
        "sporteefied_relevance": "Extensible multi-sport taxonomy; shared event model + sport-specific extensions (football goals/cards, tennis sets/games, cricket innings/wickets); provider-independent IDs/mappings.",
        "queries": ["sports data API open source football basketball", "open source sports stats data model"],
    },
    {
        "id": "B4",
        "slug": "content-editorial-ops",
        "name": "Content Strategy & Editorial Operations",
        "description": "Editorial workflows, attribution/provenance, taxonomy/tagging, syndication dedupe, publishing governance.",
        "sporteefied_relevance": "Draft->review->publish->update with version history; source attribution and canonical link-out; dedupe syndicated headlines across 100+ sources.",
        "queries": ["headless CMS editorial workflow open source", "news aggregator deduplication open source"],
    },
    {
        "id": "C1",
        "slug": "ux-information-architecture",
        "name": "UX Research & Information Architecture",
        "description": "IA, user flows, navigation patterns, state design (loading/empty/error/offline), trust/clarity UX.",
        "sporteefied_relevance": "Dense multi-sport IA (home/live/scores/fixtures/sports/competitions/teams/players/communities/search/profile); mobile bottom nav + responsive web; clear live-vs-final, timestamps, attribution.",
        "queries": ["ux design system information architecture open source", "user flow mapping open source tool"],
    },
    {
        "id": "C2",
        "slug": "ui-design-system",
        "name": "UI/Visual Design & Design System",
        "description": "Design tokens, theming, accessible component systems, data-dense sports UI patterns.",
        "sporteefied_relevance": "Dark-first/light theme Sporteefied brand; reusable score/news/table/stat/community components; readable data-dense mobile scoreboards; accessible contrast.",
        "queries": ["design system react tailwind components open source", "tailwindcss component library open source"],
    },
    {
        "id": "D1",
        "slug": "frontend-nextjs-react-typescript",
        "name": "Frontend Web (Next.js/React/TypeScript)",
        "description": "Next.js App Router, SSR/ISR, TypeScript strict UI, accessible/responsive components, web performance.",
        "sporteefied_relevance": "Sporteefied web app: SEO-friendly public pages, feeds, article/event/community pages, shared types/contracts, $0 deploy on Vercel/Cloudflare.",
        "queries": ["nextjs typescript starter production open source", "nextjs news app open source"],
    },
    {
        "id": "D2",
        "slug": "mobile-react-native-expo",
        "name": "Android/Mobile (React Native/Expo/TypeScript)",
        "description": "Expo app architecture, navigation, deep links, secure storage, push notifications, offline resilience, Play Store release.",
        "sporteefied_relevance": "Sporteefied Android app with bottom nav, deep links, FCM push, cached screens, EAS free-tier builds, Play Store News policy compliance.",
        "queries": ["react native expo starter typescript open source", "expo react native production app template"],
    },
    {
        "id": "D3",
        "slug": "backend-api-typescript",
        "name": "Backend/API Engineering (TypeScript)",
        "description": "Versioned APIs, validation, authz, rate limiting, idempotency, business-rule centralization, audit logging.",
        "sporteefied_relevance": "Sporteefied backend owns business logic; clients never call providers directly; stable /api/v1 contracts for web+Android; RBAC + safe errors.",
        "queries": ["typescript backend API boilerplate open source", "nodejs typescript API clean architecture open source"],
    },
    {
        "id": "D4",
        "slug": "database-postgres-supabase",
        "name": "Database & Data Architecture (PostgreSQL/Supabase)",
        "description": "Relational modeling, migrations, RLS, indexing, provider-mapping/dedup, flexible sport-specific extensions.",
        "sporteefied_relevance": "Authoritative Postgres schema for sports/events/editorial/community/ops; external IDs never primary; shared event model + sport_specific_event_data; RLS/least privilege.",
        "queries": ["supabase postgres starter open source", "postgresql schema migrations best practices open source"],
    },
    {
        "id": "D5",
        "slug": "data-ingestion-etl-integrations",
        "name": "Data Ingestion / ETL / Integrations",
        "description": "RSS/API adapters, normalization, dedupe, scheduling, retries/backoff, provenance, rate-limit compliance.",
        "sporteefied_relevance": "Ingest 100+ RSS/APIs via adapters -> validate/map/dedupe/upsert/provenance; cron on free infra; provider outages isolated; respect quotas/ToS.",
        "queries": ["rss feed aggregator open source self hosted", "data ingestion pipeline open source typescript"],
    },
    {
        "id": "D6",
        "slug": "search-engineering",
        "name": "Search Engineering",
        "description": "Full-text search, indexing, ranking, filters, typo tolerance; Postgres FTS and lightweight search engines.",
        "sporteefied_relevance": "Search articles/teams/players/competitions/communities; Postgres FTS initially ($0), optional Meilisearch/Typesense later.",
        "queries": ["postgres full text search open source", "meilisearch search engine open source"],
    },
    {
        "id": "D7",
        "slug": "realtime-notifications-engagement",
        "name": "Realtime, Notifications & Engagement",
        "description": "Realtime updates, push/in-app notifications, deep links, preference/opt-out management, engagement mechanics.",
        "sporteefied_relevance": "Live score/community updates (Realtime/polling fallback), FCM push + in-app notification history, deep links, follows/bookmarks/polls.",
        "queries": ["push notifications open source firebase react native", "realtime websocket notifications open source"],
    },
    {
        "id": "D8",
        "slug": "auth-identity-rbac",
        "name": "Auth, Identity & RBAC",
        "description": "Authentication, sessions, RBAC/ownership enforcement, account lifecycle, secure token handling.",
        "sporteefied_relevance": "Supabase Auth or equivalent; visitor/user/contributor/editor/moderator/admin/service roles; server-side permission checks; secure web/mobile token storage.",
        "queries": ["authentication rbac open source typescript", "supabase auth nextjs example open source"],
    },
    {
        "id": "E1",
        "slug": "security-engineering",
        "name": "Security Engineering",
        "description": "Threat modeling, secure defaults, AppSec testing, secrets/dependency hygiene, audit logging.",
        "sporteefied_relevance": "Protect auth/UGC/admin/provider secrets; prevent IDOR/XSS/CSRF/SSRF/injection/upload abuse; RLS/policy tests; rate limits; no secrets in frontend/logs.",
        "queries": ["owasp application security checklist open source", "web security testing tools open source"],
    },
    {
        "id": "E2",
        "slug": "privacy-compliance-engineering",
        "name": "Privacy Engineering & Compliance",
        "description": "Data minimization, consent/notice, retention/deletion, PII handling, jurisdiction-aware privacy controls.",
        "sporteefied_relevance": "Global audience (GDPR-aware baseline), privacy policy/terms, account deletion/export basics, minimal analytics, no exposing private activity.",
        "queries": ["gdpr privacy compliance open source tools", "privacy by design open source"],
    },
    {
        "id": "E3",
        "slug": "trust-safety-moderation",
        "name": "Trust & Safety / Moderation Systems",
        "description": "Reporting workflows, moderation queues/actions, anti-spam/abuse controls, auditability, automated assist with human review.",
        "sporteefied_relevance": "UGC reports -> queue -> review -> action/close -> record+notify; moderation before open participation; anti-spam/rate limits; auditable decisions.",
        "queries": ["content moderation open source platform", "trust and safety moderation tools open source"],
    },
    {
        "id": "F1",
        "slug": "devops-sre-free-tier",
        "name": "DevOps / SRE / Infrastructure (Free Tier)",
        "description": "CI/CD, deployment, env/secrets, DNS/HTTPS/CDN, backups/rollbacks, capacity within free tiers.",
        "sporteefied_relevance": "$0 deploy: Vercel/Cloudflare Pages + Supabase/Neon + Workers/GitHub Actions cron + FCM + Expo EAS; staging/prod; migrations; rollback; quota awareness.",
        "queries": ["self hosted free tier deployment platform open source", "github actions ci cd templates open source"],
    },
    {
        "id": "F2",
        "slug": "observability-operations",
        "name": "Observability & Operations",
        "description": "Structured logs, error tracking, metrics/alerts, job health, runbooks, incident response.",
        "sporteefied_relevance": "Monitor ingestion jobs/provider freshness/failures, Sentry errors, quota exhaustion; runbooks for provider outage/bad feed/schema drift.",
        "queries": ["observability open source logs metrics traces", "sentry alternative open source error tracking"],
    },
    {
        "id": "F3",
        "slug": "qa-test-engineering",
        "name": "QA & Test Engineering",
        "description": "Test strategy/automation across unit-integration-contract-E2E-security-UI-device-performance-resilience.",
        "sporteefied_relevance": "Phase-gated acceptance; provider mocks/fixtures; E2E journeys (read/follow/live/search/post/report/moderate/publish); Android/web responsive tests.",
        "queries": ["playwright end to end testing open source", "testing strategy automation open source"],
    },
    {
        "id": "F4",
        "slug": "performance-engineering",
        "name": "Performance Engineering",
        "description": "Web/mobile/API/DB performance, caching, bundle/list virtualization, quota-protective efficiency.",
        "sporteefied_relevance": "Core Web Vitals, image/font optimization, RN list perf, DB indexes/query plans, caching to protect free-tier quotas and rate limits.",
        "queries": ["web performance optimization tools open source", "lighthouse performance audit open source"],
    },
    {
        "id": "F5",
        "slug": "accessibility-i18n",
        "name": "Accessibility & Internationalization",
        "description": "WCAG semantics/keyboard/contrast/screen-reader, localization-ready dates/numbers/timezones/RTL.",
        "sporteefied_relevance": "Global audience; accessible sports data tables/scoreboards/nav; localization-ready even if launch language undecided.",
        "queries": ["web accessibility testing tools open source", "i18n localization react nextjs open source"],
    },
    {
        "id": "F6",
        "slug": "seo-discoverability",
        "name": "SEO & Web Discoverability",
        "description": "Technical SEO, metadata/structured data, sitemaps/canonicals, crawlable content, performance signals.",
        "sporteefied_relevance": "Public article/event/team pages indexable; link-out attribution preserved; $0 organic discovery channel for free product.",
        "queries": ["nextjs seo open source tools", "technical seo audit open source"],
    },
    {
        "id": "F7",
        "slug": "analytics-measurement",
        "name": "Analytics & Measurement (Privacy-Conscious, Free)",
        "description": "Event taxonomy, privacy-minimal product analytics, dashboards, experimentation basics.",
        "sporteefied_relevance": "Track reads/follows/searches/alerts/engagement with minimal data; free/self-hosted analytics; no privacy/cost violations.",
        "queries": ["privacy friendly web analytics open source", "product analytics self hosted open source"],
    },
    {
        "id": "G1",
        "slug": "technical-writing-docs",
        "name": "Technical Writing & Documentation",
        "description": "PRDs/specs, architecture/API/schema docs, runbooks, policies, contributor docs, ADRs.",
        "sporteefied_relevance": "Phase 0 PRD/provider matrix/DB-API spec/backlog; source rights register; terms/privacy/community rules/about-attribution; runbooks.",
        "queries": ["documentation site generator open source", "architecture decision record tools open source"],
    },
    {
        "id": "G2",
        "slug": "project-release-management",
        "name": "Project/Release Management & OSS Workflow",
        "description": "GitHub workflow, issue/milestone tracking, PR/CI discipline, release/versioning/changelog.",
        "sporteefied_relevance": "Map P0-P8 to milestones/issues; branch/PR/CI; release web deploys and Android builds; keep risk/decision log explicit.",
        "queries": ["project management open source github", "release management changelog automation open source"],
    },
    {
        "id": "G3",
        "slug": "free-tier-cost-stewardship",
        "name": "Free-Tier / Cost Stewardship (FinOps for $0)",
        "description": "Map components to free plans/limits/fallbacks; quota budgeting; caching to minimize calls; graceful degradation.",
        "sporteefied_relevance": "Non-negotiable for Sporteefied: $0 infra, license-compliant sources, stay within DB/egress/invocation/build/rate limits; fallbacks when limits hit.",
        "queries": ["free tier cloud services developer tools list", "self hosted alternatives saas open source"],
    },
    {
        "id": "G4",
        "slug": "media-asset-pipeline",
        "name": "Media/Asset Pipeline",
        "description": "Rights-safe image handling, optimization, responsive delivery, storage/CDN within free limits.",
        "sporteefied_relevance": "Only use images/thumbnails when permitted; prefer source links; optimize/transform; respect storage/bandwidth limits; no unlicensed copying.",
        "queries": ["image optimization pipeline open source", "nextjs image optimization self hosted open source"],
    },
    {
        "id": "G5",
        "slug": "ml-personalization-optional",
        "name": "ML/Personalization & Automation (Optional, Phase-later)",
        "description": "Rule-based/ML ranking, recommendations, spam/toxicity assist — only when justified and $0-viable.",
        "sporteefied_relevance": "README: advanced personalization/expansion later; automated moderation assist with human review. Rule-based first; no paid ML dependency.",
        "queries": ["recommendation engine open source lightweight", "content moderation machine learning open source"],
    },
]

def search(query, per_page=10):
    url = 'https://api.github.com/search/repositories?' + urllib.parse.urlencode({
        'q': query,
        'sort': 'stars',
        'order': 'desc',
        'per_page': per_page,
    })
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode())
            return data.get('items', []), data.get('total_count', 0)
    except Exception as e:
        return [], f"ERROR: {e}"

def repo_summary(item):
    return {
        "full_name": item.get("full_name"),
        "html_url": item.get("html_url"),
        "description": (item.get("description") or "").strip(),
        "stars": item.get("stargazers_count", 0),
        "language": item.get("language"),
        "topics": item.get("topics", [])[:8],
        "updated_at": (item.get("updated_at") or "")[:10],
        "license": (item.get("license") or {}).get("spdx_id"),
    }

results = {}
for i, skill in enumerate(SKILLS):
    print(f"[{i+1}/{len(SKILLS)}] {skill['slug']}...", file=sys.stderr)
    seen = set()
    repos = []
    for q in skill['queries']:
        items, total = search(q, per_page=10)
        for it in items:
            fn = it.get('full_name')
            if fn and fn not in seen:
                seen.add(fn)
                repos.append(repo_summary(it))
        time.sleep(2)  # respect search rate limit
    # sort by stars desc and keep top 10
    repos.sort(key=lambda r: r.get('stars', 0), reverse=True)
    skill_out = dict(skill)
    skill_out['repos'] = repos[:10]
    skill_out['total_candidates'] = len(repos)
    results[skill['slug']] = skill_out
    # write incrementally
    with open('/tmp/skill_repos.json', 'w') as f:
        json.dump(results, f, indent=2)
    print(f"  -> {len(skill_out['repos'])} repos", file=sys.stderr)

with open('/tmp/skill_repos.json', 'w') as f:
    json.dump(results, f, indent=2)
print('DONE', len(results), file=sys.stderr)
