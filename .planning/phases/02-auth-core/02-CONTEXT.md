---
phase: 02
name: Auth Core
created: 2026-04-13
---

# Phase 2 Context: Auth Core

## Decisions

### 1. Post-Registration Flow
**Decision:** Auto-login → /dashboard

After `registerUser()` succeeds: immediately create iron-session (set `userId`, `email`, `isLoggedIn: true`), save session, then `redirect('/dashboard')`. User never sees a "check your email" or "now go log in" step. Single action = account created + logged in.

**Why:** Best demo UX for an educational tool — one less friction point. Users should feel the payoff immediately.

**Implementation note:** The `registerUser()` Server Action handles both insert + session creation atomically. If insert fails (duplicate email), no session is created.

---

### 2. Register/Login Page Layout
**Decision:** Two-column shell in Phase 2, visualizer filled in Phase 3

Phase 2 builds:
- Left column: fully functional form (register or login)
- Right column: placeholder panel with a subtle "coming soon" or grey background — structurally ready for Phase 3 to drop the visualizer in

This means `app/(auth)/register/page.tsx` and `app/(auth)/login/page.tsx` use a two-column grid layout from day one. Phase 3 only needs to replace the right column content, not restructure the page.

**Route group:** Use `app/(auth)/` route group so register/login share a common layout without a visible URL segment.

---

### 3. Form Validation Errors
**Decision:** Inline under each field

Each form field shows its error directly below it in red (`text-brand-insecure` or `text-red-400`). Use React `useActionState` (or `useState` + form action) to track per-field error state returned from the Server Action.

**Error messages to implement:**
- Email: "Invalid email address" / "Email already registered"
- Password: "Password must be at least 8 characters"
- Confirm password: "Passwords do not match"
- Login failed: "Invalid credentials" (same message for not-found and wrong password — don't leak which)

---

### 4. Dashboard Scope
**Decision:** Security recap hub

Dashboard (`app/(protected)/dashboard/page.tsx`) contains:
1. **Welcome header** — "Welcome back, {email}" 
2. **Session status badge** — green "Active Session" indicator
3. **Security recap card** — "How your password was handled" — 4 steps:
   - Password received (shown as ••••••••)
   - Salt generated
   - Hash generated (bcrypt, cost 10)
   - Stored as hash only (plaintext discarded)
4. **Logout button** — form with `logoutUser()` action, redirects to `/`

Server Component — reads session server-side via `getSession()`. No client state needed.

---

## Locked from Phase 1

- iron-session v8, `SessionOptions` type (not `IronSessionOptions`)
- Cookie name: `sps-session`, `httpOnly: true`, `secure: process.env.NODE_ENV === 'production'`
- DB: `@neondatabase/serverless`, `sql` export from `lib/db.ts`
- Auth: `bcryptjs` cost factor 10
- All auth Server Actions in `server/actions/auth.ts`
- All auth routes: `export const runtime = "nodejs"`
- Never `SELECT password_hash` — only `id`, `email`, `created_at`
- Never hash client-side

## Deferred Ideas

None captured in this session.

## What Downstream Agents Should Know

**Researcher:** Investigate `useActionState` vs manual `useState` for form error handling in Next.js 14 App Router Server Actions. Look into route groups `(auth)` layout patterns. Check iron-session v8 session creation inside a Server Action (not a Route Handler).

**Planner:** Plans should include:
- `app/(auth)/layout.tsx` — shared centered layout for register/login
- `app/(auth)/register/page.tsx` — two-column, left form functional, right placeholder
- `app/(auth)/login/page.tsx` — same structure
- `server/actions/auth.ts` — `registerUser()` creates session + redirects on success
- Dashboard as Server Component reading session, no client state
