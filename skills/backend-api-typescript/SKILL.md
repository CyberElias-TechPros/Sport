# Skill: Backend/API Engineering (TypeScript)

- **ID:** D3
- **Slug:** `backend-api-typescript`
- **Phase:** P1-P7 (core)
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Versioned APIs, validation, authz, rate limiting, idempotency, business-rule centralization, audit logging.

## Sporteefied application
Sporteefied backend owns business logic; clients never call providers directly; stable /api/v1 contracts for web+Android; RBAC + safe errors.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Create versioned API (/api/v1) with typed request/response schemas and validation.
- [ ] Centralize business rules in backend; no provider secrets/keys in clients.
- [ ] Enforce authn/authz (RBAC + ownership) server-side on every protected operation.
- [ ] Implement pagination/filtering/sorting and consistent error model (safe messages).
- [ ] Add rate limiting and abuse controls (auth, posting, comments, reports).
- [ ] Implement idempotency for ingestion/webhook-like flows and audit logs for sensitive actions.
- [ ] Expose health/readiness endpoints and structured logs.
- [ ] Contract-test API against web and Android clients.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [trpc/trpc](https://github.com/trpc/trpc) | 41015 | MIT | 🧙‍♀️  Move Fast and Break Nothing. End-to-end typesafe APIs made easy. |
| 2 | [specta-rs/rspc](https://github.com/specta-rs/rspc) | 1393 | MIT | A framework for building typesafe web backends in Rust |
| 3 | [icflorescu/trpc-sveltekit](https://github.com/icflorescu/trpc-sveltekit) | 834 | ISC | End-to-end typesafe APIs with tRPC.io for your SvelteKit applications. |
| 4 | [vratix-dev/vratix-expressjs-api-modules](https://github.com/vratix-dev/vratix-expressjs-api-modules) | 138 | MIT | Instantly build Node.js API backend services with Vratix 🚀. A collection of open-source, production-ready API modules for Express.js written in TypeScript. Supports authentication, Stripe billing, email integrations (Postmark), AWS S3 uploads, Docker configs, and more! |
| 5 | [mkosir/trpc-api-boilerplate](https://github.com/mkosir/trpc-api-boilerplate) | 135 | MIT | ⚒️ Minimal tRPC API boilerplate for projects with separate BE-FE repositories. Easily publish fully typesafe APIs that any frontend can consume. |
| 6 | [getlarge/nestjs-tools](https://github.com/getlarge/nestjs-tools) | 72 | Apache-2.0 | Open-source libraries for NestJS framework |
| 7 | [mrmarufpro/Delivery-management-system](https://github.com/mrmarufpro/Delivery-management-system) | 59 | MIT | A open source Basic Delivery Management System. Build with Nest Js framework, Remix Js full stack JavaScript React framework, Tailwind CSS, Prisma ORM, and MySQL. |
| 8 | [mkosir/trpc-fe-boilerplate-next](https://github.com/mkosir/trpc-fe-boilerplate-next) | 31 | MIT | ⚒️ Minimal tRPC frontend Nextjs boilerplate for separate BE-FE repositories. Easily consume fully typesafe APIs. |
| 9 | [cwooldridge1/react-safe-query](https://github.com/cwooldridge1/react-safe-query) | 29 | ISC | Light weight typesafe api middleware for react-query |
| 10 | [mkosir/trpc-fe-boilerplate-vite](https://github.com/mkosir/trpc-fe-boilerplate-vite) | 25 | MIT | ⚒️ Minimal tRPC frontend Vite boilerplate for separate BE-FE repositories. Easily consume fully typesafe APIs. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.