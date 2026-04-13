# Research Summary

**Project:** Password Security Visualizer
**Synthesized:** 2026-04-13
**Sources:** STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md

---

## Stack Decision

**Confirmed stack (no changes from brief):**

| Technology | Version | Key Decision |
|------------|---------|--------------|
| Next.js | ^14.2.0 | App Router + Server Actions for server-side auth |
| Tailwind CSS | ^3.4.1 | Utility CSS |
| Framer Motion | ^11.0.0 | Step animations and visualizer transitions |
| @neondatabase/serverless | ^0.9.0 | HTTP-based Postgres for Vercel serverless |
| bcryptjs | ^2.4.3 | Pure JS — no native deps, Vercel-safe |
| iron-session | ^8.0.2 | **Recommended** over jose JWT — simpler, App Router native |
| zod | ^3.22.0 | Input validation in Server Actions |

**Install command:**
```bash
npx create-next-app@14.2.0 ./ --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
npm install framer-motion lucide-react @neondatabase/serverless bcryptjs iron-session zod clsx tailwind-merge
npm install -D @types/bcryptjs
```

---

## Table Stakes Features (All Required in v1)

All features from the Agent Execution Brief are v1 scope — this is an educational demo tool, not an iterative startup product.

1. Registration with bcrypt hashing + live visualizer
2. Login with bcrypt.compare + verification visualizer
3. Protected dashboard with session display + logout
4. Plaintext vs Hash learning page (static, two-panel)
5. Stored Record page with bad-system toggle (mock only)
6. Breach Simulation Lab (mock data only — never real user data)
7. Compare Methods page (three-column static)
8. Quiz (5-8 MCQ with explanations + retry)
9. Guided Demo Mode (/demo — 7 steps, standalone, no login required)
10. Seeded demo account (demo@example.com / DemoPass123)

---

## Architecture Key Decisions

1. **Server Actions** (not API routes) for register/login — cleaner form integration with `useActionState`
2. **Server Actions return educational step data** — the same action that hashes the password returns `{ steps: { saltGenerated, hashGenerated, ... } }` for the visualizer to animate
3. **Visualizers are pure display components** — they receive data as props, never fetch themselves
4. **Demo Mode works without auth** — uses mock data from `lib/demo-data.ts`; no login required to present
5. **Route protection via `middleware.ts`** — guards `/dashboard/*` routes
6. **`lib/db.ts` at module level** — critical for Vercel serverless connection reuse

---

## Watch Out For (Top Pitfalls)

| # | Pitfall | Where to Prevent |
|---|---------|-----------------|
| 1 | bcryptjs in client bundle | Phase 1 project structure |
| 2 | `password_hash` leaking to client props | Phase 2 — SELECT specific columns only |
| 3 | `neon()` called inside request handlers | Phase 1 — `lib/db.ts` at module level |
| 4 | Edge Runtime with bcryptjs | Phase 2 — `export const runtime = "nodejs"` |
| 5 | Missing `httpOnly` on session cookie | Phase 2 — iron-session config |
| 6 | Real data in breach lab | Phase 4 — always use `lib/demo-data.ts` |
| 7 | Cognitive overload per page | Phase 6 — one concept per page rule |

---

## Build Order (Phases Implied by Dependencies)

```
Phase 1: Foundation
  → Next.js scaffold + Tailwind + Neon schema + lib/db.ts + layout/navbar/footer

Phase 2: Auth Core
  → Server Actions (register, login, logout) + iron-session + middleware + route protection

Phase 3: Core Teaching Pages
  → Register page (two-column + visualizer) + Login page (two-column + visualizer) + Dashboard

Phase 4: Learning Expansion
  → Plaintext vs Hash + Stored Record + Breach Lab + Compare Methods
  → All use lib/demo-data.ts — no auth dependency

Phase 5: Demo + Quiz
  → /demo (7-step stepper) + /quiz (MCQ engine)
  → Demo uses visualizer components built in Phase 3

Phase 6: Polish
  → Framer Motion refinement + responsive + copy + disclaimer + seeded demo account

Phase 7: Deploy Prep
  → Env vars + Vercel config + final testing
```

---

## Environment Variables Required

```
DATABASE_URL=postgresql://...neon.tech/...?sslmode=require
SECRET_COOKIE_PASSWORD=<32+ character random string for iron-session>
```

---

## Research Files

- [STACK.md](.planning/research/STACK.md) — Exact versions, installation, Neon/Vercel integration
- [FEATURES.md](.planning/research/FEATURES.md) — Feature landscape, anti-features, dependencies
- [ARCHITECTURE.md](.planning/research/ARCHITECTURE.md) — Project structure, data flows, patterns
- [PITFALLS.md](.planning/research/PITFALLS.md) — Critical mistakes to avoid per phase

---
*Research synthesized: 2026-04-13*
