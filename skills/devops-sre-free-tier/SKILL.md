# Skill: DevOps / SRE / Infrastructure (Free Tier)

- **ID:** F1
- **Slug:** `devops-sre-free-tier`
- **Phase:** P1 (primary), P2-P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
CI/CD, deployment, env/secrets, DNS/HTTPS/CDN, backups/rollbacks, capacity within free tiers.

## Sporteefied application
$0 deploy: Vercel/Cloudflare Pages + Supabase/Neon + Workers/GitHub Actions cron + FCM + Expo EAS; staging/prod; migrations; rollback; quota awareness.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Select $0 stack: Vercel/Cloudflare Pages (web), Supabase/Neon (DB), Workers/GH Actions cron (ingestion), FCM (push), Expo EAS free (builds).
- [ ] Configure dev/staging/prod envs and secrets (never committed).
- [ ] Set CI (GitHub Actions): lint, typecheck, tests, build, migration checks.
- [ ] Automate deploys (web) and build pipelines (Android) with rollback path.
- [ ] Configure DNS/HTTPS/CDN/caching headers on free tier.
- [ ] Implement DB migration deploy + backup/restore procedure.
- [ ] Document quotas/limits per service and alert thresholds; define fallbacks.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [coollabsio/coolify](https://github.com/coollabsio/coolify) | 68274 | Apache-2.0 | An open-source, self-hostable PaaS alternative to Vercel, Heroku & Netlify that lets you easily deploy static sites, databases, full-stack applications and 360+ one-click services on your own servers. |
| 2 | [glincker/levelrail](https://github.com/glincker/levelrail) | 434 | Apache-2.0 | Self-hosted PaaS that idles at 223 MB RAM: apps, databases, AI and DNS on your own server. git push deploys, free HTTPS, backups, previews, rollbacks, 660+ one-click apps and an MCP server. Open source Vercel, Coolify, Heroku and Dokku alternative. |
| 3 | [Peon-sh/Peon](https://github.com/Peon-sh/Peon) | 105 | MIT | Open-source, self-hostable deployment platform. Deploy Git apps, Docker Compose, databases, and static sites to your own servers, the open alternative to Vercel/Heroku. |
| 4 | [joveptesg/Pier](https://github.com/joveptesg/Pier) | 51 | AGPL-3.0 | An open-source & self-hostable alternative to Coolify / Heroku / Vercel — deploy containers, Docker Compose stacks, databases and 30+ one-click services on your own servers. Single Rust binary. 20 MB RAM. |
| 5 | [github/octoforce-actions](https://github.com/github/octoforce-actions) | 48 | MIT | A lightweight open-source Salesforce CI/CD template built on the GitHub Actions platform. |
| 6 | [SSujitX/docklift](https://github.com/SSujitX/docklift) | 17 | MIT | Docklift is an open-source & self-hosted docker deployment platform alternative to Coolify / Dokploy / Heroku / Netlify / Vercel / etc. Deploy your apps with a single click. |
| 7 | [foisalislambd/dockfin](https://github.com/foisalislambd/dockfin) | 14 | MIT | An open-source, self-hostable PaaS alternative to Vercel, Heroku, Netlify and coolify deploy static sites, databases, full-stack applications, and 400+ one-click apps and services on your own servers with ease. |
| 8 | [eduardocornelsen/cv-educornelsen](https://github.com/eduardocornelsen/cv-educornelsen) | 8 | MIT | Production portfolio with a streaming AI chatbot (Gemini + SSE), containerized via Docker, deployed to Google Cloud Run through GitHub Actions CI/CD, with LangFuse LLMOps tracing every conversation. Open-source template — replicate it with Claude Code or Antigravity IDE. |
| 9 | [matyas-toth/shipperkit](https://github.com/matyas-toth/shipperkit) | 7 | MIT | Self-hosted PaaS that deploys apps, databases and services to your own server, with HTTPS, rollbacks and backups built in. An open source alternative to Coolify, Heroku and Vercel. |
| 10 | [gauraang01/cloudfromation-tetsing-zero-cost](https://github.com/gauraang01/cloudfromation-tetsing-zero-cost) | 5 |  | This  project proposes a cost-effective solution for testing AWS CloudFormation templates in through open-source tools. By integrating cfn-lint, cfn-nag, cfn-guard, cloud-radar, and localstack into a CI/CD pipeline through pre-commit and utilizing github actions . |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.