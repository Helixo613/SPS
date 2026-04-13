---
plan: 1.1
wave: 1
depends_on: []
files_modified:
  - package.json
  - tailwind.config.ts
  - lib/utils.ts
  - app/globals.css
autonomous: true
requirements:
  - FOUND-01
---

# Plan 1.1: Next.js Scaffold + Tailwind + Core Dependencies

## Objective

Initialize the Password Security Visualizer project using Next.js 14 App Router with TypeScript and Tailwind CSS. Configure brand design tokens (secure/insecure/neutral color system) and install all required core dependencies for animations, database, authentication, and utilities. This plan creates the foundation that all other plans depend on.

## must_haves

- [ ] Next.js 14 App Router project initialized in current directory (`.`)
- [ ] All core dependencies installed: framer-motion, lucide-react, @neondatabase/serverless, bcryptjs, iron-session, zod, clsx, tailwind-merge
- [ ] `tailwind.config.ts` extended with brand color tokens (brand-secure, brand-insecure, brand-neutral, brand-accent) and `darkMode: 'class'`
- [ ] `lib/utils.ts` exports a `cn()` helper combining clsx + tailwind-merge
- [ ] TypeScript compiles without errors (`npx tsc --noEmit` exits 0)

## Tasks

<task id="1.1-01">
<title>Initialize Next.js 14 App Router project</title>

<read_first>
- `package.json` — if it exists, check current state before running scaffold (may already be initialized)
- `next.config.mjs` — if it exists, scaffold was already run; skip this task
</read_first>

<action>
Run the scaffold command in the project root directory (`.`). This command is non-interactive due to `--yes`:

```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --yes
```

**What this generates:**
- `app/` directory with `layout.tsx`, `page.tsx`, `globals.css`
- `tailwind.config.ts` with basic content paths
- `tsconfig.json` with `paths: { "@/*": ["./*"] }`
- `next.config.mjs` (minimal)
- `package.json` with next@14, react@18, react-dom@18

**If the directory already has a `package.json`** (project was pre-initialized), add `--force` or manually initialize:
```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --yes --force
```
</action>

<automated>
```bash
test -f package.json && grep -q '"next"' package.json && echo "PASS" || echo "FAIL"
test -f app/layout.tsx && echo "layout PASS" || echo "layout FAIL"
test -f tailwind.config.ts && echo "tailwind PASS" || echo "tailwind FAIL"
```
</automated>

<acceptance_criteria>
- `package.json` exists and contains `"next"` in dependencies
- `app/layout.tsx` exists
- `app/page.tsx` exists
- `tailwind.config.ts` exists
- `tsconfig.json` exists with `"@/*"` path alias
</acceptance_criteria>
</task>

<task id="1.1-02">
<title>Install core npm dependencies</title>

<read_first>
- `package.json` — verify current dependencies before installing (avoid duplicate installs)
</read_first>

<action>
Install all required runtime and dev dependencies:

```bash
npm install framer-motion lucide-react @neondatabase/serverless bcryptjs iron-session zod clsx tailwind-merge
npm install -D @types/bcryptjs
```

**Package purposes:**
- `framer-motion` — animations for hash visualizer, flow strip, concept cards
- `lucide-react` — icon set (KeyRound, Server, Database, Shield, Lock, ShieldX, Menu)
- `@neondatabase/serverless` — Neon PostgreSQL HTTP driver (serverless-safe)
- `bcryptjs` — pure-JS bcrypt for password hashing (no native bindings)
- `iron-session` — encrypted cookie-based sessions for Next.js App Router
- `zod` — input validation for Server Actions
- `clsx` + `tailwind-merge` — class merging utilities
</action>

<automated>
```bash
grep -q '"framer-motion"' package.json && echo "framer-motion PASS" || echo "framer-motion FAIL"
grep -q '"bcryptjs"' package.json && echo "bcryptjs PASS" || echo "bcryptjs FAIL"
grep -q '"iron-session"' package.json && echo "iron-session PASS" || echo "iron-session FAIL"
grep -q '"@neondatabase/serverless"' package.json && echo "neon PASS" || echo "neon FAIL"
grep -q '"@types/bcryptjs"' package.json && echo "types PASS" || echo "types FAIL"
```
</automated>

<acceptance_criteria>
- `package.json` dependencies contain: `framer-motion`, `lucide-react`, `@neondatabase/serverless`, `bcryptjs`, `iron-session`, `zod`, `clsx`, `tailwind-merge`
- `package.json` devDependencies contains: `@types/bcryptjs`
- `node_modules/framer-motion` directory exists
- `node_modules/bcryptjs` directory exists
</acceptance_criteria>
</task>

<task id="1.1-03">
<title>Configure Tailwind brand design tokens</title>

<read_first>
- `tailwind.config.ts` — read the full current content before editing; preserve existing `content` paths
</read_first>

<action>
Update `tailwind.config.ts` to add brand color tokens and dark mode support. The final file must look exactly like this:

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-secure': {
          DEFAULT: '#10b981',
          light: '#34d399',
          dark: '#059669',
        },
        'brand-insecure': {
          DEFAULT: '#ef4444',
          light: '#f87171',
          dark: '#dc2626',
        },
        'brand-neutral': {
          DEFAULT: '#1e293b',
          light: '#334155',
          dark: '#0f172a',
        },
        'brand-accent': '#6366f1',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
```
</action>

<automated>
```bash
grep -q "brand-secure" tailwind.config.ts && echo "brand-secure PASS" || echo "brand-secure FAIL"
grep -q "brand-insecure" tailwind.config.ts && echo "brand-insecure PASS" || echo "brand-insecure FAIL"
grep -q "brand-neutral" tailwind.config.ts && echo "brand-neutral PASS" || echo "brand-neutral FAIL"
grep -q "brand-accent" tailwind.config.ts && echo "brand-accent PASS" || echo "brand-accent FAIL"
grep -q "darkMode: 'class'" tailwind.config.ts && echo "darkMode PASS" || echo "darkMode FAIL"
```
</automated>

<acceptance_criteria>
- `tailwind.config.ts` contains `"brand-secure"` with value `'#10b981'`
- `tailwind.config.ts` contains `"brand-insecure"` with value `'#ef4444'`
- `tailwind.config.ts` contains `"brand-neutral"` with value `'#1e293b'`
- `tailwind.config.ts` contains `"brand-accent"` with value `'#6366f1'`
- `tailwind.config.ts` contains `darkMode: 'class'`
- `tailwind.config.ts` has `fontFamily.sans` using `var(--font-inter)`
</acceptance_criteria>
</task>

<task id="1.1-04">
<title>Create cn() class merging utility</title>

<read_first>
- `lib/utils.ts` — check if already exists (create-next-app may not generate it)
</read_first>

<action>
Create `lib/utils.ts` with the standard class merging utility used throughout the codebase:

```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes safely, resolving conflicts.
 * Use this everywhere instead of string concatenation.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```
</action>

<automated>
```bash
test -f lib/utils.ts && echo "file PASS" || echo "file FAIL"
grep -q "export function cn" lib/utils.ts && echo "cn PASS" || echo "cn FAIL"
grep -q "twMerge" lib/utils.ts && echo "twMerge PASS" || echo "twMerge FAIL"
```
</automated>

<acceptance_criteria>
- `lib/utils.ts` exists
- `lib/utils.ts` contains `export function cn`
- `lib/utils.ts` imports from both `clsx` and `tailwind-merge`
- `npx tsc --noEmit` exits 0 after this file is created
</acceptance_criteria>
</task>

<task id="1.1-05">
<title>Verify TypeScript compilation passes</title>

<read_first>
- `tsconfig.json` — verify `strict` mode and path aliases are correct
</read_first>

<action>
Run the TypeScript compiler in no-emit mode to verify the scaffold is type-safe:

```bash
npx tsc --noEmit
```

If errors appear:
- `Cannot find module '@/...'` → check `tsconfig.json` paths: `"@/*": ["./*"]`
- `Cannot find type declaration for 'bcryptjs'` → verify `@types/bcryptjs` is in devDependencies and `node_modules` exists
- JSX errors → verify `"jsx": "preserve"` in tsconfig
</action>

<automated>
```bash
npx tsc --noEmit && echo "TypeScript PASS" || echo "TypeScript FAIL"
```
</automated>

<acceptance_criteria>
- `npx tsc --noEmit` exits with code 0 (no TypeScript errors)
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
# Full verification suite for Plan 1.1
echo "=== Plan 1.1 Verification ==="

# 1. Package.json has Next.js 14
grep -q '"next"' package.json && echo "✓ Next.js in package.json" || echo "✗ Next.js missing"

# 2. Core deps installed
grep -q '"framer-motion"' package.json && echo "✓ framer-motion" || echo "✗ framer-motion missing"
grep -q '"bcryptjs"' package.json && echo "✓ bcryptjs" || echo "✗ bcryptjs missing"
grep -q '"@neondatabase/serverless"' package.json && echo "✓ neon" || echo "✗ neon missing"
grep -q '"iron-session"' package.json && echo "✓ iron-session" || echo "✗ iron-session missing"

# 3. Tailwind tokens
grep -q "brand-secure" tailwind.config.ts && echo "✓ brand colors" || echo "✗ brand colors missing"

# 4. cn() utility
test -f lib/utils.ts && echo "✓ lib/utils.ts" || echo "✗ lib/utils.ts missing"

# 5. TypeScript
npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] `npm run dev` starts without errors and shows "Ready on http://localhost:3000"
- [ ] Default Next.js page loads at localhost:3000 (will be replaced in Plan 1.4)
