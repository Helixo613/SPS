---
plan: 2.4
wave: 4
depends_on:
  - 2.3
files_modified:
  - middleware.ts
  - app/(protected)/dashboard/page.tsx
autonomous: true
requirements:
  - AUTH-06
  - DASH-01
  - DASH-02
  - DASH-03
  - DEPL-06
---

# Plan 2.4: Route Protection + Dashboard Page

## Objective

Update `middleware.ts` to protect `/dashboard` with iron-session cookie checking (Edge Runtime compatible — no bcryptjs), and build `app/(protected)/dashboard/page.tsx` as a Server Component that reads the session, shows the user's email, session status badge, security recap card (4-step), and a logout button. This is the payoff screen — users arrive here after registering or logging in.

## must_haves

- [ ] `middleware.ts` protects `/dashboard/:path*` — redirects unauthenticated users to `/login`
- [ ] `app/(protected)/dashboard/page.tsx` reads session server-side via `getSession()`
- [ ] Dashboard shows logged-in user's email
- [ ] Dashboard has 4-step security recap card
- [ ] Dashboard has logout form with `logoutUser` action
- [ ] TypeScript compiles clean

## Tasks

<task id="2.4-01">
<title>Update middleware.ts with session-based route protection</title>

<read_first>
- `middleware.ts` — view current content (Phase 1 stub — passthrough)
- `lib/session.ts` — verify `sessionOptions`, `SessionData` exports
- `lib/auth.ts` — check if `getSession()` is usable in middleware (it uses `cookies()` from next/headers — NOT usable in middleware; must use `request.cookies` instead)
</read_first>

<action>
Replace `middleware.ts` with route-protecting version. Iron-session v8 is Edge Runtime compatible for reading — no bcryptjs here. Use `request.cookies` (not `cookies()` from next/headers — that's Server Actions only):

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions } from '@/lib/session';
import type { SessionData } from '@/lib/session';

export async function middleware(request: NextRequest) {
  // Read session from request cookies (middleware uses NextRequest, not cookies() API)
  const response = NextResponse.next();
  const session = await getIronSession<SessionData>(
    request.cookies as unknown as Parameters<typeof getIronSession>[0],
    sessionOptions
  );

  // Protect /dashboard and any nested routes
  if (!session.isLoggedIn) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
```

**Note on getIronSession and middleware:** iron-session v8 accepts both `ReadonlyRequestCookies` (from `next/headers`) and `RequestCookies` (from `NextRequest`). The cast is necessary because TypeScript types differ slightly between the two contexts.
</action>

<automated>
```bash
test -f middleware.ts && echo "file PASS" || echo "file FAIL"
grep -q "getIronSession" middleware.ts && echo "iron-session PASS" || echo "iron-session FAIL"
grep -q "isLoggedIn" middleware.ts && echo "session-check PASS" || echo "session-check FAIL"
grep -q "/dashboard/:path\*" middleware.ts && echo "matcher PASS" || echo "matcher FAIL"
grep -q "/login" middleware.ts && echo "redirect PASS" || echo "redirect FAIL"
```
</automated>

<acceptance_criteria>
- `middleware.ts` imports `getIronSession` and `sessionOptions`
- Checks `session.isLoggedIn` before allowing access
- Redirects to `/login` when session missing
- `config.matcher` includes `/dashboard/:path*`
- Does NOT import `bcryptjs` (would break Edge runtime)
</acceptance_criteria>
</task>

<task id="2.4-02">
<title>Create protected dashboard page</title>

<read_first>
- `app/(protected)/dashboard/page.tsx` — check if exists
- `lib/auth.ts` — verify `getSession()` helper
- `server/actions/auth.ts` — verify `logoutUser` export
- `.planning/phases/02-auth-core/02-CONTEXT.md` — section 4: dashboard scope with exact 4-step recap card content
</read_first>

<action>
Create `app/(protected)/dashboard/page.tsx`. Server Component — reads session, no client state needed. Uses `logoutUser` in a form action for the logout button:

```typescript
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ShieldCheck, LogOut, Lock, Zap, Database, CheckCircle2 } from 'lucide-react';
import { getSession } from '@/lib/auth';
import { logoutUser } from '@/server/actions/auth';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your secure session dashboard',
};

const SECURITY_STEPS = [
  {
    step: 1,
    icon: Lock,
    label: 'Password Received',
    value: '••••••••',
    note: 'Your plaintext password — never logged, never stored',
    color: 'text-slate-400',
    bg: 'bg-slate-700/30',
    border: 'border-slate-700/50',
  },
  {
    step: 2,
    icon: Zap,
    label: 'Salt Generated',
    value: '$2b$10$[22 unique random chars]',
    note: 'Unique per password — makes rainbow tables useless',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/20',
  },
  {
    step: 3,
    icon: ShieldCheck,
    label: 'Hash Computed',
    value: '$2b$10$[60-char bcrypt hash]',
    note: 'bcrypt, cost factor 10 — computationally expensive by design',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/20',
  },
  {
    step: 4,
    icon: Database,
    label: 'Stored in Database',
    value: 'Hash only — plaintext discarded',
    note: 'Even if your DB is breached, attackers get only hashes',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/20',
  },
];

export default async function DashboardPage() {
  const session = await getSession();

  if (!session.isLoggedIn || !session.email) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secure/20 border border-brand-secure/30 text-brand-secure text-xs font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Active Session
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, <span className="text-brand-secure">{session.email}</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              You're securely authenticated. Here's how your password was protected.
            </p>
          </div>

          {/* Logout */}
          <form action={logoutUser} className="flex-shrink-0">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-sm transition-all"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>

        {/* Security Recap Card */}
        <div className="glass-card border border-white/10 p-6">
          <h2 className="text-lg font-semibold text-white mb-1">
            How your password was handled
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            This is the exact 4-step process that ran on our server when you registered.
          </p>

          <div className="space-y-3">
            {SECURITY_STEPS.map((step) => (
              <div
                key={step.step}
                className={`flex items-start gap-4 p-4 rounded-xl ${step.bg} border ${step.border}`}
              >
                <div className={`flex flex-col items-center gap-1 flex-shrink-0`}>
                  <span className={`text-xs font-bold ${step.color} opacity-60`}>{step.step}</span>
                  <step.icon className={`h-5 w-5 ${step.color}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold ${step.color}`}>{step.label}</p>
                  <p className="text-white font-mono text-xs mt-0.5 truncate">{step.value}</p>
                  <p className="text-slate-500 text-xs mt-1">{step.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Educational disclaimer */}
        <div className="glass-card border border-brand-accent/20 bg-brand-accent/5 p-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            <span className="font-semibold text-brand-accent">Educational note:</span>{' '}
            This dashboard is a teaching demo. In a real app, you'd redirect to your app's main page
            after login. The security recap card above shows exactly what happened on the server —
            your password never touched a database, only its bcrypt hash did.
          </p>
        </div>
      </div>
    </div>
  );
}
```
</action>

<automated>
```bash
test -f "app/(protected)/dashboard/page.tsx" && echo "file PASS" || echo "file FAIL"
grep -q "getSession" "app/(protected)/dashboard/page.tsx" && echo "getSession PASS" || echo "getSession FAIL"
grep -q "session.isLoggedIn" "app/(protected)/dashboard/page.tsx" && echo "isLoggedIn PASS" || echo "isLoggedIn FAIL"
grep -q "logoutUser" "app/(protected)/dashboard/page.tsx" && echo "logoutUser PASS" || echo "logoutUser FAIL"
grep -q "Active Session" "app/(protected)/dashboard/page.tsx" && echo "badge PASS" || echo "badge FAIL"
grep -q "session.email" "app/(protected)/dashboard/page.tsx" && echo "email PASS" || echo "email FAIL"
grep -q "SECURITY_STEPS" "app/(protected)/dashboard/page.tsx" && echo "steps PASS" || echo "steps FAIL"
```
</automated>

<acceptance_criteria>
- `app/(protected)/dashboard/page.tsx` is a Server Component (no `'use client'`)
- Calls `getSession()` to read session server-side
- Redirects to `/login` if `!session.isLoggedIn`
- Shows `session.email` in welcome heading
- Shows "Active Session" badge
- Renders 4-step `SECURITY_STEPS` array as cards
- Has a `<form action={logoutUser}>` button
- Has `export const metadata` with title "Dashboard"
- TypeScript compiles clean
</acceptance_criteria>
</task>

<task id="2.4-03">
<title>TypeScript final compile check and runtime verification</title>

<read_first>
- All files created in Phase 2 plans (read summary from each SUMMARY.md if available)
- `tsconfig.json` — verify no strict mode surprises
</read_first>

<action>
Run the full TypeScript compile check across the entire project. Fix any type errors introduced in Phase 2:

```bash
npx tsc --noEmit 2>&1
```

Common issues to look for:
1. **`useActionState` not found** → ensure `react` version in package.json is `^18.3.1` or later; Next.js 14.2+ ships with React 19 RC which has this API. If not found, fall back to `useFormState` from `react-dom` and add a `// @ts-ignore` comment with explanation.
2. **iron-session type cast in middleware** → the `as unknown as Parameters<typeof getIronSession>[0]` cast should resolve this
3. **`logoutUser` used as form action** → Server Actions can be used as form `action` props directly in Next.js 14 App Router — no type issue expected
4. **`cookies()` return type** → `getIronSession(cookies(), sessionOptions)` — `cookies()` returns `ReadonlyRequestCookies` which iron-session v8 accepts

Fix any errors found. Commit each fix separately.
</action>

<automated>
```bash
npx tsc --noEmit && echo "TypeScript PASS" || echo "TypeScript FAIL"
npm run lint 2>&1 | tail -5
```
</automated>

<acceptance_criteria>
- `npx tsc --noEmit` exits 0 with no errors
- `npm run lint` exits 0 (or only has warnings, no errors)
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 2.4 Verification ==="

test -f middleware.ts && grep -q "isLoggedIn" middleware.ts \
  && echo "✓ middleware (session check)" || echo "✗ middleware issue"

test -f "app/(protected)/dashboard/page.tsx" \
  && grep -q "session.email" "app/(protected)/dashboard/page.tsx" \
  && echo "✓ dashboard (session.email)" || echo "✗ dashboard issue"

grep -q "getSession" "app/(protected)/dashboard/page.tsx" \
  && echo "✓ dashboard (getSession)" || echo "✗ getSession missing"

grep -q "logoutUser" "app/(protected)/dashboard/page.tsx" \
  && echo "✓ dashboard (logoutUser)" || echo "✗ logout missing"

npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks (requires `npm run dev` + Neon DB + .env.local)
- [ ] `/dashboard` (unauthenticated) → redirects to `/login?from=/dashboard`
- [ ] Register → redirected to `/dashboard` — see "Welcome back, {email}"
- [ ] "Active Session" green badge visible
- [ ] 4-step security recap card renders correctly
- [ ] "Sign out" button → session destroyed → redirected to `/`
- [ ] After logout: `/dashboard` redirects to `/login` again

### Requirement Trace
| Requirement | Coverage |
|-------------|----------|
| AUTH-06 | `middleware.ts` protects `/dashboard` |
| DASH-01 | Dashboard shows `session.email` in welcome heading |
| DASH-02 | "Active Session" badge in dashboard header |
| DASH-03 | 4-step security recap card from `SECURITY_STEPS` constant |
| DEPL-06 | All auth routes have `runtime = 'nodejs'` (set in Plan 2.1) |
