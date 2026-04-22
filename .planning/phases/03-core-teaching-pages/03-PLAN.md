---
plan: 3.3
wave: 3
depends_on:
  - 3.2
files_modified:
  - components/visualizers/LoginFlowVisualizer.tsx
  - components/auth/LoginFlowClient.tsx
  - app/(auth)/login/page.tsx
  - server/actions/auth.ts
autonomous: true
requirements:
  - LOGV-01
  - LOGV-02
  - LOGV-03
---

# Plan 3.3: Login Page + LoginFlowVisualizer

## Objective

Build `LoginFlowVisualizer` — a Framer Motion component showing the bcrypt comparison flow: password entered → stored hash retrieved → bcrypt.compare() → result (green ✓ or red ✗). Replace `app/(auth)/login/page.tsx` with a two-column layout using `LoginFlowClient`. Update `loginUser` to return `{ success: true }` instead of always redirecting, so the client can show the success animation before navigating.

## must_haves

- [ ] `LoginFlowVisualizer` shows comparison flow with 4 states
- [ ] On success: green ✓ "Match — session created", then auto-redirect to /dashboard
- [ ] On failure: red ✗ "No match — rejected" + shows stored hash prefix
- [ ] Login page has two-column layout (form left, visualizer right)
- [ ] TypeScript compiles clean

## Tasks

### Task 3.3-01: LoginFlowVisualizer component

Create `components/visualizers/LoginFlowVisualizer.tsx`:

```typescript
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Database, GitCompare, CheckCircle2, XCircle } from 'lucide-react';

type LoginVisualizerState = 'idle' | 'animating' | 'success' | 'failure';

interface LoginFlowVisualizerProps {
  state: LoginVisualizerState;
  currentStep?: number;
  storedHashPrefix?: string;
}

const STEPS = [
  {
    icon: Lock,
    title: 'Password entered',
    value: '••••••••',
    description: 'Your plaintext password — only exists in memory for milliseconds',
    color: 'text-slate-400',
    bg: 'bg-slate-700/40',
    border: 'border-slate-600/50',
  },
  {
    icon: Database,
    title: 'Stored hash retrieved',
    value: '$2b$10$...',
    description: 'The hash stored during registration is loaded from the database',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/30',
  },
  {
    icon: GitCompare,
    title: 'bcrypt.compare()',
    value: 'Re-hashing with stored salt...',
    description: 'No decryption. bcrypt re-hashes your input and compares results',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/30',
  },
];

export function LoginFlowVisualizer({
  state,
  currentStep = 0,
  storedHashPrefix,
}: LoginFlowVisualizerProps) {
  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-white">How login verification works</h2>
        <p className="text-slate-400 text-sm mt-1">
          bcrypt doesn&apos;t decrypt — it re-hashes and compares.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {state === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {STEPS.map((step, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 p-3 rounded-lg border ${step.bg} ${step.border} opacity-40`}
              >
                <step.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${step.color}`} />
                <div>
                  <p className={`text-sm font-medium ${step.color}`}>{step.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                </div>
              </div>
            ))}
            <div className="flex items-start gap-3 p-3 rounded-lg border bg-slate-700/40 border-slate-600/50 opacity-40">
              <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-slate-400" />
              <div>
                <p className="text-sm font-medium text-slate-400">Result</p>
                <p className="text-xs text-slate-500 mt-0.5">Match → session created, or No match → rejected</p>
              </div>
            </div>
          </motion.div>
        )}

        {state === 'animating' && (
          <motion.div
            key="animating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {STEPS.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0.25 }}
                animate={i <= currentStep ? { opacity: 1, x: 0 } : { opacity: 0.25 }}
                transition={{ duration: 0.4 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  i <= currentStep ? `${step.bg} ${step.border}` : 'bg-white/5 border-white/10'
                }`}
              >
                <step.icon
                  className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                    i <= currentStep ? step.color : 'text-slate-600'
                  } ${i === currentStep && i === 2 ? 'animate-spin' : ''}`}
                />
                <div>
                  <p className={`text-sm font-medium ${i <= currentStep ? step.color : 'text-slate-600'}`}>
                    {step.title}
                  </p>
                  {i <= currentStep && (
                    <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {state === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            {STEPS.map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${step.bg} ${step.border}`}>
                <step.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${step.color}`} />
                <p className={`text-sm font-medium ${step.color}`}>{step.title}</p>
              </div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 p-4 rounded-lg border bg-brand-secure/15 border-brand-secure/40"
            >
              <CheckCircle2 className="h-6 w-6 text-brand-secure flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-brand-secure">Match — session created</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  No decryption. No plaintext comparison. Secure mathematical verification.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {state === 'failure' && (
          <motion.div
            key="failure"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            {STEPS.map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${step.bg} ${step.border}`}>
                <step.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${step.color}`} />
                <p className={`text-sm font-medium ${step.color}`}>{step.title}</p>
              </div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 p-4 rounded-lg border bg-brand-insecure/15 border-brand-insecure/40"
            >
              <XCircle className="h-6 w-6 text-brand-insecure flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-brand-insecure">No match — rejected</p>
                {storedHashPrefix && (
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    Salt: {storedHashPrefix}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

### Task 3.3-02: LoginFlowClient component

Create `components/auth/LoginFlowClient.tsx`:

```typescript
'use client';

import { useFormState } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser } from '@/server/actions/auth';
import type { AuthResult } from '@/lib/validation';
import { EmailInput } from '@/components/forms/EmailInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { FormError } from '@/components/forms/FormError';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { LoginFlowVisualizer } from '@/components/visualizers/LoginFlowVisualizer';
import { LogIn } from 'lucide-react';

type LoginVisualizerState = 'idle' | 'animating' | 'success' | 'failure';

export function LoginFlowClient() {
  const router = useRouter();
  const [state, formAction] = useFormState<AuthResult | null, FormData>(loginUser, null);
  const [vizState, setVizState] = useState<LoginVisualizerState>('idle');
  const [vizStep, setVizStep] = useState(0);
  const prevState = useRef<AuthResult | null>(null);
  const animating = useRef(false);

  useEffect(() => {
    if (state === prevState.current) return;
    prevState.current = state;

    if (state?.success) {
      setVizState('success');
      setTimeout(() => router.push('/dashboard'), 1800);
    } else if (state && !state.success && state.error) {
      setVizState('failure');
    }
  }, [state, router]);

  const handleFormAction = async (formData: FormData) => {
    if (animating.current) return;
    animating.current = true;
    setVizState('animating');
    setVizStep(0);

    for (let i = 0; i < 3; i++) {
      await new Promise((r) => setTimeout(r, 600));
      setVizStep(i);
    }

    animating.current = false;
    formAction(formData);
  };

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: Form */}
      <div className="glass-card border border-white/10 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-2 text-slate-400 text-sm">Sign in to continue your security journey</p>
        </div>

        <form action={handleFormAction} className="space-y-4">
          <EmailInput error={state?.fieldErrors?.email?.[0]} />
          <PasswordInput
            name="password"
            label="Password"
            autoComplete="current-password"
            error={state?.fieldErrors?.password?.[0]}
          />
          <FormError message={state?.error} />
          <SubmitButton
            label="Sign In"
            pendingLabel="Signing in..."
            icon={<LogIn className="h-4 w-4" />}
          />
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          No account yet?{' '}
          <a href="/register" className="text-brand-secure hover:text-brand-secure-light transition-colors font-medium">
            Create one
          </a>
        </p>
      </div>

      {/* Right: Visualizer */}
      <div className="hidden lg:flex flex-col glass-card border border-white/10 p-8 min-h-[420px]">
        <LoginFlowVisualizer
          state={vizState}
          currentStep={vizStep}
          storedHashPrefix={state?.steps?.saltGenerated}
        />
      </div>
    </div>
  );
}
```

### Task 3.3-03: Update loginUser action + login page

Update `server/actions/auth.ts` — `loginUser` must return `{ success: true }` instead of redirecting, so the client can play the success animation first:

Change the end of the `try` block in `loginUser`:
- Remove `redirect('/dashboard')` from inside the action
- Return `{ success: true }` after `session.save()`
- Client detects `state.success === true` and calls `router.push('/dashboard')` after animation

Update `app/(auth)/login/page.tsx`:

```typescript
import type { Metadata } from 'next';
export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to the Password Security Visualizer to explore bcrypt hashing',
};

import { LoginFlowClient } from '@/components/auth/LoginFlowClient';

export default function LoginPage() {
  return <LoginFlowClient />;
}
```

## Verification

```bash
echo "=== Plan 3.3 Verification ==="
test -f components/visualizers/LoginFlowVisualizer.tsx && grep -q "AnimatePresence" components/visualizers/LoginFlowVisualizer.tsx && echo "✓ LoginFlowVisualizer" || echo "✗ LoginFlowVisualizer"
test -f components/auth/LoginFlowClient.tsx && grep -q "LoginFlowVisualizer" components/auth/LoginFlowClient.tsx && echo "✓ LoginFlowClient" || echo "✗ LoginFlowClient"
grep -q "success: true" server/actions/auth.ts && echo "✓ loginUser returns success: true" || echo "✗ loginUser missing"
./node_modules/.bin/tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] `/register` — right panel shows 4 greyed-out steps on idle
- [ ] Submit register form → steps animate sequentially → success card with actual hash shown
- [ ] Auto-redirect to /dashboard after 2s
- [ ] `/login` — right panel shows comparison flow steps idle
- [ ] Submit with wrong password → red ✗ "No match" appears in visualizer
- [ ] Submit with correct credentials → green ✓ → auto-redirect to /dashboard
