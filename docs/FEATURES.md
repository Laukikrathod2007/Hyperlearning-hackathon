# Feature Inventory — TalentIQ

This inventory clearly distinguishes **what already existed at the Hyperlearning baseline** from **post-baseline hackathon development**.

Status labels:
- **Baseline — Live API:** Implemented in the frontend and wired to FastAPI backend endpoints at baseline.
- **Post-Baseline — Live API:** Added or wired to live FastAPI endpoints after baseline commit `4fd773f`.
- **UI / Client State:** Implemented in React without persistent database storage yet.
- **Planned:** Not yet implemented.

---

## Core Applicant Features

| Feature | Status | Frontend File(s) | Backend Endpoint(s) / Service |
|---|---|---|---|
| Landing Page & Dual-Role Portal Entry | **Post-Baseline — Updated** | `src/components/LandingPage.jsx` | Direct CTAs to Profile, Verify Skills, Recruiter Studio |
| AI Profile Builder (multi-source upload, GitHub OAuth, identity fusion) | **Baseline — Live API** | `src/components/ProfileBuilder.jsx` | `/api/profile/*`, `/api/auth/github/token` |
| Candidate Profile Card View & Print Resume | **Post-Baseline — UI** | `src/components/ProfileBuilder.jsx` | Consumes fused profile; `window.print()` export |
| Skill Verification Arena (MCQs, GitHub originality, split-pane coding IDE) | **Post-Baseline — Live API** | `src/components/SkillVerification.jsx` | `/api/verification/mcq/*`, `/api/skill/*` |
| AI Career Guidance (skill gaps & roadmap) | **Baseline — Live API** | `src/components/CareerGuidance.jsx` | `/api/profile/fuse`, `/api/career/guidance` |
| Job Marketplace Explore & Apply | **Post-Baseline — Live API** | `src/components/MercorExploreView.jsx` | `POST /api/jobs/apply` |
| Application Status Tracker | **Post-Baseline — Live API** | `src/components/ApplicationTracker.jsx` | `GET /api/applications` |
| Code Sandbox View | **Post-Baseline — Live API** | `src/components/CodilitySandboxView.jsx` | `POST /api/skill/execute`, `POST /api/skill/analyze-code` |
| Candidate Hub & Settings | **Baseline — UI / Mock Data** | `src/components/CandidateHub.jsx` | Planned |
| Developer Job Cloud | **Baseline — UI / Mock Data** | `src/components/TuringJobCloud.jsx` | Planned |

## Core Recruiter & Evaluation Features

| Feature | Status | Frontend File(s) | Backend Endpoint(s) / Service |
|---|---|---|---|
| TruGen AI Video Interview (WebRTC camera/mic, MediaPipe FaceMesh, STT/TTS, LLM interviewer + evaluator) | **Baseline — Live API** | `src/components/TruGenInterview.jsx`, `src/hooks/*` | `/api/trugen/start`, `/api/trugen/evaluate` |
| FraudGuard (Git-forensics & authenticity index) | **Post-Baseline — Live API** | `src/components/FraudGuard.jsx` | `GET /api/fraud/analyze/{username}` |
| Recruiter Studio (search & Kanban pipeline) | **Post-Baseline — Live API** | `src/components/RecruiterStudio.jsx` | `GET /api/recruiter/candidates`, `PATCH /api/recruiter/candidates/{id}/stage` |
| Hackathon Pipeline (leaderboard, PR analytics, salary predictor, offer letter modal) | **Post-Baseline — Live API** | `src/components/HackathonPipeline.jsx` | `GET /api/hackathon/pipeline` |
| AI PPT / Pitch Analyzer | **Post-Baseline — Live API** | `src/components/PitchAnalyzer.jsx` | `POST /api/pitch/analyze` |
| Multi-Agent Swarm Console | **Post-Baseline — Live API** | `src/components/MultiAgentSwarm.jsx` | `POST /api/swarm/deliberate` |

## Shared Infrastructure & Platform Features

| Feature | Status | File(s) | Notes |
|---|---|---|---|
| Dual-Role Navigation Shell, Theme Toggle & API Status Badge | **Post-Baseline — Updated** | `LeftSidebarRail.jsx`, `Navbar.jsx`, `ErrorBoundary.jsx` | Live `/api/health` badge + light/dark toggle |
| Env-Driven CORS & GitHub OAuth Redirect | **Post-Baseline — Completed** | `backend/main.py`, `backend/.env.example` | `ALLOWED_ORIGINS` & `GITHUB_REDIRECT` |
| Vite Production Chunk Splitting | **Post-Baseline — Completed** | `vite.config.js` | Splits `vendor-charts` & `vendor-icons` |
| Automated Testing (`pytest`, `vitest`) | **Post-Baseline — Completed** | `backend/tests/test_api.py`, `src/components/__tests__/AppShell.test.jsx` | 9 backend + 6 frontend tests passing |
| GitHub Actions CI | **Post-Baseline — Completed** | `.github/workflows/ci.yml` | Runs tests, build & `py_compile` |
| Backend Containerization | **Post-Baseline — Completed** | `backend/Dockerfile` | Python 3.11 FastAPI container |
| Legacy / Unused Components | **Cleanup Candidate** | `Dashboard.jsx`, `Sidebar.jsx`, `ExploreMarketplace.jsx`, `AssessmentsHub.jsx` | Not wired into active navigation |
| Cloud Deployment & Screenshots | **Planned** | `docs/DEPLOYMENT.md`, `docs/screenshots/` | Pending live host deployment |
