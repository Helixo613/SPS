---
plan: 3.1
wave: 1
depends_on: []
files_modified:
  - components/forms/EmailInput.tsx
  - components/forms/PasswordInput.tsx
  - components/forms/StrengthMeter.tsx
  - components/forms/FormError.tsx
  - components/forms/SubmitButton.tsx
  - components/forms/index.ts
autonomous: true
requirements:
  - REGV-01
  - REGV-04
  - LOGV-01
---

# Plan 3.1: Form Components Library

## Objective

Build reusable, accessible form primitive components that Plans 3.2 and 3.3 compose into the register and login pages. Includes EmailInput, PasswordInput (with show/hide toggle), StrengthMeter (4 levels, live updates), FormError, and SubmitButton (useFormStatus pending state).

## must_haves

- [ ] `components/forms/EmailInput.tsx` — label + input + error state
- [ ] `components/forms/PasswordInput.tsx` — show/hide toggle + lock icon
- [ ] `components/forms/StrengthMeter.tsx` — 4 levels, color-coded, real-time
- [ ] `components/forms/FormError.tsx` — red error box
- [ ] `components/forms/SubmitButton.tsx` — useFormStatus, spinner, disabled state
- [ ] `components/forms/index.ts` — barrel export
- [ ] TypeScript compiles clean

## Tasks

### Task 3.1-01: EmailInput

Create `components/forms/EmailInput.tsx`:

```typescript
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
```

### Task 3.1-02: PasswordInput

Create `components/forms/PasswordInput.tsx`:

```typescript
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
```

### Task 3.1-03: StrengthMeter

Create `components/forms/StrengthMeter.tsx`. Calculates strength from password value, displays 4 colored bars + label:

```typescript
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

const COLORS = {
  0: 'bg-white/10',
  1: 'bg-brand-insecure',
  2: 'bg-orange-400',
  3: 'bg-yellow-400',
  4: 'bg-brand-secure',
};

const TEXT_COLORS = {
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
              i <= level ? COLORS[level] : 'bg-white/10'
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
```

### Task 3.1-04: FormError + SubmitButton

Create `components/forms/FormError.tsx`:

```typescript
interface FormErrorProps {
  message?: string;
}

export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return (
    <div className="p-3 rounded-lg bg-brand-insecure/10 border border-brand-insecure/30">
      <p className="text-sm text-brand-insecure">{message}</p>
    </div>
  );
}
```

Create `components/forms/SubmitButton.tsx`:

```typescript
'use client';

import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

interface SubmitButtonProps {
  label: string;
  pendingLabel: string;
  icon?: ReactNode;
}

export function SubmitButton({ label, pendingLabel, icon }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-brand-secure hover:bg-brand-secure-dark text-white font-semibold rounded-lg transition-all hover:shadow-lg hover:shadow-brand-secure/25 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {pendingLabel}
        </>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
    </button>
  );
}
```

### Task 3.1-05: Barrel export

Create `components/forms/index.ts`:

```typescript
export { EmailInput } from './EmailInput';
export { PasswordInput } from './PasswordInput';
export { StrengthMeter } from './StrengthMeter';
export { FormError } from './FormError';
export { SubmitButton } from './SubmitButton';
```

## Verification

```bash
echo "=== Plan 3.1 Verification ==="
test -f components/forms/EmailInput.tsx && echo "✓ EmailInput" || echo "✗ EmailInput"
test -f components/forms/PasswordInput.tsx && grep -q "useFormStatus\|Eye" components/forms/PasswordInput.tsx && echo "✓ PasswordInput" || echo "✗ PasswordInput"
test -f components/forms/StrengthMeter.tsx && grep -q "getStrength" components/forms/StrengthMeter.tsx && echo "✓ StrengthMeter" || echo "✗ StrengthMeter"
test -f components/forms/FormError.tsx && echo "✓ FormError" || echo "✗ FormError"
test -f components/forms/SubmitButton.tsx && grep -q "useFormStatus" components/forms/SubmitButton.tsx && echo "✓ SubmitButton" || echo "✗ SubmitButton"
test -f components/forms/index.ts && echo "✓ barrel export" || echo "✗ barrel export"
./node_modules/.bin/tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```
