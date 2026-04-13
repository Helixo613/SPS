<!-- GSD:project-start source:PROJECT.md -->
## Project

**Password Security Visualizer**

An interactive educational web app that teaches secure password storage using bcrypt while functioning as a real authentication demo. Built for classroom presentations, self-guided learning, and remote access. It explains *why* plaintext storage is dangerous, *how* hashing works, and *what* a breach would reveal — through live animations, guided demos, and quizzes.

**Core Value:** A learner who completes the guided demo fully understands why bcrypt matters and how it protects them — without needing any prior security knowledge.

### Constraints

- **Tech Stack**: Next.js 14+ (App Router), React, Tailwind CSS, Framer Motion, Lucide React, bcryptjs, Neon PostgreSQL — all required
- **Runtime**: Node runtime required for bcryptjs (not Edge runtime)
- **Security**: All auth logic server-side; never expose real plaintext; educational disclaimer required
- **Scope**: 7 phases from the brief — do not overbuild
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | ^14.2.0 | React framework | App Router, Server Actions, Vercel-native; auth logic stays server-side naturally |
| React | ^18.3.1 | UI library | Required for Next.js 14; concurrent features for smooth visualizers |
| Tailwind CSS | ^3.4.1 | Utility-first CSS | Rapid styling, consistent design tokens, small bundle |
| Framer Motion | ^11.0.0 | Animation | Best-in-class for orchestrated step animations (hash reveal, flow transitions) |
| Lucide React | ^0.300.0 | Icons | Clean, consistent, tree-shakeable icon set |
| @neondatabase/serverless | ^0.9.0 | Serverless PostgreSQL | Built-in connection pooling for Vercel functions, no native deps |
| bcryptjs | ^2.4.3 | Password hashing | Pure JS — no native bindings, works on all Vercel runtimes |
| iron-session | ^8.0.2 | Session management | Encrypted stateless cookie sessions built for Next.js App Router |
### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| zod | ^3.22.0 | Input validation | Validate all server action inputs before processing |
| clsx | ^2.1.0 | Conditional classes | Cleaner Tailwind class composition in components |
| tailwind-merge | ^2.2.0 | Tailwind deduplication | Prevents duplicate/conflicting Tailwind classes |
### Session Management Decision
- **Security:** Sessions encrypted server-side using JWE — users cannot tamper with session data
- **App Router native:** v8 built specifically for Next.js App Router + Server Actions API
- **Stateless:** No session store needed in DB — simpler ops for a demo/educational app
- **Educational value:** Demonstrates "secure cookie = opaque token" concept naturally
### Installation
# Initialize Next.js project
# Core dependencies
# Type definitions
## Neon PostgreSQL Integration
- `pg` uses TCP connections — not supported in serverless environments without a proxy
- `@neondatabase/serverless` uses HTTP/WebSocket — works in all Vercel regions
- Neon handles pooling automatically for serverless — no PgBouncer config needed
- Define `sql` at module level (not inside request handlers) — reused across warm instances
- Free tier: 10 concurrent connections — sufficient for this educational demo
## Vercel Deployment Notes
- Set `export const runtime = "nodejs"` on any route using `bcryptjs` (CPU-intensive — may hit Edge limits)
- Standard Next.js build — no custom config needed for Vercel
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Native `bcrypt` | Requires C++ compilation; breaks on Vercel | `bcryptjs` (pure JS) |
| Edge Runtime for auth routes | bcryptjs too slow; missing Node APIs | Node.js Runtime |
| NextAuth.js / Auth.js | Too heavyweight for a focused teaching demo | `iron-session` |
| `pg` (postgres driver) | TCP connections don't work in serverless | `@neondatabase/serverless` |
| Client-side hashing | Security anti-pattern — defeats purpose of the app | Server Actions only |
## Version Compatibility
| Package | Compatible With | Notes |
|---------|-----------------|-------|
| iron-session ^8 | Next.js 14+ | Requires Node.js 18+; uses `cookies()` from `next/headers` |
| @neondatabase/serverless ^0.9 | Next.js 14 App Router | Works in Server Actions and API Routes |
| framer-motion ^11 | React 18 | Use `LazyMotion` + `domAnimation` for smaller bundle |
| bcryptjs ^2.4.3 | Node.js 18+ | Synchronous — use only in Server Actions, never in Client Components |
## Sources
- Next.js 14 App Router Authentication docs
- iron-session GitHub repository (v8 migration guide)
- Neon.tech Next.js quickstart guide
- Vercel deployment documentation
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
