# Skill: Accessibility & Internationalization

- **ID:** F5
- **Slug:** `accessibility-i18n`
- **Phase:** P4 (primary), P3/P5/P6/P7
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
WCAG semantics/keyboard/contrast/screen-reader, localization-ready dates/numbers/timezones/RTL.

## Sporteefied application
Global audience; accessible sports data tables/scoreboards/nav; localization-ready even if launch language undecided.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Apply semantic HTML/native accessibility roles/labels for all interactive components.
- [ ] Ensure keyboard navigation, focus order/visible focus, and screen-reader support (TalkBack/VoiceOver).
- [ ] Meet WCAG AA contrast for dark and light themes, including score/status colors.
- [ ] Make tables/scoreboards accessible (headers, captions, mobile alternatives).
- [ ] Externalize strings; support date/number/timezone/currency formatting per locale.
- [ ] Design RTL-ready layouts and avoid hardcoded directional styles.
- [ ] Test with axe/Lighthouse/manual keyboard/screen reader.
- [ ] Handle loading/empty/error states with accessible announcements.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [formatjs/formatjs](https://github.com/formatjs/formatjs) | 14768 |  | The monorepo home to all of the FormatJS related libraries, most notably react-intl. |
| 2 | [i18next/react-i18next](https://github.com/i18next/react-i18next) | 10077 | MIT | react-i18next connects i18next to React: useTranslation and Trans in your components, the same translation files and t() as everywhere else. |
| 3 | [dequelabs/axe-core](https://github.com/dequelabs/axe-core) | 8017 | MPL-2.0 | Accessibility engine for automated Web UI testing |
| 4 | [open-source-labs/Spearmint](https://github.com/open-source-labs/Spearmint) | 1270 | MIT | Testing, simplified. // An inclusive, accessibility-first GUI for generating clean, semantic Javascript tests in only a few clicks of a button. |
| 5 | [component-driven/cypress-axe](https://github.com/component-driven/cypress-axe) | 640 | MIT | Test accessibility with axe-core in Cypress |
| 6 | [oslabs-beta/Equa11y](https://github.com/oslabs-beta/Equa11y) | 207 | MIT | A stream-lined command line tool for developers to easily run accessibility testing locally through axe-core and puppeteer. |
| 7 | [gilbsgilbs/babel-plugin-i18next-extract](https://github.com/gilbsgilbs/babel-plugin-i18next-extract) | 167 | MIT | Babel plugin that statically extracts i18next and react-i18next translation keys. |
| 8 | [dequelabs/axe-core-gems](https://github.com/dequelabs/axe-core-gems) | 111 | MPL-2.0 | Ruby integration for axe-core, the accessibility testing engine |
| 9 | [seonghunYang/i18nmatic](https://github.com/seonghunYang/i18nmatic) | 110 |  | CLI tool to automate internationalization for React & Next.js projects |
| 10 | [dequelabs/axe-core-maven-html](https://github.com/dequelabs/axe-core-maven-html) | 96 | MPL-2.0 | Tools for using axe for web accessibility testing with JUnit,  Selenium, and Playwright |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.