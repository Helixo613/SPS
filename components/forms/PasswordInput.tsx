'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PasswordInputProps {
  name: string;
  label: string;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
}

export function PasswordInput({
  name,
  label,
  error,
  autoComplete = 'current-password',
  placeholder = 'Your password',
  onChange,
}: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-300 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          className={cn(
            'w-full px-4 py-2.5 pr-10 rounded-lg bg-white/5 border text-white placeholder-slate-500',
            'focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all',
            error ? 'border-brand-insecure' : 'border-white/10 hover:border-white/20'
          )}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-sm text-brand-insecure">{error}</p>}
    </div>
  );
}
