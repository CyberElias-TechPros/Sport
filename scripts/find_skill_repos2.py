import json, os, time, urllib.request, urllib.parse, sys, subprocess

TOKEN = subprocess.run(['gh','auth','token'], capture_output=True, text=True).stdout.strip()
HEADERS = {'Authorization': f'token {TOKEN}', 'Accept': 'application/vnd.github+json', 'User-Agent': 'sporteefied-skill-finder'}

def search(query, per_page=10):
    url = 'https://api.github.com/search/repositories?' + urllib.parse.urlencode({
        'q': query, 'sort': 'stars', 'order': 'desc', 'per_page': per_page,
    })
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode())
            return data.get('items', [])
    except Exception as e:
        print(f"  ERROR {e}", file=sys.stderr)
        return []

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

data = json.load(open('/tmp/skill_repos.json'))

MISSING = [
    {
        "id": "F5",
        "slug": "accessibility-i18n",
        "name": "Accessibility & Internationalization",
        "description": "WCAG semantics/keyboard/contrast/screen-reader, localization-ready dates/numbers/timezones/RTL.",
        "sporteefied_relevance": "Global audience; accessible sports data tables/scoreboards/nav; localization-ready even if launch language undecided.",
        "queries": ["react accessibility a11y testing open source", "next-intl i18n localization library"],
    },
    {
        "id": "F6",
        "slug": "seo-discoverability",
        "name": "SEO & Web Discoverability",
        "description": "Technical SEO, metadata/structured data, sitemaps/canonicals, crawlable content, performance signals.",
        "sporteefied_relevance": "Public article/event/team pages indexable; link-out attribution preserved; $0 organic discovery channel for free product.",
        "queries": ["next-seo nextjs seo library", "seo tools open source site audit"],
    },
    {
        "id": "F7",
        "slug": "analytics-measurement",
        "name": "Analytics & Measurement (Privacy-Conscious, Free)",
        "description": "Event taxonomy, privacy-minimal product analytics, dashboards, experimentation basics.",
        "sporteefied_relevance": "Track reads/follows/searches/alerts/engagement with minimal data; free/self-hosted analytics; no privacy/cost violations.",
        "queries": ["plausible analytics self hosted privacy", "umami web analytics open source"],
    },
    {
        "id": "G1",
        "slug": "technical-writing-docs",
        "name": "Technical Writing & Documentation",
        "description": "PRDs/specs, architecture/API/schema docs, runbooks, policies, contributor docs, ADRs.",
        "sporteefied_relevance": "Phase 0 PRD/provider matrix/DB-API spec/backlog; source rights register; terms/privacy/community rules/about-attribution; runbooks.",
        "queries": ["docusaurus documentation generator", "adr architecture decision records tool"],
    },
    {
        "id": "G2",
        "slug": "project-release-management",
        "name": "Project/Release Management & OSS Workflow",
        "description": "GitHub workflow, issue/milestone tracking, PR/CI discipline, release/versioning/changelog.",
        "sporteefied_relevance": "Map P0-P8 to milestones/issues; branch/PR/CI; release web deploys and Android builds; keep risk/decision log explicit.",
        "queries": ["semantic release changelog automation", "linear alternative project management open source"],
    },
    {
        "id": "G3",
        "slug": "free-tier-cost-stewardship",
        "name": "Free-Tier / Cost Stewardship (FinOps for $0)",
        "description": "Map components to free plans/limits/fallbacks; quota budgeting; caching to minimize calls; graceful degradation.",
        "sporteefied_relevance": "Non-negotiable for Sporteefied: $0 infra, license-compliant sources, stay within DB/egress/invocation/build/rate limits; fallbacks when limits hit.",
        "queries": ["awesome free for developers", "self hosted alternatives to SaaS open source"],
    },
    {
        "id": "G4",
        "slug": "media-asset-pipeline",
        "name": "Media/Asset Pipeline",
        "description": "Rights-safe image handling, optimization, responsive delivery, storage/CDN within free limits.",
        "sporteefied_relevance": "Only use images/thumbnails when permitted; prefer source links; optimize/transform; respect storage/bandwidth limits; no unlicensed copying.",
        "queries": ["image optimization sharp open source", "imgproxy image processing open source"],
    },
    {
        "id": "G5",
        "slug": "ml-personalization-optional",
        "name": "ML/Personalization & Automation (Optional, Phase-later)",
        "description": "Rule-based/ML ranking, recommendations, spam/toxicity assist — only when justified and $0-viable.",
        "sporteefied_relevance": "README: advanced personalization/expansion later; automated moderation assist with human review. Rule-based first; no paid ML dependency.",
        "queries": ["recommendation system open source python lightweight", "perspective api toxicity text moderation open source model"],
    },
]

TOPUPS = {
    "product-management-discovery": ["open source roadmap product management tool", "linear project management alternative open source stars"],
    "sports-domain-data-modeling": ["openfootball football data json", "sportsipy sports python api"],
    "content-editorial-ops": ["strapi headless cms open source", "news api rss aggregator nodejs"],
    "ux-information-architecture": ["penpot design prototyping open source", "storybook ui component workshop"],
    "backend-api-typescript": ["nestjs typescript framework open source", "trpc typesafe api typescript"],
    "database-postgres-supabase": ["prisma orm typescript postgres", "drizzle orm typescript sql"],
    "data-ingestion-etl-integrations": ["airbyte data integration open source", "n8n workflow automation open source"],
    "realtime-notifications-engagement": ["novu notification infrastructure open source", "ntfy push notification open source"],
    "devops-sre-free-tier": ["coolify self hosted deployment open source", "dokku paas self hosted open source"],
}

def add_repos(skill_out, queries):
    seen = {r['full_name'] for r in skill_out.get('repos', [])}
    for q in queries:
        items = search(q, per_page=10)
        for it in items:
            fn = it.get('full_name')
            if fn and fn not in seen:
                seen.add(fn)
                skill_out.setdefault('repos', []).append(repo_summary(it))
        time.sleep(2)
    skill_out['repos'].sort(key=lambda r: r.get('stars', 0), reverse=True)
    skill_out['repos'] = skill_out['repos'][:10]
    skill_out['total_candidates'] = len(seen)

# topups
for slug, queries in TOPUPS.items():
    if slug in data:
        print(f"TOPUP {slug}...", file=sys.stderr)
        add_repos(data[slug], queries)
        print(f"  -> {len(data[slug]['repos'])}", file=sys.stderr)

# missing
for skill in MISSING:
    print(f"MISSING {skill['slug']}...", file=sys.stderr)
    skill_out = dict(skill)
    skill_out['repos'] = []
    add_repos(skill_out, skill['queries'])
    data[skill['slug']] = skill_out
    print(f"  -> {len(skill_out['repos'])}", file=sys.stderr)

with open('/tmp/skill_repos.json', 'w') as f:
    json.dump(data, f, indent=2)
print('DONE total categories:', len(data), file=sys.stderr)
