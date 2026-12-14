# Skill: Frontend Web (Next.js/React/TypeScript)

- **ID:** D1
- **Slug:** `frontend-nextjs-react-typescript`
- **Phase:** P1,P4 (primary), P3/P5/P6/P7
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Next.js App Router, SSR/ISR, TypeScript strict UI, accessible/responsive components, web performance.

## Sporteefied application
Sporteefied web app: SEO-friendly public pages, feeds, article/event/community pages, shared types/contracts, $0 deploy on Vercel/Cloudflare.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Initialize Next.js (App Router) + TypeScript strict + Tailwind; $0 deploy target (Vercel/Cloudflare Pages).
- [ ] Implement shared typed API client/contracts (packages/types, packages/api-client).
- [ ] Build SEO-friendly public pages (article/event/team/competition) with metadata/canonical/sitemap.
- [ ] Implement feeds/lists with pagination or incremental loading and proper cache policy.
- [ ] Handle loading/empty/error/unavailable states per component.
- [ ] Use next/image or optimized images only for permitted/licensed assets; prefer source links.
- [ ] Add auth-aware UI (guest vs signed-in) without leaking protected data.
- [ ] Meet Core Web Vitals budgets; run Lighthouse in CI.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [Kiranism/next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter) | 7383 | MIT | Free, open source, AI-first admin dashboard template built with Next.js 16, shadcn/ui, Tailwind CSS, and TypeScript. Production-ready tables, forms, auth, and billing. MIT licensed. |
| 2 | [saasyachtclub/saas-boiler](https://github.com/saasyachtclub/saas-boiler) | 5 | MIT | ⚓ SaaS Yacht Club - The Ultimate FREE & Open Source SaaS Boilerplate. Next.js 15 + React 19 + TypeScript + Better Auth + Stripe + Neon PostgreSQL. Production-ready with authentication, payments, multi-tenant architecture, and comprehensive documentation. 🚀 |
| 3 | [vahabcore/ai-agent-todo-template](https://github.com/vahabcore/ai-agent-todo-template) | 5 | MIT | A modern open-source starter template for building AI-powered Todo agents with Next.js, LangGraph, LangChain, MongoDB, and TypeScript. Learn clean architecture, tool calling, memory, streaming, and production-ready AI patterns. |
| 4 | [maubisa-id/account-center-starter](https://github.com/maubisa-id/account-center-starter) | 4 | MIT | Open-source Next.js account center + custom Midtrans Core API checkout (QRIS/VA/e-wallet/card 3DS, subscriptions, saved cards). Production-grade, MIT. |
| 5 | [ahmifte/distill](https://github.com/ahmifte/distill) | 1 | MIT | Production-ready open-source AI SaaS boilerplate: Next.js, Stripe subscriptions, OpenAI, Prisma, NextAuth. |
| 6 | [yuriandradesp/nova-starter](https://github.com/yuriandradesp/nova-starter) | 0 | MIT | 🚀 A production-ready, ultra-lightweight, multi-tenant Open Source SaaS boilerplate powered by NestJS, Next.js, and PostgreSQL inside a Turborepo monorepo. |
| 7 | [Nextjs-setup/nextjs-setup](https://github.com/Nextjs-setup/nextjs-setup) | 0 |  | Next.js Performance-Optimized Starter — A production-ready Next.js boilerplate with TypeScript, TailwindCSS, ESLint, Prettier, open-source monitoring, bundle analysis, and GitHub Actions CI/CD. Designed for high-performance web apps with clean architecture, developer productivity tools, and scalability in mind. |
| 8 | [tamerbood/news-app-web](https://github.com/tamerbood/news-app-web) | 0 | MIT | Mada Alalam — An open-source Arabic news platform built with Next.js and TypeScript, focused on delivering news through a modern, fast, and accessible web experience. |
| 9 | [hdtinh57/ai-hub](https://github.com/hdtinh57/ai-hub) | 0 | MIT | Open-source AI news intelligence app built with Next.js, React, and Supabase. |
| 10 | [sasakiuri/oss](https://github.com/sasakiuri/oss) | 0 | MIT | Open-source monorepo for Saika shooting-sports apps and documentation, Nilay websites and news management, and shared libraries and tooling. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.