# Skill: Free-Tier / Cost Stewardship (FinOps for $0)

- **ID:** G3
- **Slug:** `free-tier-cost-stewardship`
- **Phase:** P0 (primary), all phases (non-negotiable)
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Map components to free plans/limits/fallbacks; quota budgeting; caching to minimize calls; graceful degradation.

## Sporteefied application
Non-negotiable for Sporteefied: $0 infra, license-compliant sources, stay within DB/egress/invocation/build/rate limits; fallbacks when limits hit.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Maintain a $0 budget sheet: each service, free limit, current usage, alert threshold, fallback.
- [ ] Choose providers with production-legal free terms; reject 'dev/test only' for launch use.
- [ ] Minimize calls/egress: caching, conditional GET, dedupe, pagination, batched writes.
- [ ] Set cron frequencies within quotas; backoff on errors to avoid runaway usage.
- [ ] Monitor DB/storage/bandwidth/function minutes/build minutes monthly.
- [ ] Design graceful degradation when a quota/provider limit is hit (stale-but-labeled data).
- [ ] Avoid paid dependencies (managed search/ML/paid APIs) unless replaced by free alternative.
- [ ] Re-evaluate provider costs/terms before each phase launch.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [prakash-chakraborty/free-tshirts-stickers-and-swag-for-developers](https://github.com/prakash-chakraborty/free-tshirts-stickers-and-swag-for-developers) | 1182 | MIT | List of free tshirts, stickers and swags available for developers |
| 2 | [bytechefhq/bytechef](https://github.com/bytechefhq/bytechef) | 1069 | NOASSERTION | Open-source AI agents and workflow automation. Self-host or embed in your SaaS. Apache 2.0 alternative to n8n and Zapier. |
| 3 | [0voice/awesome-ai-tools](https://github.com/0voice/awesome-ai-tools) | 458 |  | Curated list of awesome AI tools for developers, content creators and office workers. Free, practical and easy to use. |
| 4 | [altstackHQ/altstack-data](https://github.com/altstackHQ/altstack-data) | 327 | Apache-2.0 | A curated list of 450+ awesome open-source alternatives to proprietary SaaS. Deployment configs, self-hosting guides, and tool directory. |
| 5 | [nuhmanpk/Awesome-Web-Hosting](https://github.com/nuhmanpk/Awesome-Web-Hosting) | 264 | MIT | A curated list of free hosting providers for developers to deploy and manage web projects effortlessly. These platforms offer various features, including serverless functions, Git integration, unlimited bandwidth, and more. |
| 6 | [syedumaircodes/self-taught-developer](https://github.com/syedumaircodes/self-taught-developer) | 180 |  | Free and high-quality resources for self-taught developers! |
| 7 | [oniondas/Awesome-Hidden-AI-Credits-Free](https://github.com/oniondas/Awesome-Hidden-AI-Credits-Free) | 118 |  | 💰 A curated list of hidden AI platforms and APIs offering massive free token allowances, daily credits, and generous free tiers for developers (10+ Billion free tokens/mo). |
| 8 | [shiningflash/programming-resources](https://github.com/shiningflash/programming-resources) | 103 | MIT | Awesome list of free programming resources – Courses, Books, Docs, Podcasts & more for developers! |
| 9 | [AIPMAndy/FreeDesign](https://github.com/AIPMAndy/FreeDesign) | 81 | MIT | 开发者设计资源大全：120+ 精选 UI 组件库、设计系统、3D 与 AI 设计工具（2026）｜Awesome design resources for developers ｜ 微信 AIPMAndy · 官网 https://metaver.vip/ |
| 10 | [AlameerAshraf/tokentoll](https://github.com/AlameerAshraf/tokentoll) | 78 |  | 🐾 TokenToll: is a self-hostable billing infrastructure for LLM APIs and SaaS products. Drop-in SDKs for Node.js and Python, YAML-defined pricing plans, Stripe adapter, and a real-time usage dashboard / The open-source alternative to Lago and Orb. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.