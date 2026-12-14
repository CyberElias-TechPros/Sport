# Skill: Realtime, Notifications & Engagement

- **ID:** D7
- **Slug:** `realtime-notifications-engagement`
- **Phase:** P4,P6 (primary), P2/P5
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Realtime updates, push/in-app notifications, deep links, preference/opt-out management, engagement mechanics.

## Sporteefied application
Live score/community updates (Realtime/polling fallback), FCM push + in-app notification history, deep links, follows/bookmarks/polls.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Define event types (score update, article publish, comment/reply, moderation action) and user preferences/opt-outs.
- [ ] Implement in-app notifications store + read/unread state.
- [ ] Integrate FCM push for Android; handle token lifecycle and invalidation.
- [ ] Use Supabase Realtime or polling fallback for live scores/community where feasible within limits.
- [ ] Implement deep links to exact entity screens (article/match/team/community/post).
- [ ] Add follows/bookmarks/polls with server-side validation and anti-abuse limits.
- [ ] Gate predictions behind product/legal decision (open decision).
- [ ] Respect quiet hours/rate limits to avoid notification spam.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [novuhq/novu-php](https://github.com/novuhq/novu-php) | 83 | MIT | PHP SDK for Novu - The open-source notification infrastructure for engineers. :rocket: |
| 2 | [novuhq/novu-python-legacy](https://github.com/novuhq/novu-python-legacy) | 77 | MIT | Python SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 3 | [novuhq/go-novu](https://github.com/novuhq/go-novu) | 60 | MIT | Deprecated: GO SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 4 | [novuhq/novu-dotnet](https://github.com/novuhq/novu-dotnet) | 27 | MIT | .NET SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 5 | [novuhq/awesome-novu](https://github.com/novuhq/awesome-novu) | 26 |  | 📔 📚 A curated list of awesome resources : books, videos, articles about using Novu (The open-source notification infrastructure for developers) |
| 6 | [novuhq/novu-ruby](https://github.com/novuhq/novu-ruby) | 25 | MIT | Ruby SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 7 | [novuhq/novu-kotlin](https://github.com/novuhq/novu-kotlin) | 22 | MIT | Kotlin SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 8 | [novuhq/novu-ts](https://github.com/novuhq/novu-ts) | 21 | MIT | TypeScript SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 9 | [novuhq/novu-go](https://github.com/novuhq/novu-go) | 9 | MIT | GO SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |
| 10 | [novuhq/novu-py](https://github.com/novuhq/novu-py) | 6 | MIT | Python SDK for Novu - The open-source notification infrastructure for engineers. 🚀 |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.