# Sporteefied — Phase 0 Sports Coverage Matrix

> Status: **Draft (Phase 0)**  
> Date: 2026-12-13  
> Rule: "All sports" = extensible taxonomy and product commitment. **Not** a promise of complete live data for every sport on day one.

## 1. Coverage model

For every sport, capabilities are tracked independently:

| Capability | Meaning | Day-1 dependency |
|---|---|---|
| Taxonomy | Sport/competition/team/player entities can exist in Sporteefied | None (internal model) |
| Editorial/news | Sporteefied/external-link news can exist | Rights-cleared sources/editorial workflow |
| Community | Communities/posts/comments/polls can exist | Moderation + auth |
| Fixtures | Upcoming events shown | Verified provider/feed |
| Live scores | In-progress scores/status shown | Verified live-capable provider |
| Results | Final results shown | Verified provider/feed |
| Standings/tables | Competition standings shown | Verified provider |
| Player/team stats | Sport-specific stats shown | Verified provider |
| Transfers/transactions | Structured transfer data | Verified provider/editorial |
| Media highlights | Permitted links/embeds | Rights/hosting decision |

**Status codes:** `READY-MODEL` (schema supports), `PILOT` (first verified integration target), `DEFERRED` (post-verification), `BLOCKED` (no compliant $0 source/rights).

## 2. Matrix (initial Phase 0 baseline)

| Sport / discipline | Taxonomy | Editorial/News (link-out) | Community | Fixtures | Live scores | Results | Standings | Stats | Notes / initial provider candidates (NEEDS REVIEW) |
|---|---|---|---|---|---|---|---|---|---|
| Football (soccer) | READY-MODEL | PILOT | PILOT | PILOT | DEFERRED | PILOT | PILOT | DEFERRED | Highest demand; many sources but rights/rate limits vary. Candidates: OpenLigaDB (football, ODbL, verify), football-data.org (limited comps, verify), RSS news feeds. Do not use TheSportsDB for production without paid plan. |
| Basketball | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | News via RSS/link-out. Data providers (BallDontLie/API-Sports) need rights/quota review. |
| Cricket | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | N/A (format-specific) | DEFERRED | Cricsheet historical candidate (verify licence). Live cricket needs verified compliant provider. |
| Tennis | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | N/A | DEFERRED | Sport-specific scoring model required (sets/games). |
| American football (NFL) | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | News/link-out feasible. Data source rights review required. |
| Baseball (MLB) | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | MLB Stats API exists but ToS/production use must be verified. |
| Ice hockey (NHL) | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | NHL unofficial API noted; verify terms/stability. |
| Formula 1 / Motorsport | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | OpenF1/Jolpica candidates (verify). Motorsport timing model differs. |
| Rugby | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | RSS/news first; data provider TBD. |
| Boxing/MMA/Combat | READY-MODEL | PILOT | PILOT | DEFERRED | N/A (event-based) | DEFERRED | N/A | DEFERRED | Event/fight-card model; results/news first. |
| Athletics | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | N/A | DEFERRED | Event-based results model. |
| Golf | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | Leaderboard model differs from head-to-head. |
| Cycling | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | Stage/race model. |
| Esports | READY-MODEL | PILOT | PILOT | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | Provider terms/rate limits (e.g. PandaScore) need review. |
| Other sports (all remaining) | READY-MODEL | READY-MODEL | READY-MODEL | DEFERRED | DEFERRED | DEFERRED | DEFERRED | DEFERRED | Must be addable via taxonomy/config without schema redesign. |

## 3. Pilot recommendation (Phase 2/3)

Start with **one verified vertical** to prove the full pipeline, while keeping schema multi-sport:

1. **Football (soccer)** — pilot for provider adapter, event model, standings/results, news ingestion/link-out, team/competition pages.
2. **Basketball + one non-team sport (tennis or F1)** — pilot for sport-specific extension validation (different scoring model).
3. **News-only coverage** for all other sports via rights-cleared RSS/link-out + communities/taxonomy.

Rationale: validates adapter/mapping/provenance and schema flexibility without pretending full live coverage.

## 4. Per-sport capability checklist (use before enabling a sport in UI)

- [ ] Sport exists in taxonomy (name, slug, category, status).
- [ ] Scoring/stat model defined (or "news-only").
- [ ] At least one compliant source verified for each enabled capability.
- [ ] Provider mappings configured.
- [ ] Empty/unavailable states defined.
- [ ] Timezone/units/display rules configured.
- [ ] Moderation/community category created (if enabled).
- [ ] QA: sample events/articles render correctly.

## 5. Open gaps

- No provider is production-approved yet (all NR/DTO per rights register).
- "All sports" requires ongoing source verification; some sports may remain news-only for long periods.
- Live-score freshness/SLA cannot be promised on free unofficial sources.
- Transfers/structured stats require sport-specific provider contracts and schema extensions.
