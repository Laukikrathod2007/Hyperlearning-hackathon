# API Documentation — Implemented FastAPI Endpoints

This reference documents all **19 REST endpoints actually implemented** in [backend/main.py](file:///C:/Users/LAUKIK/Desktop/Personal_Project/Data_Axle/backend/main.py) at the Hyperlearning baseline.

- **Local Base URL:** `http://127.0.0.1:8000`
- **Interactive Swagger UI:** `http://127.0.0.1:8000/docs`
- **Vite Dev Proxy:** Requests from the frontend to `/api/*` are proxied to `http://127.0.0.1:8000`.

---

## System

| Method | Path | Tag | Description |
|---|---|---|---|
| `GET` | `/api/health` | System | Returns service status, version, and boolean flags showing whether Supabase, Groq, and Gemini keys are configured. |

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

---

## Known Configuration Notes (Baseline)
- `backend/main.py` currently uses `allow_origins=["*"]` with `allow_credentials=True`. Post-baseline task: restrict via `ALLOWED_ORIGINS` env var.
- `GITHUB_REDIRECT` is currently hardcoded to `http://localhost:5173/auth/github/callback`. Post-baseline task: read from env var.
