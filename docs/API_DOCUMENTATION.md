# API Documentation — Implemented FastAPI Endpoints

This reference documents all **39 REST endpoints actually implemented** in [backend/main.py](../backend/main.py) (19 baseline + 20 added post-baseline).

- **Local Base URL:** `http://127.0.0.1:8000`
- **Interactive Swagger UI:** `http://127.0.0.1:8000/docs`
- **Vite Dev Proxy:** Requests from the frontend to `/api/*` are proxied to `http://127.0.0.1:8000`.
- **Production Base URL:** Controlled by `VITE_API_BASE_URL` via `src/lib/api.js`.

---

## System

| Method | Path | Tag | Description |
|---|---|---|---|
| `GET` | `/api/health` | System | Returns service status, version, and boolean flags showing whether Supabase, Groq, and Gemini keys are configured. Caller: `Navbar.jsx`. |

## Profile Engine & Identity Resolution (V1)

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `POST` | `/api/profile/fuse` | `{ "sources": [...] }` | Fuses multi-source candidate data into a structured Master Identity using Groq with heuristic fallback. | `ProfileBuilder.jsx`, `CareerGuidance.jsx` |
| `POST` | `/api/profile/save` | `{ "profile_id"?, "fused_profile", "user_id"? }` | Persists a fused master profile to Supabase Postgres (or in-memory store). | — |
| `POST` | `/api/profile/conversational` | `{ "answers": {...} }` | Builds a structured profile from guided Q&A chat answers. | — |
| `GET` | `/api/profile/{profile_id}` | Path: `profile_id` | Retrieves a saved master profile by ID. | — |

## Profile Engine V2 (Per-Source Pipeline)

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `POST` | `/api/profile/ingest` | Multipart form upload | Ingests a single resume/LinkedIn/certificate source independently. | `ProfileBuilder.jsx` |
| `POST` | `/api/profile/resolve` | `{ "user_id": "..." }` | Resolves and fuses all saved sources for a user. | `ProfileBuilder.jsx` |
| `GET` | `/api/profile/load/{user_id}` | Path: `user_id` | Loads persisted sources and resolved profile for a user. | `ProfileBuilder.jsx` |
| `POST` | `/api/profile/github-ingest` | `{ "profile_data": {...}, "user_id": "..." }` | Saves fetched GitHub profile data as a verified source. | `ProfileBuilder.jsx` |

## GitHub Data & OAuth

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `GET` | `/api/profile/github/{username}` | Path: `username` | Fetches public GitHub profile/repo stats (with fallback handling). | — |
| `GET` | `/api/auth/github` | — | Redirects user to GitHub OAuth authorization screen (requires `GITHUB_CLIENT_ID`). | — |
| `POST` | `/api/auth/github/token` | `{ "code": "..." }` | Exchanges GitHub OAuth code for access token and fetches profile. | `ProfileBuilder.jsx` |

## Resume & Image Parsing

| Method | Path | Request Body / Params | Description |
|---|---|---|---|
| `POST` | `/api/resume/parse` | Multipart file upload | Extracts structured data from PDF/DOCX/image resumes using `pdfplumber` / `PyPDF2` / `python-docx` and LLM fallbacks. |
| `POST` | `/api/image/analyze` | Multipart image upload | Analyzes uploaded certificate/document images using Gemini (with fallback). |

## Career Guidance

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `POST` | `/api/career/guidance` | Profile payload JSON | Generates skill-gap analysis and career roadmap guidance (`career_service.py`). | `CareerGuidance.jsx` |

## TruGen AI Video Interview

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `POST` | `/api/trugen/start` | `{ "candidate_name", "job_role", "github_username"?, "skills": [...], "candidate_id", "job_id"? }` | Starts an interview session and generates the opening question. | `TruGenInterview.jsx` |
| `POST` | `/api/trugen/message` | `{ "interview_id", "message", "transcript": [...], ... }` | Sends a candidate answer and receives the next interviewer reply. | — |
| `POST` | `/api/trugen/evaluate` | `{ "interview_id", "candidate_id", "transcript": [...], "behavioral_signals": {...}, ... }` | Runs independent evaluator scoring over transcript & behavioral metrics and persists result. | `TruGenInterview.jsx` |
| `GET` | `/api/trugen/interviews/{interview_id}` | Path: `interview_id` | Retrieves a stored interview session record. | — |

## Skill Verification & Sandbox *(Added Post-Baseline)*

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `GET` | `/api/verification/mcq/{skill}` | Path: `skill` (`python`, `react`, `system-design`) | Returns deterministic MCQ bank for the selected skill. | `SkillVerification.jsx` |
| `POST` | `/api/verification/mcq/grade` | `{ "skill", "answers": { ... } }` | Grades MCQ answers deterministically with explanations. | `SkillVerification.jsx` |
| `GET` | `/api/skill/github/{username}` | Path: `username` | Pulls GitHub profile/repo stats and computes originality ratio. | `SkillVerification.jsx` |
| `POST` | `/api/skill/analyze-project` | `{ "repo_url", "description"? }` | Validates GitHub repo URL and returns architecture score & SHA-256 fingerprint. | `SkillVerification.jsx` |
| `POST` | `/api/skill/execute` | `{ "language", "code" }` | Executes Python 3 code in a 4s timeout subprocess (static check for other languages). | `SkillVerification.jsx`, `CodilitySandboxView.jsx` |
| `POST` | `/api/skill/analyze-code` | `{ "language", "code" }` | Estimates LOC, complexity, and structure score. | `SkillVerification.jsx`, `CodilitySandboxView.jsx` |

## FraudGuard, Recruiter, Hackathon & Pitch *(Added Post-Baseline)*

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `GET` | `/api/fraud/analyze/{username}` | Path: `username` | Returns commit timeline, Merkle root, and integrity checks. | `FraudGuard.jsx` |
| `GET` | `/api/recruiter/candidates` | — | Lists recruiter candidates with match scores and Kanban stages. | `RecruiterStudio.jsx` |
| `PATCH` | `/api/recruiter/candidates/{candidate_id}/stage` | `{ "stage": "..." }` | Updates a candidate's Kanban stage in memory. | `RecruiterStudio.jsx` |
| `GET` | `/api/hackathon/pipeline` | — | Returns leaderboard, PR analytics, and campus heatmap data. | `HackathonPipeline.jsx` |
| `POST` | `/api/pitch/analyze` | `{ "deck_name", "file_size"? }` | Returns pitch deck scorecard and structured feedback. | `PitchAnalyzer.jsx` |
| `POST` | `/api/pitch/analyze-file` | Multipart file upload (10 MB cap) | Extracts slide text via `pdfplumber` and scores actual deck content. | `PitchAnalyzer.jsx` |

## Jobs, Applications & AI Swarm *(Added Post-Baseline)*

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `GET` | `/api/jobs` | — | Lists available job roles. | — |
| `POST` | `/api/jobs/apply` | `{ "job_id", "role_title", "company", "salary", "location", "candidate_name", "email" }` | Creates a new application record with SHA-256 hash. | `MercorExploreView.jsx` |
| `GET` | `/api/applications` | — | Lists submitted applications and stage timelines. | `ApplicationTracker.jsx` |
| `POST` | `/api/swarm/deliberate` | Query: `candidate_name`, `user_id` | Returns dynamic multi-agent scores weighted from recorded verification results. | `MultiAgentSwarm.jsx` |

## Verification Persistence & Voice *(Added Post-Baseline)*

| Method | Path | Request Body / Params | Description | Frontend Caller |
|---|---|---|---|---|
| `POST` | `/api/verification/record` | `{ "user_id", "kind", "skill", "score", "passed", "detail"? }` | Persists MCQ, code, or interview verification result on the shared bus. | `ProfileContext.jsx` |
| `GET` | `/api/verification/results/{user_id}` | Path: `user_id` | Loads persisted verification results for a candidate. | `ProfileContext.jsx` |
| `GET` | `/api/voice/status` | — | Reports configured voice providers (`sarvam`, `deepgram`, or `browser`). | — |
| `POST` | `/api/voice/transcribe` | Multipart audio upload (10 MB cap) + `language`, `provider` | Transcribes audio via Sarvam AI / Deepgram or returns browser fallback status. | — |

---

## Configuration Notes
- `ALLOWED_ORIGINS` and `GITHUB_REDIRECT` are now environment-driven in `backend/main.py` and documented in `backend/.env.example`.
- Before public internet exposure, replace the local subprocess runner in `/api/skill/execute` with an isolated sandbox (e.g., Judge0 or locked-down container).
