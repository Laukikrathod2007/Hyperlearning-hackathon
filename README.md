# TalentIQ — Hyperlearning Hackathon

> Autonomous AI talent intelligence and evaluation platform built with **React 19**, **Vite 6**, **Tailwind CSS 4**, **FastAPI**, **Groq / Gemini LLMs**, and **Supabase (PostgreSQL + pgvector)**.

**Repository:** `https://github.com/Laukikrathod2007/Hyperlearning-hackathon`  
**Team:** Laukik Rathod (Team Leader) & Aayush Deshpande (Team Member)

> **Baseline Transparency:** This repository preserves the pre-existing project history and clearly separates **baseline functionality** (already present when establishing the Hyperlearning baseline) from **post-baseline hackathon engineering work**. See [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) and [docs/FEATURES.md](docs/FEATURES.md).

---

## Problem Statement

Technical hiring and hackathon evaluation rely on fragmented, self-reported profiles (resumes, LinkedIn PDFs, GitHub links, certificates, pitch decks) that are slow to verify and hard to compare consistently. Engineering teams need a single workspace that:

1. Fuses heterogeneous candidate data into one structured, source-attributed talent identity.
2. Provides AI-assisted career guidance and automated technical/behavioral interviews.
3. Surfaces verification signals, contribution analytics, and hiring workflow tools in one interface.

## Solution Overview

TalentIQ combines a dual-role **Applicant Portal** and **Recruiter Studio** (React SPA) with a **FastAPI** backend that handles multi-source identity resolution, document parsing, GitHub data ingestion, career guidance, and AI video interview orchestration—with automatic in-memory and heuristic fallbacks when optional external API keys are not configured.

---

## Feature Status at Baseline

| Area | Status at Baseline | Implementation |
|---|---|---|
| AI Profile Builder (multi-source upload, GitHub OAuth, identity fusion) | **Baseline — Live API** | `src/components/ProfileBuilder.jsx` → `/api/profile/*`, `/api/auth/github/*` |
| AI Career Guidance | **Baseline — Live API** | `src/components/CareerGuidance.jsx` → `/api/profile/fuse`, `/api/career/guidance` |
| AI Video Interview (WebRTC, MediaPipe FaceMesh, STT/TTS, LLM Q&A) | **Baseline — Live API** | `src/components/TruGenInterview.jsx` → `/api/trugen/*` |
| Landing Page & Dual-Role Navigation Shell | **Baseline — Implemented UI** | `LandingPage.jsx`, `LeftSidebarRail.jsx`, `Navbar.jsx`, `ErrorBoundary.jsx` |
| FraudGuard, Hackathon Pipeline, Recruiter Studio, Pitch Analyzer, Multi-Agent Swarm | **Baseline — UI / Mock Data** | Standalone React views awaiting backend integration |
| Job Explore, Developer Cloud, Code Sandbox, Application Tracker, Candidate Hub | **Baseline — UI / Mock Data** | Standalone React views awaiting backend integration |
| Automated Tests (`pytest`, `vitest`) & GitHub Actions CI | **Planned (Post-Baseline)** | Tracked in [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) |
| Production CORS, OAuth Env Config & Bundle Code-Splitting | **Planned (Post-Baseline)** | Tracked in [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) |

See [docs/FEATURES.md](docs/FEATURES.md) for the full module-by-module breakdown.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4, Lucide React, Recharts, jsPDF, html2canvas, `@mediapipe/face_mesh`, `@paper-design/shaders`
- **Backend:** Python 3.11+, FastAPI, Uvicorn, Pydantic, HTTPX, `python-dotenv`, `python-multipart`
- **AI / Document Parsing:** Groq SDK, Google Generative AI (Gemini), `pdfplumber`, `PyPDF2`, `python-docx`, Pillow
- **Database / Storage:** Supabase (PostgreSQL + `pgvector` schema in `supabase_schema.sql`), with in-memory fallback for local development
- **Deployment Target:** Vercel (frontend SPA via `vercel.json`); backend containerization & hosting documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## Project Structure

```text
.
├── backend/
│   ├── main.py                  # FastAPI app (19 REST endpoints)
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example             # Environment variable template
│   └── services/                # LLM, GitHub, resume, profile, interview & DB services
├── docs/
│   ├── API_DOCUMENTATION.md     # Implemented FastAPI endpoint reference
│   ├── CONTRIBUTING.md          # Branching, PR review & commit guidelines
│   ├── DEPLOYMENT.md            # Local, Vercel, backend & Supabase setup guide
│   ├── FEATURES.md              # Baseline vs. planned feature inventory
│   ├── PROJECT_ARCHITECTURE.md  # Architecture diagram & frontend/backend flow
│   ├── TEAM_CONTRIBUTIONS.md    # Laukik & Aayush contribution ledger
│   └── screenshots/             # UI & deployment evidence screenshots
├── modules/                     # Module specification READMEs (01–10)
├── public/                      # Static assets
├── src/
│   ├── App.jsx                  # View switcher & dual-role shell state
│   ├── index.css                # Tailwind v4 + custom design tokens
│   ├── components/              # Feature views & shared UI primitives
│   └── hooks/                   # Camera, MediaPipe, STT/TTS & timer hooks
├── DEVELOPMENT_LOG.md           # Truthful round-by-round engineering log
├── MODULE_REGISTRY.md           # Module route/component registry
├── PROJECT_STATE.md             # Accurate project snapshot
├── supabase_schema.sql          # PostgreSQL + pgvector schema
├── start.bat                    # Windows full-stack dev launcher
├── vercel.json                  # Vercel SPA rewrite configuration
├── vite.config.js               # Vite build & /api proxy config
└── package.json                 # Frontend scripts & dependencies
```

---

## Local Setup

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+ and pip

### 1. Install dependencies

```bash
npm install
python -m pip install -r backend/requirements.txt
```

For optional integrations, copy `backend/.env.example` to `backend/.env` and configure the providers you use.

### 2. Run the app

Run `npm run dev` from the project root. It starts FastAPI or reuses a healthy TalentIQ API on port 8000, then starts Vite at http://localhost:5173. Vite proxies `/api/*` to http://127.0.0.1:8000. API docs are at http://127.0.0.1:8000/docs.

Use `npm run dev:frontend` for Vite alone. Set the PYTHON environment variable to override the Python executable.

For Mia, allow the exact browser origin (including port) in the Anam Lab widget settings and publish the persona. If the preview loads but Talk to Mia fails, check the response from Anam's /v1/auth/widget in the browser Network panel.

### 3. Production Build & Syntax Checks

```bash
# Frontend production build
npm run build

# Backend syntax check
python -m py_compile backend/main.py backend/services/*.py
```

### Environment Variables

All required/optional backend keys are documented in [backend/.env.example](backend/.env.example) and explained in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Never commit `.env` files or API keys.

---

## Documentation Index

- [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) — Chronological record of baseline and post-baseline tasks
- [docs/PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md) — System design, data flow & architecture diagram
- [docs/FEATURES.md](docs/FEATURES.md) — Live API vs. mock UI vs. planned features
- [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) — All 19 implemented FastAPI endpoints
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Environment, local run, Vercel & backend deployment guide
- [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) — Branching, conventional commits & PR review workflow
- [docs/TEAM_CONTRIBUTIONS.md](docs/TEAM_CONTRIBUTIONS.md) — Team roles and verified contribution tracking
- [PROJECT_STATE.md](PROJECT_STATE.md) — Accurate current snapshot of build, tests, and technical debt

## Screenshots & Deployment Evidence

Screenshots will be stored in [docs/screenshots/](docs/screenshots/README.md) as features are verified and deployed.

## Known Limitations (at Baseline)

- No automated test suites (`pytest` / `vitest`) or GitHub Actions CI yet.
- `backend/main.py` currently uses permissive CORS (`allow_origins=["*"]`) and a hardcoded `GITHUB_REDIRECT` localhost URL.
- Several recruiter/analytics modules run on client-side mock data rather than backend APIs.
- Production frontend JS bundle is ~773 kB before chunk splitting (`manualChunks`).
- No authentication/session middleware yet (`demo-user` fallback in local mode).
- No backend deployment config (`Dockerfile` / PaaS manifest) yet.

## Future Improvements

1. Tighten CORS and OAuth redirect configuration via environment variables.
2. Add missing `Navbar.jsx` route metadata and remove/consolidate unused legacy components.
3. Configure Vite `manualChunks` splitting to reduce initial bundle size.
4. Connect mock recruiter/analytics modules (e.g., FraudGuard, Recruiter Studio) to real FastAPI endpoints.
5. Add `pytest` backend tests, `vitest` frontend tests, and a GitHub Actions CI pipeline.
6. Containerize and deploy the FastAPI backend alongside the Vercel frontend.
