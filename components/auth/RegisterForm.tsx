'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { registerUser } from '@/server/actions/auth';
import type { AuthResult } from '@/lib/validation';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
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
          Creating account...
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4" />
          Create Account
        </>
      )}
    </button>
  );
}

export function RegisterForm() {
  const [state, formAction] = useFormState<AuthResult | null, FormData>(registerUser, null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Create account</h1>
        <p className="mt-2 text-slate-400 text-sm">Start learning secure password storage</p>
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
              autoComplete="new-password"
              required
              placeholder="Min. 8 characters"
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
              placeholder="Repeat password"
              className={cn(
                'w-full px-4 py-2.5 pr-10 rounded-lg bg-white/5 border text-white placeholder-slate-500',
                'focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all',
                state?.fieldErrors?.confirmPassword
                  ? 'border-brand-insecure'
                  : 'border-white/10 hover:border-white/20'
              )}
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
        <SubmitButton />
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
