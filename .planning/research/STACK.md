# Stack Research

**Domain:** Educational auth demo web app (Next.js + Neon + bcryptjs)
**Researched:** 2026-04-13
**Confidence:** HIGH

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

**Recommendation: `iron-session` v8**

**Reasoning:**
- **Security:** Sessions encrypted server-side using JWE — users cannot tamper with session data
- **App Router native:** v8 built specifically for Next.js App Router + Server Actions API
- **Stateless:** No session store needed in DB — simpler ops for a demo/educational app
- **Educational value:** Demonstrates "secure cookie = opaque token" concept naturally

**Config Example:**
```typescript
// lib/session.ts
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  userId?: string;
  email?: string;
  isLoggedIn: boolean;
}

export const sessionOptions = {
  password: process.env.SECRET_COOKIE_PASSWORD as string,
  cookieName: "sps_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  },
};

export async function getSession() {
  return await getIronSession<SessionData>(cookies(), sessionOptions);
}
```

### Installation

```bash
# Initialize Next.js project
npx create-next-app@14.2.0 ./ --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"

# Core dependencies
npm install framer-motion lucide-react @neondatabase/serverless bcryptjs iron-session zod clsx tailwind-merge

# Type definitions
npm install -D @types/bcryptjs
```

## Neon PostgreSQL Integration

**Driver choice:** Use `@neondatabase/serverless` (NOT the `pg` package)
- `pg` uses TCP connections — not supported in serverless environments without a proxy
- `@neondatabase/serverless` uses HTTP/WebSocket — works in all Vercel regions

**Query pattern:**
```typescript
// lib/db.ts
import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL!);

// Usage in server action:
const users = await sql`SELECT * FROM users WHERE email = ${email}`;
```

**Connection pooling:**
- Neon handles pooling automatically for serverless — no PgBouncer config needed
- Define `sql` at module level (not inside request handlers) — reused across warm instances
- Free tier: 10 concurrent connections — sufficient for this educational demo

## Vercel Deployment Notes

**Environment variables required:**
```
DATABASE_URL=postgresql://...neon.tech/...?sslmode=require
SECRET_COOKIE_PASSWORD=<32+ character random string>
NEXTAUTH_URL=https://your-domain.vercel.app  # optional, for absolute URLs
```

**Runtime requirement:**
- Set `export const runtime = "nodejs"` on any route using `bcryptjs` (CPU-intensive — may hit Edge limits)
- Standard Next.js build — no custom config needed for Vercel

**Build config (`next.config.ts`):**
```typescript
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@neondatabase/serverless"],
  },
};
```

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

---
*Stack research for: Password Security Visualizer educational web app*
*Researched: 2026-04-13*
