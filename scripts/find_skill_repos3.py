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
FIXES = {
    "product-management-discovery": ["focalboard project management open source", "appflowy open source notion alternative", "taiga agile project management open source"],
    "accessibility-i18n": ["axe-core accessibility testing", "react-i18next internationalization", "formatjs react-intl i18n"],
    "media-asset-pipeline": ["cloudinary alternative open source image", "thumbor image CDN open source", "imagekit alternative open source"],
    "ml-personalization-optional": ["gorse recommender system open source", "tensorflow recommenders open source", "librecommender recommendation system"],
}
for slug, queries in FIXES.items():
    skill_out = data[slug]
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
    print(slug, '->', len(skill_out['repos']), file=sys.stderr)
with open('/tmp/skill_repos.json', 'w') as f:
    json.dump(data, f, indent=2)
print('DONE', file=sys.stderr)
