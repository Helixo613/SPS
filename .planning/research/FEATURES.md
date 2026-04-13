# Feature Research

**Domain:** Interactive educational cybersecurity web app (password security)
**Researched:** 2026-04-13
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features that a working auth+educational demo must have to feel complete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Working registration (email + password) | Core auth demo | LOW | bcrypt server-side; duplicate email check |
| Working login | Core auth demo | LOW | bcrypt.compare; session cookie on success |
| Protected dashboard | Session demo | LOW | Redirect unauthenticated users to /login |
| Logout | Basic session management | LOW | Clear iron-session cookie |
| Visual plaintext vs hash comparison | Educational core | LOW | Two-panel static layout, red vs green |
| Password strength meter | Standard UX expectation | LOW | Visual indicator during registration |
| Breach simulation | Key teaching moment | MEDIUM | Mock leaked DB table — never real data |
| Educational disclaimer | Trust + transparency | LOW | Visible on all pages |

### Differentiators (What Makes This Special)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Live registration visualizer | Shows hash animation step-by-step | MEDIUM | Framer Motion; state fed from Server Action response |
| Login verification visualizer | Shows bcrypt.compare flow with success/fail | MEDIUM | Animated compare step |
| 7-step guided demo mode (/demo) | Presentation-ready for classroom use | MEDIUM | Stepper with next/prev/restart |
| Compare Methods three-column page | Plaintext vs encoding vs bcrypt at a glance | LOW | Static educational content |
| Stored Record viewer with toggle | Shows DB record + educational "bad system" mock | LOW | Toggle switches between good/bad view |
| Quiz with explanations | Tests retention after learning | LOW | 5-8 MCQ, score + retry |
| Seeded demo account | One-click demo for live presentation | LOW | demo@example.com / DemoPass123 |

### Anti-Features (Deliberately Excluded)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| OAuth / social login | Seems like "complete" auth | Distracts from password hashing focus | Mention as "out of scope" in UI |
| Real-time client-side hashing | "Cool" visual | Security anti-pattern — defeats the lesson | Server-side with animated result returned |
| Email verification flow | Realistic auth | Adds SMTP complexity, not related to hashing | Out of scope |
| Forgot password / reset | Complete auth | Unrelated to bcrypt lesson | Out of scope |
| Multi-factor authentication | Security best practice | Out of scope for this focused lesson | Mention as "next step" in summary |
| Real plaintext in DB | "More realistic demo" | Violates security rules — mock only | Red-styled mock plaintext panel |

## Feature Dependencies

```
Database Schema
    └──enables──> Registration Server Action
                      └──enables──> Login Server Action
                                        └──enables──> Protected Dashboard
                                        └──enables──> Stored Record Page (shows real hash)

Form Components
    └──used by──> Register Page (left panel)
    └──used by──> Login Page (left panel)

Visualizer Components
    └──used by──> Register Page (right panel) ← state from Registration Action
    └──used by──> Login Page (right panel) ← state from Login Action
    └──used by──> Demo Mode (each step)
    └──used by──> Breach Lab (mock table)

Educational Content (all static/mock)
    └──Plaintext vs Hash Page (standalone)
    └──Stored Record Page (uses DB + mock)
    └──Breach Lab (all mock)
    └──Compare Methods (all static)

Demo Mode
    └──requires──> All visualizer components
    └──requires──> Educational content

Quiz
    └──standalone (no dependencies on auth)
```

### Dependency Notes

- **Dashboard requires Login:** You must be authenticated to see the dashboard
- **Stored Record Page benefits from auth:** Shows the logged-in user's actual DB record (hash)
- **Visualizers are semi-independent:** They can show mock data before auth is wired up — build early
- **Quiz and Demo Mode are standalone:** Can be built and tested without auth working

## MVP Definition

### Launch With (v1) — Everything in the Agent Execution Brief

This is an educational demo, not a startup. The brief defines the full v1 scope.

- [ ] Full registration flow with bcrypt + visualizer
- [ ] Full login flow with bcrypt.compare + visualizer
- [ ] Protected dashboard with session recap
- [ ] Plaintext vs Hash learning page
- [ ] Stored Record page with toggle
- [ ] Breach Simulation Lab
- [ ] Compare Methods three-column page
- [ ] Quiz (5-8 MCQ)
- [ ] Guided Demo mode (7 steps)
- [ ] Vercel + Neon deployment ready

### Add After Validation (v1.x) — Out of Scope Now

- Comparative hashing: MD5 vs SHA-256 vs bcrypt visualizer
- Rainbow table attack simulator
- bcrypt cost factor slider (show time-to-hash increasing)
- Certificate/badge after quiz completion
- Dark/light theme toggle

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Registration + DB | HIGH | LOW | P0 |
| Login + Session | HIGH | LOW | P0 |
| Dashboard (protected) | HIGH | LOW | P0 |
| Register Visualizer | HIGH | MEDIUM | P0 |
| Login Visualizer | HIGH | MEDIUM | P0 |
| Plaintext vs Hash page | HIGH | LOW | P1 |
| Stored Record page | MEDIUM | LOW | P1 |
| Breach Lab | HIGH | LOW | P1 |
| Compare Methods | MEDIUM | LOW | P1 |
| Guided Demo mode | HIGH | MEDIUM | P1 |
| Quiz | MEDIUM | LOW | P2 |
| Polish + animations | HIGH | MEDIUM | P2 |

## Sources

- Agent Execution Brief (primary source — fully defines v1 scope)
- Auth0 "Hashing in Action" educational guide
- OWASP Password Storage Cheat Sheet
- Interactive learning UX research (progressive disclosure principles)

---
*Feature research for: Password Security Visualizer*
*Researched: 2026-04-13*
