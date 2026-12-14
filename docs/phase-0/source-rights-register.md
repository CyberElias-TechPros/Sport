# Sporteefied — Phase 0 Source Rights & Provider Evaluation Register

> Status: **Draft (Phase 0 working register — NOT legal approval)**  
> Date: 2026-12-13  
> Rule: **No provider/feed is enabled for production without a verified rights review.** "Free API" does not mean "free to republish" or "free for production/commercial use".

## 1. Purpose

This register is the Phase 0 gate for P0-03/P0-05/P0-06. It prevents the project from integrating sources that are illegal, non-compliant, rate-limit-fragile, or incompatible with the **$0 production** constraint.

## 2. Mandatory review checklist (apply to every source)

| Field | Required evidence |
|---|---|
| Source name / owner | Official site/repo |
| Source type | Sports data API / news API / RSS / dataset / repo / scraper target |
| Official URL / ToS / license | Link to current terms/licence |
| Coverage | Sports, leagues/competitions, geography, historical/live |
| Data offered | Scores/fixtures/stats/news/headlines/images/etc. |
| Access model | Keyless / free signup / paid / test key |
| Free-tier limits | Requests/day/min/month, caps, throttling |
| Production use allowed? | Explicit yes/no/unclear from terms |
| Commercial use allowed? | Explicit yes/no/unclear |
| Redistribution/display allowed? | What may be shown in app |
| Image/media rights | Allowed? attribution? restrictions? |
| Attribution required | Exact requirement |
| Caching/storage allowed? | For backend cache/DB |
| Rate-limit behaviour | 429 policy, retry/backoff guidance |
| Reliability/SLA | Observed/claimed; outage risk |
| Privacy/data sensitivity | PII? user data sent? |
| $0 fit | Can operate on free tier within expected quota? |
| Risk level | Low/Medium/High |
| Decision | `APPROVED` / `APPROVED WITH CONDITIONS` / `DEV-TEST ONLY` / `REJECTED` / `NEEDS REVIEW` |
| Fallback | Alternative source |

## 3. Content rights policy (applies to all news/content sources)

- **External content (default for third-party news):** headline + metadata + limited excerpt only where terms permit + source name + author/date when available + **link to original publisher**. No full-text republication. No unlicensed image copying.
- **Sporteefied editorial:** original content created/commissioned by Sporteefied; rights owned/cleared.
- **UGC:** user posts/comments/polls subject to moderation, reporting, takedown.
- **Rule:** News API/RSS availability != right to reproduce article body/images. Check ToS before enabling.
- **Technical rule:** cache/store only permitted fields; keep attribution and canonical source URL.

## 4. Known findings from README (must be re-verified before production)

| Source | Type | README finding | Production status (initial) | Action |
|---|---|---|---|---|
| TheSportsDB | Sports data API | "Free access is for development and testing; publishing an app requires an appropriate paid plan." | **DEV-TEST ONLY / NOT $0-PRODUCTION** | Do not use as production dependency unless paid plan approved (conflicts with $0). Find compliant alternative. |
| OpenLigaDB | Sports data API/dataset | ODbL-licensed dataset permitting commercial use with attribution; coverage/API reliability need consideration | **NEEDS REVIEW (promising for covered scope)** | Verify current ODbL scope, attribution text, API reliability, rate behavior; limit to supported competitions. |
| Cricsheet | Cricket dataset | Historical cricket datasets under specified open-data licences | **NEEDS REVIEW (historical only)** | Verify exact licence per dataset; use for historical cricket only; no live scores. |
| NewsAPI.org | News API | Free tier restricts production/commercial use | **DEV-TEST ONLY / NOT $0-PRODUCTION** | Do not use in production on free tier. |
| GNews | News API | Free-tier restrictions for production/commercial use | **DEV-TEST ONLY / NOT $0-PRODUCTION** | Do not use in production on free tier. |
| API-Football / API-SPORTS | Sports data API | 100 req/day free (README) | **NEEDS REVIEW** | Verify current ToS/commercial/display terms, rate limits, attribution; likely quota-too-small for broad live use. |
| football-data.org | Sports data API | 10 req/min free (12 leagues) | **NEEDS REVIEW** | Verify terms/commercial use; good limited-football candidate if allowed. |
| NewsData.io | News API | 200 credits/day; README notes commercial-use claim | **NEEDS REVIEW** | Verify current ToS, image/full-content restrictions, attribution, caching/storage rights. |
| MediaStack | News API | 500 calls/month free | **NEEDS REVIEW** | Quota likely too small; verify terms. |
| The Guardian Open Platform | News API | 12 calls/sec, sports section | **NEEDS REVIEW** | Verify content reuse/display/attribution rules; strong attribution/link-out candidate. |
| ESPN unofficial endpoints | Unofficial JSON | Keyless but undocumented/can break | **HIGH RISK / NEEDS REVIEW** | No SLA; terms unclear; use only as experimental fallback with caching, never sole production dependency. |
| BBC/Guardian/Sky/Yahoo/CBS/ESPN RSS | RSS feeds | Headlines/summaries/link-out generally safer | **NEEDS REVIEW PER FEED** | Verify each feed's ToS; store only permitted fields; link to original. |
| Google News RSS | RSS search | Query-based feed | **NEEDS REVIEW** | Verify ToS/redistribution; use as discovery fallback; dedupe aggressively. |

## 5. Provider evaluation matrix (candidate working set)

Status legend: `NR` Needs Review, `DTO` Dev/Test Only, `CANDIDATE` promising but unverified, `REJECT` reject for production.

| Provider | Type | Coverage (claimed) | Access | $0 fit | Rights risk | Initial status | Notes / fallback |
|---|---|---|---|---|---|---|---|
| RSS (BBC Sport, Guardian Sport, Yahoo Sports, Sky Sports, CBS Sports, ESPN RSS) | RSS news | Multi-sport headlines | Keyless | High | Medium (per-feed ToS) | NR/CANDIDATE | Best $0 news path for link-out headlines. Verify per publisher. |
| Google News RSS queries | RSS discovery | Any query/team/league | Keyless | High | Medium | NR/CANDIDATE | Use as supplement; dedupe/canonicalize. |
| Reddit public JSON (r/soccer etc.) | Social/news links | Community posts/links | Keyless | Medium | High (ToS/rate/UGC) | NR/HIGH RISK | Not primary news source; only if ToS allows and heavily cached. |
| OpenLigaDB | Football data | German football focus | Keyless | High | Low-Medium | NR/CANDIDATE | README says ODbL; verify attribution and reliability. |
| football-data.org | Football API | ~12 competitions | Free tier (rate-limited) | Medium | Medium | NR | Verify commercial/display terms. |
| API-Football (API-SPORTS) | Football API | Broad football | 100 req/day free | Low for scale | Medium | NR | Quota too small for broad live product. |
| TheSportsDB | Multi-sport API | Broad metadata | Free test key | **No for publishing** | High for production use | DTO | Conflicts with $0 publishing per README finding. |
| Cricsheet | Cricket dataset | Historical cricket | Open data files | High | Low-Medium | NR/CANDIDATE | Historical only; verify per-dataset licence. |
| OpenF1 / Jolpica F1 | F1 data | F1 live/historical | Keyless | High | Medium | NR | Good niche candidate; verify terms/rate limits. |
| ESPN unofficial JSON | Multi-sport data/news | Broad | Keyless/undocumented | Medium | High | DTO/HIGH RISK | No SLA/terms clarity; fallback only. |
| The Guardian Open Platform | News API | Guardian content | API key/free tier | Medium | Medium | NR | Good attribution/link-out candidate if terms permit. |
| NewsAPI.org | News API | Broad | 100 req/day free | **No for production** | High for prod use | DTO | Free tier not production/commercial. |
| GNews | News API | Broad | 100 req/day free | **No for production** | High for prod use | DTO | Free-tier production restrictions. |
| NewsData.io | News API | Broad | 200 credits/day | Medium | Medium | NR | Verify production/caching/image terms. |
| Sportmonks / SportsDataIO / paid APIs | Sports data | Broad pro coverage | Paid/limited free | No/Low | Low if licensed | REJECT for $0 now | Revisit only if budget/decision changes (OD/monetization). |

## 6. Decision rules

A source can move to `APPROVED WITH CONDITIONS` only when:
1. ToS/licence URL is captured and reviewed.
2. Production use is explicitly allowed (or clearly permitted).
3. Allowed fields/actions are documented (store/display/cache/link-out).
4. Attribution text is defined.
5. Rate limit fits $0 quota plan with caching.
6. Fallback exists for critical paths.
7. Adapter + provenance + dedupe + error handling are implemented.

Automatic reject for $0 production path:
- Paid plan required for publishing.
- Free tier explicitly disallows production/commercial/public deployment.
- Terms prohibit caching/redistribution needed by our architecture.
- No attributable source / unclear rights.

## 7. Required next actions (Phase 0)

- [ ] Verify ToS/licence for every NR source before integration.
- [ ] Create per-feed RSS allowlist with publisher, URL, terms link, allowed fields, attribution.
- [ ] Confirm OpenLigaDB ODbL attribution text and scope.
- [ ] Confirm Cricsheet dataset-specific licences.
- [ ] Replace TheSportsDB/NewsAPI/GNews as production dependencies with compliant alternatives.
- [ ] Define "approved sources v1" for one sport vertical (football first as pilot data mapping, while keeping taxonomy multi-sport).
- [ ] Legal/privacy review of Terms/Privacy/Attribution pages before launch.

## 8. Evidence log template

| Date | Source | Reviewer | Evidence (URL/screenshot/note) | Decision | Notes |
|---|---|---|---|---|---|
| 2026-12-13 | README findings | agent | README.md provider findings section | Initial seed only | Re-verify at source |
