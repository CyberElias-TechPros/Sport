# Skill: Content Strategy & Editorial Operations

- **ID:** B4
- **Slug:** `content-editorial-ops`
- **Phase:** P0,P3 (primary), P5/P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Editorial workflows, attribution/provenance, taxonomy/tagging, syndication dedupe, publishing governance.

## Sporteefied application
Draft->review->publish->update with version history; source attribution and canonical link-out; dedupe syndicated headlines across 100+ sources.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Define editorial workflow states: draft -> in_review -> scheduled -> published -> updated -> archived.
- [ ] Store article versions/history and editor attribution.
- [ ] Require source attribution + canonical/original link for every external-content record.
- [ ] Implement dedupe for syndicated headlines (canonical URL/hash/title-similarity).
- [ ] Define taxonomy: sport, competition, team, player, topic tags; keep consistent slugs.
- [ ] Enforce rights check before media upload/use (licensed/owned/linked-only).
- [ ] Separate editorial CMS permissions (contributor/editor/admin) per RBAC.
- [ ] Publish correction/update policy and timestamp visible 'updated at'.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [strapi/strapi](https://github.com/strapi/strapi) | 73625 | NOASSERTION | 🚀 Strapi is the leading open-source headless CMS. It’s 100% JavaScript/TypeScript, fully customizable, and developer-first. |
| 2 | [skerkour/markdown-ninja](https://github.com/skerkour/markdown-ninja) | 420 | AGPL-3.0 | Markdown-first CMS for bloggers, minimalists and startups. Open Source alternative to Medium, Mailchimp and Substack - https://markdown.ninja |
| 3 | [Aaqibhafeezkhan/OpenNewsGrid](https://github.com/Aaqibhafeezkhan/OpenNewsGrid) | 31 |  | Real-time global news aggregation platform built with Next.js 15, TypeScript, and Tailwind CSS. It aggregates news from 300+ international sources through RSS feeds, NewsAPI, GNews, and other APIs, with smart deduplication to prevent duplicate stories. |
| 4 | [surgeharb/strapi-plugins](https://github.com/surgeharb/strapi-plugins) | 26 | MIT | 🚀  Open source plugins for Strapi - Node.js Headless CMS |
| 5 | [mrmarufpro/Inventory-Management-System](https://github.com/mrmarufpro/Inventory-Management-System) | 7 | MIT | A open source Basic Inventory Management System. Build with Strapi Headless CMS, Remix Js full stack JavaScript React framework, Tailwind CSS. |
| 6 | [clawnify/OpenCMS](https://github.com/clawnify/OpenCMS) | 6 | MIT | Open-source headless CMS for Clawnify — Strapi/Sanity/Contentful alternative. React + Hono + D1 + R2. |
| 7 | [arvisIljins/tehno_shop-REACT](https://github.com/arvisIljins/tehno_shop-REACT) | 5 |  | Fully functional online shop. Where you can find your favorite product. Yo can login or register to page and buy your chosen product. App builded with React frontend and Strapi API for backend. All arders are collected in backend, and payments handled with Stripe. What is React? - React is an open-source, front end, JavaScript library for building user interfaces or UI components. It is maintained by Facebook and a community of individual developers and companies. React can be used as a base in the development of single-page or mobile applications. What is Strapi? - Strapi is a flexible, open-source Headless CMS that gives developers the freedom to choose their favorite tools and frameworks while also allowing editors to easily manage and distribute their content. Who use Stripe? - Millions of businesses of all sizes—from startups to large enterprises—use Stripe’s software and APIs to accept payments, send payouts, and manage their businesses online. Used advanced CSS styles to make pages maximal representative and dynamic using CSS and JavaScript. All effects and pop ups are made with JavaScript and CSS and styled-components. Web pages are hosted using Netiflay for frontend and Heroku for backend. Also used the Git source control that allows you to record changes to files over time and allows you to view changes and specific versions of those files later on. All web page is made using the latest CSS technologies like Grid system. With a grid system, this webpage is maximum responsive for different mobile devices with a minimum media query. |
| 8 | [dockphine/dockphine](https://github.com/dockphine/dockphine) | 4 | MIT | An open source npm project  that helps you create dockerized version of strapi headless cms in minutes |
| 9 | [devsapp/start-strapi](https://github.com/devsapp/start-strapi) | 2 |  | strapi: Open-source headless CMS |
| 10 | [Verdin-CMS/verdin](https://github.com/Verdin-CMS/verdin) | 2 | Apache-2.0 | Open source headless CMS written in Rust. Single binary, PostgreSQL/MySQL/MariaDB/SQLite, Strapi v5 compatible API. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.