---
plan: 1.4
wave: 4
depends_on:
  - 1.3
files_modified:
  - app/page.tsx
  - components/home/Hero.tsx
  - components/home/FlowStrip.tsx
  - components/home/ConceptCards.tsx
autonomous: true
requirements:
  - FOUND-06
---

# Plan 1.4: Home Page

## Objective

Build the landing page (`app/page.tsx`) for the Password Security Visualizer. The home page teaches at a glance: a hero section establishes the purpose, a 3-step animated flow strip shows the password lifecycle (Enter → Hash → Store), and 3 concept cards introduce the core security concepts. All animations use Framer Motion with scroll-triggered reveals. The page must be visually impactful with the dark theme, green/red security colors, and gradient text.

## must_haves

- [ ] Hero section with title "Password Security Visualizer", subtitle, and two CTAs (Start Guided Demo → `/demo`, Explore Freely → `/register`)
- [ ] Flow strip with 3 animated steps: "Enter Password" (KeyRound), "Hash on Server" (Server), "Store Hash in DB" (Database)
- [ ] 3 concept cards with titles: "Plaintext is Dangerous", "Hashing is One-Way Protection", "bcrypt is Built for Password Storage"
- [ ] All 3 sections are visible on the home page when dev server runs
- [ ] Framer Motion animations: stagger on concept cards, sequential reveal on flow strip

## Tasks

<task id="1.4-01">
<title>Create Hero section component</title>

<read_first>
- `components/home/Hero.tsx` — check if already exists
- `tailwind.config.ts` — verify brand colors (brand-secure, brand-accent, brand-neutral-dark)
- `app/globals.css` — verify `.gradient-text` utility exists (from Plan 1.3)
</read_first>

<action>
Create `components/home/Hero.tsx`. This is a Client Component for Framer Motion animations.

```typescript
'use client';

import Link from 'next/link';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';

const heroVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export function Hero() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="relative overflow-hidden pt-20 pb-24 px-4">
        {/* Background glow effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-secure/10 rounded-full blur-3xl" />
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-brand-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <m.div variants={heroVariants} initial="hidden" animate="visible">
            {/* Badge */}
            <m.div variants={itemVariants} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-secure/10 border border-brand-secure/30 text-brand-secure text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-brand-secure animate-pulse" />
                Interactive Security Education
              </span>
            </m.div>

            {/* Title */}
            <m.h1
              variants={itemVariants}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6"
            >
              <span className="gradient-text">Password Security</span>
              <br />
              <span className="text-white">Visualizer</span>
            </m.h1>

            {/* Subtitle */}
            <m.p
              variants={itemVariants}
              className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Learn why <span className="text-brand-secure font-medium">bcrypt</span> keeps your passwords safe —
              through live demos, animations, and guided walkthroughs.
              No prior security knowledge required.
            </m.p>

            {/* CTAs */}
            <m.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/demo"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-secure hover:bg-brand-secure-dark text-white font-semibold rounded-xl transition-all hover:scale-105 hover:shadow-lg hover:shadow-brand-secure/25 group"
              >
                <Play className="h-5 w-5 group-hover:scale-110 transition-transform" />
                Start Guided Demo
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/20 transition-all hover:scale-105"
              >
                Explore Freely
              </Link>
            </m.div>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
```
</action>

<automated>
```bash
test -f components/home/Hero.tsx && echo "file PASS" || echo "file FAIL"
grep -q "'use client'" components/home/Hero.tsx && echo "client PASS" || echo "client FAIL"
grep -q "export function Hero" components/home/Hero.tsx && echo "export PASS" || echo "export FAIL"
grep -q "Start Guided Demo" components/home/Hero.tsx && echo "CTA1 PASS" || echo "CTA1 FAIL"
grep -q "Explore Freely" components/home/Hero.tsx && echo "CTA2 PASS" || echo "CTA2 FAIL"
grep -q "href=\"/demo\"" components/home/Hero.tsx && echo "demo link PASS" || echo "demo link FAIL"
grep -q "href=\"/register\"" components/home/Hero.tsx && echo "register link PASS" || echo "register link FAIL"
grep -q "Password Security" components/home/Hero.tsx && echo "title PASS" || echo "title FAIL"
```
</automated>

<acceptance_criteria>
- `components/home/Hero.tsx` exists and begins with `'use client'`
- Exports `function Hero()`
- Contains `<h1>` with "Password Security" text
- Contains link to `/demo` with text "Start Guided Demo"
- Contains link to `/register` with text "Explore Freely"
- Uses `LazyMotion` with `domAnimation` from framer-motion
- Contains gradient text on the title heading
</acceptance_criteria>
</task>

<task id="1.4-02">
<title>Create animated Flow Strip component</title>

<read_first>
- `components/home/FlowStrip.tsx` — check if already exists
- `tailwind.config.ts` — verify brand color tokens
</read_first>

<action>
Create `components/home/FlowStrip.tsx`. This shows the 3-step password lifecycle with sequential animation triggered on scroll.

```typescript
'use client';

import { m, LazyMotion, domAnimation } from 'framer-motion';
import { KeyRound, Server, Database, ArrowRight } from 'lucide-react';

const steps = [
  {
    id: 1,
    icon: KeyRound,
    title: 'Enter Password',
    description: 'User submits their plaintext password via a secure form',
    color: 'text-slate-300',
    bg: 'bg-slate-700/50',
    border: 'border-slate-600/50',
  },
  {
    id: 2,
    icon: Server,
    title: 'Hash on Server',
    description: 'bcrypt transforms the password into a 60-character hash — irreversibly',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/30',
  },
  {
    id: 3,
    icon: Database,
    title: 'Store Hash in DB',
    description: 'Only the hash is stored — the plaintext password never touches the database',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/30',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.3 } },
};

const stepVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export function FlowStrip() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 px-4 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <p className="text-slate-500 text-sm font-medium uppercase tracking-widest mb-2">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              The Password Lifecycle
            </h2>
          </div>

          {/* Steps */}
          <m.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center gap-4 md:contents">
                <m.div
                  variants={stepVariants}
                  className={`glass-card p-6 border ${step.border} ${step.bg} text-center flex-1`}
                >
                  <div className="flex justify-center mb-4">
                    <div className={`p-3 rounded-xl ${step.bg} border ${step.border}`}>
                      <step.icon className={`h-8 w-8 ${step.color}`} />
                    </div>
                  </div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                    Step {step.id}
                  </div>
                  <h3 className={`text-lg font-bold ${step.color} mb-2`}>{step.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
                </m.div>

                {/* Arrow between steps (desktop only) */}
                {index < steps.length - 1 && (
                  <m.div
                    variants={stepVariants}
                    className="hidden md:flex justify-center"
                  >
                    <ArrowRight className="h-6 w-6 text-slate-600" />
                  </m.div>
                )}
              </div>
            ))}
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
```
</action>

<automated>
```bash
test -f components/home/FlowStrip.tsx && echo "file PASS" || echo "file FAIL"
grep -q "'use client'" components/home/FlowStrip.tsx && echo "client PASS" || echo "client FAIL"
grep -q "export function FlowStrip" components/home/FlowStrip.tsx && echo "export PASS" || echo "export FAIL"
grep -q "Enter Password" components/home/FlowStrip.tsx && echo "step1 PASS" || echo "step1 FAIL"
grep -q "Hash on Server" components/home/FlowStrip.tsx && echo "step2 PASS" || echo "step2 FAIL"
grep -q "Store Hash in DB" components/home/FlowStrip.tsx && echo "step3 PASS" || echo "step3 FAIL"
grep -q "KeyRound" components/home/FlowStrip.tsx && echo "icon1 PASS" || echo "icon1 FAIL"
grep -q "whileInView" components/home/FlowStrip.tsx && echo "scroll-anim PASS" || echo "scroll-anim FAIL"
```
</automated>

<acceptance_criteria>
- `components/home/FlowStrip.tsx` exists and begins with `'use client'`
- Exports `function FlowStrip()`
- Contains all 3 step titles: "Enter Password", "Hash on Server", "Store Hash in DB"
- Imports `KeyRound`, `Server`, `Database` from `lucide-react`
- Uses `whileInView` for scroll-triggered animation
- Uses `LazyMotion` with `domAnimation`
</acceptance_criteria>
</task>

<task id="1.4-03">
<title>Create Concept Cards component</title>

<read_first>
- `components/home/ConceptCards.tsx` — check if already exists
- `tailwind.config.ts` — verify brand colors (brand-insecure for red, brand-secure for green, brand-accent for indigo)
- `app/globals.css` — verify `.glass-card` utility exists
</read_first>

<action>
Create `components/home/ConceptCards.tsx`. Three cards teaching the three core security concepts, with staggered scroll-triggered reveal.

```typescript
'use client';

import { m, LazyMotion, domAnimation } from 'framer-motion';
import { ShieldX, Lock, Shield } from 'lucide-react';

const concepts = [
  {
    id: 'plaintext-dangerous',
    icon: ShieldX,
    iconColor: 'text-brand-insecure',
    iconBg: 'bg-brand-insecure/10',
    iconBorder: 'border-brand-insecure/30',
    accentColor: 'border-t-brand-insecure',
    title: 'Plaintext is Dangerous',
    description:
      'Storing passwords as plain text means a single database breach exposes every user\'s real password. Attackers can log in as any user and reuse credentials across other sites.',
    tag: 'Security Risk',
    tagColor: 'bg-brand-insecure/10 text-brand-insecure border-brand-insecure/30',
  },
  {
    id: 'hashing-oneway',
    icon: Lock,
    iconColor: 'text-brand-secure',
    iconBg: 'bg-brand-secure/10',
    iconBorder: 'border-brand-secure/30',
    accentColor: 'border-t-brand-secure',
    title: 'Hashing is One-Way Protection',
    description:
      'A hash function converts a password into a fixed-length string that cannot be reversed. Even if an attacker steals the database, they cannot recover the original passwords.',
    tag: 'Core Concept',
    tagColor: 'bg-brand-secure/10 text-brand-secure border-brand-secure/30',
  },
  {
    id: 'bcrypt-storage',
    icon: Shield,
    iconColor: 'text-brand-accent',
    iconBg: 'bg-brand-accent/10',
    iconBorder: 'border-brand-accent/30',
    accentColor: 'border-t-brand-accent',
    title: 'bcrypt is Built for Password Storage',
    description:
      'Unlike SHA-256, bcrypt is intentionally slow and includes a salt. Its cost factor makes brute-force attacks impractical, and the algorithm scales as hardware gets faster.',
    tag: 'Best Practice',
    tagColor: 'bg-brand-accent/10 text-brand-accent border-brand-accent/30',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export function ConceptCards() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <p className="text-slate-500 text-sm font-medium uppercase tracking-widest mb-2">
              Core Concepts
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Why Does This Matter?
            </h2>
            <p className="mt-4 text-slate-400 max-w-xl mx-auto">
              Understanding these three concepts will change how you think about authentication security.
            </p>
          </div>

          {/* Cards */}
          <m.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
          >
            {concepts.map((concept) => (
              <m.article
                key={concept.id}
                variants={cardVariants}
                className={`glass-card border border-white/10 border-t-2 ${concept.accentColor} p-6 hover:border-white/20 transition-all hover:-translate-y-1 hover:shadow-xl group`}
              >
                {/* Icon */}
                <div className={`inline-flex p-3 rounded-xl ${concept.iconBg} border ${concept.iconBorder} mb-4 group-hover:scale-110 transition-transform`}>
                  <concept.icon className={`h-7 w-7 ${concept.iconColor}`} />
                </div>

                {/* Tag */}
                <div className="mb-3">
                  <span className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full border ${concept.tagColor}`}>
                    {concept.tag}
                  </span>
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-white mb-3">{concept.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{concept.description}</p>
              </m.article>
            ))}
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
```
</action>

<automated>
```bash
test -f components/home/ConceptCards.tsx && echo "file PASS" || echo "file FAIL"
grep -q "'use client'" components/home/ConceptCards.tsx && echo "client PASS" || echo "client FAIL"
grep -q "export function ConceptCards" components/home/ConceptCards.tsx && echo "export PASS" || echo "export FAIL"
grep -q "Plaintext is Dangerous" components/home/ConceptCards.tsx && echo "card1 PASS" || echo "card1 FAIL"
grep -q "Hashing is One-Way Protection" components/home/ConceptCards.tsx && echo "card2 PASS" || echo "card2 FAIL"
grep -q "bcrypt is Built for Password Storage" components/home/ConceptCards.tsx && echo "card3 PASS" || echo "card3 FAIL"
grep -q "ShieldX" components/home/ConceptCards.tsx && echo "icon1 PASS" || echo "icon1 FAIL"
grep -q "whileInView" components/home/ConceptCards.tsx && echo "scroll-anim PASS" || echo "scroll-anim FAIL"
```
</automated>

<acceptance_criteria>
- `components/home/ConceptCards.tsx` exists and begins with `'use client'`
- Exports `function ConceptCards()`
- Contains all 3 card titles exactly: "Plaintext is Dangerous", "Hashing is One-Way Protection", "bcrypt is Built for Password Storage"
- Imports `ShieldX`, `Lock`, `Shield` from `lucide-react`
- Uses `whileInView` with `once: true` for scroll-triggered reveal
- Uses `staggerChildren` animation on the container
- Each card uses `<article>` semantic element
</acceptance_criteria>
</task>

<task id="1.4-04">
<title>Assemble home page (app/page.tsx)</title>

<read_first>
- `app/page.tsx` — read current content (default create-next-app boilerplate; will be replaced)
- `components/home/Hero.tsx` — verify it exports `Hero`
- `components/home/FlowStrip.tsx` — verify it exports `FlowStrip`
- `components/home/ConceptCards.tsx` — verify it exports `ConceptCards`
</read_first>

<action>
Replace the entire content of `app/page.tsx` with the assembled home page. The page itself is a Server Component that imports the Client Component sections:

```typescript
import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { FlowStrip } from '@/components/home/FlowStrip';
import { ConceptCards } from '@/components/home/ConceptCards';

export const metadata: Metadata = {
  title: 'Password Security Visualizer — Learn bcrypt',
  description:
    'Interactive educational tool for learning secure password storage with bcrypt. Visual demos, guided walkthroughs, and quizzes.',
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FlowStrip />
      <ConceptCards />
    </>
  );
}
```
</action>

<automated>
```bash
test -f app/page.tsx && echo "file PASS" || echo "file FAIL"
grep -q "import { Hero }" app/page.tsx && echo "Hero import PASS" || echo "Hero import FAIL"
grep -q "import { FlowStrip }" app/page.tsx && echo "FlowStrip import PASS" || echo "FlowStrip import FAIL"
grep -q "import { ConceptCards }" app/page.tsx && echo "ConceptCards import PASS" || echo "ConceptCards import FAIL"
grep -q "<Hero" app/page.tsx && echo "Hero render PASS" || echo "Hero render FAIL"
grep -q "<FlowStrip" app/page.tsx && echo "FlowStrip render PASS" || echo "FlowStrip render FAIL"
grep -q "<ConceptCards" app/page.tsx && echo "ConceptCards render PASS" || echo "ConceptCards render FAIL"
grep -q "export default function HomePage" app/page.tsx && echo "export PASS" || echo "export FAIL"
```
</automated>

<acceptance_criteria>
- `app/page.tsx` exists
- Exports `default function HomePage()`
- Imports and renders `Hero`, `FlowStrip`, `ConceptCards` components
- All imports use `@/components/home/...` path alias
- Does NOT have `'use client'` (it's a Server Component)
- `npx tsc --noEmit` exits 0 after this change
</acceptance_criteria>
</task>

<task id="1.4-05">
<title>Final TypeScript + dev server verification</title>

<read_first>
- `app/page.tsx` — confirm final assembled state
- `app/layout.tsx` — confirm Navbar and Footer are imported
</read_first>

<action>
Run a final TypeScript compilation check to confirm all Phase 1 code is type-safe:

```bash
npx tsc --noEmit
```

If TypeScript errors appear:
- `Cannot find module '@/components/home/Hero'` → verify file exists at `components/home/Hero.tsx`
- `Property 'X' does not exist on type 'IronSessionOptions'` → verify iron-session version is v8
- Framer Motion type errors → ensure `m` is imported from `framer-motion` (not `motion`)
- `ArrowRight` missing → check lucide-react export: `import { ArrowRight } from 'lucide-react'`

After TypeScript passes, note that the dev server must be started manually by the executor and confirmed in the manual verification step.
</action>

<automated>
```bash
npx tsc --noEmit && echo "TypeScript PASS" || echo "TypeScript FAIL"

# Full plan 1.4 file check
echo "=== All Plan 1.4 files ==="
test -f app/page.tsx && echo "✓ app/page.tsx" || echo "✗ app/page.tsx missing"
test -f components/home/Hero.tsx && echo "✓ Hero.tsx" || echo "✗ Hero.tsx missing"
test -f components/home/FlowStrip.tsx && echo "✓ FlowStrip.tsx" || echo "✗ FlowStrip.tsx missing"
test -f components/home/ConceptCards.tsx && echo "✓ ConceptCards.tsx" || echo "✗ ConceptCards.tsx missing"
```
</automated>

<acceptance_criteria>
- `npx tsc --noEmit` exits 0
- All 4 files exist: `app/page.tsx`, `components/home/Hero.tsx`, `components/home/FlowStrip.tsx`, `components/home/ConceptCards.tsx`
</acceptance_criteria>
</task>

## Verification

### Automated Checks
```bash
echo "=== Plan 1.4 Verification ==="

# Component files
for f in "app/page.tsx" "components/home/Hero.tsx" "components/home/FlowStrip.tsx" "components/home/ConceptCards.tsx"; do
  test -f "$f" && echo "✓ $f" || echo "✗ $f missing"
done

# Hero CTAs
grep -q "Start Guided Demo" components/home/Hero.tsx \
  && grep -q "Explore Freely" components/home/Hero.tsx \
  && echo "✓ Hero CTAs" || echo "✗ Hero CTAs missing"

# 3-step flow strip
grep -q "Enter Password" components/home/FlowStrip.tsx \
  && grep -q "Hash on Server" components/home/FlowStrip.tsx \
  && grep -q "Store Hash in DB" components/home/FlowStrip.tsx \
  && echo "✓ FlowStrip 3 steps" || echo "✗ FlowStrip steps missing"

# Concept cards
grep -q "Plaintext is Dangerous" components/home/ConceptCards.tsx \
  && grep -q "Hashing is One-Way Protection" components/home/ConceptCards.tsx \
  && grep -q "bcrypt is Built for Password Storage" components/home/ConceptCards.tsx \
  && echo "✓ ConceptCards 3 titles" || echo "✗ ConceptCards titles missing"

# TypeScript
npx tsc --noEmit && echo "✓ TypeScript clean" || echo "✗ TypeScript errors"
```

### Manual Checks
- [ ] `npm run dev` starts without errors — "Ready on http://localhost:3000"
- [ ] Home page at localhost:3000 shows Hero with title "Password Security Visualizer"
- [ ] Hero CTAs visible: "Start Guided Demo" (green button) + "Explore Freely" (ghost button)
- [ ] Scrolling reveals Flow Strip: 3 steps animate in sequentially
- [ ] Scrolling further reveals 3 concept cards with stagger animation
- [ ] Hero gradient text effect visible on "Password Security"
- [ ] Mobile: layout stacks properly at ≤768px width
