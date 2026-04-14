---
plan: 2.1
wave: 1
depends_on: []
files_modified:
  - lib/validation.ts
  - server/actions/auth.ts
autonomous: true
requirements:
  - AUTH-01
---

# Plan 2.1: Validation + Auth Action Skeleton + Session Helper

## Objective

Create the foundational auth infrastructure that all other Phase 2 plans build on: Zod validation schemas for register and login forms, the `server/actions/auth.ts` file skeleton with the mandatory `export const runtime = "nodejs"` declaration, and a `getSession()` helper in `lib/auth.ts` for DRY session access. This plan creates no UI — purely the server-side data layer.

## must_haves

- [ ] `lib/validation.ts` exports `registerSchema` (email, password min 8, confirmPassword match) and `loginSchema`
- [ ] `server/actions/auth.ts` exists with `export const runtime = "nodejs"` at top
- [ ] `lib/auth.ts` exports a `getSession()` helper wrapping `getIronSession`
- [ ] TypeScript compiles clean (`npx tsc --noEmit` exits 0)

## Tasks

<task id="2.1-01">
<title>Create Zod validation schemas</title>

<read_first>
- `lib/validation.ts` — check if exists (should not yet)
- `package.json` — verify `zod` is in dependencies (installed in Phase 1)
- `lib/session.ts` — verify SessionData interface for reference
</read_first>

<action>
Create `lib/validation.ts` with register and login Zod schemas:

```typescript
import { z } from 'zod';

export const registerSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Auth action return types
export type AuthResult = {
  success: boolean;
  error?: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
  steps?: {
    passwordReceived: string;
    saltGenerated: string;
    hashGenerated: string;
    storedHash: string;
  };
};
```
</action>

<automated>
```bash
test -f lib/validation.ts && echo "file PASS" || echo "file FAIL"
grep -q "registerSchema" lib/validation.ts && echo "register PASS" || echo "register FAIL"
grep -q "loginSchema" lib/validation.ts && echo "login PASS" || echo "login FAIL"
grep -q "confirmPassword" lib/validation.ts && echo "confirm PASS" || echo "confirm FAIL"
grep -q "min(8" lib/validation.ts && echo "min8 PASS" || echo "min8 FAIL"
grep -q "AuthResult" lib/validation.ts && echo "type PASS" || echo "type FAIL"
```
</automated>

<acceptance_criteria>
- `lib/validation.ts` exists
- Contains `export const registerSchema` with `z.string().min(8,`
- Contains `.refine(` for password match check with `path: ['confirmPassword']`
- Contains `export const loginSchema`
- Contains `export type AuthResult`
</acceptance_criteria>
</task>

<task id="2.1-02">
<title>Create server/actions/auth.ts skeleton with runtime declaration</title>

<read_first>
- `server/actions/auth.ts` — check if exists (create directory if needed)
- `lib/db.ts` — verify `sql` export signature
- `lib/session.ts` — verify `SessionOptions`, `SessionData`, `sessionOptions` exports
- `lib/validation.ts` — just created; verify it's importable
</read_first>

<action>
Create `server/actions/auth.ts`. This file contains all three auth Server Actions. Start with the skeleton (full implementations in Plans 2.2 and 2.3 will expand the function bodies):

```typescript
'use server';

// CRITICAL: bcryptjs requires Node.js runtime — NOT Edge runtime
export const runtime = 'nodejs';

import bcrypt from 'bcryptjs';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { sessionOptions, SessionData } from '@/lib/session';
import { registerSchema, loginSchema, AuthResult } from '@/lib/validation';

const COST_FACTOR = 10;

/**
 * Register a new user.
 * Validates input → checks duplicate email → hashes password → inserts user → creates session → redirects to /dashboard.
 */
export async function registerUser(prevState: AuthResult | null, formData: FormData): Promise<AuthResult> {
  // Validate
  const parsed = registerSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors as AuthResult['fieldErrors'],
    };
  }

  const { email, password } = parsed.data;

  try {
    // Check duplicate email
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length > 0) {
      return { success: false, fieldErrors: { email: ['Email already registered'] } };
    }

    // Hash password
    const hash = await bcrypt.hash(password, COST_FACTOR);

    // Insert user — NEVER select password_hash back
    const [newUser] = await sql`
      INSERT INTO users (email, password_hash)
      VALUES (${email}, ${hash})
      RETURNING id, email, created_at
    `;

    // Create session
    const session = await getIronSession<SessionData>(cookies(), sessionOptions);
    session.userId = newUser.id;
    session.email = newUser.email;
    session.isLoggedIn = true;
    await session.save();

    // Educational: return the hash steps (never the plaintext)
    // redirect() throws internally — put it after all async work
    redirect('/dashboard');
  } catch (err: unknown) {
    // redirect() throws a special Next.js error — re-throw it
    if (err instanceof Error && err.message === 'NEXT_REDIRECT') throw err;
    console.error('registerUser error:', err);
    return { success: false, error: 'Registration failed. Please try again.' };
  }
}

/**
 * Log in an existing user.
 * Validates → fetches user → bcrypt.compare → sets session → redirects to /dashboard.
 */
export async function loginUser(prevState: AuthResult | null, formData: FormData): Promise<AuthResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors as AuthResult['fieldErrors'],
    };
  }

  const { email, password } = parsed.data;

  try {
    // Fetch user — need password_hash for comparison (server-side only)
    const [user] = await sql`
      SELECT id, email, password_hash, created_at
      FROM users WHERE email = ${email}
    `;

    if (!user) {
      // Same error for not-found and wrong password — don't leak which
      return { success: false, error: 'Invalid credentials' };
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return {
        success: false,
        error: 'Invalid credentials',
        steps: {
          passwordReceived: '••••••••',
          saltGenerated: user.password_hash.substring(0, 29),
          hashGenerated: user.password_hash,
          storedHash: user.password_hash,
        },
      };
    }

    // Set session
    const session = await getIronSession<SessionData>(cookies(), sessionOptions);
    session.userId = user.id;
    session.email = user.email;
    session.isLoggedIn = true;
    await session.save();

    redirect('/dashboard');
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'NEXT_REDIRECT') throw err;
    console.error('loginUser error:', err);
    return { success: false, error: 'Login failed. Please try again.' };
  }
}

/**
 * Log out the current user.
 * Destroys the iron-session cookie and redirects to home.
 */
export async function logoutUser(): Promise<void> {
  const session = await getIronSession<SessionData>(cookies(), sessionOptions);
  session.destroy();
  redirect('/');
}
```
</action>

<automated>
```bash
test -f server/actions/auth.ts && echo "file PASS" || echo "file FAIL"
grep -q "export const runtime = 'nodejs'" server/actions/auth.ts && echo "runtime PASS" || echo "runtime FAIL"
grep -q "'use server'" server/actions/auth.ts && echo "directive PASS" || echo "directive FAIL"
grep -q "registerUser" server/actions/auth.ts && echo "register PASS" || echo "register FAIL"
grep -q "loginUser" server/actions/auth.ts && echo "login PASS" || echo "login FAIL"
grep -q "logoutUser" server/actions/auth.ts && echo "logout PASS" || echo "logout FAIL"
grep -q "bcrypt.hash" server/actions/auth.ts && echo "hash PASS" || echo "hash FAIL"
grep -q "bcrypt.compare" server/actions/auth.ts && echo "compare PASS" || echo "compare FAIL"
grep -q "session.save()" server/actions/auth.ts && echo "save PASS" || echo "save FAIL"
grep -q "RETURNING id, email, created_at" server/actions/auth.ts && echo "no-hash PASS" || echo "no-hash FAIL"
```
</automated>

<acceptance_criteria>
- `server/actions/auth.ts` exists
- Begins with `'use server'`
- Contains `export const runtime = 'nodejs'`
- Exports `registerUser`, `loginUser`, `logoutUser`
- `registerUser` uses `bcrypt.hash` with `COST_FACTOR`
- `loginUser` uses `bcrypt.compare`
- Insert query uses `RETURNING id, email, created_at` (no `password_hash` returned)
- `session.save()` called after setting session fields
- `session.destroy()` called in `logoutUser`
- `npx tsc --noEmit` exits 0
</acceptance_criteria>
</task>

<task id="2.1-03">
<title>Create lib/auth.ts session helper</title>

<read_first>
- `lib/auth.ts` — check if exists
- `lib/session.ts` — verify current exports: `SessionData`, `sessionOptions`
</read_first>

<action>
Create `lib/auth.ts` as a DRY helper for reading the session in Server Components and Route Handlers:

```typescript
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';

/**
 * Get the current user's session.
 * Use this in Server Components and Server Actions.
 * For middleware, pass request.cookies directly to getIronSession.
 */
export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions);
}

/**
 * Get session and assert user is authenticated.
 * Returns session data if logged in, null otherwise.
 */
export async function getAuthenticatedSession(): Promise<SessionData | null> {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return null;
  return {
    userId: session.userId,
    email: session.email,
    isLoggedIn: session.isLoggedIn,
  };
}
```
</action>

<automated>
```bash
test -f lib/auth.ts && echo "file PASS" || echo "file FAIL"
grep -q "export async function getSession" lib/auth.ts && echo "getSession PASS" || echo "getSession FAIL"
grep -q "getIronSession" lib/auth.ts && echo "iron-session PASS" || echo "iron-session FAIL"
```
</automated>

<acceptance_criteria>
- `lib/auth.ts` exists
- Exports `getSession()` function
- Exports `getAuthenticatedSession()` function
- `npx tsc --noEmit` exits 0
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 2.1 Verification ==="

test -f lib/validation.ts && grep -q "registerSchema" lib/validation.ts \
  && echo "✓ validation.ts (registerSchema)" || echo "✗ validation.ts issue"

test -f server/actions/auth.ts && grep -q "export const runtime = 'nodejs'" server/actions/auth.ts \
  && echo "✓ auth.ts (Node runtime declared)" || echo "✗ auth.ts issue"

grep -q "RETURNING id, email, created_at" server/actions/auth.ts \
  && echo "✓ No password_hash returned from INSERT" || echo "✗ password_hash leak risk"

test -f lib/auth.ts && grep -q "getSession" lib/auth.ts \
  && echo "✓ lib/auth.ts" || echo "✗ lib/auth.ts issue"

npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] Review `server/actions/auth.ts` — confirm no plaintext password ever appears in return values
- [ ] Confirm `runtime = 'nodejs'` is at module scope (not inside a function)
