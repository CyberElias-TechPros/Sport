# Sporteefied — Complete UI Screens/Pages & Design Spec (Web + Android) + Google Stitch Prompt

> Date: 2026-12-13  
> Source: Phase 0 PRD/UI-UX spec, README plan, imported skill packs (UX/IA, UI design system, accessibility, Next.js/RN, SEO, trust/safety).  
> Name: **Sporteefied**. Tagline: **Every Sport. Every Story. Every Fan.**  
> Constraint: $0/free-tier, rights-safe (snippet+link-out for external news, no unlicensed full-text/images), no misleading live data, no fabricated stats.
>
> **Scope note:** this is a comprehensive candidate inventory, not a promise that every page ships in the first release. Auth, UGC/community, video, live-data, and admin screens depend on unresolved product decisions, verified source rights, and appropriate roles.

## 1. Shared design foundation (applies to web + Android)

### Brand & visual direction
- **Personality:** premium global sports media + fan community. Confident, fast, trustworthy, energetic but not noisy.
- **Theme:** dark-first, optional light theme later. 
- **Core palette (dark):**
  - Background: `#0B0F14`
  - Elevated surface/card: `#121923`
  - Surface 2 / hover: `#182131`
  - Border: `#243041`
  - Text primary: `#F5F7FA`
  - Text secondary/muted: `#A7B3C2`
  - Brand accent (CTA/positive/follow): `#3DDC97`
  - Secondary accent (links/info): `#4EA1FF`
  - Live/urgent: `#FF5A5A`
  - Warning: `#FFB454`
  - Success: `#3DDC97`
- **Typography:** modern geometric sans for UI/headlines (e.g., Inter/Manrope/SF/Roboto equivalent), tabular numerals for scores/stats. Strong headline hierarchy.
- **Shape:** 12–16px radius cards, 10px buttons/chips, soft borders, subtle shadows/glow only for live emphasis.
- **Iconography:** clean line icons, consistent stroke, sport icons where helpful.
- **Imagery:** rights-safe sports imagery only. External news images shown only when permitted; otherwise use branded placeholder/gradient with sport icon. Never scrape/copy unlicensed publisher images.

### UX/trust rules (must be visible in UI)
- External news cards/pages: **publisher name, timestamp, short summary (if permitted), “Read original” / “Open source” link**. No full scraped article body presented as Sporteefied-owned.
- Live data: **LIVE/FT/Scheduled/Postponed/Cancelled** badge + timestamp/timezone + “Last updated”.
- Missing data: “Unavailable” / “Not available yet” (never fake zeros).
- Every screen has **loading, empty, error, unavailable, and success** states.
- Accessibility: WCAG AA contrast, visible focus, keyboard nav (web), TalkBack labels (Android), 44px+ touch targets, color+text/icon for status (not color only).
- Global audience: locale-ready dates/times/numbers/timezones; RTL-ready layout later.

### Core component system
App shell/nav, search bar, sport filter chips, league/competition selector, featured hero card, article/news card, compact news row, live score ticker, match card, match status badge, score row, event timeline, standings table, stats table/panel, team card, player card, follow button, bookmark/save button, share button, notification bell/list item, community post card, comment thread, post composer, poll card, report dialog, moderation badge, profile avatar, settings row/toggle, empty state block, skeleton loader, error/retry banner, toast/snackbar, pagination/load-more.

---

## 2. Web pages/screens (every conceivable)

### A. Public / discovery
| # | Page | Purpose | Key UI sections / components | Design explanation |
|---|---|---|---|---|
| W-01 | Home (`/`) | Main entry; personalized/general sports hub | Top nav, hero featured story, live-now strip, “For you / Latest” feed tabs, upcoming fixtures panel, trending communities, sport discovery chips, footer | First impression. Above fold shows brand + biggest story + live action. Two-column desktop: main feed left, fixtures/communities right. On mobile web collapses to single column with live strip horizontal scroll. |
| W-02 | News listing (`/news`) | Browse all news | Filter bar (sport, competition, source, date), sort (latest/trending), article cards grid/list, pagination/infinite load | Editorial/newsroom feel. Clear filters, source logos/names, timestamps. External cards show “Read original”. |
| W-03 | Article detail (`/news/[slug]`) | Read Sporteefied article or external-link article page | Breadcrumb, sport/competition tags, headline, byline, publish/update time, hero image (rights-safe), summary/body (editorial) or excerpt+prominent “Read original” CTA (external), related stories, share/bookmark/follow | Trust layout. External article template must make source obvious and avoid pretending full content is owned. Related stories and team/player tags at bottom. |
| W-04 | Live hub (`/live`) | All live/upcoming/recent events | Date picker, sport filters, status tabs (Live/Upcoming/Final), grouped match cards by competition | Fast-scan scoreboard page. Live cards have red LIVE badge and “updated Xs ago”. Empty state: “No live matches right now” + upcoming. |
| W-05 | Scores/results (`/scores`) | Completed/in-progress results | Date selector, sport/competition filters, result cards, score tables | Dense but readable score list. Final scores prominent; tap to match detail. |
| W-06 | Fixtures/schedule (`/fixtures`) | Upcoming events | Calendar/date strip, competition filters, fixture cards with kickoff time/timezone | Planning view. Local timezone shown with option to view original timezone. |
| W-07 | Match/event detail (`/events/[id]`) | Single event hub | Match header (teams/players, score, status), tabs Overview/Timeline/Stats/Lineups/Standings/News (as available), data provenance/freshness | The core live-data page. Header always visible. Each tab has unavailable state when provider data missing. Sport-specific layout (football lineup vs tennis sets). |
| W-08 | Sports directory (`/sports`) | Browse all sports | Sport category sections/grid, search, featured sports | Extensible catalog. Every sport has a card even if only news/community available. |
| W-09 | Sport hub (`/sports/[slug]`) | Single sport landing | Sport hero, follow button, tabs News/Fixtures/Results/Competitions/Teams/Communities, trending items | Hub page per sport. Works for news-only sports (hide empty data tabs, show news/community). |
| W-10 | Competitions directory (`/competitions`) | Browse leagues/tournaments | Filter by sport/region, competition cards | Discovery for leagues/cups/tours. |
| W-11 | Competition detail (`/competitions/[id]`) | League/tournament hub | Competition header, season selector, tabs Overview/Fixtures/Results/Standings/Stats/News | Standings table prominent when available. Season selector clear. |
| W-12 | Teams directory (`/teams`) | Browse/search teams | Search, sport filter, team cards | Useful for follow flow. |
| W-13 | Team detail (`/teams/[id]`) | Team hub | Team header (logo/name/country/follow), tabs Overview/Matches/Squad/Stats/News/Community | Team-centric home. Squad/stats unavailable states. |
| W-14 | Players directory (`/players`) | Browse/search players | Search, sport/team filters, player cards | Discovery + search support. |
| W-15 | Player detail (`/players/[id]`) | Player profile | Player header, bio basics, stats by season/competition, recent matches, related news | Stat panels adapt by sport. |
| W-16 | Communities directory (`/communities`) | Discover communities | Search, sport filters, community cards (members/rules/active), join button | Community discovery. Shows moderation/rules indicator. |
| W-17 | Community detail (`/communities/[slug]`) | Community feed | Community header, rules/join button, post composer (if allowed), feed tabs Hot/New/Top, polls, pinned posts | Social feed but moderated. Report action on posts/comments. |
| W-18 | Post detail (`/communities/[slug]/posts/[id]`) | Single post + comments | Post content, reactions (if enabled), comment thread, report/share | Clean threaded discussion. Deleted/removed states. |
| W-19 | Search (`/search`) | Global search | Search input, tabs All/News/Teams/Players/Competitions/Communities, filters, recent searches | Fast results with type badges. Empty/no-result state helpful. |
| W-20 | Videos/highlights (`/videos`) | Permitted video/links hub | Video cards, sport filters, source/rights label | Only rights-cleared embeds/links. No hosted pirated streams. |
| W-21 | Notifications (`/notifications`) | In-app notification center | Notification list, unread/read filter, mark all read, settings link | Deep links to target entity. |
| W-22 | Bookmarks/saved (`/saved`) | Saved content | Saved articles/events/posts tabs | Simple personal library. |

### B. Auth / account
| # | Page | Purpose | Key UI sections / components | Design explanation |
|---|---|---|---|---|
| W-23 | Sign in (`/auth`) | Account access | Email/password, email OTP/magic link, configured OAuth providers, forgot-password action, guest link | Guest browsing is approved; concise, accessible error and rate-limit states. |
| W-24 | Sign up (`/auth`, create-account state) | Optional registration | Email/password, confirmation note, privacy/terms links | Self-service registration for protected features; do not block public reading. |
| W-25 | Forgot/reset password (`/auth` recovery state; `/auth/reset-password`) | Recovery | Recovery email, reset confirmation, new password form | Calm, clear states; link errors and expired-token recovery. |
| W-26 | Email verification / callback (`/auth/callback`) | Auth completion | Success/failure state, continue CTA | Handles email OTP/magic-link and configured OAuth callbacks. |
| W-27 | Onboarding (`/onboarding`) | Personalize interests | Stepper: pick favorite sports/teams/competitions, follow suggestions, notification opt-in (optional) | Skippable but encouraged. Big tappable chips/cards. |

### C. User / settings
| # | Page | Purpose | Key UI sections / components | Design explanation |
|---|---|---|---|---|
| W-28 | Profile (`/profile/[handle]`) | Public profile | Avatar, bio, follows, public activity (if allowed), edit button (own) | Privacy-respecting. No private data leak. |
| W-29 | My profile/settings (`/settings`) | Account management | Sections: profile, preferences, notifications, privacy, account/security, delete account request | Plain settings layout, clear toggles. |
| W-30 | Notification settings (`/settings/notifications`) | Control alerts | Per-sport/team/event/community toggles, channels | Granular but simple. |
| W-31 | Privacy/data settings (`/settings/privacy`) | Privacy controls | Data export/delete request, visibility, consent/settings links | GDPR-aware clarity. |

### D. Editorial / admin / moderation (role-gated)
| # | Page | Purpose | Key UI sections / components | Design explanation |
|---|---|---|---|---|
| W-32 | Admin dashboard (`/admin`) | Ops overview | KPI cards (users, posts, reports, ingestion health), alerts, recent activity | Functional admin console, not flashy. |
| W-33 | Editorial article list (`/admin/articles`) | Manage articles | Table/list, status filters, search, create button | Draft/review/published states visible. |
| W-34 | Article editor (`/admin/articles/[id]`) | Create/edit article | Title/slug/summary/body editor, tags, sport/competition/team links, source attribution fields, preview, publish/schedule | Clear editorial workflow; version history panel. |
| W-35 | Media library (`/admin/media`) | Manage assets | Asset grid, upload/link, rights/attribution metadata | Rights status required field. |
| W-36 | Sports taxonomy admin (`/admin/sports`) | Manage sports/competitions/teams/players | CRUD tables, mapping status | Operational data management. |
| W-37 | Provider/integration admin (`/admin/providers`) | Manage sources | Provider list, enabled/disabled, ToS/rights status, mapping health, sync controls | Rights gate visible before enable. |
| W-38 | Ingestion jobs/logs (`/admin/ingestion`) | Monitor pipelines | Job table, status, last run, errors, retry | Ops/debug view. |
| W-39 | Moderation queue (`/admin/moderation`) | Review reports | Report queue, filters, content preview, user history, action buttons | Safety-critical. Audit trail visible. |
| W-40 | User management (`/admin/users`) | Manage users/roles | User search, role assignment, suspend/ban, audit | Least-privilege role controls. |
| W-41 | Audit logs (`/admin/audit`) | Trace actions | Filterable audit table | Compliance/ops. |
| W-42 | Site settings (`/admin/settings`) | Platform config | Feature flags, nav/content toggles, policy links | Controlled changes. |

### E. System/support/legal
| # | Page | Purpose | Key UI sections / components | Design explanation |
|---|---|---|---|---|
| W-43 | About Sporteefied (`/about`) | Brand/publisher info | Mission, what Sporteefied is, contact, attribution policy | Required trust page; useful for Play Store/news policy. |
| W-44 | Contact (`/contact`) | Support/contact | Contact form/email, issue categories | Simple. |
| W-45 | Terms of Service (`/terms`) | Legal terms | Readable legal text | Plain layout. |
| W-46 | Privacy Policy (`/privacy`) | Privacy terms | Data use/rights/retention/deletion | GDPR-aware. |
| W-47 | Community Rules (`/community-rules`) | UGC rules | Rules, reporting, enforcement | Must be visible before/within community. |
| W-48 | Attribution / Sources (`/sources`) | Source credits | Provider/source list, attribution notes, link policy | Transparency for data/news sources. |
| W-49 | 404 Not Found | Missing page | Helpful message, search/home CTA | Branded empty state. |
| W-50 | 500/Error / maintenance | Failure state | Retry/home/status message | Calm error state, no technical leak. |

---

## 3. Android screens (every conceivable)

### A. Core app
| # | Screen | Purpose | Key UI sections / components | Design explanation |
|---|---|---|---|---|
| A-01 | Splash / launch | Brand + bootstrap | Sporteefied logo, subtle loading | Fast, no permission prompts. |
| A-02 | Onboarding | Intro + interests | 2-3 value slides, sport/team picker, continue/skip | Skippable. Big tap targets. |
| A-03 | Sign in | Auth | Email/password, OAuth options if enabled, forgot password | Native mobile form. |
| A-04 | Sign up | Registration | Minimal form, terms/privacy | Simple. |
| A-05 | Forgot/reset password | Recovery | Email/reset flow | Clear states. |
| A-06 | Home feed | Main personalized hub | Top bar (logo/search/notifications), live strip, featured story, feed cards, quick sport chips | Bottom-nav home. Scroll feed, pull refresh. |
| A-07 | Live | Live/upcoming/recent | Date/sport filters, grouped match cards | Fast scan; sticky filters. |
| A-08 | Match/event detail | Event hub | Header score/status, tabs Overview/Stats/Lineups/Timeline/News | Swipe tabs; unavailable states. |
| A-09 | News list | Browse news | Filters, cards, infinite scroll | Compact mobile cards. |
| A-10 | Article detail | Read article | Headline/meta/hero/summary/body or external link CTA | External opens in-app browser/custom tab. |
| A-11 | Discover | Browse sports/entities | Search, sports grid, competitions/teams/players sections | Discovery hub (matches web Sports+directories). |
| A-12 | Sport detail | Sport hub | Follow, news/events/competitions/communities tabs | Handles news-only sports. |
| A-13 | Competition detail | Competition hub | Standings/fixtures/results/news tabs | Table horizontal scroll on mobile. |
| A-14 | Team detail | Team hub | Follow, matches/squad/stats/news | Put team identity and follow action first, then next match/recent form and swipeable tabs; hide unavailable stats rather than showing empty numbers. |
| A-15 | Player detail | Player hub | Stats/profile/news | Lead with name, team/sport, and a concise bio; use sport-specific stat cards and clearly label season/competition and data freshness. |
| A-16 | Communities list | Discover communities | Search/filter/join | Show topic, sport, community rules indicator, and membership state on each card; joining is a clear one-tap action with a confirmation state. |
| A-17 | Community feed | Community posts | Header/rules, post composer, feed | Moderation-safe UI. |
| A-18 | Post detail | Post + comments | Thread, reply, report/share | Make the original post prominent and comments easy to scan; keep reply, share, and report actions accessible without crowding. Respect removed/locked states. |
| A-19 | Create post | Compose UGC | Community picker, title/body, submit | Rate-limit/moderation feedback. |
| A-20 | Search | Global search | Search bar, typed results tabs | Recent searches. |
| A-21 | Notifications inbox | In-app notifications | Read/unread list, deep links | Group by recency, show unread state clearly, and deep-link each item to its match/story/community; include a useful empty state. |
| A-22 | Profile | User profile | Avatar, follows, saved, activity | Separate public profile content from private account controls; show edit actions only to the profile owner and honor visibility settings. |
| A-23 | Saved/bookmarks | Saved items | Articles/events tabs | Treat as a personal library with content-type filters, remove/save controls, and a first-save empty state. |
| A-24 | Settings | Preferences | Notifications, privacy, theme, account, about/legal | Use grouped native-feeling rows with concise descriptions; destructive actions are separated and require confirmation. |
| A-25 | Notification settings | Alert controls | Per-entity toggles | Organize toggles by followed sport/team/event/community and explain device-level notification permissions separately from in-app preferences. |
| A-26 | Privacy/data settings | Privacy controls | Delete/export request, policy links | Explain export and deletion steps in plain language, provide status/confirmation, and avoid exposing sensitive account data in screenshots. |
| A-27 | Report content | Report flow | Reason picker, details, submit | Modal/screen, confirmation. |
| A-28 | About/legal/sources | Trust pages | About, contact, terms, privacy, rules, sources | Required for store/trust. |

### B. Android system states / modals (must be designed)
| # | Screen/state | Design explanation |
|---|---|---|
| A-29 | Empty states (no follows, no live, no results, no notifications) | Friendly illustration/icon + clear CTA. |
| A-30 | Loading skeletons | Match final layout. |
| A-31 | Error/offline state | Retry, cached content note when available. |
| A-32 | Permission prompt rationale (notifications) | Explain value before OS prompt. |
| A-33 | Share sheet/deep-link landing | Opens correct entity screen. |
| A-34 | Moderation/removed content state | “Content unavailable/removed” with policy context. |
| A-35 | Account deleted/disabled state | Clear support path. |

---

## 4. Google Stitch prompt (copy-paste)

Use the full prompt below as the master brief in Google Stitch. It enumerates all 50 web page templates and 35 Android screens/states in this inventory. Ask Stitch to create named frames/pages and keep one shared design system. A single generation may not be able to render every frame at once; if it stops early, keep the same project and generate the remaining screen groups in batches using the same master brief (do not redesign the tokens or navigation). The short version is only a fallback if the prompt field has a strict length limit.

### Full prompt

```text
Design a premium, dark-first, multi-sport media and fan-community product UI for "Sporteefied" (tagline: "Every Sport. Every Story. Every Fan."). Create a complete, cohesive design system and the full screen inventory below for responsive web and Android mobile. Treat each numbered route/screen as a separate named frame; do not silently omit or merge screens. If one generation cannot fit all frames, first create the design system and core shells, then continue the remaining named screen groups in batches within the same project while preserving tokens, components, navigation, and interaction patterns.

BRAND / VISUAL:
- Premium global sports editorial + live scores + fan community.
- Dark-first theme. Background #0B0F14, elevated cards #121923, surface hover #182131, borders #243041, primary text #F5F7FA, secondary text #A7B3C2, brand accent green #3DDC97, secondary accent blue #4EA1FF, live red #FF5A5A, warning #FFB454.
- Modern geometric sans-serif typography (Inter/Manrope style), strong headline hierarchy, tabular numerals for scores/stats.
- Rounded corners (12-16px cards, 10px buttons/chips), subtle borders, minimal shadows, clean line icons.
- Spacious but data-dense. No clutter. Trustworthy, fast, modern sports product feel (not generic template).

UX RULES TO SHOW IN UI:
- External news is snippet + attribution + "Read original" link (never full scraped article). Show publisher name and timestamp on news cards.
- Live data shows status badges: LIVE, FT, Scheduled, Postponed, Cancelled; show "Last updated" and timezone.
- Missing data states show "Unavailable" (never fake zeros).
- Include realistic empty/loading/error states.
- Accessible high contrast, clear labels, color+text status indicators.

WEB SCREENS (responsive desktop and mobile web; name each frame with route):
- W-01 `/`: Home with Sporteefied nav, featured story, live score strip, For You/Latest feed, upcoming fixtures and trending communities sidebar; responsive layout collapses cleanly to one column.
- W-02 `/news`: news listing with sport/competition/source/date filters and latest/trending sort.
- W-03 `/news/[slug]`: make two variants: external-source summary with publisher, timestamp, permitted excerpt and prominent “Read original”; Sporteefied-authored article with byline and article body.
- W-04 `/live`: Live/Upcoming/Final tabs, date and sport filters, grouped event cards, “no live matches” state.
- W-05 `/scores`: date-filtered score/result list; W-06 `/fixtures`: date strip, kickoff time and timezone.
- W-07 `/events/[id]`: event header plus Overview/Timeline/Stats/Lineups/Standings/News tabs; show a real-looking unavailable-data example.
- W-08 `/sports`: all-sports directory; W-09 `/sports/[slug]`: sport hub with follow action and available News/Fixtures/Results/Competitions/Teams/Communities tabs.
- W-10 `/competitions`: directory; W-11 `/competitions/[id]`: competition hub with season selector, standings, fixtures, results, stats and news.
- W-12 `/teams`: team directory; W-13 `/teams/[id]`: team hub with Overview/Matches/Squad/Stats/News/Community.
- W-14 `/players`: player directory; W-15 `/players/[id]`: profile, sport-specific stats, recent matches and related news.
- W-16 `/communities`: community directory; W-17 `/communities/[slug]`: rules, join state, post composer, Hot/New/Top feed, polls and report controls; W-18 `/communities/[slug]/posts/[id]`: post and threaded comments.
- W-19 `/search`: global search with All/News/Teams/Players/Competitions/Communities tabs, filters and no-results state.
- W-20 `/videos`: only rights-cleared embeds or outbound highlight links, visibly labeled by source/rights; no pirated streaming UI.
- W-21 `/notifications`: unread/read notification center; W-22 `/saved`: saved stories/events/posts library.
- W-23/W-24 `/auth` sign-in and create-account states offer password, email OTP/magic link, configured OAuth, and guest browsing; W-25 `/auth` recovery plus `/auth/reset-password`; W-26 email/OAuth callback success and failure; W-27 onboarding stepper to follow sports/teams/competitions, skippable.
- W-28 `/profile/[handle]`: public profile; W-29 `/settings`: account and preferences; W-30 notification settings; W-31 privacy/data controls including export/delete request.
- W-32 `/admin`: role-gated admin overview with editorial, moderation, ingestion and rights alerts.
- W-33 `/admin/articles`: article list; W-34 `/admin/articles/[id]`: editorial editor with draft/review/publish states, attribution fields and preview; W-35 `/admin/media`: asset library with rights metadata.
- W-36 `/admin/sports`: sport/entity taxonomy management; W-37 `/admin/providers`: integrations with rights/ToS gate and mapping health; W-38 `/admin/ingestion`: jobs/logs/retry.
- W-39 `/admin/moderation`: report queue, content preview, decisions and audit trail; W-40 `/admin/users`: user/role management; W-41 `/admin/audit`: filterable audit log; W-42 `/admin/settings`: feature and policy configuration.
- W-43 `/about`; W-44 `/contact`; W-45 `/terms`; W-46 `/privacy`; W-47 `/community-rules`; W-48 `/sources` attribution/source policy.
- W-49 branded 404; W-50 safe 500/maintenance state. For every major page, also make loading skeleton, empty, error and unavailable-data variants where relevant.

ANDROID SCREENS (native phone frames; use bottom navigation Home/Live/Discover/Community/Profile):
- A-01 branded splash; A-02 skippable onboarding and sports/team picker; A-03 sign-in; A-04 sign-up; A-05 forgot/reset password.
- A-06 Home feed with live strip, hero, feed, sport chips and pull-to-refresh; A-07 Live with date/sport filters; A-08 event detail with score/status and Overview/Stats/Lineups/Timeline/News tabs.
- A-09 news list with filters/infinite scroll; A-10 article detail with source attribution and in-app browser “Read original” action for external content.
- A-11 Discover with sports, competitions, teams and players; A-12 sport hub; A-13 competition detail; A-14 team detail; A-15 player profile.
- A-16 communities list; A-17 community feed with rules/join/post composer; A-18 post and comments; A-19 create-post flow with community picker, validation and moderation feedback.
- A-20 global search and typed result categories; A-21 notifications inbox; A-22 profile; A-23 saved items.
- A-24 settings; A-25 notification preferences; A-26 privacy/data controls; A-27 report-content reason/details/confirmation flow; A-28 About/Contact/Terms/Privacy/Rules/Sources trust pages.
- A-29 empty states (no follows/live/results/notifications); A-30 loading skeletons; A-31 offline/error with retry and cached-content note when available; A-32 notification-permission rationale before the OS prompt; A-33 share/deep-link landing; A-34 removed/locked content; A-35 disabled/deleted account.
- Do not put admin operations in Android for the first design pass; admin is staff-only web.

COMPONENTS TO INCLUDE IN DESIGN SYSTEM:
Buttons, chips, tabs, nav bars, bottom nav, cards (news, match, team, player, community, poll), badges (LIVE/FT/Scheduled), tables (standings/stats), forms, toggles, avatars, skeletons, empty states, error banners, modals, search input, follow/bookmark/share/report actions.

STYLE NOTES:
- Make it feel like a real top-tier sports product (global, multi-sport, not football-only).
- Use realistic sample content: football, basketball, Formula 1, tennis, cricket.
- Show data provenance/freshness subtly ("Updated 2 min ago", "Source: verified provider").
- Keep UI accessible and mobile-friendly.
- Prioritize clarity, trust, and speed.
```

### Short version (if Stitch needs a smaller prompt)

```text
Design a dark-first premium UI for Sporteefied, a global multi-sport news, live scores, and fan-community app ("Every Sport. Every Story. Every Fan."). Use #0B0F14 bg, #121923 cards, #3DDC97 accent, #4EA1FF secondary, #FF5A5A live. Create responsive web + Android screens: Home, News list/detail (external snippet + "Read original"), Live, Scores, Fixtures, Match detail (stats/timeline/lineups/unavailable states), Sports directory, Sport hub, Competition, Team, Player, Communities, Post/comments, Search, Notifications, Saved, Auth/onboarding, Profile/Settings, Admin/moderation, and empty/loading/error states. Include LIVE/FT badges, source attribution, timestamps, follow/bookmark/share/report actions, standings/stats tables, and a cohesive component system. Realistic multi-sport content (football, basketball, F1, tennis, cricket). Premium, clean, data-dense, accessible.
```

## 5. Notes for using the Stitch output

- Treat Stitch output as **visual direction**; implement with our real components/tokens in Next.js + Tailwind and Expo/RN.
- Replace any fake images/text with rights-safe or real verified content.
- Ensure external-news screens always keep source attribution + “Read original”.
- Ensure live/score screens include freshness and unavailable states (no fake zeros).
- Validate accessibility contrast/focus/touch targets before implementation.
