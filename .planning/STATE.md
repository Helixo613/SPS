# Project State

**Last updated:** 2026-04-13
**Current phase:** None started
**Next action:** /gsd-discuss-phase 1

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-13)

**Core value:** A learner who completes the guided demo fully understands why bcrypt matters and how it protects them — without needing any prior security knowledge.
**Current focus:** Phase 1 — Foundation

## Phase Status

| Phase | Name | Status |
|-------|------|--------|
| 1 | Foundation | Not started |
| 2 | Auth Core | Not started |
| 3 | Core Teaching Pages | Not started |
| 4 | Learning Expansion | Not started |
| 5 | Demo Mode + Quiz | Not started |
| 6 | Polish | Not started |
| 7 | Deploy Prep | Not started |

## Active Issues

None.

## Key Context for Next Session

- Project initialized from Agent Execution Brief (comprehensive PRD)
- Stack: Next.js 14 App Router + Neon PostgreSQL + bcryptjs + iron-session + Tailwind + Framer Motion
- Session strategy: iron-session v8 (not jose JWT) — simpler, App Router native
- DB driver: @neondatabase/serverless (not pg) — HTTP-based, works in Vercel serverless
- All auth routes need: `export const runtime = "nodejs"` — bcryptjs needs Node runtime
- Never hash client-side; all hashing in server/actions/auth.ts
- Never expose password_hash to client — SELECT only id, email, created_at
- Demo mode (/demo) must work without login — uses lib/demo-data.ts mock data only
- Breach lab and all educational pages use mock data only — never real user data

## Commits

- 1a61faa: chore: add project config
- abeed52: docs: initialize project
- 9e67d23: docs: add research (stack, features, architecture, pitfalls, summary)
- ed1831f: docs: define v1 requirements
