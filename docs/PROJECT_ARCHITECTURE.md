# Project Architecture — TalentForge TalentIQ

This document describes the **actual implemented architecture** of the application as established at the Hyperlearning baseline.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    User["User (Applicant / Recruiter)"] --> SPA["React 19 SPA (Vite 6, Tailwind 4)"]
    SPA -->|"Proxied /api/* in dev"| API["FastAPI Backend (backend/main.py)"]

    subgraph Frontend["Frontend (src/)"]
        SPA --> ProfileUI["ProfileBuilder.jsx"]
        SPA --> CareerUI["CareerGuidance.jsx"]
        SPA --> InterviewUI["TruGenInterview.jsx"]
        SPA --> MockUI["Recruiter / FraudGuard / Hackathon / Pitch / Swarm (Mock UI)"]
        InterviewUI --> Hooks["WebRTC, FaceMesh, STT/TTS Hooks"]
    end

    subgraph Backend["Backend Services (backend/services/)"]
        API --> ProfileSvc["profile_service.py / profile_store.py"]
        API --> ResumeSvc["resume_pipeline.py"]
        API --> GroqSvc["groq_service.py"]
        API --> GeminiSvc["gemini_service.py"]
        API --> CareerSvc["career_service.py"]
        API --> TruGenSvc["trugen_service.py / interview_store.py"]
        API --> GitHubSvc["github_service.py"]
        API --> SupaSvc["supabase_service.py"]
    end

    GroqSvc --> GroqAPI["Groq API (optional)"]
    GeminiSvc --> GeminiAPI["Gemini API (optional)"]
    GitHubSvc --> GHAPI["GitHub REST / OAuth API"]
    SupaSvc --> SupaDB["Supabase Postgres + pgvector (optional, in-memory fallback)"]
```

---

## 2. Repository Layout

```text
TalentForge_AI/
├── backend/
│   ├── main.py                      # FastAPI entry point (19 REST endpoints)
│   ├── requirements.txt             # Python dependencies
│   ├── .env.example                 # Template for optional API & DB keys
│   └── services/
│       ├── career_service.py        # Skill-gap & career roadmap logic
│       ├── gemini_service.py        # Gemini multimodal/document extraction
│       ├── github_service.py        # GitHub profile & activity ingestion
│       ├── groq_service.py          # Identity fusion engine (Groq + heuristic fallback)
│       ├── interview_store.py       # Interview persistence (Supabase + memory fallback)
│       ├── profile_service.py       # Source ingestion & resolution orchestration
│       ├── profile_store.py         # Master profile persistence (Supabase + memory fallback)
│       ├── resume_pipeline.py       # PDF/DOCX/image parsing pipeline
│       ├── supabase_service.py      # Supabase client & SHA-256 helper
│       └── trugen_service.py        # Interviewer & evaluator agents (Groq + fallback)
├── docs/                            # Engineering, API, feature, team & deployment docs
├── modules/                         # Module specification READMEs (01–10)
├── src/
│   ├── App.jsx                      # View router (state-based VIEWS map)
│   ├── main.jsx                     # React root mount
│   ├── index.css                    # Tailwind CSS v4 + design utilities
│   ├── hooks/                       # useBehavioralEngine, useFaceMesh, useSessionTimer, useSTT, useTTS
│   └── components/                  # UI views and shared components
├── supabase_schema.sql              # Postgres + pgvector schema definition
├── vercel.json                      # Vercel SPA deployment configuration
├── vite.config.js                   # Vite config + /api dev proxy to 127.0.0.1:8000
└── package.json                     # Frontend dependencies & scripts
```

---

## 3. Frontend ↔ Backend Communication

1. **Development Proxy:** `vite.config.js` forwards `/api` requests from `http://localhost:5173` to `http://127.0.0.1:8000`.
2. **Active API Integrations at Baseline:**
   - `ProfileBuilder.jsx` → `GET /api/profile/load/{user_id}`, `POST /api/profile/ingest`, `POST /api/auth/github/token`, `POST /api/profile/github-ingest`, `POST /api/profile/resolve`, `POST /api/profile/fuse`
   - `CareerGuidance.jsx` → `POST /api/profile/fuse`, `POST /api/career/guidance`
   - `TruGenInterview.jsx` → `POST /api/trugen/start`, `POST /api/trugen/evaluate`
3. **Graceful Degradation:**
   - Groq/Gemini calls fall back to deterministic heuristic engines when API keys are missing or rate-limited.
   - Supabase persistence falls back to in-memory Python dictionaries when `SUPABASE_URL` / `SUPABASE_ANON_KEY` are absent.

---

## 4. Architectural Gaps & Planned Improvements

- **CORS & OAuth Config:** Tighten `allow_origins` and externalize `GITHUB_REDIRECT` in `backend/main.py`.
- **Mock-to-API Migration:** Add backend routes for `FraudGuard`, `RecruiterStudio`, and `HackathonPipeline` instead of hardcoded client data.
- **Bundle Splitting:** Configure Rollup `manualChunks` in `vite.config.js` to split heavy libraries (`recharts`, `jspdf`, `@mediapipe/face_mesh`).
- **Automated Verification:** Introduce `pytest`, `vitest`, and GitHub Actions CI.
