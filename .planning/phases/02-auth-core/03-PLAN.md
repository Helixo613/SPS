---
plan: 2.3
wave: 3
depends_on:
  - 2.2
files_modified:
  - app/(auth)/login/page.tsx
  - components/auth/LoginForm.tsx
autonomous: true
requirements:
  - AUTH-04
  - AUTH-05
---

# Plan 2.3: Login Page + LoginForm Component

## Objective

Build the login UI: `LoginForm` client component using `useActionState` bound to `loginUser`, and `app/(auth)/login/page.tsx` with the same two-column structure as the register page. On failed login, surfaces the `steps` payload from the action to display educational "why it failed" info in the right panel placeholder. `logoutUser` is already implemented in Plan 2.1's `auth.ts` — this plan adds the triggering UI.

## must_haves

- [ ] `components/auth/LoginForm.tsx` uses `useActionState(loginUser, null)`
- [ ] Login form has `name="email"` and `name="password"` inputs
- [ ] Failed login shows "Invalid credentials" global error
- [ ] `app/(auth)/login/page.tsx` has two-column grid
- [ ] TypeScript compiles clean

## Tasks

<task id="2.3-01">
<title>Create LoginForm client component</title>

<read_first>
- `components/auth/RegisterForm.tsx` — use as pattern reference for field/error structure
- `server/actions/auth.ts` — verify `loginUser` signature: `(prevState, formData) => Promise<AuthResult>`
- `lib/validation.ts` — verify `AuthResult` type (has `steps` for educational hash display)
</read_first>

<action>
Create `components/auth/LoginForm.tsx`:

```typescript
'use client';

import { useActionState } from 'react';
import { loginUser } from '@/server/actions/auth';
import type { AuthResult } from '@/lib/validation';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { useState } from 'react';

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-sm text-brand-insecure">{errors[0]}</p>;
}

export function LoginForm() {
  const [state, formAction, isPending] = useActionState<AuthResult | null, FormData>(
    loginUser,
    null
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Welcome back</h1>
        <p className="mt-2 text-slate-400 text-sm">
          Sign in to continue your security journey
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={cn(
              "w-full px-4 py-2.5 rounded-lg bg-white/5 border text-white placeholder-slate-500",
              "focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all",
              state?.fieldErrors?.email
                ? "border-brand-insecure"
                : "border-white/10 hover:border-white/20"
            )}
            placeholder="you@example.com"
          />
          <FieldError errors={state?.fieldErrors?.email} />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              className={cn(
                "w-full px-4 py-2.5 pr-10 rounded-lg bg-white/5 border text-white placeholder-slate-500",
                "focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all",
                state?.fieldErrors?.password
                  ? "border-brand-insecure"
                  : "border-white/10 hover:border-white/20"
              )}
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError errors={state?.fieldErrors?.password} />
        </div>

        {/* Global error */}
        {state?.error && (
          <div className="p-3 rounded-lg bg-brand-insecure/10 border border-brand-insecure/30">
            <p className="text-sm text-brand-insecure">{state.error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-secure hover:bg-brand-secure-dark text-white font-semibold rounded-lg transition-all hover:shadow-lg hover:shadow-brand-secure/25 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Sign In
            </>
          )}
        </button>
      </form>

      {/* Educational: show failed comparison steps */}
      {state?.steps && !state.success && (
        <div className="mt-6 p-4 rounded-lg bg-white/5 border border-white/10 space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            What bcrypt checked:
          </p>
          <div className="space-y-1 font-mono text-xs text-slate-400">
            <p>Input:   <span className="text-white">{state.steps.passwordReceived}</span></p>
            <p>Salt:    <span className="text-brand-accent">{state.steps.saltGenerated}</span></p>
            <p>Stored:  <span className="text-slate-500">{state.steps.storedHash.substring(0, 30)}…</span></p>
            <p className="text-brand-insecure font-semibold">✗ Hashes do not match</p>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        No account yet?{' '}
        <a href="/register" className="text-brand-secure hover:text-brand-secure-light transition-colors font-medium">
          Create one
        </a>
      </p>
    </div>
  );
}
```
</action>

<automated>
```bash
test -f components/auth/LoginForm.tsx && echo "file PASS" || echo "file FAIL"
grep -q "'use client'" components/auth/LoginForm.tsx && echo "client PASS" || echo "client FAIL"
grep -q "useActionState" components/auth/LoginForm.tsx && echo "useActionState PASS" || echo "useActionState FAIL"
grep -q "export function LoginForm" components/auth/LoginForm.tsx && echo "export PASS" || echo "export FAIL"
grep -q 'name="email"' components/auth/LoginForm.tsx && echo "email PASS" || echo "email FAIL"
grep -q 'name="password"' components/auth/LoginForm.tsx && echo "password PASS" || echo "password FAIL"
grep -q "steps" components/auth/LoginForm.tsx && echo "steps PASS" || echo "steps FAIL"
```
</automated>

<acceptance_criteria>
- `components/auth/LoginForm.tsx` exists with `'use client'` at top
- Uses `useActionState(loginUser, null)` — NOT `useFormState`
- Has `name="email"` and `name="password"` inputs
- Shows `state?.error` in a red error box when login fails
- Shows educational `steps` panel when `state?.steps` is present and `!state.success`
- Submit button shows spinner when `isPending`
</acceptance_criteria>
</task>

<task id="2.3-02">
<title>Create login page with two-column layout</title>

<read_first>
- `app/(auth)/login/page.tsx` — check if exists
- `app/(auth)/register/page.tsx` — use as structural reference
- `components/auth/LoginForm.tsx` — verify LoginForm export
</read_first>

<action>
Create `app/(auth)/login/page.tsx`. Same two-column structure as register page. The right column explains what bcrypt comparison looks like (educational teaser for Phase 3):

```typescript
import type { Metadata } from 'next';
import { ShieldCheck, Hash, XCircle } from 'lucide-react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to the Password Security Visualizer to explore bcrypt hashing',
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: Login Form */}
      <div className="glass-card border border-white/10 p-8">
        <LoginForm />
      </div>

      {/* Right: Placeholder — Phase 3 will add live comparison visualizer here */}
      <div className="hidden lg:block glass-card border border-white/10 p-8 min-h-[400px]">
        <div className="flex flex-col h-full">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">How login verification works</h2>
            <p className="text-slate-400 text-sm mt-1">
              bcrypt doesn't decrypt — it re-hashes and compares.
            </p>
          </div>

          <div className="space-y-4 flex-1">
            {[
              { icon: Hash, label: 'Your input password is hashed with stored salt', color: 'text-brand-accent', bg: 'bg-brand-accent/10' },
              { icon: ShieldCheck, label: 'Result is compared to stored hash', color: 'text-brand-secure', bg: 'bg-brand-secure/10' },
              { icon: XCircle, label: 'No match? Same error regardless of reason', color: 'text-brand-insecure', bg: 'bg-brand-insecure/10' },
            ].map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${step.bg}`}>
                <step.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${step.color}`} />
                <p className="text-sm text-slate-400">{step.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="text-xs text-slate-600 text-center">
              Live comparison visualizer coming in Phase 3
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```
</action>

<automated>
```bash
test -f "app/(auth)/login/page.tsx" && echo "file PASS" || echo "file FAIL"
grep -q "LoginForm" "app/(auth)/login/page.tsx" && echo "import PASS" || echo "import FAIL"
grep -q "grid-cols-1 lg:grid-cols-2" "app/(auth)/login/page.tsx" && echo "two-col PASS" || echo "two-col FAIL"
grep -q "export const metadata" "app/(auth)/login/page.tsx" && echo "metadata PASS" || echo "metadata FAIL"
```
</automated>

<acceptance_criteria>
- `app/(auth)/login/page.tsx` exists (Server Component)
- Imports and renders `LoginForm`
- Two-column grid with `grid-cols-1 lg:grid-cols-2`
- Has metadata with descriptive title "Sign In"
- Right column has placeholder content describing bcrypt comparison
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 2.3 Verification ==="

test -f components/auth/LoginForm.tsx \
  && grep -q "useActionState" components/auth/LoginForm.tsx \
  && echo "✓ LoginForm (useActionState)" || echo "✗ LoginForm issue"

test -f "app/(auth)/login/page.tsx" \
  && grep -q "LoginForm" "app/(auth)/login/page.tsx" \
  && echo "✓ login/page.tsx" || echo "✗ login/page.tsx issue"

npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] Navigate to `/login` — page renders
- [ ] Submit with invalid email format → "Invalid email address" shows
- [ ] Submit with wrong password → "Invalid credentials" global error
- [ ] (Bonus) Wrong password shows educational steps panel below form
- [ ] Link to `/register` at bottom works
- [ ] `/register` link to `/login` works
