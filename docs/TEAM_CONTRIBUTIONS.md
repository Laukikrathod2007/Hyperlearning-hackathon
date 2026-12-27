# Team Contributions — Hyperlearning Hackathon

This document transparently tracks the **actual, verified contributions** and **planned ownership** of both registered team members.

| Team Member | Role | GitHub Account |
|---|---|---|
| **Laukik Rathod** | Team Leader | `Laukikrathod2007` |
| **Aayush Deshpande** | Team Member | *(verify exact handle in GitHub PRs)* |

---

## Baseline Contributions (Pre-Hyperlearning History Preserved)

The existing project baseline contains prior development history preserved on the repository (not fabricated or re-attributed):
- Core profile engine, TruGen AI Video Interview (Module 07), AI Career Guidance (Module 04), and documentation baseline under `Laukikrathod2007`.
- Frontend console styling and Modules 10–12 UI work (`FraudGuard`, `HackathonPipeline`, analytics views) under `Aayush Deshpande`.

---

## Post-Baseline Hackathon Contributions (Completed)

Record only **completed, merged/pushed work** using each contributor's real Git identity.

| Date (IST) | Developer | Branch | Task Summary | Commit Hash | Reviewer |
|---|---|---|---|---|---|
| 2026-12-27 | Laukik Rathod | `main` | Establish initial Hyperlearning project baseline | `4fd773f` | *(pending review)* |
| 2026-12-27 | Laukik Rathod | `refactor/rebrand-talentiq` → `main` | Standardize application branding to TalentIQ | `e8087b5` | *(pending review)* |
| 2026-12-27 | Laukik Rathod | `feat/full-stack-integration-and-tests` | Backend APIs (39 total), CORS/OAuth env config, Skill Verification Arena, `ProfileContext`, `jsPDF` resume export, live PDF pitch parsing, live GitHub forensics, Sarvam/Deepgram voice service, `pytest` (12/12), `vitest` (6/6), CI, `Dockerfile`, mobile bottom nav, and synced docs | `bae0d82` → `a34d26e` | *(pending review)* |

---

## Planned / Assigned Ownership (Not Yet Completed)

> **Handoff Note:** Each teammate commits and opens PRs strictly under their own GitHub identity.

### Aayush Deshpande — Landing Page & UI Alignment Pass
- **Suggested Branch:** `feat/ui-landing-alignment` (branched from `main` after merging `feat/full-stack-integration-and-tests`)
- **Scope:**
  1. Refine **Landing Page** (`src/components/LandingPage.jsx`) section spacing, visual hierarchy, responsive hero/carousel/pillar alignment, and footer wrapping across desktop (`1440px`), tablet (`768px`), and mobile (`375px`).
  2. Standardize **Light/Dark UI surface consistency** across app views (`MercorExploreView.jsx`, `ApplicationTracker.jsx`, `RecruiterStudio.jsx`, `FraudGuard.jsx`, `HackathonPipeline.jsx`, `PitchAnalyzer.jsx`, `MultiAgentSwarm.jsx`) so spacing, borders, typography, and buttons align cleanly with the design tokens in `src/index.css`.
  3. Capture final aligned UI screenshots into `docs/screenshots/` and link them in `README.md`.
  4. Review and merge open PRs from Laukik Rathod, updating the **Reviewer** column above once actually reviewed.
- **Verification Checklist:**
  - `npm test` passes (all Vitest tests green)
  - `npm run build` passes with 0 warnings
  - Visually verified on desktop, tablet, and mobile viewports
