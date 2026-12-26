# Feature Inventory — TalentForge TalentIQ

This inventory clearly distinguishes **what already existed at the Hyperlearning baseline** from **post-baseline hackathon development**.

Status labels:
- **Baseline — Live API:** Implemented in the frontend and wired to FastAPI backend endpoints at baseline.
- **Baseline — UI / Mock Data:** Implemented as a React interface using client-side mock data at baseline.
- **Planned:** Not yet implemented at baseline.

---

## Core Applicant Features

| Feature | Status | Frontend File(s) | Backend Endpoint(s) / Service |
|---|---|---|---|
| Landing Page & Dual-Role Portal Entry | **Baseline — UI** | `src/components/LandingPage.jsx` | — |
| AI Profile Builder (multi-source upload, GitHub OAuth, identity fusion) | **Baseline — Live API** | `src/components/ProfileBuilder.jsx` | `/api/profile/load/{user_id}`, `/api/profile/ingest`, `/api/profile/resolve`, `/api/profile/fuse`, `/api/auth/github/token`, `/api/profile/github-ingest` |
| AI Career Guidance (skill gaps & roadmap) | **Baseline — Live API** | `src/components/CareerGuidance.jsx` | `/api/profile/fuse`, `/api/career/guidance` (`career_service.py`) |
| Job Marketplace Explore | **Baseline — UI / Mock Data** | `src/components/MercorExploreView.jsx` | Planned |
| Application Status Tracker | **Baseline — UI / Mock Data** | `src/components/ApplicationTracker.jsx` | Planned |
| Candidate Hub & Settings | **Baseline — UI / Mock Data** | `src/components/CandidateHub.jsx` | Planned |
| Code Sandbox View | **Baseline — UI / Mock Data** | `src/components/CodilitySandboxView.jsx` | Planned (Judge0 integration) |
| Developer Job Cloud | **Baseline — UI / Mock Data** | `src/components/TuringJobCloud.jsx` | Planned |

## Core Recruiter & Evaluation Features

| Feature | Status | Frontend File(s) | Backend Endpoint(s) / Service |
|---|---|---|---|
| TruGen AI Video Interview (WebRTC camera/mic, MediaPipe FaceMesh, STT/TTS, LLM interviewer + evaluator) | **Baseline — Live API** | `src/components/TruGenInterview.jsx`, `src/hooks/*` | `/api/trugen/start`, `/api/trugen/evaluate` (`trugen_service.py`, `interview_store.py`) |
| FraudGuard (Git-forensics & authenticity index) | **Baseline — UI / Mock Data** | `src/components/FraudGuard.jsx` | Planned |
| Recruiter Studio (search & Kanban pipeline) | **Baseline — UI / Mock Data** | `src/components/RecruiterStudio.jsx` | Planned |
| Hackathon Pipeline (leaderboard, PR analytics, salary predictor, offer letter modal) | **Baseline — UI / Mock Data** | `src/components/HackathonPipeline.jsx` | Planned |
| AI PPT / Pitch Analyzer | **Baseline — UI / Mock Data** | `src/components/PitchAnalyzer.jsx` | Planned |
| Multi-Agent Swarm Console | **Baseline — UI / Mock Data** | `src/components/MultiAgentSwarm.jsx` | Planned |

## Shared Infrastructure & Platform Features

| Feature | Status | File(s) | Notes |
|---|---|---|---|
| Dual-Role Navigation Shell & Error Boundary | **Baseline — UI** | `LeftSidebarRail.jsx`, `Navbar.jsx`, `ErrorBoundary.jsx` | `career` metadata missing in `Navbar.jsx` (planned fix) |
| Legacy / Unused Components | **Baseline — Legacy** | `Dashboard.jsx`, `Sidebar.jsx`, `ExploreMarketplace.jsx`, `AssessmentsHub.jsx` | Candidates for cleanup/removal |
| FastAPI Health Endpoint | **Baseline — Live API** | `backend/main.py` | `GET /api/health` |
| Supabase Postgres + `pgvector` Schema | **Baseline — Schema Ready** | `supabase_schema.sql` | In-memory fallback active when unconfigured |
| Automated Testing (`pytest`, `vitest`) | **Planned** | — | Post-baseline priority |
| GitHub Actions CI | **Planned** | — | Post-baseline priority |
| Production CORS / Env OAuth Redirect | **Planned** | `backend/main.py` | Post-baseline security fix |
| Backend Deployment (`Dockerfile`) | **Planned** | — | Post-baseline release prep |
