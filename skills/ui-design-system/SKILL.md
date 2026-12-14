# Skill: UI/Visual Design & Design System

- **ID:** C2
- **Slug:** `ui-design-system`
- **Phase:** P1,P4 (primary), P5/P6
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Design tokens, theming, accessible component systems, data-dense sports UI patterns.

## Sporteefied application
Dark-first/light theme Sporteefied brand; reusable score/news/table/stat/community components; readable data-dense mobile scoreboards; accessible contrast.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Define design tokens (color, type, spacing, radius, elevation, motion) for dark-first + light theme.
- [ ] Set accessible contrast and focus-visible standards (WCAG AA baseline).
- [ ] Build reusable components: news/featured/live-score cards, status badges, tables/standings, team/player cards, stat panels, post/comment/poll, notifications, search/filters, skeletons, empty/error states.
- [ ] Design data-dense scoreboards readable on small screens (no horizontal trap).
- [ ] Create Sporteefied brand assets (wordmark/logo/icon) with free/open tools; document usage.
- [ ] Document component usage/props/states in Storybook or equivalent.
- [ ] Ensure no misleading 'LIVE' indicators or fabricated stats placeholders.
- [ ] Verify responsive breakpoints (mobile/tablet/desktop) and Android-native feel.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | 54185 | NOASSERTION | The largest open-source library of animated, interactive, and customizable React & Next.js components for building standout web products and experiences. Built for humans and AI agents. |
| 2 | [saadeghi/daisyui](https://github.com/saadeghi/daisyui) | 43195 | MIT | 🌼 🌼 🌼 🌼 🌼  The most popular, free and open-source Tailwind CSS component library |
| 3 | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | 24194 | MIT | UI Library for Design Engineers. Animated components and effects you can copy and paste into your apps. Free. Open Source. |
| 4 | [themesberg/flowbite](https://github.com/themesberg/flowbite) | 9415 | MIT | Open-source UI component library and front-end development framework based on Tailwind CSS |
| 5 | [themeselection/flyonui](https://github.com/themeselection/flyonui) | 2551 | NOASSERTION | 🚀 The easiest, free and open-source Tailwind CSS component library with semantic classes. |
| 6 | [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) | 2481 | MIT | 100+ open-source React components for AI chat and agents. Tailwind CSS, Motion, shadcn/ui. Install with the shadcn CLI or MCP. |
| 7 | [TailGrids/tailgrids](https://github.com/TailGrids/tailgrids) | 1667 | MIT | Open-source React UI library built with Tailwind CSS. Production-ready components, blocks, and templates to help you build modern, accessible web apps faster. |
| 8 | [lmsqueezy/wedges](https://github.com/lmsqueezy/wedges) | 1528 | MIT | An ever-expanding, open-source React UI library built with the Wedges Design System, Radix primitives, and Tailwind CSS. |
| 9 | [StaticMania/keep-react](https://github.com/StaticMania/keep-react) | 1431 | MIT | Keep React is an open-source component library built on Tailwind CSS and React.js. It provides a versatile set of pre-designed UI components to build modern web applications. |
| 10 | [BelkacemYerfa/shadcn-extension](https://github.com/BelkacemYerfa/shadcn-extension) | 1330 | MIT | An open source component collection , that extends your ui library , built using shadcn component |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.