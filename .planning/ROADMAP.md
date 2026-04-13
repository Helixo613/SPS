# Roadmap: Password Security Visualizer

**Milestone:** v1.0 — Full educational auth demo
**Total phases:** 7
**Requirements coverage:** 46/46 ✓

---

## Phase 1: Foundation

**Goal:** Initialize project with full scaffold, DB connection, schema, global layout, and home page

**Requirements:** FOUND-01, FOUND-02, FOUND-03, FOUND-04, FOUND-05, FOUND-06

**UI hint**: yes

**Plans:**

### Plan 1.1: Next.js Scaffold + Tailwind + Core Dependencies

Install Next.js 14.2 with App Router, TypeScript, Tailwind CSS. Install framer-motion, lucide-react, @neondatabase/serverless, bcryptjs, iron-session, zod, clsx, tailwind-merge, @types/bcryptjs. Configure tailwind.config.ts with custom color tokens for the educational theme (secure=green, insecure=red, neutral=slate-dark).

### Plan 1.2: Database Setup + Schema

Create lib/db.ts with module-level `neon()` connection (never inside request handlers). SQL schema for `users` table: `id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW()`. Add a stub middleware.ts for route protection.

### Plan 1.3: Global Layout + Navbar + Footer

Create app/layout.tsx with Navbar and Footer. Navbar: logo/brand + links to /register, /login, /demo, /quiz, and a "Learn" dropdown covering /learn/* routes. Footer: educational disclaimer ("This is a teaching/demo app, not enterprise security infrastructure") + links. Design: dark theme with green/red security color language.

### Plan 1.4: Home Page

Build app/page.tsx landing page. Must include: project title, subtitle, two CTAs (Start Guided Demo → /demo, Explore Freely), process flow visual strip (3-step animated: Enter Password → Hash on Server → Store Hash in DB), and 3 concept cards (Plaintext is Dangerous, Hashing is One-Way Protection, bcrypt is Built for Password Storage).

**Success criteria:**
1. `npm run dev` starts without errors
2. Home page loads at localhost:3000 with all 3 sections visible (hero, flow strip, concept cards)
3. Neon DB connection verified (test query runs without error)
4. `users` table exists in Neon with correct schema (UNIQUE on email)
5. Navbar renders on all pages and all links navigate correctly
6. Footer shows educational disclaimer on all pages

---

## Phase 2: Auth Core

**Goal:** Implement server-side registration, login, session management, and protected dashboard

**Requirements:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, AUTH-06, DASH-01, DASH-02, DASH-03, DEPL-06

**UI hint**: yes

**Plans:**

### Plan 2.1: Validation + lib/auth.ts + Session Setup

Create lib/validation.ts with Zod schemas: registerSchema (email, password min 8 chars, confirmPassword), loginSchema (email, password). Create lib/auth.ts with getSession() using iron-session v8: sessionOptions with correct cookieName, httpOnly: true, secure: NODE_ENV === "production". Define SessionData type: { userId?, email?, isLoggedIn }.

### Plan 2.2: Registration Server Action

In server/actions/auth.ts, implement `registerUser()` Server Action: validate with registerSchema → check duplicate email (`SELECT id FROM users WHERE email = $email`) → `bcrypt.hash(password, 10)` → `INSERT INTO users` → return `{ success: true, steps: { passwordReceived: "••••••••", saltGenerated, hashGenerated, storedHash } }`. Export `runtime = "nodejs"`. SELECT only id/email/created_at — never password_hash in user queries.

### Plan 2.3: Login + Logout Server Actions

Implement `loginUser()`: validate → SELECT user by email → `bcrypt.compare(input, storedHash)` → on match: set iron-session (userId, email, isLoggedIn: true), save, redirect to /dashboard → on mismatch: return `{ success: false, error: "Invalid credentials", compareResult: { hash: maskedHash, matched: false } }`. Implement `logoutUser()`: clear session, redirect to /. Add `runtime = "nodejs"` to login route file.

### Plan 2.4: Route Protection + Dashboard Page

Update middleware.ts to guard `/dashboard` — check session cookie, redirect to /login if missing. Build app/(protected)/dashboard/page.tsx (Server Component): read session, display welcome message with user email, session status indicator ("Active Session"), security recap card (4-step: password received → hashed → stored → verified on login), and logout button (form action calling logoutUser).

**Success criteria:**
1. User can register with valid email + password (min 8 chars)
2. Duplicate email returns "Email already registered" error
3. DB stores only `password_hash` — no plaintext (verify in Neon console)
4. User can log in with correct credentials → redirected to /dashboard
5. Wrong password returns "Invalid credentials" (same message for not-found and wrong password)
6. Dashboard shows logged-in user's email
7. Visiting /dashboard without session redirects to /login
8. Logout clears session and redirects to home
9. All auth route files export `runtime = "nodejs"`
10. Session cookie has httpOnly and secure flags set correctly

---

## Phase 3: Core Teaching Pages

**Goal:** Build register and login pages with two-column educational layouts and live visualizers

**Requirements:** REGV-01, REGV-02, REGV-03, REGV-04, REGV-05, LOGV-01, LOGV-02, LOGV-03

**UI hint**: yes

**Plans:**

### Plan 3.1: Form Components Library

Build components/forms/: EmailInput (with label + error state), PasswordInput (with show/hide toggle + lock icon), ConfirmPasswordInput, StrengthMeter (4 levels: Weak/Fair/Good/Strong — color-coded using simple regex check for length + uppercase + numbers + symbols), FormError (red error display), SubmitButton (uses useFormStatus to disable during pending + loading spinner).

### Plan 3.2: Register Page + RegisterFlowVisualizer

Build app/(auth)/register/page.tsx as two-column layout. Left: registration form using form components with useActionState(registerUser). Right: RegisterFlowVisualizer — Client Component with 4-step Framer Motion animation: (1) password input preview "••••••••" → (2) "Sent to server" arrow → (3) "bcrypt hashing..." spinner → (4) "Hash generated:" HashPreviewBox showing hash string. On success: StepSummary card with 4 steps + icons (received → hash generated → hash stored → plaintext discarded). Strength meter updates in real-time.

### Plan 3.3: Login Page + LoginFlowVisualizer

Build app/(auth)/login/page.tsx as two-column layout. Left: login form using form components with useActionState(loginUser). Right: LoginFlowVisualizer — shows comparison flow: (1) "Password entered: ••••••••" → (2) "Stored hash retrieved: $2b$10$..." → (3) "bcrypt.compare()" step with spinning indicator → (4) Result: green ✓ "Match — session created" or red ✗ "No match — rejected". Explanatory text: "No decryption. No plaintext comparison. Secure mathematical verification."

**Success criteria:**
1. Register page shows two-column layout (form | visualizer) on desktop
2. Password strength meter updates live as user types
3. On register submit: visualizer animates through all 4 steps sequentially
4. On register success: 4-step success summary card appears with correct icons
5. Login page shows two-column layout (form | visualizer) on desktop
6. On login submit: visualizer shows the compare flow animation
7. Failed login shows red ✗ in visualizer + error message in form
8. Successful login redirects to /dashboard after showing ✓
9. Submit button disabled during pending state

---

## Phase 4: Learning Expansion

**Goal:** Build all static and mock-data educational learning pages

**Requirements:** LEARN-01, LEARN-02, LEARN-03, LEARN-04, LEARN-05, LEARN-06

**UI hint**: yes

**Plans:**

### Plan 4.1: lib/demo-data.ts + Plaintext vs Hash Page

Create lib/demo-data.ts with all mock educational data: sampleEmail ("alice@example.com"), samplePlaintext ("hunter2"), sampleHash (pre-computed real bcrypt hash string), mockLeakedDB (8 rows of {email, hash}), quizQuestions (7 MCQ objects). Build /learn/plaintext-vs-hash: two-panel comparison layout. Left panel (red border, AlertTriangle icon): sample email + "hunter2" in monospace red, warning caption. Right panel (green border, Shield icon): sample email + bcrypt hash in monospace green, secure caption.

### Plan 4.2: Stored Record Page

Build /learn/stored-record: DBRecordCard component shows 3-row table (field | value) for: email → "alice@example.com", created_at → formatted date, password_hash → truncated bcrypt hash with CopyButton. Educational labels: "This is not your original password. This is what secure storage looks like." ToggleSwitch "Show what a bad system would store" → reveals a red-styled mock card with email + "hunter2" as password_value. Never pulls real data unless user is authenticated — if authenticated, shows their email + created_at only (never their hash).

### Plan 4.3: Breach Lab

Build /learn/breach-lab: yellow/red warning banner "EDUCATIONAL SIMULATION". BreachTable component: styled mock leaked DB table header + 8 rows from mockLeakedDB (email | password_hash). Three collapsible InfoSection components: (1) "What the attacker sees" — only hashes, not passwords; explanation of why hash ≠ password. (2) "Why weak passwords are still risky" — dictionary attacks, rainbow tables even against bcrypt; why strong passwords matter. (3) "What hashing reduces" — direct credential exposure vs hash exposure; damage reduction explanation. Tone: educational + realistic, not alarmist.

### Plan 4.4: Compare Methods Page

Build /learn/compare-methods: MethodComparisonGrid component — three-column equal-width layout. Column 1 (red): Plaintext — "Stored exactly as typed". Column 2 (yellow): Reversible Encoding (Base64/MD5) — "Disguised, not protected". Column 3 (green): bcrypt — "One-way, salted, slow by design". Each column: how it works paragraph, why safe or unsafe bullet list, verdict Badge component ("NEVER USE" red / "INSECURE" orange / "RECOMMENDED" green). Short horizontal rule separator between columns on mobile (stacked layout).

**Success criteria:**
1. All 4 /learn/* pages navigate from navbar dropdown
2. Plaintext vs Hash shows strong red vs green visual contrast
3. Stored Record toggle works without page reload — switches between good/bad view
4. Stored Record never shows password_hash value in DOM
5. Breach Lab table renders 8 mock rows — no real user data
6. All 3 Breach Lab info sections expand/collapse
7. Compare Methods: 3 columns with correct verdict badges (red/orange/green)
8. All mock data comes from lib/demo-data.ts only

---

## Phase 5: Demo Mode + Quiz

**Goal:** Build the 7-step guided demo stepper and the quiz MCQ engine

**Requirements:** DEMO-01, DEMO-02, DEMO-03, DEMO-04, DEMO-05, DEMO-06, DEMO-07, DEMO-08, DEMO-09, DEMO-10, QUIZ-01, QUIZ-02, QUIZ-03, QUIZ-04

**UI hint**: yes

**Plans:**

### Plan 5.1: Demo Mode Shell + Navigation

Build /demo as Client Component. State: currentStep (0-6). StepTimeline component at top: numbered indicators (1-7) with current step highlighted, previous steps checked. GuidedStepCard wrapper: title, explanation text area, visual area, nav controls (Prev / Next / Restart). AnimatePresence with slide transitions between steps. All content from lib/demo-data.ts mock data — no auth required.

### Plan 5.2: Demo Steps 1-4

Step 1 (Problem With Plaintext): PlaintextVsHashPanel mini in "dangerous" mode — shows mock breach with plaintext exposed. Text: "Without hashing, a leaked database exposes every password instantly." Step 2 (Secure Registration): RegisterFlowVisualizer playing automatically with mock data showing the 4-step animation. Step 3 (Hash Generation): HashPreviewBox with animated character reveal — password transforms character-by-character into hash. Step 4 (Stored Record): DBRecordCard showing mock DB row (email, created_at, password_hash) with educational field labels.

### Plan 5.3: Demo Steps 5-7

Step 5 (Login Verification): LoginFlowVisualizer auto-playing with mock data — compare animation ending in green ✓. Text: "Login checks your input against the stored hash. No decryption needed." Step 6 (Breach Scenario): BreachTable mini showing mock leaked DB. Text: "An attacker who steals this DB gets hashes, not passwords. They still can't log in as you." Step 7 (Recap): Three-section summary card: Problem (red: "Plaintext = instant compromise"), Solution (green: "bcrypt hashing = one-way protection"), Takeaway (blue: "Strong passwords + bcrypt = maximum protection"). Restart button prominent.

### Plan 5.4: Quiz Page

Build /quiz as Client Component. State: currentQuestion (0-N), answers Map<questionIndex, answerIndex>, showResults boolean. 7 QuizQuestionCard components rendered sequentially: question + 4 AnswerOption buttons. AnswerOption: teal border default, green ✓ on correct, red ✗ on wrong (shown after answer selected). QuizProgress bar at top (X/7). On last question answered → QuizResultCard: score "X/7", each question row with ✓/✗ + short explanation text, Retry button resets to question 0. Questions cover all required topics: plaintext vs hash, reversible vs one-way, bcrypt purpose, login verification, breach meaning.

**Success criteria:**
1. Demo mode accesses /demo without login
2. All 7 steps render with correct title, explanation, and visual component
3. Step 1 shows the "problem" visual clearly
4. Steps 2 and 5 show the Framer Motion visualizers auto-playing
5. Next/Prev navigation works correctly; cannot go before step 1 or after step 7
6. Restart button returns to step 1
7. AnimatePresence slide transition plays between steps
8. Quiz shows 7 questions covering all required topics
9. Correct answer shows green, wrong shows red, explanation appears
10. QuizResultCard shows accurate score + per-question explanations
11. Retry resets quiz state completely

---

## Phase 6: Polish

**Goal:** Responsive design, animation refinement, copy audit, disclaimer enforcement, demo account setup

**Requirements:** DEPL-01, DEPL-02, DEPL-03

**UI hint**: yes

**Plans:**

### Plan 6.1: Responsive + Animation Polish

Audit all pages at 375px (mobile): two-column layouts become single-column stacked, breach table scrolls horizontally, navbar has hamburger menu on small screens. Refine all Framer Motion animations: ease curves, timing, stagger delays. Add hover/active states to interactive cards and buttons. Consistent gap/padding throughout using Tailwind spacing scale.

### Plan 6.2: Copy + Disclaimer + Demo Account

Audit ALL copy against brief guidelines: no "decrypt the hash", no "encode for security", no "hidden text means safe". Plain English throughout. Ensure educational disclaimer appears in footer on all pages. Create and document seeded demo account (demo@example.com / DemoPass123) — add seed SQL to README or create a /api/seed endpoint (dev-only). Mark demo account clearly in UI ("Demo Account"). Add "What you'll learn" section to home page if missing.

**Success criteria:**
1. All pages render correctly at 375px width
2. Two-column register/login pages stack to single column on mobile
3. Navbar hamburger menu works on mobile
4. Educational disclaimer visible in footer on every page
5. No "decrypt", "encode", "encode for security" in any copy
6. Demo account documented and seeded correctly
7. All animations complete in < 2 seconds; no janky transitions
8. Hover states present on all interactive elements

---

## Phase 7: Deploy Prep

**Goal:** Configure deployment environment, verify Vercel readiness, and document setup

**Requirements:** DEPL-04, DEPL-05

**Plans:**

### Plan 7.1: Env + Config + Documentation

Create .env.example with: DATABASE_URL, SECRET_COOKIE_PASSWORD. Verify next.config.ts serverComponentsExternalPackages. Create comprehensive README.md: project description, features, setup (npm install, env vars, db setup), how to run locally, Vercel deployment steps, demo account info. Final type-check: `npm run build` must pass.

### Plan 7.2: Final E2E Test + Vercel Deploy

Full test pass: register with new email → verify DB hash → login → dashboard → logout → demo mode all 7 steps → quiz full flow → all /learn/* pages → mobile responsive check. Fix any build errors. Deploy to Vercel: create project, connect GitHub repo (or git push), add DATABASE_URL and SECRET_COOKIE_PASSWORD in Vercel dashboard, deploy, verify production URL works end-to-end.

**Success criteria:**
1. `npm run build` completes with zero TypeScript errors
2. .env.example documents all required variables
3. README.md has clear setup + deployment instructions
4. Full auth flow works in production (register → login → dashboard → logout)
5. Demo mode works in production without authentication
6. All /learn/* pages load in production with correct content
7. Vercel production URL accessible and all routes working
8. No console errors in production browser devtools

---

## Backlog (v2+)

- ENH-01: bcrypt cost factor slider showing time-to-hash impact
- ENH-02: MD5 vs SHA-256 vs bcrypt visual comparison
- ENH-03: Rainbow table attack simulator (educational mock)
- ENH-04: Quiz completion badge/certificate

---
*Roadmap defined: 2026-04-13*
*Last updated: 2026-04-13 after initial roadmap creation*
