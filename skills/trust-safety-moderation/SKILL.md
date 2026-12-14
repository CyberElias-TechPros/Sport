# Skill: Trust & Safety / Moderation Systems

- **ID:** E3
- **Slug:** `trust-safety-moderation`
- **Phase:** P0,P5 (primary), P7/P8
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Reporting workflows, moderation queues/actions, anti-spam/abuse controls, auditability, automated assist with human review.

## Sporteefied application
UGC reports -> queue -> review -> action/close -> record+notify; moderation before open participation; anti-spam/rate limits; auditable decisions.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Define community rules (harassment, threats, hate, spam/scams, impersonation, illegal content, copyright, doxxing, manipulated content, disruption).
- [ ] Implement report -> queue -> review -> action/close -> record+notify workflow.
- [ ] Build moderator tools: queues/categories, content view/context, remove/restrict, warn/suspend/ban, notes, history.
- [ ] Add anti-abuse: rate limits, duplicate/spam detection, suspicious-action limits.
- [ ] Require moderation before open UGC participation at launch.
- [ ] Support appeals/review requests and auditable decisions.
- [ ] Use automated assist only with human review for context-sensitive cases.
- [ ] Expose clear user-facing enforcement notices and policy links.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [pranava-mohan/orsive](https://github.com/pranava-mohan/orsive) | 8 | AGPL-3.0 | Open-source social platform / democratic content moderation / reputation engine / bionic reading mode / Meilisearch / PWA with push notifications / Prisma + MongoDB |
| 2 | [KitterDevelopers/KitterHubOpenProject](https://github.com/KitterDevelopers/KitterHubOpenProject) | 3 | MIT | Open-source community platform for young creators: works, forum, studios, chat, XP levels and content moderation. FastAPI + SQLite backend, React 18 frontend, plus an ES5 edition that runs in IE11. MIT licensed. |
| 3 | [RomanSlack/TensorBin](https://github.com/RomanSlack/TensorBin) | 2 | MIT | TensorBin is a scalable open-source platform for uploading, storing, and sharing large AI assets like LoRAs, Stable Diffusion models, and tensors. Built for creators and researchers, it features secure uploads, fast search, and moderation tools with full artistic control—minus illegal content. |
| 4 | [nathan-myers/Maverick-AI](https://github.com/nathan-myers/Maverick-AI) | 1 | MIT | AI-powered open source content moderation platform designed for seamless integration into social media and online platforms. Built for scalability, it aims to become the backbone of content safety across digital spaces. |
| 5 | [sidvashisth2005/OpenShelf](https://github.com/sidvashisth2005/OpenShelf) | 0 | MIT | Open-source content platform: upload, publish and share content, with transparent moderation. |
| 6 | [dpetrakov/safeugc-toolkit](https://github.com/dpetrakov/safeugc-toolkit) | 0 | Apache-2.0 | Open-source Go libraries for DSA/DMCA-compliant content moderation, image protection, and rights confirmation on UGC platforms. |
| 7 | [Vinit-Kshirsagar/Maverick-AI](https://github.com/Vinit-Kshirsagar/Maverick-AI) | 0 | MIT | AI-powered open source content moderation platform designed for seamless integration into social media and online platforms. Built for scalability, it aims to become the backbone of content safety across digital spaces. |
| 8 | [Samaj-Madhyam/DostBuch](https://github.com/Samaj-Madhyam/DostBuch) | 0 |  | DostBuch is an open-source social networking platform created to foster genuine friendships, meaningful communities, and transparent online interactions, while ensuring user privacy, ethical content moderation, and sustainability through openness and collaboration. |
| 9 | [OpenInstitute/DevolutionHub-V2.0](https://github.com/OpenInstitute/DevolutionHub-V2.0) | 0 |  | Kenya Devolution Hub provides a comprehensive source of publications on the devolution of government in Kenya. Provided by the community of stakeholders working on the various thematic areas related to devolution & sub-national governments, it organises content from disparate sources in way that is easier to find and share resources.  Devolution was a key feature of the Constitution of Kenya 2010 and came into force upon promulgation of the constitution. The glide path included the formation of institutions, the passing of various laws and after the March 2013 elections, 47 sub-national governments each led by a Governor and his Deputy. Each county also has a County Assembly with elected, was well as nominated members, making up the house. Each assembly is led by a Speaker and functions as an arm of the devolved government making legislation and exercising oversight over the executive. The journey so far has resulted in the production of research, policy briefs, articles and handbooks addressing a broad range of issues many of which are part of the devolved functions explicitly described in the Fourth Schedule of the Constitution of Kenya 2010. This portal aggregates this work, produced by various stakeholders including governments, into a single space for ease of discoverability and sharing.  Organised by county, by devolved function and by source, you can find information related to any of the devolved functions and the counties which they address. The platform is both an online space and a community of practitioners working on devolution in Kenya. As a platform it features architecture that is primarily web-based and driven by standards compliant technology to allow content to be moderated, updated with ease and for users to be added and managed. As a community, Kenya Devolution Hub has a governance mechanism formed by participating civil society organisations who support the moderation of content and ensure quality assurance. Users can also rate the content so that the community can find content that is rated high on quality. To contribute content, simply create an account and follow the instructions. Our Partners  Kenya Devolution Hub is made possible by the organisations providing content, those providing human resource and those providing funding. Key partners include the World Bank, and Open Institute. |
| 10 | [coralproject/talk](https://github.com/coralproject/talk) | 2009 | NOASSERTION | A better commenting experience from Vox Media |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.