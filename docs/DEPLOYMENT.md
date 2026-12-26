# Deployment & Environment Guide

This guide covers local development, environment configuration, frontend deployment (Vercel), database setup (Supabase), and backend hosting considerations.

---

## 1. Environment Variables

Copy [backend/.env.example](../backend/.env.example) to `backend/.env` for local development. **Never commit `backend/.env`.**

| Variable | Required? | Purpose |
|---|---|---|
| `GROQ_API_KEY` | Optional | Primary Groq LLM key for identity fusion & interview agent (falls back to heuristic mode if unset) |
| `GROQ_API_KEY_2` | Optional | Secondary Groq key for failover |
| `GEMINI_API_KEY` | Optional | Primary Gemini key for document/image analysis |
| `GEMINI_API_KEY_2` | Optional | Secondary Gemini key for failover |
| `GITHUB_CLIENT_ID` | Optional | GitHub OAuth App Client ID for identity verification |
| `GITHUB_CLIENT_SECRET` | Optional | GitHub OAuth App Client Secret |
| `SUPABASE_URL` | Optional | Supabase project URL (falls back to in-memory storage if unset) |
| `SUPABASE_ANON_KEY` | Optional | Supabase anon/public API key |

> **Planned Post-Baseline Variables:** `ALLOWED_ORIGINS` (CORS restriction) and `GITHUB_REDIRECT` (OAuth callback URL for production).

---

## 2. Running Locally

### Frontend
```bash
npm install
npm run dev
# Opens http://localhost:5173 (proxies /api -> http://127.0.0.1:8000)
```

### Backend
```bash
cd backend
pip install -r requirements.txt
Copy-Item .env.example .env   # PowerShell (macOS/Linux: cp .env.example .env)
python main.py
# Runs http://127.0.0.1:8000 (Swagger docs: http://127.0.0.1:8000/docs)
```

### Windows One-Click Launcher
`start.bat` opens both the FastAPI backend and Vite dev server in separate terminal windows.

---

## 3. Supabase Database Setup (Optional)

1. Create a Supabase project.
2. Open the **SQL Editor** and run [supabase_schema.sql](../supabase_schema.sql).
3. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` to `backend/.env` (and your backend host's environment settings).

Without Supabase credentials, the backend automatically uses in-memory dictionaries so local demos still run.

---

## 4. Frontend Deployment (Vercel)

[vercel.json](../vercel.json) is preconfigured:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Framework:** `vite`
- **SPA Rewrite:** `/(.*) → /index.html`

> **Live URL Status:** *(To be added once deployed from the Hyperlearning repository and verified.)*

---

## 5. Backend Deployment (Planned Post-Baseline)

A `Dockerfile` and PaaS deployment configuration (e.g., Render / Railway / Fly.io) are planned post-baseline tasks. Once deployed, update the frontend API base URL configuration and add the verified live backend health URL here.

---

## 6. Post-Deploy Verification Checklist

- [ ] `npm run build` passes with 0 errors
- [ ] Frontend loads cleanly with no console errors
- [ ] `GET /api/health` returns `{"status": "healthy", ...}`
- [ ] Profile Builder, Career Guidance, and TruGen Interview load and handle missing API keys gracefully
- [ ] Screenshots captured and saved under `docs/screenshots/`
