---
phase: 1
plan: 4
subsystem: home-page
tags: [next.js, framer-motion, lucide-react, tailwind, home-page, animations]
dependency_graph:
  requires: [1.3]
  provides: [home-page, hero-section, flow-strip, concept-cards]
  affects: [app/page.tsx, components/home]
tech_stack:
  added: []
  patterns: [LazyMotion/domAnimation, whileInView scroll-trigger, staggerChildren, Server Component + Client Component split]
key_files:
  created:
    - components/home/Hero.tsx
    - components/home/FlowStrip.tsx
    - components/home/ConceptCards.tsx
  modified:
    - app/page.tsx
decisions:
  - LazyMotion with domAnimation used (not motion) to keep bundle smaller — only animation features loaded lazily
  - app/page.tsx kept as Server Component; animation components are Client Components
  - whileInView with once:true ensures animations only trigger once per page load
metrics:
  duration_minutes: 4
  completed_date: "2026-04-13"
  tasks_completed: 5
  files_changed: 4
---

# Phase 1 Plan 4: Home Page Summary

## One-liner

Landing page with gradient hero, 3-step animated password lifecycle flow strip, and 3 concept cards — all using Framer Motion scroll-triggered animations with brand color tokens.

## What Was Built

The home page (`app/page.tsx`) was assembled as a Next.js Server Component composing three Client Component sections:

1. **Hero** (`components/home/Hero.tsx`) — Full-width hero with gradient "Password Security" heading, animated badge, subtitle, and two CTAs: "Start Guided Demo" (links `/demo`) and "Explore Freely" (links `/register`). Uses `LazyMotion`/`domAnimation` with staggered entry animations on initial mount.

2. **FlowStrip** (`components/home/FlowStrip.tsx`) — 3-step password lifecycle strip (Enter Password → Hash on Server → Store Hash in DB) with `KeyRound`, `Server`, `Database` icons. Sequential `whileInView` scroll-triggered animation with `staggerChildren: 0.3`. Desktop shows arrow separators between steps.

3. **ConceptCards** (`components/home/ConceptCards.tsx`) — 3 semantic `<article>` cards teaching: "Plaintext is Dangerous" (red/brand-insecure), "Hashing is One-Way Protection" (green/brand-secure), "bcrypt is Built for Password Storage" (indigo/brand-accent). Staggered `whileInView` reveal with `once: true`. Hover lift effect.

## Commits

| Task | Commit | Description |
|------|--------|-------------|
| 1.4-01 | 4b9f29e | feat(1.4-01): create Hero section component |
| 1.4-02 | 413c094 | feat(1.4-02): create animated FlowStrip component |
| 1.4-03 | 527150e | feat(1.4-03): create ConceptCards component with staggered scroll animation |
| 1.4-04 | dcb4650 | feat(1.4-04): assemble home page with Hero, FlowStrip, ConceptCards |
| 1.4-05 | 0818061 | chore(1.4-05): TypeScript verification passes |

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None. All three sections render real content. CTA links (`/demo`, `/register`) point to pages not yet built (Phase 2+), but these are intentional forward links — not data stubs.

## Threat Flags

None. This plan creates only static/educational UI with no network endpoints, auth paths, or data access.

## Self-Check

- [x] `components/home/Hero.tsx` exists — FOUND
- [x] `components/home/FlowStrip.tsx` exists — FOUND
- [x] `components/home/ConceptCards.tsx` exists — FOUND
- [x] `app/page.tsx` updated — FOUND
- [x] Commit 4b9f29e — FOUND
- [x] Commit 413c094 — FOUND
- [x] Commit 527150e — FOUND
- [x] Commit dcb4650 — FOUND
- [x] TypeScript clean (`tsc --noEmit` exits 0)

## Self-Check: PASSED
