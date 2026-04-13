---
phase: 1
plan: 2
subsystem: foundation
tags: [database, session, middleware, neon, iron-session, postgresql]
dependency_graph:
  requires: [nextjs-scaffold, core-deps]
  provides: [neon-db-connection, session-config, middleware-stub, users-schema]
  affects: [auth-core, all-subsequent-plans]
tech_stack:
  added: []
  patterns:
    - Module-level Neon SQL connection (HTTP transport, serverless-safe)
    - iron-session v8 SessionOptions pattern (generic-based, not module augmentation)
    - Next.js Edge Runtime middleware stub (no Node.js-only imports)
key_files:
  created:
    - lib/db.ts
    - lib/session.ts
    - middleware.ts
    - .env.local.example
    - scripts/seed.sql
    - .gitignore
  modified: []
decisions:
  - iron-session v8 exports SessionOptions (not IronSessionOptions) — plan had wrong type
  - .gitignore created manually (missing from Plan 1.1 manual scaffold)
  - sessionOptions uses SessionOptions type for correct v8 API compatibility
metrics:
  duration: 213s
  completed: "2026-04-13"
  tasks_completed: 4
  files_created: 6
---

# Phase 1 Plan 2: Database Setup + Schema Summary

## One-liner

Neon PostgreSQL connection (module-level HTTP transport), iron-session v8 options with SessionData interface, Edge-safe middleware stub, and users table schema with UNIQUE email constraint.

## Tasks Completed

| Task    | Name                                        | Commit  | Status |
|---------|---------------------------------------------|---------|--------|
| 1.2-01  | Create Neon database connection module      | edd77ac | Done   |
| 1.2-02  | Configure iron-session v8 session options   | cbcb902 | Done   |
| 1.2-03  | Create middleware.ts stub at project root   | c5f4916 | Done   |
| 1.2-04  | Create .env.local.example + seed.sql schema | 0d562f4 | Done   |

## What Was Built

- **lib/db.ts** exports a module-level `sql` tagged template function using `@neondatabase/serverless`. The connection is initialized once at module load — never inside a request handler — ensuring correct reuse on warm serverless invocations. Includes a schema comment documenting the `CREATE TABLE IF NOT EXISTS users` DDL.
- **lib/session.ts** exports `SessionData` interface (`userId?: number`, `email?: string`, `isLoggedIn?: boolean`) and `sessionOptions` of type `SessionOptions` (iron-session v8 API). Cookie name is `sps-session`; secure flag is production-only; httpOnly is always true.
- **middleware.ts** at project root (not in `app/`) is a Phase 1 passthrough stub. It exports a `middleware` function returning `NextResponse.next()` and a `config.matcher` array for `/demo/:path*`, `/quiz/:path*`, `/profile/:path*`. No Node.js-only imports — Edge Runtime safe.
- **.env.local.example** documents `DATABASE_URL` (Neon connection string) and `SESSION_SECRET` (>=32 char requirement) with generation instructions.
- **scripts/seed.sql** contains the full `CREATE TABLE IF NOT EXISTS users` DDL with `id SERIAL PRIMARY KEY`, `email TEXT UNIQUE NOT NULL`, `password_hash TEXT NOT NULL`, `created_at TIMESTAMPTZ DEFAULT NOW()`.
- **.gitignore** created with standard Next.js patterns including `.env*.local` and `.env.local` entries (was missing from Plan 1.1's manual scaffold).

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Used `SessionOptions` type (not `IronSessionOptions`) | iron-session v8 exports `SessionOptions`; `IronSessionOptions` is v6/v7 pattern — plan had wrong type name |
| Created .gitignore in this plan | Plan 1.1 used manual scaffold instead of create-next-app, so .gitignore was never created |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Wrong iron-session type name in plan**
- **Found during:** Task 1.2-02
- **Issue:** Plan specified `import type { IronSessionOptions } from 'iron-session'` but iron-session v8 exports `SessionOptions`, not `IronSessionOptions`. Using `IronSessionOptions` would cause a TypeScript error.
- **Fix:** Used `import type { SessionOptions } from 'iron-session'` and typed `sessionOptions` as `SessionOptions`.
- **Files modified:** lib/session.ts
- **Commit:** cbcb902

**2. [Rule 2 - Missing Critical Functionality] Created .gitignore**
- **Found during:** Task 1.2-04
- **Issue:** `.gitignore` was missing (Plan 1.1 used manual scaffold instead of `create-next-app`). Without it, `.env.local` containing real DB credentials could be accidentally committed.
- **Fix:** Created standard Next.js `.gitignore` with `.env*.local` and `.env.local` patterns.
- **Files modified:** .gitignore
- **Commit:** 0d562f4

## Known Stubs

- **middleware.ts** — intentional Phase 1 passthrough. Plan 3 will replace with iron-session auth checks for protected routes.

## Threat Flags

None — this plan creates no network endpoints, auth paths, or trust boundaries. `lib/db.ts` is a connection module only; no queries are executed in this plan.

## Self-Check: PASSED

- [x] lib/db.ts exists with module-level `const sql = neon(process.env.DATABASE_URL!)`
- [x] lib/session.ts exists with `SessionData` interface and `sessionOptions`
- [x] middleware.ts exists at project root (not in app/)
- [x] .env.local.example exists with DATABASE_URL and SESSION_SECRET
- [x] scripts/seed.sql exists with CREATE TABLE IF NOT EXISTS users and UNIQUE constraint
- [x] .gitignore exists and covers .env.local
- [x] Commits edd77ac, cbcb902, c5f4916, 0d562f4 exist in git log
- [x] `tsc --noEmit` exits 0 after all files created
