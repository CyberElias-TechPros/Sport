# Skill: UX Research & Information Architecture

- **ID:** C1
- **Slug:** `ux-information-architecture`
- **Phase:** P0,P4 (primary), P5/P6
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
IA, user flows, navigation patterns, state design (loading/empty/error/offline), trust/clarity UX.

## Sporteefied application
Dense multi-sport IA (home/live/scores/fixtures/sports/competitions/teams/players/communities/search/profile); mobile bottom nav + responsive web; clear live-vs-final, timestamps, attribution.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Produce screen map for web + Android (all README-listed screens) with navigation links.
- [ ] Define primary nav (web top/side) and Android bottom nav (Home/Live/Discover/Community/Profile) consistency rules.
- [ ] Map user flows: onboarding->follow, browse->read(link-out), live->match detail, search->entity, post/comment/report, moderator review.
- [ ] Specify loading/empty/error/unavailable/offline-degraded states for every screen.
- [ ] Design trust signals: source name, timestamp, timezone, live/final badge, data provenance/last-updated.
- [ ] Ensure guest-browsing boundary is clear once decided (open decision).
- [ ] Validate IA against 'all sports' extensibility (no football-only hierarchy).
- [ ] Run accessibility and mobile-readability checks on wireframes.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [storybookjs/storybook](https://github.com/storybookjs/storybook) | 91941 | MIT | Storybook is the industry standard workshop for building, documenting, and testing UI components in isolation |
| 2 | [penpot/penpot](https://github.com/penpot/penpot) | 63454 | MPL-2.0 | Penpot: The open-source design platform for Product teams that need scalable collaboration. |
| 3 | [jsakamoto/BlazingStory](https://github.com/jsakamoto/BlazingStory) | 483 | MPL-2.0 | The clone of "Storybook" for Blazor, a frontend workshop for building UI components and pages in isolation. |
| 4 | [penpot/penpot-files](https://github.com/penpot/penpot-files) | 256 |  | Publicly released files and assets of Penpot, The Open-Source design & prototyping platform |
| 5 | [penpot/penpot-docs](https://github.com/penpot/penpot-docs) | 162 | MPL-2.0 | Website and documentation about Penpot, The Open-Source design & prototyping platform |
| 6 | [CookethOrg/Cooketh-Flow](https://github.com/CookethOrg/Cooketh-Flow) | 107 | MIT | Cooketh Flow is an open-source, powerful visual thinking tool designed for teams and individuals to brainstorm, sketch, and organize ideas effortlessly. Whether you're mapping out ideas, designing user flows, or organizing tasks, Cooketh Flow provides an intuitive drag-and-drop interface that makes building and refining workflows effortless |
| 7 | [JSONbored/penpot-aio](https://github.com/JSONbored/penpot-aio) | 3 |  | Unraid CA AIO template and Docker image for Penpot, the open-source design and prototyping platform, with bundled PostgreSQL, Redis-compatible cache, Mailpit, exporter, and MCP for an easy first boot. |
| 8 | [debling/nix-penpot](https://github.com/debling/nix-penpot) | 2 | MIT | Run Penpot (https://github.com/penpot/penpot), the open-source design and prototyping platform on NixOS |
| 9 | [ntzolov/react-storybook-playground](https://github.com/ntzolov/react-storybook-playground) | 2 |  | Storybook is a frontend workshop for building UI components and pages in isolation. |
| 10 | [webship/penpot-steps](https://github.com/webship/penpot-steps) | 1 | MIT | Cucumber step definitions for Penpot, the open-source design and prototyping platform, with webship-js |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.