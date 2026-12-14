# Skill: Data Ingestion / ETL / Integrations

- **ID:** D5
- **Slug:** `data-ingestion-etl-integrations`
- **Phase:** P2 (primary), P3/P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
RSS/API adapters, normalization, dedupe, scheduling, retries/backoff, provenance, rate-limit compliance.

## Sporteefied application
Ingest 100+ RSS/APIs via adapters -> validate/map/dedupe/upsert/provenance; cron on free infra; provider outages isolated; respect quotas/ToS.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Build provider adapter interface (getSports/getCompetitions/getEvents/getEventDetails or source-specific equivalent).
- [ ] Implement RSS/Atom + JSON API fetchers with conditional GET/ETag/Last-Modified caching.
- [ ] Normalize -> validate -> map IDs -> dedupe -> upsert -> record provenance/sync time.
- [ ] Respect robots/ToS/rate limits; backoff/retry with jitter; circuit-breaker per provider.
- [ ] Isolate provider failures (no app crash); log errors and expose ingestion health.
- [ ] Schedule via free cron (GitHub Actions/Cloudflare Workers/Vercel/Supabase functions) within quotas.
- [ ] Deduplicate news by canonical URL/hash/title similarity across sources.
- [ ] Keep source rights/licence check as a precondition before enabling a connector.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [DIYgod/RSSHub](https://github.com/DIYgod/RSSHub) | 47670 | AGPL-3.0 | 🧡 Everything is RSSible |
| 2 | [airbytehq/airbyte](https://github.com/airbytehq/airbyte) | 22520 | NOASSERTION | Open-source data movement for ELT pipelines and AI agents — from APIs, databases & files to warehouses, lakes, and AI applications. Both self-hosted and Cloud. |
| 3 | [n8n-io/n8n](https://github.com/n8n-io/n8n) | 214050 | NOASSERTION | Fair-code workflow automation platform with native AI capabilities. Combine visual building with custom code, self-host or cloud, 400+ integrations. |
| 4 | [miniflux/v2](https://github.com/miniflux/v2) | 10033 | Apache-2.0 | Minimalist and opinionated feed reader |
| 5 | [FreshRSS/FreshRSS](https://github.com/FreshRSS/FreshRSS) | 16777 | AGPL-3.0 | A free, self-hostable news aggregator… |
| 6 | [PipedreamHQ/pipedream](https://github.com/PipedreamHQ/pipedream) | 11815 | NOASSERTION | Connect APIs, remarkably fast.  Free for developers. |
| 7 | [windmill-labs/windmill](https://github.com/windmill-labs/windmill) | 19089 | NOASSERTION | Code-first platform for workflows, apps and AI agents, on the fastest self-hostable orchestrator (benchmarked against Airflow, Prefect and Temporal). Business teams build with AI, engineers control what ships. Open-source alternative to Lovable, Retool and n8n. |
| 8 | [dagster-io/dagster](https://github.com/dagster-io/dagster) | 16545 | Apache-2.0 | An orchestration platform for the development, production, and observation of data assets. |
| 9 | [temporalio/temporal](https://github.com/temporalio/temporal) | 25049 | MIT | Temporal service |
| 10 | [triggerdotdev/trigger.dev](https://github.com/triggerdotdev/trigger.dev) | 16946 | Apache-2.0 | Trigger.dev – build and deploy durable AI agents and workflows |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.