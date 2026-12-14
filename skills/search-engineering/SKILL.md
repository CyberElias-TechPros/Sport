# Skill: Search Engineering

- **ID:** D6
- **Slug:** `search-engineering`
- **Phase:** P3,P4 (primary), P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Full-text search, indexing, ranking, filters, typo tolerance; Postgres FTS and lightweight search engines.

## Sporteefied application
Search articles/teams/players/competitions/communities; Postgres FTS initially ($0), optional Meilisearch/Typesense later.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Start with Postgres FTS ($0) for articles, teams, players, competitions, communities.
- [ ] Design indexes and ranking (recency + relevance + entity type) with filters.
- [ ] Define search API contract (query, filters, pagination, highlights) shared by web+Android.
- [ ] Handle empty/typo/ambiguous queries gracefully ('no results' UX, suggestions later).
- [ ] Keep PII out of public search indexes; enforce visibility/RBAC rules.
- [ ] Measure query latency and index size within free-tier DB limits.
- [ ] Plan optional migration path to Meilisearch/Typesense (self-hosted/free) only if needed.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [strelov1/freehire](https://github.com/strelov1/freehire) | 4001 | MIT | freehire — the open-source search engine for job seekers |
| 2 | [Hazrat-Ali9/PostgresSQL](https://github.com/Hazrat-Ali9/PostgresSQL) | 91 | MIT | 🐸 PostgreSQL the 🦊 powerful open 🐲 source relational 🐳 database system 🐙 known its 🦥 robustness scalability 🐣 and advanced 🪲 features Ideal 🦖 developers DBAs 🐟 and data 🐬 engineers schema 🐢 design normalization 🐡 and stored 🐯 procedures data 🍅 modeling JSON 🍏 support full 🍓text search 🥬 and 🍘 extensions like 🍪 |
| 3 | [starnowski/posjsonhelper](https://github.com/starnowski/posjsonhelper) | 18 | LGPL-2.1 | The Posjsonhelper library is an open-source project that adds support for Hibernate queries for Postgresql JSON functions and full-text search. |
| 4 | [abby306/filemindr](https://github.com/abby306/filemindr) | 1 | AGPL-3.0 | Open-source, self-hostable RAG for your documents: OCR, LLM structured extraction, hybrid search (pgvector + Postgres full-text, RRF, cross-encoder reranking) and agentic Q&A with page-level citations. FastAPI + Next.js. |
| 5 | [webship/meilisearch-steps](https://github.com/webship/meilisearch-steps) | 1 | MIT | Cucumber step definitions for Meilisearch, the open-source search engine, for webship-js |
| 6 | [shiks2/OpenGIF](https://github.com/shiks2/OpenGIF) | 1 |  | Open-source GIF search platform featuring a Go REST API backend, typo-tolerant search engine (MeiliSearch), and a reactive Flutter mobile client. |
| 7 | [glueful/meilisearch](https://github.com/glueful/meilisearch) | 1 |  | The Meilisearch extension provides seamless integration between Glueful Framework and [Meilisearch](https://www.meilisearch.com/), an open-source, lightning-fast search engine. This extension enables models to be searchable with minimal configuration while providing advanced search features like typo tolerance, filtering, faceting, and geo-search. |
| 8 | [Mahantesh-GP/SmartNameSearch](https://github.com/Mahantesh-GP/SmartNameSearch) | 1 |  | This project is a sample implementation of a smart Name Search service that supports phonetic matching, nickname expansion, and fuzzy matching. It demonstrates a microservice pattern using .NET and an open-source search engine (Meilisearch) suitable for proof-of-concept and learning purposes. |
| 9 | [api-evangelist/postgres](https://github.com/api-evangelist/postgres) | 0 |  | PostgreSQL — independent third-party profile of a public API surface, by API Evangelist. PostgreSQL is a powerful, open-source object-relational database system with over 35 years of active development that has earned a strong reputation for reliability, feature robustness, and performance. It supports advanced SQL features, JSON, full-text search, |
| 10 | [api-evangelist/paradedb](https://github.com/api-evangelist/paradedb) | 0 |  | ParadeDB — independent third-party profile of a public API surface, by API Evangelist. ParadeDB is an open-source Postgres extension stack (pg_search for BM25 full-text search and pg_analytics for columnar OLAP) that turns PostgreSQL into a real-time search and analytics engine, positioned as an Elasticsearch alternative. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.