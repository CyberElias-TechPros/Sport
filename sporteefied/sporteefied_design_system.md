---
name: "Sporteefied Design System"
description: "Dark-first, high-contrast editorial, live-score, and fan-community design system for Sporteefied."
---

## Overview

Sporteefied ("Every Sport. Every Story. Every Fan.") is a global multi-sport media, live-score, and fan-community platform built for speed, editorial clarity, and verifiable trust. The aesthetic is confident, energetic, and data-dense without clutter—combining deep slate-navy surfaces with crisp typography, tabular numerals for live scores, and restrained emerald and sky accents.

Every surface reinforces trust: external news clearly attributes its publisher with a "Read original" action, live events surface status badges alongside timestamps and timezones, and missing provider data explicitly reads "Unavailable" rather than showing fabricated zeros.

## Colors

The palette is dark-first, anchored on a deep obsidian-slate canvas (`#0B0F14`) with stepped card elevation (`#121923` and `#182131`), subtle hairline borders (`#243041`), and crisp off-white typography (`#F5F7FA`).

- **Primary (`#3DDC97`):** Electric mint-emerald reserved for primary CTAs, follow states, and positive confirmation.
- **Secondary (`#4EA1FF`):** Clear sky blue for links, informational tags, and secondary interactive states.
- **Live / Error (`#FF5A5A`):** High-visibility coral-red strictly for verified LIVE status indicators, urgent alerts, and destructive/error states.
- **Warning (`#FFB454`):** Warm amber for postponed/delayed notices and moderation warnings.

```yaml
colors:
  surface: "#0B0F14"
  on-surface: "#F5F7FA"
  surface-container: "#121923"
  on-surface-container: "#F5F7FA"
  surface-container-high: "#182131"
  on-surface-container-high: "#F5F7FA"
  on-surface-variant: "#A7B3C2"
  outline: "#243041"
  outline-strong: "#36465E"
  primary: "#3DDC97"
  on-primary: "#002112"
  primary-container: "#003822"
  on-primary-container: "#BFFFD8"
  secondary: "#4EA1FF"
  on-secondary: "#001C39"
  secondary-container: "#00315C"
  on-secondary-container: "#D3E3FF"
  live: "#FF5A5A"
  on-live: "#410005"
  live-container: "#410005"
  on-live-container: "#FFDAD7"
  error: "#FF5A5A"
  on-error: "#410005"
  error-container: "#68000D"
  on-error-container: "#FFDAD7"
  warning: "#FFB454"
  on-warning: "#2B1700"
  warning-container: "#472A00"
  on-warning-container: "#FFDDB9"
  success: "#3DDC97"
  on-success: "#002112"
```

## Typography

A three-role type system balances editorial authority with compact scoreboard legibility: **Plus Jakarta Sans** for crisp, tight-tracked geometric headlines, **Manrope** for UI and body copy, and **Source Code Pro** with `tabular-nums` for live clocks, scores, and statistical tables.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Manrope"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 17px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Manrope"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-score:
    fontFamily: "Source Code Pro"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
    fontFeature: "tnum"
  mono-stat:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
    fontFeature: "tnum"
```

## Layout & Spacing

Desktop web uses a fixed-max-width 12-column grid (`1280px` container) with a two-column editorial + live-rail split (`8/4` columns) on discovery hubs. Mobile web and Android collapse to a single-column fluid grid with horizontal scroll strips for live match tickers and sport filter chips. All spacing adheres to a `4px`/`8px` grid, with `44px+` minimum touch targets on interactive controls.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  section: 48px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`#0B0F14` -> `#121923` -> `#182131`) paired with crisp `1px` borders (`#243041`) rather than heavy drop shadows. Subtle ambient glow is reserved strictly for active `LIVE` status emphasis so live action stands out without visual noise.

## Shapes

Cards and structural panels use `12px` to `16px` rounded corners; buttons, filter chips, and status badges use `8px` to `10px` corners; avatars and live indicator dots use full pill rounding.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and purposeful (`120ms` for hover/focus state changes, `220ms` for panel/drawer transitions) and respect `prefers-reduced-motion`. Avoid decorative looping animations.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, concise, verifiable, and fan-aware. Never sensationalist or clickbait.
- **Attribution & Trust:** External news always displays publisher name, relative timestamp, permitted excerpt, and a clear `Read original` action.
- **Live & Missing Data:** Status badges always pair color with text (`LIVE`, `FT`, `Scheduled`, `Postponed`, `Cancelled`) plus timezone and `Last updated` freshness. Missing provider stats render `Unavailable`—never `0`.
- **Accessibility:** WCAG AA contrast on all text, visible focus rings, and descriptive labels on icon-only buttons.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
