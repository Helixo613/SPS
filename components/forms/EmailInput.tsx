import { cn } from '@/lib/utils';

interface EmailInputProps {
  error?: string;
  defaultValue?: string;
}

export function EmailInput({ error, defaultValue }: EmailInputProps) {
  return (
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
        defaultValue={defaultValue}
        placeholder="you@example.com"
        className={cn(
          'w-full px-4 py-2.5 rounded-lg bg-white/5 border text-white placeholder-slate-500',
          'focus:outline-none focus:ring-2 focus:ring-brand-secure/50 transition-all',
          error ? 'border-brand-insecure' : 'border-white/10 hover:border-white/20'
        )}
      />
      {error && <p className="mt-1 text-sm text-brand-insecure">{error}</p>}
    </div>
  );
}
