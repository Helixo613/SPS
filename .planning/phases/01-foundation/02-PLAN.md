---
plan: 1.2
wave: 2
depends_on:
  - 1.1
files_modified:
  - lib/db.ts
  - lib/session.ts
  - middleware.ts
  - .env.local.example
autonomous: true
requirements:
  - FOUND-02
  - FOUND-03
---

# Plan 1.2: Database Setup + Schema

## Objective

Establish the Neon PostgreSQL connection using the `@neondatabase/serverless` HTTP driver with the mandatory module-level connection pattern. Create the `users` table schema, configure iron-session v8 for encrypted cookie sessions, add a stub middleware.ts for future route protection, and provide environment variable templates. This plan wires up all backend infrastructure needed by authentication phases.

## must_haves

- [ ] `lib/db.ts` exports a module-level `sql` tagged-template function connected to Neon via `DATABASE_URL`
- [ ] `users` table exists in Neon DB with schema: `id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW()`
- [ ] `lib/session.ts` exports `sessionOptions` (iron-session v8 config) and `SessionData` interface
- [ ] `middleware.ts` exists at project root (not in `app/`) with stub passthrough and route matchers
- [ ] `.env.local.example` documents all required environment variables

## Tasks

<task id="1.2-01">
<title>Create Neon database connection module</title>

<read_first>
- `package.json` — verify `@neondatabase/serverless` is installed
- `lib/db.ts` — check if already exists before creating
</read_first>

<action>
Create `lib/db.ts` with a module-level Neon connection. The `sql` tagged template function MUST be at module level — never inside a request handler or component, as this prevents connection reuse on warm serverless invocations.

```typescript
import { neon } from '@neondatabase/serverless';

/**
 * Module-level Neon SQL connection.
 * IMPORTANT: Never move this inside a request handler — it must be
 * initialized once and reused across warm serverless invocations.
 * Uses HTTP transport (not WebSocket) — safe for all Vercel regions.
 */
const sql = neon(process.env.DATABASE_URL!);

export { sql };
```

**How `neon()` works:**
- Returns a tagged template function: `` await sql`SELECT * FROM users WHERE id = ${id}` ``
- Uses HTTP transport — no persistent TCP connection, works in Edge and Node runtimes
- `process.env.DATABASE_URL` must be set in `.env.local` at runtime (Neon connection string)
</action>

<automated>
```bash
test -f lib/db.ts && echo "file PASS" || echo "file FAIL"
grep -q "const sql = neon(" lib/db.ts && echo "module-level PASS" || echo "module-level FAIL"
grep -q "export { sql }" lib/db.ts && echo "export PASS" || echo "export FAIL"
grep -q "DATABASE_URL" lib/db.ts && echo "env var PASS" || echo "env var FAIL"
```
</automated>

<acceptance_criteria>
- `lib/db.ts` exists
- `lib/db.ts` contains `const sql = neon(process.env.DATABASE_URL!)`
- `lib/db.ts` contains `export { sql }`
- The `neon()` call is at module level (not inside any function)
- `npx tsc --noEmit` exits 0 after this file is created
</acceptance_criteria>
</task>

<task id="1.2-02">
<title>Configure iron-session v8 session options</title>

<read_first>
- `lib/session.ts` — check if already exists
- `package.json` — verify `iron-session` is installed (should be from Plan 1.1)
</read_first>

<action>
Create `lib/session.ts` with the iron-session v8 configuration and TypeScript interface. In v8, use generics (`getIronSession<SessionData>`) — NOT module augmentation (that's v6/v7 pattern).

```typescript
import type { IronSessionOptions } from 'iron-session';

/**
 * Session data shape stored in the encrypted cookie.
 * Extended in later phases as auth features are added.
 */
export interface SessionData {
  userId?: number;
  email?: string;
  isLoggedIn?: boolean;
}

/**
 * iron-session v8 configuration.
 * CRITICAL: SESSION_SECRET must be >= 32 characters or iron-session throws at runtime.
 * Usage: const session = await getIronSession<SessionData>(cookies(), sessionOptions);
 */
export const sessionOptions: IronSessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'sps-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
  },
};
```
</action>

<automated>
```bash
test -f lib/session.ts && echo "file PASS" || echo "file FAIL"
grep -q "export interface SessionData" lib/session.ts && echo "interface PASS" || echo "interface FAIL"
grep -q "export const sessionOptions" lib/session.ts && echo "options PASS" || echo "options FAIL"
grep -q "SESSION_SECRET" lib/session.ts && echo "secret PASS" || echo "secret FAIL"
grep -q "sps-session" lib/session.ts && echo "cookieName PASS" || echo "cookieName FAIL"
```
</automated>

<acceptance_criteria>
- `lib/session.ts` exists
- `lib/session.ts` exports `SessionData` interface with `userId?: number`, `email?: string`, `isLoggedIn?: boolean`
- `lib/session.ts` exports `sessionOptions` of type `IronSessionOptions`
- `sessionOptions.cookieName` is `'sps-session'`
- `sessionOptions.password` references `process.env.SESSION_SECRET!`
- `npx tsc --noEmit` exits 0
</acceptance_criteria>
</task>

<task id="1.2-03">
<title>Create middleware.ts stub at project root</title>

<read_first>
- `middleware.ts` — check if already exists at the project root (NOT in app/)
- `next.config.mjs` — verify root directory is project root
</read_first>

<action>
Create `middleware.ts` at the project root (same level as `package.json`, NOT inside `app/`). Phase 1 is a stub passthrough — actual auth checks are added in Phase 3.

**IMPORTANT:** Next.js middleware runs in Edge Runtime by default. Do NOT import bcryptjs or any Node.js-only module here — it will crash.

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Route protection middleware.
 * Phase 1: Stub passthrough — all requests pass through.
 * Phase 3+: Will check iron-session for authenticated routes.
 * 
 * NOTE: This runs in Edge Runtime. Do NOT import bcryptjs here.
 */
export function middleware(request: NextRequest) {
  // Phase 1 stub: pass all requests through
  // Phase 3 will add: session check for protected routes
  return NextResponse.next();
}

export const config = {
  // Routes that will require authentication in Phase 3+
  matcher: [
    '/demo/:path*',
    '/quiz/:path*',
    '/profile/:path*',
  ],
};
```
</action>

<automated>
```bash
test -f middleware.ts && echo "file PASS" || echo "file FAIL"
grep -q "NextResponse.next()" middleware.ts && echo "passthrough PASS" || echo "passthrough FAIL"
grep -q "matcher" middleware.ts && echo "matcher PASS" || echo "matcher FAIL"
grep -q "/demo/:path\*" middleware.ts && echo "demo route PASS" || echo "demo route FAIL"
# Verify it's at root, not in app/
test ! -f app/middleware.ts && echo "location PASS" || echo "location FAIL"
```
</automated>

<acceptance_criteria>
- `middleware.ts` exists at project root (same level as `package.json`)
- `middleware.ts` does NOT exist inside `app/`
- `middleware.ts` exports `middleware` function that returns `NextResponse.next()`
- `middleware.ts` exports `config` with `matcher` array including `/demo/:path*`
- File does NOT import bcryptjs or any Node.js-only module
</acceptance_criteria>
</task>

<task id="1.2-04">
<title>Create .env.local.example and schema migration instructions</title>

<read_first>
- `.env.local` — check if already exists (do NOT overwrite real credentials)
- `.env.local.example` — check if already exists
- `.gitignore` — verify `.env.local` is already gitignored (create-next-app adds this)
</read_first>

<action>
Create `.env.local.example` as a template for required environment variables. Do NOT create `.env.local` itself (that contains real credentials and must be user-created).

**File: `.env.local.example`**
```
# Neon PostgreSQL connection string
# Get from: https://console.neon.tech → Your project → Connection Details
DATABASE_URL=postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require

# iron-session encryption key — MUST be >= 32 characters
# Generate: openssl rand -base64 32
SESSION_SECRET=your-super-secret-key-that-is-at-least-32-characters-long!!

# Next.js automatically sets NODE_ENV — do not set manually
```

**Schema migration instructions** — add as a comment block at the top of `lib/db.ts` (after the import):

Add this to `lib/db.ts` after the existing code:

```typescript
/**
 * DATABASE SCHEMA (run once in Neon SQL console):
 * 
 * CREATE TABLE IF NOT EXISTS users (
 *   id SERIAL PRIMARY KEY,
 *   email TEXT UNIQUE NOT NULL,
 *   password_hash TEXT NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT NOW()
 * );
 */
```

Also create `scripts/seed.sql` with the migration SQL so it can be run directly:

```sql
-- Password Security Visualizer — Schema Migration
-- Run this once in your Neon SQL console or via psql

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```
</action>

<automated>
```bash
test -f .env.local.example && echo "example PASS" || echo "example FAIL"
grep -q "DATABASE_URL" .env.local.example && echo "DATABASE_URL PASS" || echo "DATABASE_URL FAIL"
grep -q "SESSION_SECRET" .env.local.example && echo "SESSION_SECRET PASS" || echo "SESSION_SECRET FAIL"
test -f scripts/seed.sql && echo "seed.sql PASS" || echo "seed.sql FAIL"
grep -q "CREATE TABLE IF NOT EXISTS users" scripts/seed.sql && echo "schema PASS" || echo "schema FAIL"
# Verify .env.local is gitignored
grep -q ".env.local" .gitignore && echo "gitignore PASS" || echo "gitignore FAIL"
```
</automated>

<acceptance_criteria>
- `.env.local.example` exists with `DATABASE_URL` and `SESSION_SECRET` documented
- `scripts/seed.sql` exists with `CREATE TABLE IF NOT EXISTS users` statement
- `scripts/seed.sql` contains `email TEXT UNIQUE NOT NULL` (UNIQUE constraint required by FOUND-03)
- `scripts/seed.sql` contains `password_hash TEXT NOT NULL`
- `scripts/seed.sql` contains `created_at TIMESTAMPTZ DEFAULT NOW()`
- `.env.local` is listed in `.gitignore` (should be automatic from create-next-app)
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 1.2 Verification ==="

# DB module
test -f lib/db.ts && grep -q "const sql = neon(" lib/db.ts \
  && echo "✓ lib/db.ts (module-level connection)" || echo "✗ lib/db.ts issue"

# Session config
test -f lib/session.ts && grep -q "sessionOptions" lib/session.ts \
  && echo "✓ lib/session.ts" || echo "✗ lib/session.ts issue"

# Middleware
test -f middleware.ts && grep -q "NextResponse.next()" middleware.ts \
  && echo "✓ middleware.ts (stub)" || echo "✗ middleware.ts issue"

# Schema
test -f scripts/seed.sql && grep -q "UNIQUE" scripts/seed.sql \
  && echo "✓ seed.sql (UNIQUE constraint)" || echo "✗ seed.sql issue"

# TypeScript
npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] Copy `.env.local.example` to `.env.local` and fill in Neon credentials
- [ ] Run `scripts/seed.sql` in Neon SQL console — verify `users` table created with correct columns
- [ ] Optionally test DB connectivity: in a temporary Server Action, run `` await sql`SELECT 1 as test` `` and log the result
