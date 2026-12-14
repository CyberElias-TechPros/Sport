# Skill: SEO & Web Discoverability

- **ID:** F6
- **Slug:** `seo-discoverability`
- **Phase:** P3,P4 (primary), P7/P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Technical SEO, metadata/structured data, sitemaps/canonicals, crawlable content, performance signals.

## Sporteefied application
Public article/event/team pages indexable; link-out attribution preserved; $0 organic discovery channel for free product.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Make public pages crawlable (articles, sports, competitions, teams, players, events where appropriate).
- [ ] Implement metadata, Open Graph/Twitter cards, canonicals, sitemap, robots.txt.
- [ ] Use structured data where appropriate (Article/SportsEvent/Organization) without fake data.
- [ ] Ensure clean slugs, internal linking, and pagination/indexation rules.
- [ ] Preserve source attribution and outbound canonical/link to original publisher.
- [ ] Optimize Core Web Vitals and mobile usability (ranking signals).
- [ ] Avoid duplicate/thin pages from syndicated/external content; use noindex where needed.
- [ ] Validate in Search Console/Bing tools post-deploy (free).

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [IamRamgarhia/All-In-One-Free-SEO-Tool](https://github.com/IamRamgarhia/All-In-One-Free-SEO-Tool) | 162 | MIT | Free SEO tool — open-source, self-hosted alternative to Ahrefs, Semrush & Moz. 96 tools: site audits, rank tracking, keyword research, AI search visibility (ChatGPT, Perplexity, Gemini, AI Overviews), content briefs, backlinks, local SEO, white-label reports, and an agent that applies fixes. One-click Windows installer. No paid APIs required. MIT. |
| 2 | [adityaarsharma/sitewalk](https://github.com/adityaarsharma/sitewalk) | 49 | MIT | Free technical SEO audit tool and website crawler. Use it in ChatGPT or self-host it: broken links, redirect chains, ranked fixes, PDF and CSV reports. Open-source Screaming Frog alternative. |
| 3 | [jbobbink/glippy-webmcp](https://github.com/jbobbink/glippy-webmcp) | 7 | MIT | Glippy WebMCP is a new open-source plugin for coding agents. It wires browser-agent tools to the code you already have, not to the shape of your pages: it audits what your site should expose, writes the tools against real seams in your codebase, proves each one works in a real browser, and publishes the manifests that let agents find them. |
| 4 | [upgrade-ventures/upgradeseo](https://github.com/upgrade-ventures/upgradeseo) | 5 | MIT | Truly free, open-source SEO tools you self-host: keyword research, rank tracking, backlinks, site audit and AI visibility. No subscription, no paid API required. |
| 5 | [4mmar1mtiaz/SEO-tools-by-Ammar-Imtiaz](https://github.com/4mmar1mtiaz/SEO-tools-by-Ammar-Imtiaz) | 5 | MIT | 20 free SEO and AEO tools for your terminal plus a curated open-source SEO library: site audit, llms.txt generator and validator, AI crawler checker, pixel-width meta title checker, schema markup generator and validator, broken link checker and keyword clustering. |
| 6 | [Appziaa-Softlabs-RP/next-seo](https://github.com/Appziaa-Softlabs-RP/next-seo) | 2 | MIT | Next SEO is a comprehensive SEO management library for Next.js, making it easy to optimize your application for search engines with minimal configuration. 🚀 |
| 7 | [geofflambeth/seo-tools](https://github.com/geofflambeth/seo-tools) | 2 | AGPL-3.0 | Open source SEO. Crawl sites for broken links, check GSC for top queries, perform network analysis, and power content audits. All Python: easily extended and automated in any environment. |
| 8 | [alokemajumder/wpxmcp](https://github.com/alokemajumder/wpxmcp) | 2 | MIT | Open-source MCP server that runs self-hosted WordPress like a senior admin: 150 tools for content, SEO, security audits, Query Monitor-style profiling, theme.json & accessibility, plugin settings as admin, and multi-site fleets. MCP 2026-07-28, Cloudflare Workers or stdio. Free, no usage caps. |
| 9 | [mohamedyahiaabdellatif/xml-sitemap-analyzer](https://github.com/mohamedyahiaabdellatif/xml-sitemap-analyzer) | 1 |  | Open-source SEO tool that analyzes XML sitemaps, extracts URLs, identifies duplicates, and exports structured reports for technical SEO audits. |
| 10 | [carthworks/open-seo-minmurasu](https://github.com/carthworks/open-seo-minmurasu) | 1 | MIT | An open-source SEO audit tool by MIN MURASU: graded website reports across 9 areas, site crawler, PDF reports, social previews, and local SEO analysis. Powered by OpenSEO · MIT |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.