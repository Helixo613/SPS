# Password Security Visualizer

## What This Is

An interactive educational web app that teaches secure password storage using bcrypt while functioning as a real authentication demo. Built for classroom presentations, self-guided learning, and remote access. It explains *why* plaintext storage is dangerous, *how* hashing works, and *what* a breach would reveal — through live animations, guided demos, and quizzes.

## Core Value

A learner who completes the guided demo fully understands why bcrypt matters and how it protects them — without needing any prior security knowledge.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Working landing page with guided demo + free-explore CTAs and process flow visual
- [ ] Registration with email/password/confirm — server-side bcrypt hashing, hash stored only
- [ ] Login with email/password — bcrypt.compare() verification, session cookie on success
- [ ] Protected dashboard showing session status, user email, logout, and security recap
- [ ] Plaintext vs Hash learning page with two-panel comparison (red insecure / green secure)
- [ ] Stored Record page showing DB row (email, hash, created_at) with educational toggle for bad-system mock
- [ ] Register page with live educational visualizer panel (hash animation, strength meter, step summary)
- [ ] Login page with live verification visualizer (compare flow, success/failure states)
- [ ] Breach Simulation Lab with mock leaked DB table showing what attacker sees
- [ ] Compare Methods page — three-column Plaintext vs Encoding vs bcrypt
- [ ] Quiz with 5–8 MCQ questions, score, explanations, retry
- [ ] Guided Demo /demo stepper with 7 steps, next/prev/restart controls
- [ ] Vercel deployment readiness (env vars, neon DB connection)
- [ ] Educational disclaimer visible throughout

### Out of Scope

- OAuth / social login — out of scope for this focused demo app
- Email verification / forgot password — unnecessary complexity for teaching tool
- OTP / 2FA — overkill for educational scope
- Enterprise RBAC — not the audience
- Overengineered analytics — distraction from core educational value
- Microservices — Next.js monorepo is sufficient

## Context

- **Audience**: Beginners learning cybersecurity concepts — students, bootcamp learners, tech presenters
- **Usage**: Live classroom demos, self-guided study, portfolio showcase
- **Deployment target**: Vercel (serverless) with Neon PostgreSQL (serverless Postgres)
- **Educational priority**: Clarity over complexity — every page teaches one concept clearly
- **Security rules**: Never store plaintext; never hash client-side; always server-side bcrypt; secure cookies; mock-only plaintext examples

## Constraints

- **Tech Stack**: Next.js 14+ (App Router), React, Tailwind CSS, Framer Motion, Lucide React, bcryptjs, Neon PostgreSQL — all required
- **Runtime**: Node runtime required for bcryptjs (not Edge runtime)
- **Security**: All auth logic server-side; never expose real plaintext; educational disclaimer required
- **Scope**: 7 phases from the brief — do not overbuild

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js App Router + Server Actions | Keeps auth server-side naturally, aligns with Vercel deployment | — Pending |
| bcryptjs (not bcrypt native) | Cross-platform, no native bindings required for Vercel deploy | — Pending |
| Neon PostgreSQL | Serverless Postgres, first-class Vercel integration, free tier | — Pending |
| Cookie-based sessions (iron-session or jose) | Simple, secure, no DB session store needed at this scale | — Pending |
| Mock data only for breach/plaintext pages | Security rule: never show real plaintext from DB | — Pending |
| Tailwind CSS | Required by brief; fast UI iteration | — Pending |
| Framer Motion for animations | Required; used lightly for clarity over fancy motion | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-13 after initialization from Agent Execution Brief*
