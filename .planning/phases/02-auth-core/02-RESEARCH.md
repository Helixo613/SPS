# Phase 2: Auth Core — Research

**Phase:** 2 — Auth Core
**Researched:** 2026-04-13
**Status:** Complete

---

## Executive Summary

Phase 2 wires together bcryptjs, iron-session v8, Zod, and Next.js 14 Server Actions to build a complete auth flow. The two sharpest risks are: (1) `useActionState` is the correct API in Next.js 14 — **not** the older `useFormState` — for binding Server Action return values to form state; (2) iron-session v8 uses `SessionOptions` (not `IronSessionOptions`) which is already correctly typed in `lib/session.ts`. All auth server actions must declare `export const runtime = "nodejs"` since bcryptjs runs CPU-intensive hashing that fails in Edge runtime. Route groups `(auth)` and `(protected)` keep layouts clean without polluting URLs.

---

## 1. Server Actions in Next.js 14 App Router

### Defining a Server Action
```typescript
// server/actions/auth.ts
'use server';
export const runtime = 'nodejs'; // REQUIRED — bcryptjs needs Node runtime

export async function registerUser(prevState: unknown, formData: FormData) {
  // ...
}
```

### Calling from a Client Component form
```typescript
'use client';
import { useActionState } from 'react'; // Next.js 14 — NOT useFormState
import { registerUser } from '@/server/actions/auth';

const [state, formAction, isPending] = useActionState(registerUser, null);
```

**Critical:** `useActionState` is the correct API in React 19 / Next.js 14.2+. The older `useFormState` from `react-dom/server` is deprecated. `isPending` is built-in — no need for `useTransition`.

### Return shape convention
```typescript
type ActionResult = {
  success: boolean;
  error?: string;
  fieldErrors?: { email?: string; password?: string; confirmPassword?: string };
  steps?: { passwordReceived: string; saltGenerated: string; hashGenerated: string; storedHash: string };
}
```

---

## 2. Zod Validation for Auth Forms

### Schemas (`lib/validation.ts`)
```typescript
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
```

### Usage in Server Action
```typescript
const parsed = registerSchema.safeParse({
  email: formData.get('email'),
  password: formData.get('password'),
  confirmPassword: formData.get('confirmPassword'),
});

if (!parsed.success) {
  return {
    success: false,
    fieldErrors: parsed.error.flatten().fieldErrors,
  };
}
```

---

## 3. bcryptjs in Server Actions

### Hash on register
```typescript
import bcrypt from 'bcryptjs';
const COST_FACTOR = 10;

const hash = await bcrypt.hash(password, COST_FACTOR);
// hash is a 60-char string like $2b$10$...
```

### Compare on login
```typescript
const isMatch = await bcrypt.compare(inputPassword, storedHash);
```

### What to return for educational value
```typescript
// After hashing, return opaque data for the visualizer steps:
return {
  success: true,
  steps: {
    passwordReceived: '••••••••',       // never echo plaintext
    saltGenerated: hash.substring(0, 29), // first 29 chars = $2b$10$<22-char-salt>
    hashGenerated: hash,                  // full 60-char hash
    storedHash: hash,                     // what goes in DB (same)
  },
};
```

**NEVER return `password` or any plaintext derivation. Only the hash and masked representations.**

---

## 4. iron-session v8 in Server Actions

### Current lib/session.ts (already built in Phase 1)
```typescript
// SessionOptions (not IronSessionOptions — v8 API)
export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'sps-session',
  cookieOptions: { secure: ..., httpOnly: true },
};
```

### Creating/reading session inside a Server Action
```typescript
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';

// In a Server Action ('use server'):
const session = await getIronSession<SessionData>(cookies(), sessionOptions);
session.userId = user.id;
session.email = user.email;
session.isLoggedIn = true;
await session.save();
```

### Clearing session (logout)
```typescript
session.destroy(); // clears all fields and removes cookie
```

### Reading session in a Server Component (dashboard)
```typescript
// In a Server Component (no 'use server' needed):
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';

export default async function DashboardPage() {
  const session = await getIronSession<SessionData>(cookies(), sessionOptions);
  if (!session.isLoggedIn) redirect('/login');
  // ...
}
```

---

## 5. Neon DB Queries in Server Actions

### Duplicate email check
```typescript
import { sql } from '@/lib/db';

const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
if (existing.length > 0) {
  return { success: false, error: 'Email already registered' };
}
```

### Insert new user
```typescript
const [newUser] = await sql`
  INSERT INTO users (email, password_hash)
  VALUES (${email}, ${hash})
  RETURNING id, email, created_at
`;
// NEVER select password_hash back — only id, email, created_at
```

### Login query
```typescript
const [user] = await sql`
  SELECT id, email, password_hash, created_at
  FROM users WHERE email = ${email}
`;
// password_hash needed here for bcrypt.compare — but NEVER return it to client
if (!user) return { success: false, error: 'Invalid credentials' };
```

**Note:** For login, we need `password_hash` to call `bcrypt.compare`. But we only use it server-side — never include it in any returned ActionResult.

---

## 6. Route Groups: (auth) and (protected)

### App Router route groups
```
app/
  (auth)/
    layout.tsx          # Shared centered layout for register/login
    register/
      page.tsx
    login/
      page.tsx
  (protected)/
    layout.tsx          # Optional — could check session here too
    dashboard/
      page.tsx
```

Route groups use `()` — they do NOT appear in the URL. So `app/(auth)/register/page.tsx` maps to `/register`.

### (auth)/layout.tsx — centered auth shell
```typescript
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-neutral-dark py-12 px-4">
      {children}
    </div>
  );
}
```

### Two-column register/login page structure (CONTEXT.md decision)
```typescript
// app/(auth)/register/page.tsx
export default function RegisterPage() {
  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div>{/* Left: RegisterForm client component */}</div>
      <div className="hidden lg:block">{/* Right: placeholder panel */}</div>
    </div>
  );
}
```

---

## 7. Middleware Route Protection

### Updated middleware.ts for Phase 2
```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';

// NOTE: middleware runs in Edge Runtime — iron-session v8 IS compatible with Edge
// bcryptjs is NOT — but middleware only reads the session cookie, no hashing
export async function middleware(request: NextRequest) {
  const session = await getIronSession<SessionData>(request.cookies as any, sessionOptions);

  if (!session.isLoggedIn) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
```

**Key insight:** iron-session v8 CAN run in Edge Runtime (it's pure crypto, no Node APIs). Only bcryptjs needs Node runtime. So middleware can check session cookies in Edge.

**However**, `getIronSession` in middleware requires `request.cookies` not `cookies()` from `next/headers`. The request object's cookies are passed directly.

---

## 8. Form Components Pattern

### RegisterForm (Client Component)
```typescript
'use client';
import { useActionState } from 'react';
import { registerUser } from '@/server/actions/auth';

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerUser, null);

  return (
    <form action={formAction}>
      <input name="email" type="email" />
      {state?.fieldErrors?.email && (
        <p className="text-brand-insecure text-sm">{state.fieldErrors.email}</p>
      )}
      {/* ... password, confirmPassword fields ... */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Creating account...' : 'Create Account'}
      </button>
      {state?.error && <p className="text-brand-insecure">{state.error}</p>}
    </form>
  );
}
```

### LoginForm (Client Component)
Same pattern, uses `loginUser` action, no `confirmPassword` field.

---

## 9. File Structure for Phase 2

```
server/
  actions/
    auth.ts           # registerUser, loginUser, logoutUser
lib/
  validation.ts       # Zod schemas
  session.ts          # Already exists from Phase 1 — no changes needed
  db.ts               # Already exists — no changes needed
app/
  (auth)/
    layout.tsx
    register/
      page.tsx
    login/
      page.tsx
  (protected)/
    dashboard/
      page.tsx
components/
  auth/
    RegisterForm.tsx
    LoginForm.tsx
middleware.ts          # Update to add session check for /dashboard
```

---

## 10. Dashboard Security Recap Card

The 4-step security recap card (CONTEXT.md §4) is a static Server Component showing how the password was handled:

```typescript
const steps = [
  { step: 1, label: 'Password received', value: '••••••••', note: 'Never stored or logged' },
  { step: 2, label: 'Salt generated', value: '$2b$10$[22 random chars]', note: 'Unique per password' },
  { step: 3, label: 'Hash computed', value: '$2b$10$[60 chars total]', note: 'bcrypt, cost factor 10' },
  { step: 4, label: 'Stored in DB', value: 'hash only', note: 'Plaintext discarded immediately' },
];
```

---

## Validation Architecture

### Plan 2.1 Verification
```bash
test -f lib/validation.ts && grep -q "registerSchema" lib/validation.ts && echo "PASS"
test -f server/actions/auth.ts && grep -q "runtime" server/actions/auth.ts && echo "PASS"
npx tsc --noEmit && echo "TypeScript PASS"
```

### Plan 2.2 Verification
```bash
grep -q "bcrypt.hash" server/actions/auth.ts && echo "hash PASS"
grep -q "RETURNING id, email, created_at" server/actions/auth.ts && echo "no-plaintext PASS"
grep -q "registerUser" server/actions/auth.ts && echo "export PASS"
```

### Plan 2.3 Verification
```bash
grep -q "bcrypt.compare" server/actions/auth.ts && echo "compare PASS"
grep -q "session.save()" server/actions/auth.ts && echo "session-save PASS"
grep -q "logoutUser\|session.destroy" server/actions/auth.ts && echo "logout PASS"
```

### Plan 2.4 Verification
```bash
test -f app/\(protected\)/dashboard/page.tsx && echo "dashboard PASS"
grep -q "getIronSession" middleware.ts && echo "middleware PASS"
grep -q "isLoggedIn" app/\(protected\)/dashboard/page.tsx && echo "session-read PASS"
```

---

## Key Risks & Gotchas

| Severity | Risk | Mitigation |
|----------|------|------------|
| **P0** | `useFormState` (deprecated) vs `useActionState` (correct) | Always import from `react`, not `react-dom` |
| **P0** | bcryptjs in Edge runtime → crash | `export const runtime = 'nodejs'` in `server/actions/auth.ts` |
| **P0** | Returning `password_hash` to client | Never include hash in ActionResult; use SELECT without password_hash in user queries |
| **P1** | iron-session in middleware: use `request.cookies`, not `cookies()` | Middleware passes request object directly |
| **P1** | `session.save()` not called after mutation | Always `await session.save()` after setting fields |
| **P1** | Route group `(auth)` layout wraps dashboard too | `(auth)` and `(protected)` must be separate route groups |
| **P2** | Timing attack on login: same error for not-found vs wrong password | Use `'Invalid credentials'` for both — already in CONTEXT.md |
| **P2** | `confirmPassword` field named mismatch in Zod vs form `name` attribute | Ensure `name="confirmPassword"` in HTML matches Zod key |

---

## Recommended Implementation Order

1. **Plan 2.1** — Validation schemas + `server/actions/auth.ts` skeleton + session helper (`lib/auth.ts` or extend `lib/session.ts`)
2. **Plan 2.2** — `registerUser()` Server Action + Register page + RegisterForm component
3. **Plan 2.3** — `loginUser()` + `logoutUser()` + Login page + LoginForm component
4. **Plan 2.4** — Middleware update + Dashboard Server Component

Each plan enables the next — strictly sequential.

---

## RESEARCH COMPLETE
