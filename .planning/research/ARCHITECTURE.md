# Architecture Research

**Domain:** Next.js 14 App Router educational auth demo
**Researched:** 2026-04-13
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Browser (Client)                            │
│  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐   │
│  │  Form (CC)   │  │ Visualizer (CC) │  │  Quiz/Demo (CC)  │   │
│  │  useForm     │  │ Framer Motion   │  │  Step state      │   │
│  └──────┬───────┘  └────────▲────────┘  └──────────────────┘   │
│         │ submit             │ result                            │
└─────────┼───────────────────┼──────────────────────────────────┘
          │ Server Action      │ Response data
┌─────────▼───────────────────┼──────────────────────────────────┐
│               Next.js Server (Node.js Runtime)                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Server Actions (server/actions/)             │   │
│  │  register() → validate → bcrypt.hash() → INSERT → return │   │
│  │  login()    → validate → SELECT → bcrypt.compare() → SET │   │
│  └──────────────────────────┬───────────────────────────────┘   │
│                             │                                    │
│  ┌──────────────────────────▼───────────────────────────────┐   │
│  │              lib/ (shared server utilities)               │   │
│  │  db.ts → sql tagged template (Neon)                      │   │
│  │  auth.ts → getSession(), clearSession()                  │   │
│  │  validation.ts → Zod schemas                             │   │
│  │  demo-data.ts → mock data for educational pages          │   │
│  └──────────────────────────┬───────────────────────────────┘   │
│                             │                                    │
│  ┌──────────────────────────▼───────────────────────────────┐   │
│  │          middleware.ts (Route Protection)                  │   │
│  │  /dashboard → check session → redirect to /login if none │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────┬──────────────────────────────────┘
                              │ @neondatabase/serverless
┌─────────────────────────────▼──────────────────────────────────┐
│                    Neon PostgreSQL (Serverless)                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  users(id, email, password_hash, created_at)           │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| Server Actions | Auth logic, DB writes, session management | `server/actions/auth.ts` |
| `lib/db.ts` | Neon SQL client, shared across all actions | `neon()` tagged template |
| `lib/auth.ts` | Session get/set/clear via iron-session | Cookie operations |
| `lib/validation.ts` | Zod schemas for all form inputs | Server-side validation |
| `lib/demo-data.ts` | Mock data for breach/compare/quiz pages | Static + generated mocks |
| `middleware.ts` | Route protection via session cookie check | Next.js middleware |
| Client Components (CC) | Forms, visualizers, state + animations | `"use client"` components |
| Server Components (SC) | Page shells, data fetching, layout | Default in App Router |

## Recommended Project Structure

```
/home/arnavbansal/SPS/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx          # Login page (SC shell + CC form)
│   │   └── register/
│   │       └── page.tsx          # Register page (SC shell + CC form + visualizer)
│   ├── (protected)/
│   │   └── dashboard/
│   │       └── page.tsx          # Protected dashboard (reads session in SC)
│   ├── learn/
│   │   ├── plaintext-vs-hash/
│   │   │   └── page.tsx          # Two-panel comparison (SC, all static)
│   │   ├── stored-record/
│   │   │   └── page.tsx          # DB record viewer + toggle (SC + CC toggle)
│   │   ├── breach-lab/
│   │   │   └── page.tsx          # Mock breach table (SC + CC interactions)
│   │   └── compare-methods/
│   │       └── page.tsx          # Three-column comparison (SC, all static)
│   ├── quiz/
│   │   └── page.tsx              # Quiz engine (CC for state management)
│   ├── demo/
│   │   └── page.tsx              # 7-step guided demo stepper (CC)
│   ├── layout.tsx                # Root layout (Navbar, Footer)
│   ├── page.tsx                  # Home / landing page
│   ├── globals.css               # Tailwind base + global styles
│   └── favicon.ico
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── PageContainer.tsx
│   ├── forms/
│   │   ├── EmailInput.tsx
│   │   ├── PasswordInput.tsx
│   │   ├── ConfirmPasswordInput.tsx
│   │   ├── StrengthMeter.tsx
│   │   ├── FormError.tsx
│   │   └── SubmitButton.tsx
│   ├── visualizers/
│   │   ├── ProcessFlowStrip.tsx
│   │   ├── PlaintextVsHashPanel.tsx
│   │   ├── RegisterFlowVisualizer.tsx
│   │   ├── LoginFlowVisualizer.tsx
│   │   ├── HashPreviewBox.tsx
│   │   ├── DBRecordCard.tsx
│   │   ├── BreachTable.tsx
│   │   ├── MethodComparisonGrid.tsx
│   │   ├── GuidedStepCard.tsx
│   │   └── StepTimeline.tsx
│   ├── quiz/
│   │   ├── QuizQuestionCard.tsx
│   │   ├── AnswerOption.tsx
│   │   ├── QuizProgress.tsx
│   │   └── QuizResultCard.tsx
│   └── ui/
│       ├── Badge.tsx
│       ├── StatusPill.tsx
│       ├── CopyButton.tsx
│       └── ToggleSwitch.tsx
├── lib/
│   ├── db.ts                     # Neon sql client
│   ├── auth.ts                   # iron-session helpers
│   ├── validation.ts             # Zod schemas
│   └── demo-data.ts              # Mock data for educational pages
├── server/
│   └── actions/
│       ├── auth.ts               # register(), login(), logout()
│       └── index.ts              # Re-exports
├── middleware.ts                 # Route protection
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

### Structure Rationale

- **`(auth)/` and `(protected)/` route groups:** Pure organization — no URL impact; groups related routes
- **`server/actions/`:** All Server Actions in one place — easy to audit, can't accidentally import in client components
- **`lib/`:** Shared server utilities — clean boundary from UI code
- **`components/visualizers/`:** Isolated from forms — visualizers receive data as props, never fetch themselves

## Architectural Patterns

### Pattern 1: Server Action with Educational Response

Server Actions return structured data that both handles auth AND feeds the educational visualizer.

```typescript
// server/actions/auth.ts
"use server";

export type RegisterResult = {
  success: boolean;
  error?: string;
  steps?: {           // Educational data for visualizer
    passwordReceived: string;   // masked: "••••••••"
    saltGenerated: string;
    hashGenerated: string;
    storedHash: string;
  };
};

export async function registerUser(
  _prev: RegisterResult,
  formData: FormData
): Promise<RegisterResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // Validate
  const parsed = registerSchema.safeParse({ email, password });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  // Check duplicate
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (existing.length > 0) return { success: false, error: "Email already registered" };

  // Hash
  const hash = await bcrypt.hash(password, 10);

  // Store
  await sql`INSERT INTO users (email, password_hash) VALUES (${email}, ${hash})`;

  return {
    success: true,
    steps: {
      passwordReceived: "••••••••",
      saltGenerated: hash.substring(0, 29),   // bcrypt prefix = salt
      hashGenerated: hash,
      storedHash: hash,
    },
  };
}
```

### Pattern 2: Session Cookie (iron-session)

```typescript
// In Server Action after successful login:
const session = await getSession();
session.userId = user.id;
session.email = user.email;
session.isLoggedIn = true;
await session.save();

// In Server Component (dashboard):
const session = await getSession();
if (!session.isLoggedIn) redirect("/login");
```

### Pattern 3: Visualizer State via useActionState

```typescript
// Client Component using useActionState (Next.js 14.2+)
"use client";

const [state, formAction] = useActionState(registerUser, { success: false });

// state.steps feeds the RegisterFlowVisualizer
// Framer Motion animates through steps when state.success === true
```

### Pattern 4: Demo Mode State Machine

```typescript
// demo/page.tsx (Client Component)
const STEPS = [
  { id: 1, title: "The Problem", component: <ProblemStep /> },
  { id: 2, title: "Secure Registration", component: <RegisterStep /> },
  // ...7 steps
];

const [currentStep, setCurrentStep] = useState(0);
// next/prev/restart controls update currentStep
// AnimatePresence wraps step content for transitions
```

## Data Flow

### Registration Flow

```
User fills form → Client Component
    ↓ (form submit via useActionState)
Server Action: registerUser()
    ↓ validate with Zod
    ↓ check duplicate email in Neon
    ↓ bcrypt.hash(password, 10)  ← blocking, CPU-intensive, safe server-side
    ↓ INSERT INTO users (email, password_hash)
    ↓ return { success: true, steps: { ... educational data ... } }
Client Component receives result
    ↓ state.steps passed to <RegisterFlowVisualizer />
    ↓ Framer Motion animates: password → server → hash → DB box
    ↓ Success summary shown: 4 steps completed
```

### Login Flow

```
User fills form → Client Component
    ↓ (form submit via useActionState)
Server Action: loginUser()
    ↓ validate with Zod
    ↓ SELECT * FROM users WHERE email = $email
    ↓ if not found → return { success: false, error: "Invalid credentials" }
    ↓ bcrypt.compare(inputPassword, storedHash)
    ↓ if mismatch → return { success: false, error: "Invalid credentials" }
    ↓ session.userId = user.id; session.save()
    ↓ return { success: true, compareResult: { hash: storedHash, matched: true } }
Client Component receives result
    ↓ compareResult passed to <LoginFlowVisualizer />
    ↓ Animation: entered password ↔ stored hash → compare → ✓ or ✗
    ↓ On success: redirect("/dashboard")
```

### Demo Mode State Machine

```
currentStep: 0
  → Step 1 component renders (ProblemStep)
  → User clicks "Next"
currentStep: 1
  → Step 2 renders (SecureRegistrationStep)
  → AnimatePresence handles slide transition
  → User can go back or restart
```

## Build Order (Phase Implications)

1. **Phase 1 (Foundation):** Next.js scaffold + Tailwind + DB client (`lib/db.ts`) + Neon schema + `middleware.ts` stub + layout components
2. **Phase 2 (Auth Core):** Server Actions (`register`, `login`, `logout`) + `lib/auth.ts` + iron-session + `lib/validation.ts` + route protection
3. **Phase 3 (Forms + Visualizers):** Register page (two-column) + `RegisterFlowVisualizer` + Login page + `LoginFlowVisualizer` + Dashboard
4. **Phase 4 (Educational Pages):** `PlaintextVsHashPage` + `StoredRecordPage` + `BreachLab` + `CompareMethodsPage` — all use `lib/demo-data.ts`
5. **Phase 5 (Demo + Quiz):** `DemoPage` (stepper + all visualizer components) + `QuizPage`
6. **Phase 6 (Polish):** Framer Motion refinements, responsive fixes, copy edits, accessibility

## Anti-Patterns

### Anti-Pattern 1: Putting Auth in Client Components

**What people do:** Check `localStorage` or a client-side state for auth status to show/hide UI.
**Why it's wrong:** Client state can be spoofed; protected routes must be guarded server-side.
**Do this instead:** Use `middleware.ts` for route protection; read session in Server Components.

### Anti-Pattern 2: Importing Server Actions into Visualizer Components

**What people do:** Visualizer component calls `registerUser()` directly to fetch the hash.
**Why it's wrong:** Visualizers should be pure display components — data flows down from the page.
**Do this instead:** Page-level form calls the action; result passed as props to visualizer.

### Anti-Pattern 3: Edge Runtime for bcrypt Routes

**What people do:** Leave routes on Edge Runtime (Vercel default for some routes).
**Why it's wrong:** bcryptjs is CPU-intensive; Edge functions have CPU time limits.
**Do this instead:** `export const runtime = "nodejs"` on auth route segments.

### Anti-Pattern 4: Fetching Real User Data for Educational Pages

**What people do:** Display real hashes from DB on the Breach Lab page.
**Why it's wrong:** Breach Lab should use mock data only — displaying real hashes is a security concern.
**Do this instead:** All breach/plaintext examples use `lib/demo-data.ts` mock data.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Neon PostgreSQL | `@neondatabase/serverless` — `neon()` function | HTTP-based, no TCP; define outside handlers |
| Vercel | Standard Next.js build | Node.js runtime required for auth routes |
| iron-session | `cookies()` from `next/headers` | Server-side only — never import in Client Components |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Server Action ↔ Client Component | `useActionState` return value | Type the return value for safety |
| Form ↔ Visualizer | Props (within same page) | Visualizer never fetches — only displays |
| Server Component ↔ DB | Direct `sql` queries via `lib/db.ts` | No REST layer needed — this is a monolith |

## Sources

- Next.js 14 App Router documentation (Server Actions, middleware, route groups)
- iron-session v8 migration guide and Next.js examples
- Neon serverless Next.js quickstart
- Next.js authentication patterns (official docs)

---
*Architecture research for: Password Security Visualizer*
*Researched: 2026-04-13*
