---
plan: 2.2
wave: 2
depends_on:
  - 2.1
files_modified:
  - app/(auth)/layout.tsx
  - app/(auth)/register/page.tsx
  - components/auth/RegisterForm.tsx
autonomous: true
requirements:
  - AUTH-02
  - AUTH-03
---

# Plan 2.2: Registration Page + RegisterForm Component

## Objective

Build the registration UI: a two-column page (left = functional form, right = placeholder panel for Phase 3's visualizer), and the `RegisterForm` client component that uses `useActionState` to bind to the `registerUser` Server Action. The `(auth)` route group layout provides a centered dark shell. All validation errors display inline under each field using `brand-insecure` red color.

## must_haves

- [ ] `app/(auth)/layout.tsx` provides centered dark background shell for register/login pages
- [ ] `app/(auth)/register/page.tsx` has two-column grid (form left, placeholder right)
- [ ] `RegisterForm` uses `useActionState(registerUser, null)` — NOT `useFormState`
- [ ] Inline field errors shown under email, password, confirmPassword fields
- [ ] "Email already registered" error displays correctly
- [ ] TypeScript compiles clean

## Tasks

<task id="2.2-01">
<title>Create (auth) route group layout</title>

<read_first>
- `app/layout.tsx` — verify root layout structure (Navbar/Footer already there)
- `app/(auth)/layout.tsx` — check if exists (should not)
- `tailwind.config.ts` — verify brand-neutral-dark color
</read_first>

<action>
Create `app/(auth)/layout.tsx`. This is a nested layout — it wraps register and login pages with a centered full-screen container. The root layout's Navbar and Footer are still present (this adds a content wrapper only).

```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12 px-4">
      {children}
    </div>
  );
}
```

Note: `min-h-[calc(100vh-8rem)]` accounts for the Navbar height (~4rem top + some bottom spacing), so the form appears vertically centered in the remaining viewport.
</action>

<automated>
```bash
test -f "app/(auth)/layout.tsx" && echo "file PASS" || echo "file FAIL"
grep -q "children" "app/(auth)/layout.tsx" && echo "children PASS" || echo "children FAIL"
grep -q "flex items-center justify-center" "app/(auth)/layout.tsx" && echo "centered PASS" || echo "centered FAIL"
```
</automated>

<acceptance_criteria>
- `app/(auth)/layout.tsx` exists
- Wraps children in a centered flex container
- Does NOT have `'use client'` (Server Component)
</acceptance_criteria>
</task>

<task id="2.2-02">
<title>Create RegisterForm client component</title>

<read_first>
- `components/auth/RegisterForm.tsx` — check if exists
- `server/actions/auth.ts` — verify `registerUser` signature: `(prevState: AuthResult | null, formData: FormData) => Promise<AuthResult>`
- `lib/validation.ts` — verify `AuthResult` type for state typing
- `lib/utils.ts` — import `cn` for conditional classes
</read_first>

<action>
Create `components/auth/RegisterForm.tsx`. Uses `useActionState` from React (Next.js 14.2+ ships React 19 RC which has this API):

```typescript
'use client';

import { useActionState } from 'react';
import { registerUser } from '@/server/actions/auth';
import type { AuthResult } from '@/lib/validation';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { useState } from 'react';

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-sm text-brand-insecure">{errors[0]}</p>;
}

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState<AuthResult | null, FormData>(
    registerUser,
    null
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Create account</h1>
        <p className="mt-2 text-slate-400 text-sm">
          Start learning secure password storage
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
              autoComplete="new-password"
              required
              className={cn(
                "w-full px-4 py-2.5 pr-10 rounded-lg bg-white/5 border text-white placeholder-slate-500",
                "focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all",
                state?.fieldErrors?.password
                  ? "border-brand-insecure"
                  : "border-white/10 hover:border-white/20"
              )}
              placeholder="Min. 8 characters"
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

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300 mb-1.5">
            Confirm password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              required
              className={cn(
                "w-full px-4 py-2.5 pr-10 rounded-lg bg-white/5 border text-white placeholder-slate-500",
                "focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all",
                state?.fieldErrors?.confirmPassword
                  ? "border-brand-insecure"
                  : "border-white/10 hover:border-white/20"
              )}
              placeholder="Repeat password"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError errors={state?.fieldErrors?.confirmPassword} />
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
              Creating account...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <a href="/login" className="text-brand-secure hover:text-brand-secure-light transition-colors font-medium">
          Sign in
        </a>
      </p>
    </div>
  );
}
```
</action>

<automated>
```bash
test -f components/auth/RegisterForm.tsx && echo "file PASS" || echo "file FAIL"
grep -q "'use client'" components/auth/RegisterForm.tsx && echo "client PASS" || echo "client FAIL"
grep -q "useActionState" components/auth/RegisterForm.tsx && echo "useActionState PASS" || echo "useActionState FAIL"
grep -q "export function RegisterForm" components/auth/RegisterForm.tsx && echo "export PASS" || echo "export FAIL"
grep -q "fieldErrors" components/auth/RegisterForm.tsx && echo "errors PASS" || echo "errors FAIL"
grep -q "confirmPassword" components/auth/RegisterForm.tsx && echo "confirm PASS" || echo "confirm FAIL"
grep -q "isPending" components/auth/RegisterForm.tsx && echo "pending PASS" || echo "pending FAIL"
```
</automated>

<acceptance_criteria>
- `components/auth/RegisterForm.tsx` exists and begins with `'use client'`
- Uses `useActionState` (NOT `useFormState`)
- Exports `RegisterForm` function
- Has `name="email"`, `name="password"`, `name="confirmPassword"` on inputs
- Shows `state?.fieldErrors?.email`, `state?.fieldErrors?.password`, `state?.fieldErrors?.confirmPassword` inline
- Submit button shows `Loader2` spinner and "Creating account..." when `isPending`
</acceptance_criteria>
</task>

<task id="2.2-03">
<title>Create registration page with two-column layout</title>

<read_first>
- `app/(auth)/register/page.tsx` — check if exists
- `components/auth/RegisterForm.tsx` — verify it exports `RegisterForm`
- `.planning/phases/02-auth-core/02-CONTEXT.md` — verify two-column decision: form left, placeholder right
</read_first>

<action>
Create `app/(auth)/register/page.tsx`. This is a Server Component that composes the two-column layout. Left column: RegisterForm (client). Right column: placeholder panel for Phase 3's hash visualizer.

```typescript
import type { Metadata } from 'next';
import { Shield, Lock, Zap } from 'lucide-react';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Register to start exploring secure password storage with bcrypt',
};

export default function RegisterPage() {
  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: Registration Form */}
      <div className="glass-card border border-white/10 p-8">
        <RegisterForm />
      </div>

      {/* Right: Placeholder panel — Phase 3 will add hash visualizer here */}
      <div className="hidden lg:block glass-card border border-white/10 p-8 min-h-[500px]">
        <div className="flex flex-col h-full">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">What happens next?</h2>
            <p className="text-slate-400 text-sm mt-1">
              Watch your password get hashed in real time as you register.
            </p>
          </div>

          {/* Teaser steps */}
          <div className="space-y-4 flex-1">
            {[
              { icon: Lock, label: 'Your password is received by the server', color: 'text-slate-400', bg: 'bg-slate-700/30' },
              { icon: Zap, label: 'bcrypt generates a unique salt', color: 'text-brand-secure', bg: 'bg-brand-secure/10' },
              { icon: Shield, label: 'Hash computed — your password is never stored', color: 'text-brand-accent', bg: 'bg-brand-accent/10' },
            ].map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${step.bg}`}>
                <step.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${step.color}`} />
                <p className="text-sm text-slate-400">{step.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="text-xs text-slate-600 text-center">
              Live visualizer coming soon in Phase 3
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
test -f "app/(auth)/register/page.tsx" && echo "file PASS" || echo "file FAIL"
grep -q "RegisterForm" "app/(auth)/register/page.tsx" && echo "form import PASS" || echo "form import FAIL"
grep -q "grid-cols-1 lg:grid-cols-2" "app/(auth)/register/page.tsx" && echo "two-col PASS" || echo "two-col FAIL"
grep -q "export const metadata" "app/(auth)/register/page.tsx" && echo "metadata PASS" || echo "metadata FAIL"
```
</automated>

<acceptance_criteria>
- `app/(auth)/register/page.tsx` exists (Server Component — no `'use client'`)
- Imports and renders `RegisterForm`
- Has two-column grid: `grid-cols-1 lg:grid-cols-2`
- Has `export const metadata` with descriptive title
- Right column has placeholder content for Phase 3 visualizer
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 2.2 Verification ==="

test -f "app/(auth)/layout.tsx" \
  && echo "✓ (auth)/layout.tsx" || echo "✗ (auth)/layout.tsx missing"

test -f components/auth/RegisterForm.tsx \
  && grep -q "useActionState" components/auth/RegisterForm.tsx \
  && echo "✓ RegisterForm (useActionState)" || echo "✗ RegisterForm issue"

test -f "app/(auth)/register/page.tsx" \
  && grep -q "RegisterForm" "app/(auth)/register/page.tsx" \
  && echo "✓ register/page.tsx" || echo "✗ register/page.tsx issue"

npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] Navigate to `/register` — page renders with form on left, teaser panel on right (desktop)
- [ ] Submit empty form — field errors appear inline (red text under each field)
- [ ] Submit email without @ — "Invalid email address" error shows
- [ ] Submit password < 8 chars — "Password must be at least 8 characters" shows
- [ ] Submit non-matching passwords — "Passwords do not match" shows under confirmPassword
- [ ] Register with valid data → redirects to `/dashboard` (requires DB set up)
- [ ] Register same email twice → "Email already registered" error shows
