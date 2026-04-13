# Pitfalls Research

**Domain:** Next.js 14 + bcrypt auth + educational web app
**Researched:** 2026-04-13
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Client-Side Hashing Anti-pattern

**What goes wrong:** Developer hashes the password in the browser before sending to the server, thinking it adds security. The hash becomes the "password" — replay attacks still work. Worse, this would contradict the entire educational lesson.

**Why it happens:** Misunderstanding of what hashing protects against. Seeing `bcryptjs` accessible in the browser gives false confidence.

**How to avoid:** Never import `bcryptjs` in Client Components. All hashing in `server/actions/auth.ts` only. Add a lint rule if needed: `no-restricted-imports` for bcryptjs in client files.

**Warning signs:** `bcryptjs` appearing in the client bundle (check `.next/static/chunks/`).

**Phase to address:** Phase 1 (Foundation) — enforce via project structure

---

### Pitfall 2: Exposing Password Hashes in Client Components

**What goes wrong:** A Server Component fetches a full user row (`SELECT *`) and passes the `password_hash` to a Client Component as a prop. The hash appears in the React tree and may be serialized to the client.

**Why it happens:** Convenience — "just pass the whole user object."

**How to avoid:** Always SELECT only needed columns: `SELECT id, email, created_at FROM users`. Create a `SafeUser` type without `password_hash`. Apply this in ALL queries.

**Warning signs:** `password_hash` appearing in React DevTools or network responses.

**Phase to address:** Phase 2 (Auth Core)

---

### Pitfall 3: Connection Limit Exhaustion (Neon + Vercel Serverless)

**What goes wrong:** Every Vercel function invocation creates a new DB connection. With high traffic (or just many parallel demo users), the free-tier Neon limit of 10 connections is hit immediately, causing 500 errors.

**Why it happens:** `neon()` called inside request handlers (re-created per request) rather than at module level.

**How to avoid:**
```typescript
// ✅ CORRECT — module level
import { neon } from "@neondatabase/serverless";
export const sql = neon(process.env.DATABASE_URL!);

// ❌ WRONG — inside handler
export async function registerUser() {
  const sql = neon(process.env.DATABASE_URL!); // new connection every call
}
```

**Warning signs:** 504 or "too many connections" errors in Vercel logs.

**Phase to address:** Phase 1 (Foundation) — set up `lib/db.ts` correctly from the start

---

### Pitfall 4: Edge Runtime with bcryptjs

**What goes wrong:** Routes using `bcryptjs` deployed to Edge Runtime time out or fail — bcrypt's slow-by-design CPU work hits Edge function limits (50ms CPU time on Vercel).

**Why it happens:** Next.js has been moving toward Edge Runtime defaults; developers forget to override.

**How to avoid:** Add to every auth route segment file:
```typescript
export const runtime = "nodejs";
```

**Warning signs:** `bcrypt.hash is not a function` or `FUNCTION_INVOCATION_TIMEOUT` errors on Vercel.

**Phase to address:** Phase 2 (Auth Core)

---

### Pitfall 5: Race Conditions on Form Submit

**What goes wrong:** User double-clicks "Register" — two Server Actions fire simultaneously, potentially inserting duplicate rows (if the duplicate check + insert isn't atomic) or showing inconsistent visualizer state.

**Why it happens:** No loading state disabling the submit button during action processing.

**How to avoid:** Use `useFormStatus` inside SubmitButton to disable it while action is pending:
```typescript
function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Processing..." : label}</button>;
}
```
Also: add `UNIQUE` constraint on `users.email` at DB level as final guard.

**Warning signs:** Duplicate rows in `users` table during testing.

**Phase to address:** Phase 3 (Forms)

---

### Pitfall 6: Cognitive Overload on Educational Pages

**What goes wrong:** Multiple concepts crammed onto one page (hash + salt + rounds + bcrypt internals) without progressive disclosure. Beginners tune out.

**Why it happens:** Excitement to teach everything at once.

**How to avoid:** Each page communicates ONE main concept (as specified in the brief). Use the guided demo mode for sequencing. Keep copy short and jargon-free. Use the "plaintext → hash → store" visual strip on the home page to anchor all other concepts.

**Warning signs:** Pages with more than one `<h1>` or more than 3 distinct concept sections.

**Phase to address:** Phase 6 (Polish) — copywriting review

---

### Pitfall 7: Demo Mode That's Hard to Present Live

**What goes wrong:** Guided demo has unclear navigation, requires scrolling between steps, or loses state on back-navigation.

**Why it happens:** Building stepper as an afterthought.

**How to avoid:**
- Keep all 7 steps in one page with client-side `useState` for current step
- No page navigation between steps — `AnimatePresence` for transitions
- Step indicator visible at all times
- Keyboard shortcuts (← →) for presenters
- Full-width layout with minimal chrome

**Warning signs:** Presenter needing to scroll during a step.

**Phase to address:** Phase 5 (Demo Mode)

---

### Pitfall 8: Missing `httpOnly` or `secure` on Session Cookie

**What goes wrong:** Session cookie is accessible to JavaScript (`document.cookie`) or sent over HTTP — enabling XSS/MITM attacks.

**Why it happens:** Forgetting to configure iron-session `cookieOptions` correctly.

**How to avoid:**
```typescript
cookieOptions: {
  httpOnly: true,                              // ALWAYS
  secure: process.env.NODE_ENV === "production", // HTTPS only in prod
  sameSite: "lax",
  maxAge: 60 * 60 * 24 * 7,                    // 7 days
}
```

**Warning signs:** Cookie visible in browser's Application tab → Cookies (without `HttpOnly` flag).

**Phase to address:** Phase 2 (Auth Core)

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Client-side hashing | Replay attacks; contradicts lesson | Server Actions only; never import bcryptjs in CC |
| Leaking password_hash to client | Offline cracking if intercepted | SELECT only id, email, created_at |
| Low bcrypt cost factor (< 10) | Faster cracking | Use 10-12 (default is 10, fine for demo) |
| Missing httpOnly on session cookie | XSS can steal session | iron-session config: `httpOnly: true` |
| Insecure cookie in production | MITM interception | `secure: NODE_ENV === "production"` |
| Showing real user hashes in breach lab | Privacy + security concern | Mock data ONLY in all educational examples |
| Unvalidated server action inputs | SQL injection / undefined behavior | Zod validation on ALL inputs before processing |

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| `SELECT *` from users | Faster coding | Hash exposed in client props | Never — always explicit columns |
| Hardcoded salt rounds | Saves a constant | Cannot tune security per deployment | Dev only; use `process.env.BCRYPT_ROUNDS` |
| No input validation | Faster iteration | Unexpected crashes on malformed input | Never — add Zod on day 1 |
| Inline session logic in routes | Fewer files | Impossible to audit security centrally | Never — keep in `lib/auth.ts` |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Neon DB | Calling `neon()` inside request handlers | Define `sql` at module level in `lib/db.ts` |
| Vercel | Forgetting `runtime = "nodejs"` on auth routes | Add to every route file using bcryptjs |
| Vercel | Missing env vars in preview deployments | Sync via `vercel env pull` or Vercel dashboard |
| iron-session | Importing `cookies()` in Client Components | Only call session helpers in Server Components or Server Actions |
| Framer Motion | Animating unmounted components | Use `AnimatePresence` with `mode="wait"` |
| bcryptjs | Using synchronous `hashSync` in hot paths | Fine in Server Actions; avoid in API routes with many concurrent requests |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Static hash display with no explanation | "Magic" feeling — no learning happens | Animate step-by-step: password → salt → mix → hash |
| Jargon-heavy labels ("Work Factor", "KDF") | Confusion for beginners | "How long bcrypt takes to protect you" in plain English |
| Alarmist breach simulator | Fear without understanding | "Here's what an attacker sees — and why it doesn't help them" tone |
| Overcrowded register page | Can't focus on either form OR visualizer | Two-column layout; visualizer updates AFTER submit (not while typing) |
| Demo mode requiring login to start | Friction for classroom demo | Demo mode accessible without auth; use mock data for visualizations |
| Quiz without explanations | Learner doesn't understand wrong answers | Every answer (right or wrong) shows a short explanation |

## "Looks Done But Isn't" Checklist

- [ ] **Auth cookies:** `httpOnly: true`, `secure: true` in production, `sameSite: "lax"`
- [ ] **Dashboard:** Redirects to `/login` when session is missing (test by clearing cookies)
- [ ] **Server Actions:** All inputs validated with Zod before any DB operation
- [ ] **Submit buttons:** Disabled during form submission (using `useFormStatus`)
- [ ] **DB schema:** `UNIQUE` constraint on `users.email` — test with duplicate registration
- [ ] **DB queries:** `SELECT id, email, created_at` only — never `password_hash` to client
- [ ] **Breach lab:** Confirm NO real user data used — all mock from `lib/demo-data.ts`
- [ ] **Demo mode:** Works without being logged in (uses mock data, not real auth)
- [ ] **Vercel:** All env vars set in Vercel dashboard for production deployment
- [ ] **Node runtime:** `export const runtime = "nodejs"` on login/register route files
- [ ] **Educational disclaimer:** Visible on all pages (not just home)

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Hash leaked to client | MEDIUM | Audit all queries; fix SELECT columns; no data was compromised (demo app) |
| Connection exhaustion | LOW | Move `neon()` to module level; restart Vercel functions |
| Duplicate users from race condition | LOW | Add UNIQUE constraint + try/catch for duplicate key error |
| Demo broken during presentation | LOW | Seeded demo account (demo@example.com) as fallback |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Client-side hashing | Phase 1 (project structure) | bcryptjs not in client bundle |
| Hash leak to client | Phase 2 (auth core) | CHECK: no password_hash in network responses |
| Connection exhaustion | Phase 1 (lib/db.ts setup) | `sql` defined at module level |
| Edge runtime bcrypt | Phase 2 (auth routes) | `runtime = "nodejs"` present |
| Race condition | Phase 3 (forms) | UNIQUE constraint + useFormStatus |
| Insecure cookies | Phase 2 (auth core) | httpOnly + secure flags verified |
| Cognitive overload | Phase 6 (polish) | One concept per page review |
| Demo mode friction | Phase 5 (demo mode) | Test with no login; step navigation smooth |

## Sources

- OWASP Password Storage Cheat Sheet
- Next.js Security documentation (App Router)
- Neon.tech Next.js integration guide
- Vercel serverless function limits documentation
- Nielsen Norman Group: Educational UX principles

---
*Pitfalls research for: Password Security Visualizer*
*Researched: 2026-04-13*
