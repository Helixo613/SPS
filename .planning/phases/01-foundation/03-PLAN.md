---
plan: 1.3
wave: 3
depends_on:
  - 1.1
files_modified:
  - app/layout.tsx
  - app/globals.css
  - components/layout/Navbar.tsx
  - components/layout/Footer.tsx
autonomous: true
requirements:
  - FOUND-04
  - FOUND-05
---

# Plan 1.3: Global Layout + Navbar + Footer

## Objective

Build the root application layout that wraps every page. Replace the default create-next-app layout with a dark-themed educational layout using Inter font, the brand color system, a sticky Navbar with navigation links and a "Learn" dropdown, and a Footer with the required educational disclaimer. All pages will inherit this layout automatically via Next.js App Router.

## must_haves

- [ ] `app/layout.tsx` uses Inter font (`next/font/google`), applies `dark` class to `<html>`, sets correct metadata
- [ ] Navbar renders on all pages with links to: `/register`, `/login`, `/demo`, `/quiz`, and "Learn" dropdown
- [ ] Footer shows disclaimer: "This is a teaching/demo app — not enterprise security infrastructure. Never use this code in production."
- [ ] Design: dark background (`#0f172a`), green/red security color language, sticky header
- [ ] TypeScript compiles without errors

## Tasks

<task id="1.3-01">
<title>Update global CSS for dark theme base</title>

<read_first>
- `app/globals.css` — read current content; preserve Tailwind directives, replace body/html defaults
- `tailwind.config.ts` — verify brand color tokens exist (from Plan 1.1)
</read_first>

<action>
Replace `app/globals.css` content with a minimal dark-theme base. Keep Tailwind directives and add CSS custom properties for the Inter font variable:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: #0f172a;
    --foreground: #f8fafc;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    background-color: var(--background);
    color: var(--foreground);
  }

  * {
    box-sizing: border-box;
  }
}

@layer utilities {
  /* Gradient text utility for hero headings */
  .gradient-text {
    @apply bg-gradient-to-r from-brand-secure to-brand-accent bg-clip-text text-transparent;
  }

  /* Glass card effect for concept cards */
  .glass-card {
    @apply bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl;
  }
}
```
</action>

<automated>
```bash
grep -q "@tailwind base" app/globals.css && echo "tailwind-base PASS" || echo "tailwind-base FAIL"
grep -q "gradient-text" app/globals.css && echo "gradient-text PASS" || echo "gradient-text FAIL"
grep -q "glass-card" app/globals.css && echo "glass-card PASS" || echo "glass-card FAIL"
```
</automated>

<acceptance_criteria>
- `app/globals.css` contains `@tailwind base`, `@tailwind components`, `@tailwind utilities`
- `app/globals.css` contains `.gradient-text` utility class
- `app/globals.css` contains `.glass-card` utility class
- `app/globals.css` contains `--background: #0f172a`
</acceptance_criteria>
</task>

<task id="1.3-02">
<title>Create Navbar component</title>

<read_first>
- `components/layout/Navbar.tsx` — check if already exists (should not)
- `tailwind.config.ts` — verify brand colors and font are configured
- `lib/utils.ts` — import `cn` from here
</read_first>

<action>
Create `components/layout/Navbar.tsx`. This is a Client Component (needs `useState` for mobile menu and dropdown toggle).

```typescript
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, Menu, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/demo', label: 'Demo' },
  { href: '/quiz', label: 'Quiz' },
  { href: '/register', label: 'Register' },
  { href: '/login', label: 'Login' },
];

const learnLinks = [
  { href: '/learn/concepts', label: 'Core Concepts' },
  { href: '/learn/hashing', label: 'How Hashing Works' },
  { href: '/learn/bcrypt', label: 'Why bcrypt?' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-brand-neutral-dark/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <Shield className="h-7 w-7 text-brand-secure group-hover:text-brand-secure-light transition-colors" />
            <span className="font-bold text-lg text-white">
              PassViz
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {/* Learn Dropdown */}
            <div className="relative">
              <button
                onClick={() => setLearnOpen(!learnOpen)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
              >
                Learn <ChevronDown className={cn("h-4 w-4 transition-transform", learnOpen && "rotate-180")} />
              </button>
              {learnOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-brand-neutral rounded-lg border border-white/10 shadow-xl py-1 z-50">
                  {learnLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="block px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                      onClick={() => setLearnOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Nav Links */}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname === link.href
                    ? "bg-brand-secure/20 text-brand-secure"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-brand-neutral-dark/95 backdrop-blur-md">
          <div className="px-4 py-3 space-y-1">
            {learnLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-white/10 my-2" />
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "block px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  pathname === link.href
                    ? "bg-brand-secure/20 text-brand-secure"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                )}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
```
</action>

<automated>
```bash
test -f components/layout/Navbar.tsx && echo "file PASS" || echo "file FAIL"
grep -q "'use client'" components/layout/Navbar.tsx && echo "client PASS" || echo "client FAIL"
grep -q "export function Navbar" components/layout/Navbar.tsx && echo "export PASS" || echo "export FAIL"
grep -q "sticky top-0" components/layout/Navbar.tsx && echo "sticky PASS" || echo "sticky FAIL"
grep -q "learnLinks" components/layout/Navbar.tsx && echo "learn dropdown PASS" || echo "learn dropdown FAIL"
grep -q "Shield" components/layout/Navbar.tsx && echo "icon PASS" || echo "icon FAIL"
```
</automated>

<acceptance_criteria>
- `components/layout/Navbar.tsx` exists
- File begins with `'use client'`
- Exports `function Navbar()`
- Contains links to `/demo`, `/quiz`, `/register`, `/login`
- Contains Learn dropdown links to `/learn/concepts`, `/learn/hashing`, `/learn/bcrypt`
- Uses `sticky top-0` positioning
- Imports `Shield`, `Menu`, `X`, `ChevronDown` from `lucide-react`
</acceptance_criteria>
</task>

<task id="1.3-03">
<title>Create Footer component with educational disclaimer</title>

<read_first>
- `components/layout/Footer.tsx` — check if already exists
- `tailwind.config.ts` — verify brand colors
</read_first>

<action>
Create `components/layout/Footer.tsx`. The educational disclaimer text is REQUIRED and must match exactly (per FOUND-05 and the roadmap requirement). This is a Server Component (no interactivity needed).

```typescript
import Link from 'next/link';
import { Shield, Github } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-brand-neutral-dark/80 backdrop-blur-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-secure" />
            <span className="text-slate-300 font-medium">PassViz</span>
          </div>

          {/* Educational Disclaimer — REQUIRED (FOUND-05) */}
          <p className="text-center text-sm text-slate-500 max-w-md">
            ⚠️ This is a teaching/demo app — not enterprise security infrastructure.
            Never use this code in production.
          </p>

          {/* Links */}
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <Link
              href="https://github.com"
              className="flex items-center gap-1 hover:text-white transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" />
              GitHub
            </Link>
            <Link href="/learn/concepts" className="hover:text-white transition-colors">
              Learn
            </Link>
            <Link href="/demo" className="hover:text-white transition-colors">
              Demo
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} Password Security Visualizer — Educational Use Only
        </div>
      </div>
    </footer>
  );
}
```
</action>

<automated>
```bash
test -f components/layout/Footer.tsx && echo "file PASS" || echo "file FAIL"
grep -q "export function Footer" components/layout/Footer.tsx && echo "export PASS" || echo "export FAIL"
grep -qi "teaching/demo app" components/layout/Footer.tsx && echo "disclaimer PASS" || echo "disclaimer FAIL"
grep -qi "not enterprise security" components/layout/Footer.tsx && echo "disclaimer2 PASS" || echo "disclaimer2 FAIL"
grep -q "Shield" components/layout/Footer.tsx && echo "icon PASS" || echo "icon FAIL"
```
</automated>

<acceptance_criteria>
- `components/layout/Footer.tsx` exists
- Exports `function Footer()`
- Contains text matching "teaching/demo app" (case-insensitive grep)
- Contains text matching "not enterprise security" (case-insensitive grep)
- Does NOT have `'use client'` (it's a Server Component)
</acceptance_criteria>
</task>

<task id="1.3-04">
<title>Update app/layout.tsx with Navbar, Footer, and Inter font</title>

<read_first>
- `app/layout.tsx` — read current content (generated by create-next-app); will be fully replaced
- `components/layout/Navbar.tsx` — verify it exports `Navbar` before importing
- `components/layout/Footer.tsx` — verify it exports `Footer` before importing
- `tailwind.config.ts` — verify `fontFamily.sans` uses `var(--font-inter)`
</read_first>

<action>
Replace the entire content of `app/layout.tsx` with the educational app layout:

```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Password Security Visualizer',
    template: '%s — PassViz',
  },
  description:
    'Interactive educational app teaching secure password storage with bcrypt. Learn why hashing matters through live demos and guided walkthroughs.',
  keywords: ['bcrypt', 'password security', 'hashing', 'cryptography', 'education'],
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans bg-brand-neutral-dark text-white min-h-screen flex flex-col antialiased`}
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```
</action>

<automated>
```bash
test -f app/layout.tsx && echo "file PASS" || echo "file FAIL"
grep -q "className=\"dark\"" app/layout.tsx && echo "dark-class PASS" || echo "dark-class FAIL"
grep -q "Navbar" app/layout.tsx && echo "Navbar import PASS" || echo "Navbar import FAIL"
grep -q "Footer" app/layout.tsx && echo "Footer import PASS" || echo "Footer import FAIL"
grep -q "Inter" app/layout.tsx && echo "Inter font PASS" || echo "Inter font FAIL"
grep -q "Password Security Visualizer" app/layout.tsx && echo "title PASS" || echo "title FAIL"
grep -q "variable: '--font-inter'" app/layout.tsx && echo "font-var PASS" || echo "font-var FAIL"
```
</automated>

<acceptance_criteria>
- `app/layout.tsx` contains `<html lang="en" className="dark">`
- `app/layout.tsx` imports `Navbar` from `@/components/layout/Navbar`
- `app/layout.tsx` imports `Footer` from `@/components/layout/Footer`
- `app/layout.tsx` uses `Inter` from `next/font/google` with `variable: '--font-inter'`
- `app/layout.tsx` metadata has `title: { default: 'Password Security Visualizer', template: '%s — PassViz' }`
- `body` className includes `${inter.variable}`, `font-sans`, `bg-brand-neutral-dark`, `flex-col`
- `npx tsc --noEmit` exits 0
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 1.3 Verification ==="

# Navbar
test -f components/layout/Navbar.tsx \
  && grep -q "'use client'" components/layout/Navbar.tsx \
  && echo "✓ Navbar (client component)" || echo "✗ Navbar issue"

# Footer with disclaimer
test -f components/layout/Footer.tsx \
  && grep -qi "teaching/demo app" components/layout/Footer.tsx \
  && echo "✓ Footer (disclaimer present)" || echo "✗ Footer disclaimer missing"

# Layout
grep -q "className=\"dark\"" app/layout.tsx \
  && grep -q "Navbar" app/layout.tsx \
  && echo "✓ layout.tsx (dark + Navbar)" || echo "✗ layout.tsx issue"

# TypeScript
npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] `npm run dev` — visit localhost:3000 and verify Navbar renders with all links
- [ ] Footer disclaimer visible at bottom: "teaching/demo app — not enterprise security infrastructure"
- [ ] Navbar "Learn" dropdown opens on click with sub-links
- [ ] Mobile: hamburger menu opens at small viewport widths
- [ ] Dark background (`#0f172a`) applied to all pages
