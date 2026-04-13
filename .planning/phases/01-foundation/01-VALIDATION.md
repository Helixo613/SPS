---
phase: 1
slug: foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-13
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | TypeScript compiler + shell assertions (no test framework yet — installed in Phase 2+) |
| **Config file** | `tsconfig.json` (exists after Plan 1.1) |
| **Quick run command** | `npx tsc --noEmit` |
| **Full suite command** | `npm run build -- --dry-run 2>/dev/null \|\| npx tsc --noEmit && npm run lint` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit`
- **After every plan wave:** Run `npx tsc --noEmit && npm run lint`
- **Before `/gsd-verify-work`:** Full suite must be green + dev server starts
- **Max feedback latency:** 20 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 1.1 | 1 | FOUND-01 | shell | `test -f package.json && grep -q "next" package.json` | ❌ W0 | ⬜ pending |
| 1-01-02 | 1.1 | 1 | FOUND-01 | shell | `test -f tailwind.config.ts && grep -q "brand-secure" tailwind.config.ts` | ❌ W0 | ⬜ pending |
| 1-01-03 | 1.1 | 1 | FOUND-01 | compile | `npx tsc --noEmit` | ❌ W0 | ⬜ pending |
| 1-02-01 | 1.2 | 1 | FOUND-02 | shell | `test -f lib/db.ts && grep -q "neon" lib/db.ts` | ❌ W0 | ⬜ pending |
| 1-02-02 | 1.2 | 1 | FOUND-03 | shell | `test -f middleware.ts && grep -q "NextResponse" middleware.ts` | ❌ W0 | ⬜ pending |
| 1-03-01 | 1.3 | 2 | FOUND-04 | shell | `test -f app/layout.tsx && grep -q "Navbar" app/layout.tsx` | ❌ W0 | ⬜ pending |
| 1-03-02 | 1.3 | 2 | FOUND-05 | shell | `test -f components/layout/Footer.tsx && grep -qi "teaching\|demo app" components/layout/Footer.tsx` | ❌ W0 | ⬜ pending |
| 1-04-01 | 1.4 | 2 | FOUND-06 | shell | `test -f app/page.tsx && grep -q "Start Guided Demo\|Explore" app/page.tsx` | ❌ W0 | ⬜ pending |
| 1-04-02 | 1.4 | 2 | FOUND-06 | shell | `grep -c "Plaintext\|One-Way\|bcrypt" app/page.tsx \| grep -q "^3\$"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/verify-phase1.sh` — shell script running all automated commands above
- [ ] `.env.local.example` — template with `DATABASE_URL` and `SESSION_SECRET` stubs

*No test framework installed in Phase 1 — Phase 2+ installs Jest/Vitest.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dev server starts without errors | FOUND-01 | Requires running process | Run `npm run dev`, check for "Ready on http://localhost:3000" in stdout |
| Home page renders with 3 sections | FOUND-06 | UI rendering | Open localhost:3000, confirm hero, flow strip, concept cards visible |
| Neon DB connection succeeds | FOUND-02 | Requires live DB credentials | Check server logs for SQL success after page load |
| `users` table schema correct | FOUND-03 | Requires live DB | Run `\d users` in psql or Neon console; verify all columns |
| Navbar links navigate correctly | FOUND-04 | Browser interaction | Click each nav link; verify URL changes and no 404 |
| Footer disclaimer visible on all pages | FOUND-05 | Visual + multi-page | Check /, /register, /login pages for footer text |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
