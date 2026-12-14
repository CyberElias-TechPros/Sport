# Skill: Database & Data Architecture (PostgreSQL/Supabase)

- **ID:** D4
- **Slug:** `database-postgres-supabase`
- **Phase:** P1,P2,P3,P5 (core), all
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Relational modeling, migrations, RLS, indexing, provider-mapping/dedup, flexible sport-specific extensions.

## Sporteefied application
Authoritative Postgres schema for sports/events/editorial/community/ops; external IDs never primary; shared event model + sport_specific_event_data; RLS/least privilege.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Model domains: identity, sports, events/stats, editorial, community, personalization, ops.
- [ ] Implement shared event model + sport_specific_event_data (no sport-specific schema dead-end).
- [ ] Enforce external-ID-never-primary rule via provider_mappings (unique provider+external_id+entity_type).
- [ ] Add FKs, unique constraints, indexes for hot paths (feeds, lookups, mappings, dedupe).
- [ ] Enable RLS/least-privilege policies; separate service-role from anon/authenticated access.
- [ ] Store provenance (provider, fetched_at, last_synced_at) and consistent UTC timestamps.
- [ ] Use migrations for all schema changes; test rollback/forward in staging.
- [ ] Define retention/soft-delete policy (no hard delete of historical/editorial records without policy).

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [prisma/orm](https://github.com/prisma/orm) | 47820 | Apache-2.0 | The Prisma ORM: write your application in TypeScript with human-readable queries instead of SQL. Host your database on Prisma Postgres and your app on Prisma Compute. |
| 2 | [drizzle-team/drizzle-orm](https://github.com/drizzle-team/drizzle-orm) | 36602 | Apache-2.0 | ORM |
| 3 | [sabinadams/aurora](https://github.com/sabinadams/aurora) | 209 |  | CLI tool that orchestrates prisma files in a way that allows multiple .prisma files with cross-relations |
| 4 | [jacksonkasi1/TableCraft](https://github.com/jacksonkasi1/TableCraft) | 69 | MIT | Complex data tables in 5 minutes. Drizzle ORM + TanStack Table + auto-generated APIs with filtering, sorting, pagination, and type safety. |
| 5 | [productdevbook/unadapter](https://github.com/productdevbook/unadapter) | 62 | MIT | 🧰 Universal, type-safe database adapter layer with a unified API for Drizzle, Prisma, Kysely, Knex, MongoDB, Sumak and in-memory backends |
| 6 | [daniellaera/supabase-react-auth](https://github.com/daniellaera/supabase-react-auth) | 59 |  | React Admin Interface With Supabase Auth & Backend with Prisma ORM |
| 7 | [Dinuda/next.js-14-postgres-prisma-shadcn-template](https://github.com/Dinuda/next.js-14-postgres-prisma-shadcn-template) | 56 |  | This is a Next.js starter kit that uses NextAuth, Prisma as the ORM, Postgres databas, Shadcn for UI components, and Tailwind CSS for styling. |
| 8 | [noxify/vorsteh-queue](https://github.com/noxify/vorsteh-queue) | 47 | MIT | A powerful, ORM-agnostic queue engine for PostgreSQL 12+. Handle background jobs, scheduled tasks, and recurring processes with ease. |
| 9 | [drizzle-team/drizzle-northwind-benchmarks-pg](https://github.com/drizzle-team/drizzle-northwind-benchmarks-pg) | 46 |  | Postgres benchmarks between Drizzle ORM and other popular ORM libraries |
| 10 | [codepunkt/vitest-environment-prisma-postgres](https://github.com/codepunkt/vitest-environment-prisma-postgres) | 42 | MIT | Vitest environment for Prisma & PostgreSQL designed for fast integration tests: seed your database once with production-like data, then run each test in a transaction that is rolled back after execution. Tests remain isolated without expensive reseeding. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.