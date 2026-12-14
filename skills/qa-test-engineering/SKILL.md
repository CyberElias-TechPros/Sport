# Skill: QA & Test Engineering

- **ID:** F3
- **Slug:** `qa-test-engineering`
- **Phase:** P1-P7 (continuous)
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Test strategy/automation across unit-integration-contract-E2E-security-UI-device-performance-resilience.

## Sporteefied application
Phase-gated acceptance; provider mocks/fixtures; E2E journeys (read/follow/live/search/post/report/moderate/publish); Android/web responsive tests.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Define test strategy per phase (unit/integration/contract/E2E/security/UI/device/perf/resilience/moderation).
- [ ] Automate lint/typecheck/unit/integration in CI (GitHub Actions free).
- [ ] Create provider fixtures/mocks for deterministic ingestion/adapter tests.
- [ ] Cover critical E2E journeys: read, register/follow, live event, search, post/comment, report/moderate, editor publish visible on web+Android.
- [ ] Run permission tests (unauth/role/ownership/IDOR) for protected endpoints.
- [ ] Test web responsiveness and Android device matrix.
- [ ] Test provider failure/timeout/rate-limit scenarios (app must not crash).
- [ ] Gate release on acceptance criteria + passing tests + documented evidence.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [Testorigensoftwaretesting/Latest-Trends-affecting-your-businesses](https://github.com/Testorigensoftwaretesting/Latest-Trends-affecting-your-businesses) | 6 |  | With regards to software testing trends, there’s bounty to consider for IT and QA administration.  Picking the best strategy for software testing new technologies relies upon various components – for instance, what are the targets? Who is directing the software testing, and what amount of experience do they have? What are the courses of events and resources accessible? What are the end-client desires regarding usability and functionality? With such a great amount to consider, it can be hard for testers to keep pace with the consistently rising new procedures.  Software testing industry is a regularly developing industry with extraordinary changes in the most recent decade. While test engineers are as yet attempting to adapt up to the progressions, new enclosures have developed. This isn’t just a challenge to the testers for consistent adapting yet additionally for the organizations to know about the best decision for their product or arrangement.  New advances are overcoming and are disturbing existing innovations, which have been there for a long time. These new changes have dependably been a challenge to the testers, which is the reason we’ve arranged a rundown of the most recent and most prominent software testing trends set to affect in 2017…  Software testing trends in 2017: Continuous Integration and Agile Will Continue to Rule the Pack: Following the latest trends in software testing, i.e. agile advancement technique, associations are rapidly embracing agile testing approach keeping in mind the end goal to advance transparency, adaptability, and quicken collaboration among different frameworks.  Constant Integration causes engineers to coordinate their code under various circumstances into a common store consequently. It additionally empowers to identify bugs during the cycle due to which they can be corrected at the crucial formative stage to coordinate client necessities. This guarantees greatest code quality, expanded profitability, and fast conveyance.  The Future is with Open Source Tools: The emerging trends in software testing will be apparent for a considerable measure of Open source testing tools in a demonstration. An ever-increasing number of organizations will acknowledge these tools for proper execution of Test Automation, Defect Management, Test Management, Agile, and DevOps. Only some support groups of open source tools can just turn out to be additionally included and dynamic.  Developing Leaps of IoT: The development of IoT developing boundaries is one of the software testing future trends, so more clients count on IoT Testing before utilizing the software product. In a case the product isn’t tested for its effectiveness, functionality, and security – it will come underneath scanner. As per an investigation, over 70% of gadgets in IoT are vulnerable to security issues.  Digital Transformation is setting down deep roots: With a greater part of associations making an invasion on the future trends in software testing, the requirement for digital change will require a huge move of focus towards digital testing. Powerful procedures for digital confirmation will be required for concentrating on streamlining functional testing crosswise over channels.  More Focus on Security Testing: Digital change has brought about a time of associated gadgets and expanded utilizing of a few emerging technologies in software testing. With the awesome energy of innovations come extraordinary obligations to guarantee that any framework is exceedingly made preparations for all cyber dangers and different malicious attacks.  As per a cyber-crime report by Hackerpocalypse, cyber-crime harms will hit approx $6 trillion every year with the worldwide spending on cyber-security services and products to exceed approx $1trillion by 2021. Consequently, security testing will turn out to be more conspicuous in reinforcing and tending to different security dangers. With MarketsandMarkets foreseeing, that the global security testing business sector will develop to $7.61 billion by 2021, security testing will turn out to be more essential, basic and extreme in the software testing trends 2017.  As organizations are presently more client-driven, they are more disposed towards joining agile methodologies and are interested in receiving the recent software testing trends in keeping up with the present business benchmarks. In the coming years, these new trends in software testing will shape the testing field, and the way organizations see ‘quality’.  Thus, with the cost of transformative effect on your business in 2017, refocus the quality affirmation on client experience and construct it on the DevOps and agile best practices. Moreover, also focus on security and automated testing. Also, to the software product to the market speedier, TestOrigen, as an Independent Software Testing Company well-known to recent trends in software testing and addressing defects and bugs professionally. |
| 2 | [ranjeeetvimal/growth-skills](https://github.com/ranjeeetvimal/growth-skills) | 5 | MIT | Open-source agent skills for founder-led growth — PLG strategy, SEO, and X/social-media growth. Works in Claude Code, Cursor, Gemini CLI & any Agent Skills–spec agent. I'm testing all these skills on my Instagram DM automation saas BuzzWire.io |
| 3 | [Abhshkkk/richup.io](https://github.com/Abhshkkk/richup.io) | 2 |  | Experimental open-source strategy bot for Richup.io. Help test, debug, and improve its AI decision-making, trading, development, and automation. |
| 4 | [GurjotSinghAulakh/playwright-testing-framework](https://github.com/GurjotSinghAulakh/playwright-testing-framework) | 1 | MIT | A scalable and modular Playwright testing framework for API and end-to-end testing, designed for maintainability and open-source collaboration. |
| 5 | [iboondk/shopfront-qa](https://github.com/iboondk/shopfront-qa) | 1 | MIT | End-to-end test suite for an open-source storefront in Playwright, Cypress and Selenium |
| 6 | [api-evangelist/microsoft-playwright](https://github.com/api-evangelist/microsoft-playwright) | 1 |  | Microsoft Playwright — independent third-party profile of a public API surface, by API Evangelist. Playwright is an open-source browser automation framework by Microsoft for reliable end-to-end testing of web applications. It supports Chromium, Firefox, and WebKit with a single API across multiple programming languages. |
| 7 | [singhashutosh200/Playwright_Automation](https://github.com/singhashutosh200/Playwright_Automation) | 1 |  | Playwright is an open-source automation framework designed for reliable end-to-end testing and automation of web applications. It supports various browsers, including Chromium-based browsers (Chrome, Edge), Firefox, and Safari's WebKit, and can run on Windows, macOS, and Linux. |
| 8 | [singhashutosh200/Playwright_Automation_DemoTest](https://github.com/singhashutosh200/Playwright_Automation_DemoTest) | 1 |  | Playwright is an open-source automation framework designed for reliable end-to-end testing and automation of web applications. It supports various browsers, including Chromium-based browsers (Chrome, Edge), Firefox, and Safari's WebKit, and can run on Windows, macOS, and Linux. |
| 9 | [QuinntyneBrown/mvp](https://github.com/QuinntyneBrown/mvp) | 1 | MIT | mvp is an open-source .NET command-line tool for scaffolding full-stack minimum viable products. It generates an opinionated, buildable starting point with a layered .NET backend, an Angular workspace, JWT authentication, and Playwright end-to-end test assets. |
| 10 | [SAURABHVERMA00/PlayWright](https://github.com/SAURABHVERMA00/PlayWright) | 0 |  | Playwright is an open-source framework for cross-browser automation and end-to-end web application testing. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.