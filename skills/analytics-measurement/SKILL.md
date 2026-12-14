# Skill: Analytics & Measurement (Privacy-Conscious, Free)

- **ID:** F7
- **Slug:** `analytics-measurement`
- **Phase:** P1,P6,P7 (primary), P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Event taxonomy, privacy-minimal product analytics, dashboards, experimentation basics.

## Sporteefied application
Track reads/follows/searches/alerts/engagement with minimal data; free/self-hosted analytics; no privacy/cost violations.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Define privacy-minimal event taxonomy (page view, article read, follow, search, alert opt-in, engagement).
- [ ] Use free/self-hosted analytics (Plausible/Umami/Matomo/PostHog free tier) within constraints.
- [ ] Avoid PII in events; anonymize IPs; respect consent/preferences.
- [ ] Track funnel: visit -> read -> register -> follow -> return/notify.
- [ ] Measure ingestion freshness and content coverage alongside product metrics.
- [ ] Create basic dashboards for DAU/WAU, top sports, source performance, errors (ops).
- [ ] Document metric definitions and owners.
- [ ] Review data retention and access controls for analytics.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [karloscodes/fusionaly-oss](https://github.com/karloscodes/fusionaly-oss) | 17 | MIT | Self-hosted web analytics in one SQLite file. An alternative to Google Analytics and Plausible, for people who run the software themselves. MIT. |
| 2 | [statalog/analytics](https://github.com/statalog/analytics) | 3 | AGPL-3.0 | Statalog - Open-source alternative to Google Analytics, Matomo and Plausible. Privacy-first, self-hosted web analytics. No cookies. No cross-site tracking. No personal data stored. GDPR-compliant out of the box. |
| 3 | [evumi/evumi](https://github.com/evumi/evumi) | 2 | MIT | Lightweight, self-hosted, privacy-first web analytics built on DuckDB — Plausible-compatible tracking, revenue, funnels, retention, and MCP. |
| 4 | [TechForce-Lyron0785/plausible-analytics](https://github.com/TechForce-Lyron0785/plausible-analytics) | 1 | AGPL-3.0 | Open source, privacy-first web analytics. Lightweight, cookie-free Google Analytics alternative. Self-hosted or cloud. |
| 5 | [eliasiturri/plausible-docker](https://github.com/eliasiturri/plausible-docker) | 1 | MIT | A self-hosted, privacy-focused, cookie-free analytics solution for tracking website visits without the need for cookie consent banners. |
| 6 | [Z1xus/impactite](https://github.com/Z1xus/impactite) | 1 | AGPL-3.0 | Self-hosted web analytics in one binary. Drop-in for Plausible and GoatCounter. |
| 7 | [runmuon/muon](https://github.com/runmuon/muon) | 1 | MIT | Open-source, intelligent web and product analytics: Umami-compatible tracking, Rust backend, funnels and browser health |
| 8 | [shelpakovzhenya-art/seo-tool-plausible](https://github.com/shelpakovzhenya-art/seo-tool-plausible) | 0 |  | Plausible Analytics: Privacy-first web analytics, легкая альтернатива GA, self-hosted community edition. |
| 9 | [Crown-OS/analytics](https://github.com/Crown-OS/analytics) | 0 | AGPL-3.0 | Self-hosted, privacy-friendly analytics for crownos.org: Plausible CE's dashboard on Cloudflare Workers and D1 (AGPL-3.0) |
| 10 | [maixmeduret/credible](https://github.com/maixmeduret/credible) | 0 | NOASSERTION | Simple, privacy-first web analytics. Self-hosted in one Node process with zero dependencies — a free Plausible alternative. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.