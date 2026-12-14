# Skill: Auth, Identity & RBAC

- **ID:** D8
- **Slug:** `auth-identity-rbac`
- **Phase:** P1 (primary), P5/P6/P7
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Authentication, sessions, RBAC/ownership enforcement, account lifecycle, secure token handling.

## Sporteefied application
Supabase Auth or equivalent; visitor/user/contributor/editor/moderator/admin/service roles; server-side permission checks; secure web/mobile token storage.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Implement signup/sign-in/recovery/email verification/session refresh/logout.
- [ ] Model roles: visitor, registered, contributor, editor, moderator, admin, system_service.
- [ ] Enforce RBAC/ownership server-side on every protected endpoint and DB policy.
- [ ] Store tokens securely (httpOnly cookies on web where appropriate; secure storage on mobile).
- [ ] Add rate limits/lockout protections for auth endpoints; audit admin actions.
- [ ] Support account lifecycle: profile update, deletion request/export basics (privacy).
- [ ] Handle session revocation and password/credential reset safely.
- [ ] Test unauthorized/forbidden paths (IDOR/BOLA) for each role.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [mohamed-elsayed-200/fullstack-saas-starter](https://github.com/mohamed-elsayed-200/fullstack-saas-starter) | 53 | MIT | A modern, open-source full-stack SaaS starter built with Next.js, TypeScript, MongoDB, and shadcn/ui a solid foundation for building scalable SaaS applications. |
| 2 | [mcpambassador/server](https://github.com/mcpambassador/server) | 3 | Apache-2.0 | Open-source MCP governance proxy -- authentication, authorization, audit, and a marketplace for AI tools. Self-hosted via Docker. |
| 3 | [matbdev/dai-crongoal-backend](https://github.com/matbdev/dai-crongoal-backend) | 1 |  | CronGoal Backend API — Open-source goal tracking system built with Express.js, TypeScript, Prisma ORM, and PostgreSQL. Features JWT + Google OAuth authentication, RBAC, Zod validation, and a clean Service-Controller-Router architecture. |
| 4 | [Llprasanthkumar365/Supabase2](https://github.com/Llprasanthkumar365/Supabase2) | 1 | Apache-2.0 | The open source Firebase alternative. Supabase gives you a dedicated Postgres database to build your web, mobile, and AI applications. |
| 5 | [wundam/truxe-org](https://github.com/wundam/truxe-org) | 0 | NOASSERTION | Open-source authentication platform with OAuth, MFA, and RBAC. Self-hosted, production-ready. |
| 6 | [AIR-Library/air-systems-library-public](https://github.com/AIR-Library/air-systems-library-public) | 0 | Apache-2.0 | Open-source reference implementations of 18 SaaS building blocks (auth, billing, webhooks, RBAC and more) in 8 languages, with a test runner and CI. Many suites still fail, and help fixing them is welcome. |
| 7 | [JoshuaIgho/FortifyAuth-API](https://github.com/JoshuaIgho/FortifyAuth-API) | 0 |  | Open-source, production-grade authentication and authorization platform built with Node.js, Express, TypeScript, PostgreSQL, Prisma, and Redis. Features JWT authentication, RBAC, refresh token rotation, 2FA, API keys, audit logs, and enterprise-grade security. |
| 8 | [Abd2002/admin-forge](https://github.com/Abd2002/admin-forge) | 0 | MIT | An open-source, enterprise-grade admin dashboard template for Next.js. Built with modern technologies including TypeScript, Tailwind CSS, Shadcn UI, React Query, and NextAuth, featuring reusable components, authentication, dashboards, forms, tables, charts, RBAC, and best practices for scalable applications. |
| 9 | [nextauthjs/next-auth](https://github.com/nextauthjs/next-auth) | 28387 | ISC | Authentication for the Web. |
| 10 | [apache/casbin](https://github.com/apache/casbin) | 20544 | Apache-2.0 | Apache Casbin: an authorization library that supports access control models like ACL, RBAC, ABAC. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.