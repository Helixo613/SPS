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
import type { LoginVisualizerState } from '@/components/visualizers/LoginFlowVisualizer';
import { LogIn } from 'lucide-react';

export function LoginFlowClient() {
  const router = useRouter();
  const [state, formAction] = useFormState<AuthResult | null, FormData>(loginUser, null);
  const [vizState, setVizState] = useState<LoginVisualizerState>('idle');
  const [vizStep, setVizStep] = useState(0);
  const prevState = useRef<AuthResult | null>(null);
  const isAnimating = useRef(false);

  useEffect(() => {
    if (state === prevState.current) return;
    prevState.current = state;

    if (state?.success) {
      setVizState('success');
      setTimeout(() => router.push('/dashboard'), 1800);
    } else if (state && !state.success && (state.error || state.fieldErrors)) {
      setVizState('failure');
    }
  }, [state, router]);

  async function handleFormAction(formData: FormData) {
    if (isAnimating.current) return;
    isAnimating.current = true;
    setVizState('animating');
    setVizStep(0);

    for (let i = 0; i < 3; i++) {
      await new Promise((r) => setTimeout(r, 550));
      setVizStep(i);
    }

    isAnimating.current = false;
    formAction(formData);
  }

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: login form */}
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
            pendingLabel="Signing in…"
            icon={<LogIn className="h-4 w-4" />}
          />
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          No account yet?{' '}
          <a
            href="/register"
            className="text-brand-secure hover:text-brand-secure-light transition-colors font-medium"
          >
            Create one
          </a>
        </p>
      </div>

      {/* Right: live comparison visualizer */}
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
