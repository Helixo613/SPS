---
plan: 3.2
wave: 2
depends_on:
  - 3.1
files_modified:
  - components/visualizers/RegisterFlowVisualizer.tsx
  - components/visualizers/HashPreviewBox.tsx
  - app/(auth)/register/page.tsx
  - server/actions/auth.ts
autonomous: true
requirements:
  - REGV-01
  - REGV-02
  - REGV-03
  - REGV-04
  - REGV-05
---

# Plan 3.2: Register Page + RegisterFlowVisualizer

## Objective

Rebuild `app/(auth)/register/page.tsx` as a two-column layout: left = form using the Plan 3.1 form library with live StrengthMeter; right = `RegisterFlowVisualizer` — a Framer Motion animated component showing 4 steps (password received → sent to server → bcrypt hashing → hash generated). On success, shows a 4-step StepSummary card. Also add `steps` data to the `registerUser` action return value so the visualizer can display the actual generated hash.

## must_haves

- [ ] Register page has two-column layout: form left, visualizer right on lg+
- [ ] StrengthMeter updates as user types password
- [ ] RegisterFlowVisualizer animates 4 steps sequentially on form submit
- [ ] On success: StepSummary card with correct hash from action result
- [ ] All form components from Plan 3.1 used
- [ ] TypeScript compiles clean

## Tasks

### Task 3.2-01: HashPreviewBox component

Create `components/visualizers/HashPreviewBox.tsx` — shows a bcrypt hash string with animated character reveal:

```typescript
'use client';

import { motion } from 'framer-motion';

interface HashPreviewBoxProps {
  hash: string;
  animate?: boolean;
}

export function HashPreviewBox({ hash, animate = true }: HashPreviewBoxProps) {
  return (
    <div className="bg-black/40 border border-brand-secure/30 rounded-lg p-3 font-mono text-xs text-brand-secure break-all">
      {animate ? (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {hash}
        </motion.span>
      ) : (
        <span>{hash}</span>
      )}
    </div>
  );
}
```

### Task 3.2-02: RegisterFlowVisualizer component

Create `components/visualizers/RegisterFlowVisualizer.tsx`. This is the animated right-panel. It receives state from the parent (idle | animating | success | error) and animates through 4 steps using Framer Motion:

```typescript
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight, Zap, ShieldCheck, CheckCircle2, Database } from 'lucide-react';
import { HashPreviewBox } from './HashPreviewBox';

type VisualizerState = 'idle' | 'animating' | 'success' | 'error';

interface RegisterFlowVisualizerProps {
  state: VisualizerState;
  hash?: string;
  currentStep?: number;
}

const STEPS = [
  {
    icon: Lock,
    title: 'Password received',
    value: '••••••••',
    color: 'text-slate-400',
    bg: 'bg-slate-700/40',
    border: 'border-slate-600/50',
    description: 'Your plaintext password arrives at the server over HTTPS',
  },
  {
    icon: ArrowRight,
    title: 'Sent to bcrypt',
    value: 'bcrypt.hash(password, 10)',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/30',
    description: 'bcrypt receives the password and cost factor 10',
  },
  {
    icon: Zap,
    title: 'Hashing in progress...',
    value: 'Computing 2¹⁰ rounds',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/30',
    description: 'Salt generated + 1024 hash iterations — slow by design',
  },
  {
    icon: ShieldCheck,
    title: 'Hash generated',
    value: '$2b$10$...',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/30',
    description: 'The hash (not your password) is stored in the database',
  },
];

const SUCCESS_STEPS = [
  { icon: Lock, label: 'Password received on server', color: 'text-slate-400' },
  { icon: Zap, label: 'bcrypt salt generated', color: 'text-brand-accent' },
  { icon: ShieldCheck, label: 'Hash computed (cost factor 10)', color: 'text-brand-secure' },
  { icon: Database, label: 'Hash stored — plaintext discarded', color: 'text-brand-secure' },
];

export function RegisterFlowVisualizer({
  state,
  hash,
  currentStep = 0,
}: RegisterFlowVisualizerProps) {
  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-white">What happens on the server?</h2>
        <p className="text-slate-400 text-sm mt-1">
          {state === 'success'
            ? 'Your password was securely hashed and stored.'
            : 'Watch your password get protected in real time.'}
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
                initial={{ opacity: 0.3, x: -8 }}
                animate={
                  i <= currentStep
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0.25, x: 0 }
                }
                transition={{ duration: 0.4, delay: i === currentStep ? 0 : 0 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  i <= currentStep ? `${step.bg} ${step.border}` : 'bg-white/5 border-white/10'
                }`}
              >
                <step.icon
                  className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                    i <= currentStep ? step.color : 'text-slate-600'
                  } ${i === currentStep && i === 2 ? 'animate-pulse' : ''}`}
                />
                <div>
                  <p
                    className={`text-sm font-medium ${
                      i <= currentStep ? step.color : 'text-slate-600'
                    }`}
                  >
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            {/* Step summary */}
            <div className="space-y-2">
              {SUCCESS_STEPS.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-brand-secure/10 border border-brand-secure/20"
                >
                  <CheckCircle2 className="h-4 w-4 text-brand-secure flex-shrink-0" />
                  <step.icon className={`h-4 w-4 flex-shrink-0 ${step.color}`} />
                  <p className="text-sm text-slate-300">{step.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Actual hash */}
            {hash && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <p className="text-xs text-slate-500 mb-1 font-medium uppercase tracking-wider">
                  Stored hash (never your password):
                </p>
                <HashPreviewBox hash={hash} animate />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

### Task 3.2-03: Update registerUser to return hash in steps

Update `server/actions/auth.ts` - modify `registerUser` to return the `steps` payload with the actual hash (truncated to avoid full credential exposure in UI, but educational). Add the return before `redirect`:

The current `registerUser` redirects immediately on success. We need it to return steps data on success — but `redirect()` stops execution. The architecture is: **return `{ success: true, steps: {...} }` first, redirect from client on success detection**.

Update the registerUser flow:
1. Remove the `redirect('/dashboard')` from `registerUser` 
2. Return `{ success: true, steps: { ... hash ... } }`
3. Let the RegisterForm client component detect `state.success` and use `router.push('/dashboard')`

```typescript
// In registerUser, replace the redirect flow:
// After session.save():
return {
  success: true,
  steps: {
    passwordReceived: '••••••••',
    saltGenerated: hash.substring(0, 29),
    hashGenerated: hash,
    storedHash: hash,
  },
};
// Remove redirect('/dashboard') — client handles navigation
```

### Task 3.2-04: Rebuild register page with visualizer

Replace `app/(auth)/register/page.tsx` with a new version that has the `RegisterFlowClient` wrapper (since the visualizer needs client-side state to animate). Create a `RegisterFlowClient` component:

Create `components/auth/RegisterFlowClient.tsx`:

```typescript
'use client';

import { useFormState } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/server/actions/auth';
import type { AuthResult } from '@/lib/validation';
import { EmailInput } from '@/components/forms/EmailInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { StrengthMeter } from '@/components/forms/StrengthMeter';
import { FormError } from '@/components/forms/FormError';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { RegisterFlowVisualizer } from '@/components/visualizers/RegisterFlowVisualizer';
import { UserPlus } from 'lucide-react';

type VisualizerState = 'idle' | 'animating' | 'success' | 'error';

export function RegisterFlowClient() {
  const router = useRouter();
  const [state, formAction] = useFormState<AuthResult | null, FormData>(registerUser, null);
  const [password, setPassword] = useState('');
  const [vizState, setVizState] = useState<VisualizerState>('idle');
  const [vizStep, setVizStep] = useState(0);
  const animating = useRef(false);

  // Animate steps when form is submitted (detected via form pending — use a hidden flag)
  // We track submission by detecting state change from null
  const prevState = useRef<AuthResult | null>(null);

  useEffect(() => {
    if (state === prevState.current) return;
    prevState.current = state;

    if (state?.success) {
      setVizState('success');
      // Auto-redirect after showing success for 2s
      setTimeout(() => router.push('/dashboard'), 2000);
    } else if (state && !state.success) {
      setVizState('error');
    }
  }, [state, router]);

  // Animate on form submit
  const handleFormAction = async (formData: FormData) => {
    if (animating.current) return;
    animating.current = true;
    setVizState('animating');
    setVizStep(0);

    // Animate through steps
    for (let i = 0; i < 4; i++) {
      await new Promise((r) => setTimeout(r, 600));
      setVizStep(i);
    }

    animating.current = false;
    // Now call the real action
    formAction(formData);
  };

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: Form */}
      <div className="glass-card border border-white/10 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Create account</h1>
          <p className="mt-2 text-slate-400 text-sm">Start learning secure password storage</p>
        </div>

        <form action={handleFormAction} className="space-y-4">
          <EmailInput error={state?.fieldErrors?.email?.[0]} />

          <div>
            <PasswordInput
              name="password"
              label="Password"
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              error={state?.fieldErrors?.password?.[0]}
              onChange={setPassword}
            />
            <StrengthMeter password={password} />
          </div>

          <PasswordInput
            name="confirmPassword"
            label="Confirm password"
            autoComplete="new-password"
            placeholder="Repeat password"
            error={state?.fieldErrors?.confirmPassword?.[0]}
          />

          <FormError message={state?.error} />

          <SubmitButton
            label="Create Account"
            pendingLabel="Creating account..."
            icon={<UserPlus className="h-4 w-4" />}
          />
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <a href="/login" className="text-brand-secure hover:text-brand-secure-light transition-colors font-medium">
            Sign in
          </a>
        </p>
      </div>

      {/* Right: Visualizer */}
      <div className="hidden lg:flex flex-col glass-card border border-white/10 p-8 min-h-[500px]">
        <RegisterFlowVisualizer
          state={vizState}
          hash={state?.steps?.hashGenerated}
          currentStep={vizStep}
        />
      </div>
    </div>
  );
}
```

Update `app/(auth)/register/page.tsx` to use this client:

```typescript
import type { Metadata } from 'next';
export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Register to start exploring secure password storage with bcrypt',
};

import { RegisterFlowClient } from '@/components/auth/RegisterFlowClient';

export default function RegisterPage() {
  return <RegisterFlowClient />;
}
```

## Verification

```bash
echo "=== Plan 3.2 Verification ==="
test -f components/visualizers/HashPreviewBox.tsx && echo "✓ HashPreviewBox" || echo "✗ HashPreviewBox"
test -f components/visualizers/RegisterFlowVisualizer.tsx && grep -q "AnimatePresence" components/visualizers/RegisterFlowVisualizer.tsx && echo "✓ RegisterFlowVisualizer (AnimatePresence)" || echo "✗ RegisterFlowVisualizer"
test -f components/auth/RegisterFlowClient.tsx && grep -q "StrengthMeter" components/auth/RegisterFlowClient.tsx && echo "✓ RegisterFlowClient (StrengthMeter)" || echo "✗ RegisterFlowClient"
grep -q "success: true" server/actions/auth.ts && echo "✓ registerUser returns success" || echo "✗ registerUser missing return"
./node_modules/.bin/tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```
