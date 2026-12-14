# Skill: Technical Writing & Documentation

- **ID:** G1
- **Slug:** `technical-writing-docs`
- **Phase:** P0 (primary), all phases
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
PRDs/specs, architecture/API/schema docs, runbooks, policies, contributor docs, ADRs.

## Sporteefied application
Phase 0 PRD/provider matrix/DB-API spec/backlog; source rights register; terms/privacy/community rules/about-attribution; runbooks.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Maintain Phase 0 docs: PRD, provider evaluation matrix, DB/API spec, UI/UX spec, engineering backlog.
- [ ] Write ADRs for key decisions (stack, provider model, event schema, auth, deployment).
- [ ] Document API contracts (OpenAPI or typed docs) and schema/migrations.
- [ ] Create runbooks: deploy, rollback, ingestion failure, provider outage, moderation incident.
- [ ] Publish user policies: Terms, Privacy, Community Rules, About/Attribution/Contact.
- [ ] Keep README/setup docs current for local dev and free-tier deployment.
- [ ] Record open decisions and resolutions with dates/evidence.
- [ ] Define doc ownership/review cadence.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [npryce/adr-tools](https://github.com/npryce/adr-tools) | 5804 | NOASSERTION | Command-line tools for working with Architecture Decision Records |
| 2 | [thomvaill/log4brains](https://github.com/thomvaill/log4brains) | 1618 | Apache-2.0 | ✍️ Architecture Decision Records (ADR) management and publication tool |
| 3 | [joshrotenberg/adrs](https://github.com/joshrotenberg/adrs) | 192 | Apache-2.0 | Architectural Decision Record tool in Rust |
| 4 | [endjin/dotnet-adr](https://github.com/endjin/dotnet-adr) | 139 | Apache-2.0 | A cross platform .NET Global Tool for creating and managing Architectural Decision Records (ADRs). |
| 5 | [marouni/adr](https://github.com/marouni/adr) | 123 | Apache-2.0 | A minimalist command line tool written in Go to work with Architecture Decision Records |
| 6 | [globtec/phpadr](https://github.com/globtec/phpadr) | 79 | MIT | A PHP based command-line interface tool for working with Architecture Decision Records (ADR) |
| 7 | [adoble/adr-j](https://github.com/adoble/adr-j) | 70 | MIT | Java based command-line tool for working with Architecture Decision Records |
| 8 | [asiermarques/adrgen](https://github.com/asiermarques/adrgen) | 53 | MIT | A command-line tool for generating and managing Architecture Decision Records |
| 9 | [Jan0660/DocFxMarkdownGen](https://github.com/Jan0660/DocFxMarkdownGen) | 37 | MIT | Docusaurus Markdown generator using DocFX. |
| 10 | [zhouzi/docusaurus-graphql-plugin](https://github.com/zhouzi/docusaurus-graphql-plugin) | 25 |  | Docusaurus plugin generating Markdown documentation from a GraphQL schema. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.