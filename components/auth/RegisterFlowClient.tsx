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
import type { RegisterVisualizerState } from '@/components/visualizers/RegisterFlowVisualizer';
import { UserPlus } from 'lucide-react';

export function RegisterFlowClient() {
  const router = useRouter();
  const [state, formAction] = useFormState<AuthResult | null, FormData>(registerUser, null);
  const [password, setPassword] = useState('');
  const [vizState, setVizState] = useState<RegisterVisualizerState>('idle');
  const [vizStep, setVizStep] = useState(0);
  const prevState = useRef<AuthResult | null>(null);
  const isAnimating = useRef(false);

  useEffect(() => {
    if (state === prevState.current) return;
    prevState.current = state;

    if (state?.success) {
      setVizState('success');
      setTimeout(() => router.push('/dashboard'), 2200);
    } else if (state && !state.success) {
      setVizState('error');
    }
  }, [state, router]);

  async function handleFormAction(formData: FormData) {
    if (isAnimating.current) return;
    isAnimating.current = true;
    setVizState('animating');
    setVizStep(0);

    // Animate through 4 steps sequentially
    for (let i = 0; i < 4; i++) {
      await new Promise((r) => setTimeout(r, 550));
      setVizStep(i);
    }

    isAnimating.current = false;
    formAction(formData);
  }

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: registration form */}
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
            pendingLabel="Creating account…"
            icon={<UserPlus className="h-4 w-4" />}
          />
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <a
            href="/login"
            className="text-brand-secure hover:text-brand-secure-light transition-colors font-medium"
          >
            Sign in
          </a>
        </p>
      </div>

      {/* Right: live visualizer */}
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
