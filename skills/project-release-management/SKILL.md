# Skill: Project/Release Management & OSS Workflow

- **ID:** G2
- **Slug:** `project-release-management`
- **Phase:** P0 (primary), all phases
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
GitHub workflow, issue/milestone tracking, PR/CI discipline, release/versioning/changelog.

## Sporteefied application
Map P0-P8 to milestones/issues; branch/PR/CI; release web deploys and Android builds; keep risk/decision log explicit.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Map P0-P8 phases to GitHub milestones/issues with task IDs and dependencies.
- [ ] Use branch/PR workflow; require CI checks before merge.
- [ ] Define release process for web deploy and Android build (EAS) with versioning/changelog.
- [ ] Maintain risk/decision log and weekly status (done/blocked/next).
- [ ] Enforce Definition of Done (impl, acceptance, tests, docs, verified, committed).
- [ ] Triage bugs by severity and user impact; track regressions.
- [ ] Keep scope aligned to phase gates; defer P8 items until evidence-driven.
- [ ] Record evidence links for completed tasks (PR, test run, doc, deploy).

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [makeplane/plane](https://github.com/makeplane/plane) | 64198 | AGPL-3.0 | 🔥🔥🔥 Open-source Jira, Linear, Monday, and ClickUp alternative. Plane is a modern project management platform to manage tasks, sprints, docs, and triage. |
| 2 | [semantic-release/semantic-release](https://github.com/semantic-release/semantic-release) | 24232 | MIT | 📦🚀 Fully automated version management and package publishing |
| 3 | [croffasia/itsaplan](https://github.com/croffasia/itsaplan) | 3356 | AGPL-3.0 | ⭐️⭐️⭐️ Open-source, self-hosted alternative to Linear and Plane. Project management and issue tracking where teams and AI agents work side by side to plan and ship products. |
| 4 | [Devlaner/devlane](https://github.com/Devlaner/devlane) | 172 | MIT | Open-source Jira, Linear, Monday, ClickUp and Plane alternative. Devlane is a modern project management platform to manage tasks, sprints, docs, and triage. |
| 5 | [bureaucatorg/bureaucat](https://github.com/bureaucatorg/bureaucat) | 108 | AGPL-3.0 | 🔥️📝️⏰ Open-source Jira, Linear, Monday, ClickUp, Plane alternative. BureauCat is a modern AI native project management platform that ships as a single binary. Run it on a laptop, a server or a fully air-gapped network. Kanban boards, approval workflows, a tamper-evident audit log, an AI assistant and an MCP server, all free under AGPL-3.0. |
| 6 | [aliansoftwareteam/AlianHub-Project-Management-System](https://github.com/aliansoftwareteam/AlianHub-Project-Management-System) | 34 | AGPL-3.0 | Open-source, self-hosted project management: tasks, sprints, Gantt, Kanban, docs, automations and time tracking with timesheets. Connect Claude or ChatGPT over MCP. A free Jira, ClickUp, Linear and Monday.com alternative. |
| 7 | [AOEpeople/semanticore](https://github.com/AOEpeople/semanticore) | 23 | MIT | Semanticore: Your friendly Semantic Release Bot 🤖 🦁 🐉. Autogenerate Release Notes from Commits and automate Github/Gitlab Release generation. |
| 8 | [lekterable/perfekt](https://github.com/lekterable/perfekt) | 17 | MIT | Release, changelog and version your packages with perfe(k)t ease! 👌 |
| 9 | [robsonnatanael/automatic-versioning-guide](https://github.com/robsonnatanael/automatic-versioning-guide) | 16 |  | This is a quick guide on how to implement automatic semantic versioning using husky.js, commitlint, semantic release and github actions. |
| 10 | [mateusseiboth/plane](https://github.com/mateusseiboth/plane) | 10 | AGPL-3.0 | 🔥🔥🔥 Open-source Jira, Linear, Monday, and ClickUp alternative. Plane is a modern project management platform to manage tasks, sprints, docs, and triage. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.