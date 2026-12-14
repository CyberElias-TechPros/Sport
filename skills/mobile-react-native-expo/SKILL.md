# Skill: Android/Mobile (React Native/Expo/TypeScript)

- **ID:** D2
- **Slug:** `mobile-react-native-expo`
- **Phase:** P1,P4 (primary), P5/P6/P7
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Expo app architecture, navigation, deep links, secure storage, push notifications, offline resilience, Play Store release.

## Sporteefied application
Sporteefied Android app with bottom nav, deep links, FCM push, cached screens, EAS free-tier builds, Play Store News policy compliance.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Initialize Expo + TypeScript app; configure EAS build (free tier) and Android package.
- [ ] Implement bottom nav (Home/Live/Discover/Community/Profile) and deep links.
- [ ] Use secure token storage; handle auth/session expiry cleanly.
- [ ] Implement push notifications (FCM) with permission requested at appropriate moment and user prefs.
- [ ] Build offline-resilient cached screens for previously viewed content (resilience, not full offline).
- [ ] Handle intermittent connectivity, retries, and stale-data indicators.
- [ ] Test Android back behavior, screen sizes, and accessibility (TalkBack/labels).
- [ ] Prepare Play Store compliance: News app declaration, contact/about, attribution/link-out, UGC moderation if enabled.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [Razikus/supabase-nextjs-template](https://github.com/Razikus/supabase-nextjs-template) | 317 | Apache-2.0 | A production-ready SaaS template built with Next.js 15, Supabase, and Tailwind CSS. Includes authentication, user management, file storage, task management demos, and secure RLS policies. Now with a complete React Native + Expo mobile app template! Easily customizable with pre-built themes, i18n support (EN/PL/ZH), and legal documents. |
| 2 | [chvvkrishnakumar/NativeShad](https://github.com/chvvkrishnakumar/NativeShad) | 62 | MIT | A production-ready Expo + React Native + TypeScript starter kit with NativeWind (Tailwind CSS), pre-styled UI components, dark mode support, and Expo Router navigation — designed for building beautiful cross-platform iOS & Android apps quickly.  This template brings together best-in-class tools and patterns, including shadcn-style component archite |
| 3 | [Code-with-Beto/ship](https://github.com/Code-with-Beto/ship) | 12 |  | Production-ready React Native template with in-app purchases, AI image generation, and App Store assets — everything you need to ship and monetize from day one. |
| 4 | [MOHAMED-LAAGUILI/react-native-expo-starter-kit](https://github.com/MOHAMED-LAAGUILI/react-native-expo-starter-kit) | 9 | MIT | A production-ready React Native + Expo starter template for building universal mobile apps (iOS, Android, Web) from one TypeScript codebase.  Built on Expo SDK, React , and React Native , it ships with routing, theming, auth, i18n, and a reusable UI kit. |
| 5 | [bhavyajshah/stock-market-app-ui-template](https://github.com/bhavyajshah/stock-market-app-ui-template) | 4 | MIT | A comprehensive, production-ready React Native stock market application built with Expo, featuring real-time market data, portfolio management, SIP investments, IPO applications, and advanced trading tools. |
| 6 | [apozinn/halk](https://github.com/apozinn/halk) | 4 | MIT | A production-ready, end-to-end encrypted chat template built with React Native (Expo) and NestJS. A solid, complete foundation for developers to fork and build their own secure messaging apps. With built-in Signal Protocol encryption, real-time sockets, optimized state management, and a clean, extensible architecture. |
| 7 | [BE-CH/pulse](https://github.com/BE-CH/pulse) | 2 | MIT | Bech Solutions' minimal, performance-first React Native starter template — built on Expo, with carefully curated libraries, modern tooling, and 10,000+ active users behind it. Continuously refined in production apps. |
| 8 | [mmxxtdmk/react-native-meta-quest-starter](https://github.com/mmxxtdmk/react-native-meta-quest-starter) | 1 | MIT | Open-source React Native + Expo starter Jupyter notebook for Meta Quest 3 / Horizon OS using expo-horizon-core. Complete Windows quickstart for VR app development. Public OSS for the Quest community. |
| 9 | [kodnextechnologies/nexwall-react-native-expo-wallpaper-app](https://github.com/kodnextechnologies/nexwall-react-native-expo-wallpaper-app) | 1 | MIT | Open-source React Native (Expo + TypeScript) wallpaper app using the free NexWall Wallpaper API: categories, FlatList infinite-scroll grid, full-screen preview and save to photos with expo-media-library. Handles rate limits (429) and shows remaining quota. MIT licensed starter. |
| 10 | [gks77/production-ready-fullstack-template](https://github.com/gks77/production-ready-fullstack-template) | 1 |  | Production-ready monorepo template with Next.js (web/admin), FastAPI microservices, and React Native Expo mobile app. Designed for scalability, modular architecture, and rapid development. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.