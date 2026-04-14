'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { loginUser } from '@/server/actions/auth';
import type { AuthResult } from '@/lib/validation';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { useState } from 'react';

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-sm text-brand-insecure">{errors[0]}</p>;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-secure hover:bg-brand-secure-dark text-white font-semibold rounded-lg transition-all hover:shadow-lg hover:shadow-brand-secure/25 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
    >
      {pending ? (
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
  );
}

export function LoginForm() {
  const [state, formAction] = useFormState<AuthResult | null, FormData>(loginUser, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Welcome back</h1>
        <p className="mt-2 text-slate-400 text-sm">Sign in to continue your security journey</p>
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
            placeholder="you@example.com"
            className={cn(
              'w-full px-4 py-2.5 rounded-lg bg-white/5 border text-white placeholder-slate-500',
              'focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all',
              state?.fieldErrors?.email
                ? 'border-brand-insecure'
                : 'border-white/10 hover:border-white/20'
            )}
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
              placeholder="Your password"
              className={cn(
                'w-full px-4 py-2.5 pr-10 rounded-lg bg-white/5 border text-white placeholder-slate-500',
                'focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all',
                state?.fieldErrors?.password
                  ? 'border-brand-insecure'
                  : 'border-white/10 hover:border-white/20'
              )}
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
        <SubmitButton />
      </form>

      {/* Educational: show failed comparison steps when bcrypt mismatch */}
      {state?.steps && !state.success && (
        <div className="mt-6 p-4 rounded-lg bg-white/5 border border-white/10 space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            What bcrypt checked:
          </p>
          <div className="space-y-1 font-mono text-xs text-slate-400">
            <p>
              Input: <span className="text-white">{state.steps.passwordReceived}</span>
            </p>
            <p>
              Salt: <span className="text-brand-accent">{state.steps.saltGenerated}</span>
            </p>
            <p>
              Stored:{' '}
              <span className="text-slate-500">{state.steps.storedHash.substring(0, 30)}…</span>
            </p>
            <p className="text-brand-insecure font-semibold">✗ Hashes do not match</p>
          </div>
        </div>
      )}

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
  );
}
