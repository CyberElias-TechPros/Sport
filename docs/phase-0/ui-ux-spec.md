# Sporteefied — Phase 0 UI/UX Specification (Web + Android)

> Status: **Draft (Phase 0)**  
> Date: 2026-12-13  
> Rule: Premium, clear, trustworthy sports UX. No misleading live indicators. No fabricated stats. Every screen has loading/empty/error/unavailable states.

## 1. Design direction

- **Brand:** Sporteefied — "Every Sport. Every Story. Every Fan."
- **Visual direction (proposed):** dark-first with optional light theme (final colors/logo/type need approval).
- **Tone:** premium sports editorial + data clarity + community energy.
- **Principles:** clarity over clutter; data trust over hype; mobile-readable density; accessible by default.

## 2. Information architecture

### Web primary nav (proposed)
Home, News, Live, Scores, Fixtures, Sports, Competitions, Teams, Players, Communities, Videos, Search, Profile.  
(Show only sections with real content/capability; hide/disable unavailable sections with clear roadmap-safe UI, not dead links.)

### Android bottom nav (proposed)
Home, Live, Discover, Community, Profile. Secondary destinations via in-screen tabs/menus.

### Global UI rules
- Live vs scheduled vs final status is always labeled with timestamp/timezone.
- Every data card shows source/provenance context where relevant (e.g., "Updated 2 min ago").
- External news cards show publisher, time, summary (if permitted), and **Read original** link.
- Unavailable data states: "Data unavailable" (never show 0 as placeholder).
- All lists support loading skeleton, empty state, error + retry.

## 3. Design tokens (initial)

| Token group | Initial guidance |
|---|---|
| Color | Dark bg + high-contrast text; accent for live/CTA; semantic colors for live/final/warn/error/success; WCAG AA contrast |
| Typography | Strong headline font + readable body/UI font; tabular numerals for scores/stats |
| Spacing | 4/8px scale; consistent card padding |
| Radius | Small-medium radius for cards/chips/buttons |
| Motion | Subtle transitions; respect reduced-motion |
| Breakpoints | Mobile <640, tablet 640-1024, desktop >1024 |

## 4. Core components

Navigation bar/bottom nav, sport/league selector chips, featured story card, news list card, live score card, match status badge, event timeline/periods, standings table, team/player card, stat panel, follow button, bookmark button, comment thread, post composer, poll card, report modal, notification item, search bar + filters, skeletons, empty/error/unavailable banners, toast/snackbar.

## 5. Screen specs — Web

| Screen | Primary content | Key actions | States |
|---|---|---|---|
| Home | Featured story, personalized/general feed, live-now strip, upcoming fixtures, trending communities, discovery by sport | Open article/event, follow, filter sport | Loading skeleton; empty (no follows/content); error/retry |
| News | Article list/filter/sort | Filter by sport/competition/tag/source/date, open article | Empty "No stories yet"; pagination end |
| Article | Title, byline, time, hero media (rights-safe), body/summary, source attribution, original link, related | Read original, bookmark, share, follow tags/team | External-link-only layout; missing media fallback |
| Live | Live/upcoming/recent events by sport | Filter sport/date, open event | No live events state; stale-data indicator |
| Scores | Results by date/competition | Filter, open event | Unavailable score/data state |
| Fixtures | Upcoming schedule | Filter date/competition/team | No fixtures state |
| Sport hub | Sport overview, news, competitions, events, communities | Follow sport, navigate subpages | Sport with no live data still shows news/community |
| Competition | Overview, fixtures/results, standings, stats (if available) | Follow, switch season/round | Standings unavailable state |
| Team | Team profile, schedule/results, squad, news | Follow, share | Missing squad/stats fallback |
| Player | Profile, stats, recent events/news | Follow, share | Stats unavailable by sport/provider |
| Search | Unified results tabs (all/news/teams/players/competitions/communities) | Query, filter, open result | No results; recent searches (local) |
| Community | Community list/detail/feed | Join/leave, post, comment, report | Empty community; moderated/locked state |
| Profile | User info, follows, bookmarks, activity (per privacy) | Edit profile, manage follows | Private/restricted view |
| Settings | Account, notifications, privacy, theme/locale | Save preferences, logout, delete request | Save success/error |
| Auth | Sign in/up/recovery | Submit, validate, recover | Form errors; rate-limit message |
| Admin | Dashboard, editorial, sports, providers, ingestion, users, moderation, audit, settings | CRUD/review/action | Permission denied; empty queues |

## 6. Screen specs — Android

| Screen | Primary content | Key actions | Mobile notes |
|---|---|---|---|
| Splash | Logo + loading | Bootstrap session/config | Fast; no blocking permission prompt |
| Onboarding | Value prop + sport interest picker | Select interests, skip/sign in | Skippable; ask notif permission later |
| Sign in / Register | Auth forms | Auth, recover | Secure input; biometric later (optional) |
| Home | Feed, featured, live strip | Scroll, refresh, open | Pull-to-refresh; skeletons |
| Live | Live/upcoming events | Filter, open match | Sticky date/sport filters |
| Match details | Score/status, participants, timeline/stats | Refresh, follow, share | Tabs: Overview/Stats/Lineup as available |
| News | News feed | Filter/open | Infinite scroll |
| Article details | Article content | Open original, bookmark/share | External opens in-app browser/custom tab |
| Discover | Sports/competitions/teams/players | Search/browse/follow | Entity cards |
| Sport/Competition/Team/Player details | Entity hub | Follow/share/open related | Reuse web info architecture |
| Community | Feed + detail | Join/post/comment/report | Composer respects moderation rules |
| Create post | Title/body/community picker | Submit | Validation; rate-limit feedback |
| Notifications | In-app list | Open target, mark read | Deep-link to target |
| Search | Unified search | Query/filter/open | Recent/suggested |
| Profile | User + follows/bookmarks | Edit/settings |  |
| Settings | Prefs/privacy/notifications/account | Toggle/save/logout/delete request |  |

## 7. Key user flows

### Flow A — Read external news (J-01)
Home/News -> Article card (publisher, time, summary) -> Article detail -> "Read original" -> in-app browser/tab to publisher.  
*Must show:* attribution, original link, timestamp. *Must not show:* scraped full body as if owned.

### Flow B — Follow live event (J-02)
Live/Scores -> Event card (status badge, teams/score/time) -> Event detail (timeline/stats if available) -> follow event/team (optional).  
*States:* scheduled/live/final/postponed/cancelled/unavailable.

### Flow C — Onboarding/personalization (J-04/J-05)
First launch -> onboarding interests -> sign in/up or continue as guest (guest browsing is approved; account required for protected/personalized actions) -> Home feed -> follow/unfollow entities.

### Flow D — Community post + moderation (J-07/J-08/J-09)
User creates post -> visible per moderation policy -> another user reports -> moderator queue -> action (dismiss/remove/warn/suspend/ban) -> audit log + user notice.

### Flow E — Editorial publish (J-10)
Editor creates draft -> review -> publish -> appears in web+Android feeds/article page -> update creates new version.

## 8. Accessibility & localization

- Keyboard navigable web; visible focus.
- Screen-reader labels for scores/status/actions/icons.
- Contrast meets WCAG AA in both themes.
- Touch targets >= 44px on mobile.
- No color-only status; pair color with text/icon.
- Strings externalized; dates/times/numbers localized; timezone-aware.
- RTL layout readiness.
- Reduced-motion support.

## 9. Content/trust UX requirements

- "LIVE" badge only for verified live status.
- Show "Last updated" / data source freshness where relevant.
- Show "Unavailable" for missing stats/standings.
- Clear distinction between Sporteefied editorial and external source content.
- Report action available on UGC surfaces.

## 10. Deliverables for next design phase

- [ ] Brand kit (logo, color, type) — approval needed.
- [ ] Figma/design-token source of truth.
- [ ] Component library spec (web + RN).
- [ ] High-fidelity screens for P4 core flows.
- [ ] Accessibility audit checklist per screen.
- [ ] Copy deck (including empty/error/legal/attribution text).
