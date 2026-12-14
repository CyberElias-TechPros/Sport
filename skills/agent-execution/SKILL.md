# Skill: AI Agent Execution & Workflow

- **ID:** A
- **Slug:** `agent-execution`
- **Phase:** P0-P8 (all phases)
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Agentic planning, decomposition, tool use, debugging, verification, and safe autonomous execution for building software end-to-end.

## Sporteefied application
Drive Phase 0-8 execution: read README/specs, decompose 0/106 tasks, use git/shell/CI, make $0-constrained decisions, verify with evidence, never leak secrets.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Read README/spec and extract confirmed vs open vs brainstorm decisions before acting.
- [ ] Map work to the 0/106 roadmap task IDs; pick the next unblocked task.
- [ ] State acceptance criteria and verification steps before implementation.
- [ ] Prefer smallest safe change; avoid scope creep beyond the phase gate.
- [ ] Use $0-compatible tools/services only; document any cost/risk tradeoff.
- [ ] Never put secrets/tokens/PII in code, logs, or chat; use env vars/secret stores.
- [ ] After changes: run tests/lint/build relevant to scope; capture evidence.
- [ ] Commit with clear message; update docs/status notes; report what was verified vs not.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [anthropics/skills](https://github.com/anthropics/skills) | 207737 |  | Public repository for Agent Skills |
| 2 | [openai/codex](https://github.com/openai/codex) | 138265 | Apache-2.0 | Lightweight coding agent that runs in your terminal |
| 3 | [OpenHands/OpenHands](https://github.com/OpenHands/OpenHands) | 95492 | MIT | 🙌 OpenHands: AI-Driven Development |
| 4 | [Aider-AI/aider](https://github.com/Aider-AI/aider) | 50461 | Apache-2.0 | aider is AI pair programming in your terminal |
| 5 | [cline/cline](https://github.com/cline/cline) | 72221 | Apache-2.0 | Autonomous coding agent as an SDK, IDE extension, or CLI assistant. |
| 6 | [browser-use/browser-use](https://github.com/browser-use/browser-use) | 123390 | MIT | Stealth browser infrastructure for AI agents. 90.5% through bot walls on Stealth Bench V2, #1 of 7. |
| 7 | [continuedev/continue](https://github.com/continuedev/continue) | 36668 | Apache-2.0 | open-source coding agent |
| 8 | [langchain-ai/langgraph](https://github.com/langchain-ai/langgraph) | 46279 | MIT | Build resilient agents. |
| 9 | [microsoft/autogen](https://github.com/microsoft/autogen) | 61999 | CC-BY-4.0 | A programming framework for agentic AI |
| 10 | [microsoft/generative-ai-for-beginners](https://github.com/microsoft/generative-ai-for-beginners) | 125345 | MIT | 21 Lessons, Get Started Building with Generative AI |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.