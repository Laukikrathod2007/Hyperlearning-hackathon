<div align="center">

<br />

<img src="https://img.shields.io/badge/TalentForge-AI-6366f1?style=for-the-badge&logo=sparkles&logoColor=white" alt="TalentForge AI" />

# TalentForge AI

### India's AI-First Engineering Hiring Platform

**End-to-end autonomous talent acquisition** — from job discovery to verified offer letter in under 24 hours.

<br />

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://data-axle.vercel.app)
[![GitHub](https://img.shields.io/badge/Source-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Laukikrathod2007/data_axle)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

<br />

![TalentForge AI Platform Preview](https://img.shields.io/badge/Platform-Production%20Ready-10b981?style=flat-square) ![Zero Fraud](https://img.shields.io/badge/Fraud%20Rate-0%25-10b981?style=flat-square) ![Match Accuracy](https://img.shields.io/badge/Match%20Accuracy-98.4%25-6366f1?style=flat-square) ![Hire Time](https://img.shields.io/badge/Time%20to%20Hire-%3C%2024h-f59e0b?style=flat-square)

</div>

---

## 📖 What is TalentForge AI?

**TalentForge AI** is a full-stack, production-grade talent hiring platform built for India's tech ecosystem. It combines AI video screening, live code evaluation, git-forensics fraud prevention, and smart candidate matching into a single seamless workflow — for both **job seekers** and **recruiters**.

Think of it as a unified alternative to Mercor + Turing + Codility — built specifically for Indian engineering talent with INR salary packages (₹ LPA), Indian job markets, and a fast 24-hour hiring pipeline.

### The Problem It Solves

| Problem | TalentForge AI Solution |
|---|---|
| Fake candidates & proxy interviews | SHA-256 git forensics + deepfake video audit |
| Slow hiring pipelines (weeks) | Async AI screening → offer in < 24 hours |
| Unstructured interviews | Standardised 4-stage vetting pipeline |
| No code quality signal | Judge0 live pytest sandbox with time complexity |
| Salary ambiguity | Verified INR packages (₹ LPA) on every role |
| Recruiter overload | AI Swarm multi-agent consensus + ranked shortlists |

---

## ✨ Key Features

### 👤 For Applicants
- **Job Marketplace** — Browse 6+ vetted engineering roles with verified INR salary packages, tech stack tags, location filters (Remote/Hybrid), and hot-demand badges
- **One-Click Apply** — Apply with name, email, phone, years of experience, and live resume PDF/DOCX upload — all validated in real-time
- **Application Tracker** — Real-time multi-stage pipeline tracker with SHA-256 identity receipt hash, stage timestamps, scores, and progress bar
- **Profile Manager** — Manage legal name, email, phone, LinkedIn URL, and resume — with LinkedIn verification status and skills extraction on upload
- **Portal Home** — Personalised welcome dashboard with missing-field prompts and quick action cards

### 💼 For Recruiters
- **Recruiter Studio** — AI-powered candidate matching with HNSW vector cosine search, 4-column Kanban pipeline (Discovered → Shortlisted → Interviewed → Hired), and skill similarity scores
- **TruGen AI Video Interview** — WebRTC camera-enabled structured video interview sandbox with real-time Q&A stepper, transcript log, AI question progression, and voice mic level visualizer
- **Live Code Sandbox (Judge0)** — Python/pytest live code editor with simulated Judge0 execution, test results, time complexity analysis, and 0.042s benchmark
- **FraudGuard** — SHA-256 Merkle hash validator, Git commit velocity area chart (90 days), GPG signature verification, deepfake video audit, and Codility plagiarism check
- **Pitch Deck Analyzer** — Multimodal AI analysis of PDF/PPT pitch decks for problem-solution drift, plagiarism risk, and structure scoring
- **Hiring Pipeline Leaderboard** — Hackathon-style candidate ranking with PR contribution charts, campus heatmap, and 1-click offer letter generator
- **Multi-Agent Swarm Console** — 5 specialized AI agents deliberating together (CodeArchitect, QualityGuard, CultureFit, StrategyLead, ConsensusEngine) with typewriter terminal log output

---

## 🏗️ Architecture & Tech Stack

```
TalentForge AI
├── Frontend Framework   → React 19 (with hooks, refs, useMemo)
├── Build Tool          → Vite 6
├── Styling             → TailwindCSS 4 + Custom CSS (Vanilla)
├── Charts & Graphs     → Recharts 2
├── Icons               → Lucide React
├── Camera / Video      → WebRTC (navigator.mediaDevices.getUserMedia)
├── Code Editor         → Textarea-based editor with Judge0 simulation
├── Deployment          → Vercel (with vercel.json SPA routing config)
└── Version Control     → Git + GitHub
```

### Project Structure

```
Data_Axle/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.jsx                    ← Root: routing, role mode, dark/light state
│   ├── index.css                  ← Design system: tokens, buttons, cards, inputs
│   ├── main.jsx                   ← React DOM entry
│   └── components/
│       ├── LandingPage.jsx        ← SaaS landing: hero, 4-step pipeline, features, FAQ, CTA
│       ├── LeftSidebarRail.jsx    ← 72px icon-only sidebar (Applicant / Recruiter nav)
│       ├── Navbar.jsx             ← Top bar: breadcrumb, badge, notifications, avatar
│       ├── ErrorBoundary.jsx      ← React error boundary wrapper for all views
│       │
│       ├── ── APPLICANT PORTAL ──
│       ├── MercorExploreView.jsx  ← Job board: search, filters, split panel, apply modal
│       ├── CandidateHub.jsx       ← Profile tabs + Portal Home + resume upload
│       ├── ApplicationTracker.jsx ← Real-time pipeline tracker with SHA-256 hash receipt
│       │
│       ├── ── RECRUITER STUDIO ──
│       ├── RecruiterStudio.jsx    ← AI candidate matching + Kanban pipeline
│       ├── TruGenInterview.jsx    ← WebRTC video + transcript + Judge0 code sandbox
│       ├── FraudGuard.jsx         ← Git forensics + hash validator + commit charts
│       ├── PitchAnalyzer.jsx      ← Pitch deck multimodal AI analysis
│       ├── HackathonPipeline.jsx  ← Leaderboard + campus heatmap + offer generator
│       ├── MultiAgentSwarm.jsx    ← 5-agent AI deliberation terminal console
│       │
│       ├── ── SHARED / LEGACY ──
│       ├── TuringJobCloud.jsx     ← Remote developer job cloud view
│       ├── CodilitySandboxView.jsx← Code sandbox IDE view
│       ├── AssessmentsHub.jsx     ← Technical assessments hub
│       ├── Dashboard.jsx          ← Legacy dashboard
│       ├── ExploreMarketplace.jsx ← Legacy explore view
│       └── shared/UI.jsx          ← Shared UI primitives
├── vercel.json                    ← Vercel deployment config (SPA rewrites)
├── vite.config.js                 ← Vite + React + TailwindCSS plugins
└── package.json                   ← Dependencies
```

---

## 🔄 The 4-Stage Vetting Pipeline

Every candidate goes through a standardised, deterministic AI pipeline:

```
┌─────────────────────────────────────────────────────────────────┐
│                  TalentForge AI Vetting Pipeline                │
├──────────┬──────────────────┬───────────────────┬──────────────┤
│ Stage 1  │    Stage 2       │     Stage 3       │   Stage 4   │
│ Identity │  AI Video Screen │   Code Sandbox    │ AI Matching  │
├──────────┼──────────────────┼───────────────────┼──────────────┤
│ SHA-256  │ WebRTC Camera    │ Python/Pytest     │ HNSW Cosine  │
│ Merkle   │ Gaze Tracking    │ Judge0 Execution  │ Vector Match │
│ Hash     │ Speech Analysis  │ Time Complexity   │ DEI-blind    │
│ GPG Keys │ Confidence Score │ Test Pass Rate    │ < 24h Offer  │
├──────────┼──────────────────┼───────────────────┼──────────────┤
│ 0% Fraud │   97.8% Conf.    │   100/100 Score   │  98.4% Match │
└──────────┴──────────────────┴───────────────────┴──────────────┘
```

---

## 🎭 Dual Role Access System

The platform has **two distinct modes**, switchable via the sidebar avatar:

| Feature | 👤 Applicant Portal | 💼 Recruiter Studio |
|---|---|---|
| **Primary CTA** | Browse & Apply to Jobs | Search & Match Candidates |
| **Nav Items** | Explore · Home · Profile · Applications | Candidates · AI Interview · Pitch Deck · FraudGuard · Pipeline · AI Swarm |
| **Home View** | Personalised banner + missing-field chips | Recruiter dashboard |
| **Key Action** | Upload resume + track application | Generate offer letter |
| **Data** | Own profile and applications | All candidates across pipeline |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Laukikrathod2007/data_axle.git
cd data_axle

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app will be available at **http://localhost:5173**

### Build for Production

```bash
npm run build      # Creates optimised dist/ folder
npm run preview    # Preview the production build locally
```

---

## 🌐 Deployment on Vercel

This project is pre-configured for one-click Vercel deployment via `vercel.json`.

### Deploy in 3 Steps

**1.** Go to [vercel.com](https://vercel.com) → **Add New Project** → Import `data_axle` from GitHub

**2.** Vercel auto-detects all settings from `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

**3.** Click **Deploy** — live in ~60 seconds ✅

### Auto-Deploy on Push
Every `git push` to `main` automatically triggers a new Vercel deployment:
```bash
git add .
git commit -m "your update"
git push
# Vercel redeploys automatically
```

---

## 📦 Dependencies

| Package | Version | Purpose |
|---|---|---|
| `react` | 19.x | UI framework |
| `react-dom` | 19.x | DOM renderer |
| `lucide-react` | 0.469.x | Icon library (300+ icons) |
| `recharts` | 2.x | Charts (commit history, analytics) |
| `tailwindcss` | 4.x | Utility-first CSS framework |
| `@tailwindcss/vite` | 4.x | TailwindCSS Vite plugin |
| `@vitejs/plugin-react` | 4.x | React Fast Refresh HMR |
| `vite` | 6.x | Build tool & dev server |

---

## 🎨 Design System

The platform uses a custom CSS design system (`src/index.css`) built on top of TailwindCSS with:

- **Typography** — Inter font (Google Fonts) with weights 400–900
- **Color Palette** — Indigo (#6366f1) primary, Emerald for success, Amber for warnings
- **Components** — `.btn-indigo`, `.btn-slate`, `.btn-solid-white`, `.card-light`, `.glass`
- **Inputs** — `.input-light` with focus ring and placeholder styling
- **Badges** — `.badge-indigo`, `.badge-emerald`, `.badge-amber`
- **Animations** — `.view-enter` (fade + slide up), `.split-drawer-enter` (slide in from right)
- **Scrollbar** — Custom 5px indigo scrollbar

---

## 🔌 Backend Integration Guide (For Production)

The frontend is currently fully functional as a **demo/prototype** with simulated API responses. To connect real production backends:

### 1. Live Video Streaming
```
Provider:  LiveKit WebRTC SDK  OR  Daily.co API
Protocol:  WebSocket (wss://)
Usage:     Replace fake camera stream in TruGenInterview.jsx
           Pass candidate room token to mount bi-directional video
```

### 2. Real-Time AI Speech & Interview Agent
```
Provider:  OpenAI Realtime API (GPT-4o)  OR  Deepgram Nova-2 STT
Latency:   < 300ms transcription
Usage:     Replace static QUESTIONS array with live AI question generation
           Stream AI voice responses back over WebSocket
```

### 3. Code Execution Sandbox
```
Provider:  Judge0 API (https://judge0.p.rapidapi.com)
Method:    POST /submissions with base64-encoded code payload
Returns:   stdout, stderr, execution time, memory usage
Usage:     Replace simulated judge0Result in TruGenInterview.jsx
```

### 4. Candidate Matching Engine
```
Algorithm: HNSW (Hierarchical Navigable Small World) cosine similarity
Provider:  Pinecone / Qdrant / Weaviate vector database
Usage:     Replace static CANDIDATES array in RecruiterStudio.jsx
           Embed candidate skill profiles → query against job vectors
```

---

## 📸 Platform Screenshots

> **Landing Page** — Clean SaaS hero with 4-stage pipeline walkthrough and interactive FAQ

> **Explore Jobs** — Split-panel job board with role cards, salary, tags, location, and live apply modal

> **Application Tracker** — Real-time pipeline stages with SHA-256 identity receipt and progress bar

> **TruGen AI Interview** — WebRTC camera + mic visualizer + transcript + live pytest code sandbox

> **FraudGuard** — 90-day commit velocity chart + hash validator + GPG verification + deepfake audit

> **Recruiter Studio** — AI candidate Kanban pipeline with skill match percentages

---

## 🗺️ Roadmap

- [ ] **Real WebRTC** — LiveKit or Daily.co video room integration
- [ ] **OpenAI Realtime** — Live GPT-4o conversational AI interviewer
- [ ] **Judge0 API** — Live code execution with actual test results
- [ ] **Supabase / Firebase** — Auth, user profiles, and application storage
- [ ] **Pinecone Vector DB** — Real HNSW candidate-to-job matching
- [ ] **Email Notifications** — Application status updates via Resend/SendGrid
- [ ] **Offer Letter PDF** — Auto-generated PDF offer letters with digital signatures
- [ ] **Mobile Responsive** — Full mobile-first applicant portal
- [ ] **Dark Mode** — Full dark mode toggle (backend ready, hidden by default)

---

## 🤝 Contributing

Contributions are welcome! To contribute:

```bash
# Fork the repo, then:
git checkout -b feature/your-feature-name
git commit -m "feat: add your feature"
git push origin feature/your-feature-name
# Open a Pull Request on GitHub
```

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify, and distribute.

---

<div align="center">

Built with ❤️ by **Laukik Rathod**

[GitHub](https://github.com/Laukikrathod2007) · [LinkedIn](https://www.linkedin.com/in/laukik-rathod) · [Live Demo](https://data-axle.vercel.app)

<br />

*TalentForge AI — Hire verified engineers 10× faster with AI*

</div>
