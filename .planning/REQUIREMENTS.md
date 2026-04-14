# Requirements: Password Security Visualizer

**Defined:** 2026-04-13
**Core Value:** A learner who completes the guided demo fully understands why bcrypt matters and how it protects them — without needing any prior security knowledge.

## v1 Requirements

### Foundation (FOUND)

- [ ] **FOUND-01**: Next.js 14 app initializes with TypeScript, Tailwind CSS, and App Router structure
- [ ] **FOUND-02**: Neon PostgreSQL database connects via `@neondatabase/serverless` with `lib/db.ts` at module level
- [ ] **FOUND-03**: `users` table created with `id`, `email`, `password_hash`, `created_at` fields and `UNIQUE` constraint on email
- [ ] **FOUND-04**: Navbar renders on all pages with links to key routes; Footer present with educational disclaimer
- [ ] **FOUND-05**: Home/landing page displays project title, subtitle, process flow visual (3 steps), and two CTAs (guided demo / explore)
- [ ] **FOUND-06**: Home page displays 3 concept cards (plaintext dangerous, hashing is one-way, bcrypt is purpose-built)

### Authentication (AUTH)

- [x] **AUTH-01**: User can register with valid email + password (min 8 chars) + confirm password; duplicate email rejected with clear error
- [x] **AUTH-02**: Registration hashes password server-side with bcryptjs (cost 10) and stores only the hash in DB — plaintext never persisted
- [x] **AUTH-03**: User can log in with email + password; bcrypt.compare() used server-side; no decryption involved
- [x] **AUTH-04**: Successful login creates an encrypted session cookie (iron-session) with `httpOnly: true` and `secure: true` in production
- [x] **AUTH-05**: Dashboard route (`/dashboard`) redirects unauthenticated users to `/login` via middleware
- [x] **AUTH-06**: User can log out, clearing the session cookie and redirecting to home

### Dashboard (DASH)

- [x] **DASH-01**: Authenticated dashboard displays logged-in user's email and session status
- [x] **DASH-02**: Dashboard shows a "how your password was handled securely" recap card with the 4-step summary
- [x] **DASH-03**: Logout button visible and functional on dashboard

### Registration Visualizer (REGV)

- [ ] **REGV-01**: Register page uses two-column layout — form on left, educational panel on right
- [ ] **REGV-02**: Educational panel shows live preview of input → "sent to server" → hashing → hash preview → storage explanation
- [ ] **REGV-03**: Password strength meter visible during registration
- [ ] **REGV-04**: On successful registration, right panel shows 4-step success summary: password received → hash generated → hash stored → plaintext discarded
- [ ] **REGV-05**: Hash generation animation plays on successful registration (Framer Motion)

### Login Visualizer (LOGV)

- [ ] **LOGV-01**: Login page uses two-column layout — form on left, verification visualizer on right
- [ ] **LOGV-02**: Verification visualizer shows: entered password → stored hash retrieved → bcrypt compare step → result (success/failure)
- [ ] **LOGV-03**: Visualizer clearly indicates "no decryption — secure verification against stored hash"

### Learning Pages (LEARN)

- [ ] **LEARN-01**: `/learn/plaintext-vs-hash` shows two-panel comparison — left (red/insecure: sample email + plaintext password) vs right (green/secure: sample email + bcrypt hash)
- [ ] **LEARN-02**: `/learn/stored-record` shows a mock DB record card (email, created_at, password_hash) with explanatory labels
- [ ] **LEARN-03**: Stored Record page has educational toggle: "Show what a bad system would store" — displays red mock plaintext panel (never real data)
- [ ] **LEARN-04**: `/learn/breach-lab` shows mock leaked database table with email + bcrypt hash columns; explains what attacker sees and why hashing reduces risk
- [ ] **LEARN-05**: Breach Lab includes interactions explaining: why hash is not readable, why weak passwords are still risky, why hashing helps
- [ ] **LEARN-06**: `/learn/compare-methods` shows three-column grid: Plaintext vs Reversible Encoding vs bcrypt — each with how it works, safety rating, and verdict badge

### Demo Mode (DEMO)

- [ ] **DEMO-01**: `/demo` implements a 7-step guided stepper with Next/Prev/Restart controls
- [ ] **DEMO-02**: Step 1: Problem with plaintext storage (visual + explanation)
- [ ] **DEMO-03**: Step 2: How secure registration works
- [ ] **DEMO-04**: Step 3: How bcrypt hashing transforms the password (animation)
- [ ] **DEMO-05**: Step 4: What actually gets stored in DB
- [ ] **DEMO-06**: Step 5: How login verification works (compare flow)
- [ ] **DEMO-07**: Step 6: What attacker sees in a breach
- [ ] **DEMO-08**: Step 7: Final recap (problem + solution + takeaway)
- [ ] **DEMO-09**: Demo mode works without login (uses mock data from `lib/demo-data.ts`)
- [ ] **DEMO-10**: Step transitions use Framer Motion animations

### Quiz (QUIZ)

- [ ] **QUIZ-01**: `/quiz` contains 5-8 multiple choice questions covering: plaintext vs hash, hashing vs encryption, bcrypt purpose, login verification, breach impact
- [ ] **QUIZ-02**: Quiz shows final score on completion
- [ ] **QUIZ-03**: Each answer (correct and incorrect) shows a short explanation after submission
- [ ] **QUIZ-04**: Retry button resets quiz to start

### Polish & Deployment (DEPL)

- [ ] **DEPL-01**: All pages are responsive (mobile + desktop)
- [ ] **DEPL-02**: Educational disclaimer visible throughout the app
- [ ] **DEPL-03**: Seeded demo account available (demo@example.com / DemoPass123) with clear demo-only label
- [ ] **DEPL-04**: `DATABASE_URL` and `SECRET_COOKIE_PASSWORD` environment variables documented in `.env.example`
- [ ] **DEPL-05**: App deployable to Vercel with no additional configuration beyond env vars
- [x] **DEPL-06**: All auth routes export `runtime = "nodejs"` (not Edge runtime)

## v2 Requirements

### Enhancements (After v1 Ships and Validates)

- **ENH-01**: bcrypt cost factor slider showing time-to-hash impact
- **ENH-02**: Comparative visualizer: MD5 vs SHA-256 vs bcrypt
- **ENH-03**: Rainbow table attack simulator (educational mock)
- **ENH-04**: Certificate/badge after quiz completion
- **ENH-05**: Dark/light theme toggle

## Out of Scope

| Feature | Reason |
|---------|--------|
| OAuth / social login | Distracts from password hashing focus — defeats educational purpose |
| Email verification | SMTP complexity unrelated to bcrypt lesson |
| Forgot password flow | Unrelated to bcrypt — increases scope significantly |
| OTP / 2FA | Out of scope for this focused lesson |
| Enterprise RBAC | Not the audience |
| Real plaintext in DB | Security rule — mock-only for all plaintext examples |
| JWT (jose) sessions | iron-session is simpler and App Router native for this use case |
| API routes for auth | Server Actions preferred — cleaner integration with useActionState |

## Traceability

Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Pending |
| FOUND-02 | Phase 1 | Pending |
| FOUND-03 | Phase 1 | Pending |
| FOUND-04 | Phase 1 | Pending |
| FOUND-05 | Phase 1 | Pending |
| FOUND-06 | Phase 1 | Pending |
| AUTH-01 | Phase 2 | Complete |
| AUTH-02 | Phase 2 | Complete |
| AUTH-03 | Phase 2 | Complete |
| AUTH-04 | Phase 2 | Complete |
| AUTH-05 | Phase 2 | Complete |
| AUTH-06 | Phase 2 | Complete |
| DASH-01 | Phase 2 | Complete |
| DASH-02 | Phase 2 | Complete |
| DASH-03 | Phase 2 | Complete |
| REGV-01 | Phase 3 | Pending |
| REGV-02 | Phase 3 | Pending |
| REGV-03 | Phase 3 | Pending |
| REGV-04 | Phase 3 | Pending |
| REGV-05 | Phase 3 | Pending |
| LOGV-01 | Phase 3 | Pending |
| LOGV-02 | Phase 3 | Pending |
| LOGV-03 | Phase 3 | Pending |
| LEARN-01 | Phase 4 | Pending |
| LEARN-02 | Phase 4 | Pending |
| LEARN-03 | Phase 4 | Pending |
| LEARN-04 | Phase 4 | Pending |
| LEARN-05 | Phase 4 | Pending |
| LEARN-06 | Phase 4 | Pending |
| DEMO-01 | Phase 5 | Pending |
| DEMO-02 | Phase 5 | Pending |
| DEMO-03 | Phase 5 | Pending |
| DEMO-04 | Phase 5 | Pending |
| DEMO-05 | Phase 5 | Pending |
| DEMO-06 | Phase 5 | Pending |
| DEMO-07 | Phase 5 | Pending |
| DEMO-08 | Phase 5 | Pending |
| DEMO-09 | Phase 5 | Pending |
| DEMO-10 | Phase 5 | Pending |
| QUIZ-01 | Phase 5 | Pending |
| QUIZ-02 | Phase 5 | Pending |
| QUIZ-03 | Phase 5 | Pending |
| QUIZ-04 | Phase 5 | Pending |
| DEPL-01 | Phase 6 | Pending |
| DEPL-02 | Phase 6 | Pending |
| DEPL-03 | Phase 6 | Pending |
| DEPL-04 | Phase 7 | Pending |
| DEPL-05 | Phase 7 | Pending |
| DEPL-06 | Phase 2 | Complete |

**Coverage:**
- v1 requirements: 46 total
- Mapped to phases: 46
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-13*
*Last updated: 2026-04-13 after initial definition*
