# Phase 1: Foundation — Research

**Phase:** 1 — Foundation
**Researched:** 2026-04-13
**Status:** Complete

---

## Executive Summary

Phase 1 establishes a Next.js 14 App Router scaffold with TypeScript and Tailwind, hooks into Neon PostgreSQL via `@neondatabase/serverless` HTTP driver (module-level connection pattern), and implements iron-session v8 for encrypted cookie sessions. The critical runtime constraint throughout: bcryptjs must run in Node.js runtime only — every route/action that touches it needs `export const runtime = 'nodejs'`. All animation components need `"use client"` directives; Framer Motion's `LazyMotion + domAnimation` pattern reduces bundle size significantly.

---

## 1. Next.js 14 Scaffold

### `create-next-app` Command
```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```

**Flags:**
- `--typescript` — TypeScript enabled
- `--tailwind` — Tailwind CSS preconfigured
- `--eslint` — ESLint setup included
- `--app` — App Router (not Pages Router)
- `--no-src-dir` — Use root-level `app/` (keeps paths shorter; aligns with most Next.js 14 docs)
- `--import-alias "@/*"` — Path alias for `tsconfig.json`

> **Note:** Pass `--no-src-dir` to avoid `src/app` nesting. The GEMINI.md/STACK.md doesn't specify src-dir, so use root `app/`.

### Generated Structure
```
/
├── app/
│   ├── layout.tsx         # Root layout (add Navbar/Footer here)
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # Create manually — not generated
├── lib/                   # Create manually — db.ts, session.ts
├── middleware.ts           # Create manually (root level, NOT in app/)
├── public/
├── tailwind.config.ts
├── tsconfig.json
└── next.config.mjs
```

### What create-next-app Sets Up
- `tailwind.config.ts` with `content` paths for `./app/**/*.{js,ts,jsx,tsx,mdx}` and `./components/**/*`
- `globals.css` with Tailwind directives (`@tailwind base; @tailwind components; @tailwind utilities;`)
- `next.config.mjs` (minimal config)
- `tsconfig.json` with `paths: { "@/*": ["./*"] }`

---

## 2. Dependency Management

### Core Dependencies
```bash
npm install framer-motion lucide-react @neondatabase/serverless bcryptjs iron-session zod clsx tailwind-merge
```

### Dev Dependencies
```bash
npm install -D @types/bcryptjs
```

### Version Notes
| Package | Version | Notes |
|---------|---------|-------|
| `framer-motion` | ^11.0.0 | React 18 compatible; use LazyMotion for bundle size |
| `lucide-react` | ^0.300.0 | Tree-shakeable; import only what you need |
| `@neondatabase/serverless` | ^0.9.0 | HTTP driver — no TCP, works in serverless |
| `bcryptjs` | ^2.4.3 | Pure JS, no native bindings |
| `iron-session` | ^8.0.2 | App Router native; requires Node 18+ |
| `zod` | ^3.22.0 | Schema validation for Server Actions |
| `clsx` | ^2.1.0 | Conditional className utility |
| `tailwind-merge` | ^2.2.0 | Prevents duplicate Tailwind class conflicts |
| `@types/bcryptjs` | ^2.4.6 | TypeScript types |

### Potential Peers
- `react` / `react-dom` already at `^18.3.1` from create-next-app — no conflicts
- `framer-motion` v11 requires React 18 — satisfied

---

## 3. Neon PostgreSQL Integration

### Connection Pattern (`lib/db.ts`)
```typescript
// lib/db.ts
import { neon } from '@neondatabase/serverless';

// CRITICAL: Module-level — NOT inside request handlers
// This reuses the connection across warm serverless invocations
const sql = neon(process.env.DATABASE_URL!);

export { sql };
```

### Environment Variable
```bash
# .env.local
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### Schema Migration (run once via script or SQL console)
```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**How to run migration:** Create a script `scripts/seed.ts` (or run via Neon SQL console). For the plan, a `lib/db.ts` export that runs the CREATE TABLE statement on first call is acceptable for a demo app.

### HTTP vs WebSocket
- `neon()` uses **HTTP** for simple queries — recommended for serverless (no connection state)
- `neonClient()` with WebSocket is for transactions — not needed in Phase 1
- Free tier: 10 concurrent connections — fine for demo

### Verification
```typescript
// In a Server Action or Route Handler:
const result = await sql`SELECT 1 as test`;
console.log(result); // [{ test: 1 }]
```

---

## 4. iron-session v8

### Installation
Already included in core deps above (`iron-session ^8.0.2`).

### Session Config (`lib/session.ts`)
```typescript
// lib/session.ts
import type { IronSessionOptions } from 'iron-session';

export interface SessionData {
  userId?: number;
  email?: string;
  isLoggedIn?: boolean;
}

export const sessionOptions: IronSessionOptions = {
  password: process.env.SESSION_SECRET!, // Must be >= 32 chars
  cookieName: 'sps-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
  },
};
```

### Usage in Server Actions
```typescript
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';

const session = await getIronSession<SessionData>(cookies(), sessionOptions);
```

### TypeScript — No Module Augmentation Needed in v8
- v8 uses generics: `getIronSession<SessionData>(...)` — type the session inline
- No global `IronSessionData` interface augmentation required (that's v6/v7 pattern)

### Critical: Session Secret Length
```bash
# .env.local — SECRET must be >= 32 characters
SESSION_SECRET=your-super-secret-key-that-is-32-chars-minimum!!
```
iron-session v8 will throw at runtime if password is < 32 characters.

---

## 5. bcryptjs Usage

### API
```typescript
import bcrypt from 'bcryptjs';

// Hash
const hash = await bcrypt.hash(password, 12); // cost factor 12

// Compare
const isMatch = await bcrypt.compare(password, storedHash);
```

### Cost Factor
- **10** — fast enough for demos, acceptable security
- **12** — recommended for this educational demo (shows hashing "takes time" intentionally)
- Never use < 10 in demos — defeats the teaching purpose

### Server-Only Constraint — Runtime Declaration
```typescript
// At top of ANY file using bcryptjs:
export const runtime = 'nodejs';
```

This applies to: Server Actions files, Route Handlers. NOT needed in layout.tsx or page.tsx (those don't use bcrypt). Phase 1 won't use bcrypt directly (that's Phase 2+), but the pattern must be established.

### What NOT To Do
```typescript
// ❌ NEVER — Client Component
'use client';
import bcrypt from 'bcryptjs'; // Will fail in browser

// ✅ Server Action only
'use server';
export const runtime = 'nodejs';
import bcrypt from 'bcryptjs';
```

---

## 6. Tailwind Custom Tokens

### `tailwind.config.ts` Extension
```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class', // Toggle via className="dark" on <html>
  theme: {
    extend: {
      colors: {
        // Security semantic tokens
        'brand-secure': {
          DEFAULT: '#10b981',   // emerald-500
          light: '#34d399',     // emerald-400
          dark: '#059669',      // emerald-600
        },
        'brand-insecure': {
          DEFAULT: '#ef4444',   // red-500
          light: '#f87171',     // red-400
          dark: '#dc2626',      // red-600
        },
        'brand-neutral': {
          DEFAULT: '#1e293b',   // slate-800
          light: '#334155',     // slate-700
          dark: '#0f172a',      // slate-900
        },
        'brand-accent': '#6366f1', // indigo-500 for CTAs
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

### Dark Mode Strategy
- Use `darkMode: 'class'` — add `dark` class to `<html>` in `layout.tsx`
- For a teaching app, default to dark mode: `<html lang="en" className="dark">`
- Dark background: `bg-brand-neutral-dark` (`#0f172a`)

---

## 7. Framer Motion in App Router

### Critical Rule: `"use client"` Required
All Framer Motion components must be in Client Components. Create wrapper components:

```typescript
// components/ui/motion-wrapper.tsx
'use client';
import { LazyMotion, domAnimation, m } from 'framer-motion';

export function MotionSection({ children, ...props }) {
  return (
    <LazyMotion features={domAnimation}>
      <m.section {...props}>{children}</m.section>
    </LazyMotion>
  );
}
```

### LazyMotion Pattern (reduces bundle size)
```typescript
'use client';
import { LazyMotion, domAnimation, m } from 'framer-motion';
// Use <m.div> instead of <motion.div> with LazyMotion
```

### Animation Variants for Phase 1 Home Page

**Concept Cards (stagger on scroll):**
```typescript
const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

// Parent stagger container:
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};
```

**Flow Strip (sequential steps):**
```typescript
const stepVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
};
// Use staggerChildren: 0.3 on parent
```

**Scroll trigger:**
```typescript
<m.div
  variants={cardVariants}
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true, margin: "-50px" }}
/>
```

---

## 8. Middleware Architecture

### Location
`middleware.ts` at the **project root** (not in `app/`).

### Pattern for Route Protection
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Phase 1: stub — just pass through
  // Phase 2+: check session cookie
  return NextResponse.next();
}

export const config = {
  matcher: ['/demo/:path*', '/quiz/:path*', '/profile/:path*'],
};
```

### Edge Runtime Limitation (Critical)
- `middleware.ts` runs in **Edge Runtime** by default
- `bcryptjs` CANNOT be used in middleware (too slow + missing Node APIs)
- For Phase 1: stub middleware is sufficient — actual auth check in Phase 2
- To use iron-session in middleware, you'd need `@edge-csrf` or manual cookie parsing — skip in Phase 1

---

## 9. App Router Layout

### `app/layout.tsx` Structure
```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Password Security Visualizer',
  description: 'Interactive educational app teaching secure password storage with bcrypt',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans bg-brand-neutral-dark text-white`}>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

### Next/Font Pattern
- Use `variable` mode (`--font-inter`) → reference in Tailwind config via `var(--font-inter)`
- Load Inter with `latin` subset only (performance)

### Navbar Requirements
- Links: `/register`, `/login`, `/demo`, `/quiz`
- "Learn" dropdown → `/learn/*` routes (stubs in Phase 1)
- Mobile: hamburger menu (use Lucide `Menu` icon)
- Sticky: `sticky top-0 z-50`
- Design: dark bg with green/red accent on active states

### Footer Requirements
- Educational disclaimer: "This is a teaching/demo app — not enterprise security infrastructure"
- Links: GitHub, About, Privacy
- Copyright line

---

## 10. Home Page Animations

### Hero Section
- Title: large gradient text (green→indigo)
- Subtitle: fade-in with delay
- CTAs: two buttons — "Start Guided Demo" (primary, green) + "Explore Freely" (ghost)

### Process Flow Visual Strip (3 Steps)
```
[Enter Password] → [Hash on Server] → [Store Hash in DB]
```
- Each step: icon + label + connector arrow
- Animation: staggered slide-in left-to-right
- Colors: step 1 neutral → step 2 brand-secure (green) → step 3 brand-neutral

### Concept Cards (3 Cards)
1. **Plaintext is Dangerous** — red icon, warning tone
2. **Hashing is One-Way Protection** — green icon, safe tone
3. **bcrypt is Built for Password Storage** — blue/indigo icon, technical tone

- Grid: `grid-cols-1 md:grid-cols-3`
- Each card: icon, title, 2-sentence description
- Animation: `whileInView` with stagger

---

## Validation Architecture

### Plan 1.1 Verification
```bash
# Dev server starts
npm run dev # Should show "Ready on http://localhost:3000"

# TypeScript compiles
npx tsc --noEmit # Should exit 0

# Tailwind tokens exist in config
grep -c "brand-secure" tailwind.config.ts # Should output >= 1
grep -c "brand-insecure" tailwind.config.ts # Should output >= 1
```

### Plan 1.2 Verification
```bash
# DB module exists
test -f lib/db.ts && echo "PASS"

# middleware.ts exists at root
test -f middleware.ts && echo "PASS"

# DB connectivity: create a test server action that runs SELECT 1
# Check logs when page loads
```

### Plan 1.3 Verification
```bash
# Layout exists
test -f app/layout.tsx && echo "PASS"

# Navbar component exists
test -f components/layout/Navbar.tsx && echo "PASS"

# Footer has disclaimer
grep -i "teaching" components/layout/Footer.tsx # Should match
```

### Plan 1.4 Verification
```bash
# Home page exists
test -f app/page.tsx && echo "PASS"

# Framer Motion imported
grep "framer-motion" app/page.tsx # or the animation component

# Three concept card titles
grep -c "Dangerous\|One-Way\|bcrypt" app/page.tsx # Should be >= 3
```

### Integration Check
```bash
# Visual: open http://localhost:3000 and verify
# 1. Hero with title appears
# 2. Flow strip shows 3 steps
# 3. Concept cards visible on scroll
# 4. Navbar links render
# 5. Footer disclaimer visible
```

---

## Key Risks & Gotchas

| Severity | Risk | Mitigation |
|----------|------|------------|
| **P0** | `iron-session` password < 32 chars → runtime crash | Validate `.env.local` has 32+ char secret before running |
| **P0** | `bcryptjs` imported in Edge runtime → crash | Always add `export const runtime = 'nodejs'` to any file that uses it |
| **P1** | `create-next-app` interactive prompts block automation | Use `--yes` or pass all flags explicitly; use `echo "" \| npx create-next-app` |
| **P1** | Framer Motion hydration mismatch | Use `initial={false}` on AnimatePresence or ensure server/client initial states match |
| **P1** | `neon()` called inside request handler each time → new connections | Strictly module-level pattern in `lib/db.ts` |
| **P2** | Tailwind purging custom color classes | Ensure `tailwind.config.ts` content paths include all component directories |
| **P2** | `next/font` flash of unstyled text | Use `variable` mode + apply class to `<html>` body |
| **P2** | Missing `DATABASE_URL` env var → `neon()` throws at import time | Wrap with runtime check or ensure env is set before `npm run dev` |
| **P3** | Decorator/Import conflicts between clsx and tailwind-merge | Use `cn()` utility: `export function cn(...inputs) { return twMerge(clsx(inputs)); }` |

---

## Recommended Implementation Order

1. **Plan 1.1 first** — Scaffold + deps + Tailwind config (foundation for everything else)
2. **Plan 1.2 second** — DB module + schema + middleware stub (needed for any data-touching plans)
3. **Plan 1.3 third** — Global layout + Navbar + Footer (wraps all pages)
4. **Plan 1.4 last** — Home page (builds on layout being in place)

No parallel execution possible in Phase 1 — each plan depends on the previous.

---

## RESEARCH COMPLETE
