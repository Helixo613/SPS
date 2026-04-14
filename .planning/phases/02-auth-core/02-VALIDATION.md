---
phase: 2
slug: auth-core
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-13
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | TypeScript compiler + shell assertions (no Jest/Vitest yet) |
| **Config file** | `tsconfig.json` |
| **Quick run command** | `npx tsc --noEmit` |
| **Full suite command** | `npx tsc --noEmit && npm run lint` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit`
- **After every plan wave:** Run `npx tsc --noEmit && npm run lint`
- **Before `/gsd-verify-work`:** Full suite green + manual browser test of register/login/dashboard flow
- **Max feedback latency:** 20 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 2-01-01 | 2.1 | 1 | AUTH-01 | shell | `test -f lib/validation.ts && grep -q "registerSchema" lib/validation.ts` | ❌ W0 | ⬜ pending |
| 2-01-02 | 2.1 | 1 | AUTH-01 | shell | `test -f server/actions/auth.ts && grep -q "export const runtime" server/actions/auth.ts` | ❌ W0 | ⬜ pending |
| 2-02-01 | 2.2 | 2 | AUTH-02 | shell | `grep -q "bcrypt.hash" server/actions/auth.ts` | ❌ W0 | ⬜ pending |
| 2-02-02 | 2.2 | 2 | AUTH-02 | shell | `grep -q "RETURNING id, email, created_at" server/actions/auth.ts` | ❌ W0 | ⬜ pending |
| 2-02-03 | 2.2 | 2 | AUTH-03 | shell | `test -f app/\(auth\)/register/page.tsx` | ❌ W0 | ⬜ pending |
| 2-03-01 | 2.3 | 3 | AUTH-04 | shell | `grep -q "bcrypt.compare" server/actions/auth.ts` | ❌ W0 | ⬜ pending |
| 2-03-02 | 2.3 | 3 | AUTH-04 | shell | `grep -q "session.save" server/actions/auth.ts` | ❌ W0 | ⬜ pending |
| 2-03-03 | 2.3 | 3 | AUTH-05 | shell | `grep -q "logoutUser\|session.destroy" server/actions/auth.ts` | ❌ W0 | ⬜ pending |
| 2-03-04 | 2.3 | 3 | AUTH-05 | shell | `test -f app/\(auth\)/login/page.tsx` | ❌ W0 | ⬜ pending |
| 2-04-01 | 2.4 | 4 | AUTH-06 | shell | `grep -q "getIronSession" middleware.ts` | ❌ W0 | ⬜ pending |
| 2-04-02 | 2.4 | 4 | DASH-01 | shell | `test -f app/\(protected\)/dashboard/page.tsx` | ❌ W0 | ⬜ pending |
| 2-04-03 | 2.4 | 4 | DASH-02 | shell | `grep -q "isLoggedIn" "app/(protected)/dashboard/page.tsx"` | ❌ W0 | ⬜ pending |
| 2-04-04 | 2.4 | 4 | DASH-03 | shell | `grep -q "logoutUser" "app/(protected)/dashboard/page.tsx"` | ❌ W0 | ⬜ pending |
| 2-compile | all | 4 | all | compile | `npx tsc --noEmit` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `server/actions/auth.ts` — stub file with runtime export
- [ ] `lib/validation.ts` — Zod schema stubs
- [ ] `app/(auth)/register/page.tsx` — stub page
- [ ] `app/(auth)/login/page.tsx` — stub page
- [ ] `app/(protected)/dashboard/page.tsx` — stub page

*All stubs created as part of Plan 2.1 Task 1.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Register with valid email → redirected to /dashboard | AUTH-02 | Requires running browser | Run dev server, fill form, submit |
| Duplicate email returns inline error | AUTH-03 | UI behavior | Register same email twice |
| Wrong password returns "Invalid credentials" | AUTH-04 | Auth logic + UI | Login with wrong password |
| Visiting /dashboard without session → redirects to /login | AUTH-06 | Middleware behavior | Open incognito, navigate to /dashboard |
| Logout clears session + redirects to / | AUTH-05 | Session state | Login, click logout, verify cookie cleared |
| DB stores only password_hash (no plaintext) | AUTH-02 | Requires Neon console | Check Neon SQL: `SELECT * FROM users LIMIT 1` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
