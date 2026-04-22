'use client';

import { cn } from '@/lib/utils';

function getStrength(password: string): { level: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!password) return { level: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { level: score as 0 | 1 | 2 | 3 | 4, label: labels[score] };
}

const BAR_COLORS: Record<number, string> = {
  0: 'bg-white/10',
  1: 'bg-brand-insecure',
  2: 'bg-orange-400',
  3: 'bg-yellow-400',
  4: 'bg-brand-secure',
};

const TEXT_COLORS: Record<number, string> = {
  0: 'text-slate-500',
  1: 'text-brand-insecure',
  2: 'text-orange-400',
  3: 'text-yellow-400',
  4: 'text-brand-secure',
};

interface StrengthMeterProps {
  password: string;
}

export function StrengthMeter({ password }: StrengthMeterProps) {
  const { level, label } = getStrength(password);
  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-all duration-300',
              i <= level ? BAR_COLORS[level] : 'bg-white/10'
            )}
          />
        ))}
      </div>
      {label && (
        <p className={cn('text-xs font-medium transition-colors', TEXT_COLORS[level])}>
          {label}
        </p>
      )}
    </div>
  );
}
