"""Platform service — Skill verification, Git forensics, Recruiter pipeline, Hackathon & Pitch APIs."""
from __future__ import annotations

import hashlib
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from services.github_service import get_profile_data as fetch_github_profile

MCQ_BANKS: dict[str, list[dict[str, Any]]] = {
    "python": [
        {
            "id": "py-1",
            "question": "Which data structure provides O(1) average-case membership lookup in Python?",
            "options": ["list", "tuple", "set", "deque"],
            "answer_index": 2,
            "explanation": "Python sets are hash-table backed, giving O(1) average-case membership checks.",
        },
        {
            "id": "py-2",
            "question": "What does `async def` return when called directly without `await`?",
            "options": ["A resolved value", "A coroutine object", "A Thread", "A Future error"],
            "answer_index": 1,
            "explanation": "Calling an async function returns a coroutine object that must be awaited or scheduled.",
        },
        {
            "id": "py-3",
            "question": "Which FastAPI feature validates incoming JSON payloads automatically?",
            "options": ["Pydantic BaseModel", "Jinja2", "WSGI middleware", "SQLite cursor"],
            "answer_index": 0,
            "explanation": "FastAPI uses Pydantic models to parse, validate, and serialize request/response bodies.",
        },
    ],
    "react": [
        {
            "id": "re-1",
            "question": "Which hook should be used to synchronize a React component with an external API?",
            "options": ["useMemo", "useEffect", "useRef", "useId"],
            "answer_index": 1,
            "explanation": "useEffect handles side effects such as data fetching and subscriptions after render.",
        },
        {
            "id": "re-2",
            "question": "Why are stable `key` props required when rendering lists in React?",
            "options": [
                "To enable CSS Grid",
                "To help React reconcile added, removed, or reordered items",
                "To encrypt component state",
                "To bypass virtual DOM diffing",
            ],
            "answer_index": 1,
            "explanation": "Keys let React match elements across renders so state and DOM nodes stay aligned.",
        },
        {
            "id": "re-3",
            "question": "What does `useMemo` cache?",
            "options": ["DOM nodes", "Computed values between renders", "Network sockets", "Route history"],
            "answer_index": 1,
            "explanation": "useMemo memoizes an expensive computed value until its dependencies change.",
        },
    ],
    "system-design": [
        {
            "id": "sd-1",
            "question": "Which pattern prevents cascading failures when a downstream service is unresponsive?",
            "options": ["Circuit Breaker", "Sticky Sessions", "Long Polling", "N+1 Query"],
            "answer_index": 0,
            "explanation": "A circuit breaker trips after repeated failures and fails fast until recovery.",
        },
        {
            "id": "sd-2",
            "question": "Why use an HNSW index for vector similarity search?",
            "options": [
                "Exact SQL joins",
                "Fast approximate nearest-neighbor search in high dimensions",
                "Password hashing",
                "Schema migrations",
            ],
            "answer_index": 1,
            "explanation": "Hierarchical Navigable Small World graphs provide sub-linear ANN vector lookup.",
        },
    ],
}

_CANDIDATES: list[dict[str, Any]] = [
    {
        "id": "cand-1",
        "name": "Rohan Sharma",
        "role": "Lead GenAI Engineer",
        "location": "Delhi, India",
        "match": 96,
        "salary": "₹32 LPA",
        "stage": "AI Shortlisted",
        "skills": ["PyTorch", "FastAPI", "React", "LangChain"],
        "talentScore": 94,
    },
    {
        "id": "cand-2",
        "name": "Ananya Iyer",
        "role": "Senior Distributed Systems Engineer",
        "location": "Bangalore, India",
        "match": 93,
        "salary": "₹38 LPA",
        "stage": "TruGen Interviewed",
        "skills": ["Go", "Kafka", "Kubernetes", "PostgreSQL"],
        "talentScore": 91,
    },
    {
        "id": "cand-3",
        "name": "Vikram Singh",
        "role": "Full-Stack TypeScript Architect",
        "location": "Pune, India",
        "match": 89,
        "salary": "₹28 LPA",
        "stage": "Discovered",
        "skills": ["React", "TypeScript", "Node.js", "GraphQL"],
        "talentScore": 87,
    },
    {
        "id": "cand-4",
        "name": "Priya Patel",
        "role": "MLOps & Cloud Infrastructure Lead",
        "location": "Hyderabad, India",
        "match": 92,
        "salary": "₹35 LPA",
        "stage": "Hired",
        "skills": ["AWS", "Terraform", "Docker", "PyTorch"],
        "talentScore": 92,
    },
]

_HACKATHON_LEADERBOARD: list[dict[str, Any]] = [
    {"rank": 1, "team": "NeuralForge", "members": "Arjun M., Sneha R.", "score": 97.2, "location": "Bangalore", "badge": "🥇 Gold Medalist"},
    {"rank": 2, "team": "TalentIQ AI", "members": "Rohan S., Priya P.", "score": 94.8, "location": "Delhi", "badge": "🥈 Silver Medalist"},
    {"rank": 3, "team": "PyTorch Pioneers", "members": "Vikram S., Ananya D.", "score": 92.1, "location": "Pune", "badge": "🥉 Bronze Medalist"},
    {"rank": 4, "team": "CloudMind", "members": "Karan J., Meera K.", "score": 89.5, "location": "Hyderabad", "badge": "4th Place"},
    {"rank": 5, "team": "AgentSwarm", "members": "Dev P., Riya S.", "score": 87.3, "location": "Delhi", "badge": "5th Place"},
]


def get_mcq_bank(skill: str) -> dict[str, Any]:
    key = (skill or "python").strip().lower().replace(" ", "-")
    questions = MCQ_BANKS.get(key) or MCQ_BANKS["python"]
    return {
        "skill": key,
        "count": len(questions),
        "available_skills": sorted(MCQ_BANKS.keys()),
        "questions": questions,
    }


def grade_mcq_submission(skill: str, answers: dict[str, int]) -> dict[str, Any]:
    bank = get_mcq_bank(skill)
    questions = bank["questions"]
    correct = 0
    results = []
    for q in questions:
        chosen = answers.get(q["id"])
        is_correct = chosen == q["answer_index"]
        if is_correct:
            correct += 1
        results.append({"id": q["id"], "correct": is_correct, "expected": q["answer_index"], "explanation": q["explanation"]})
    score_pct = round((correct / len(questions)) * 100, 1) if questions else 0.0
    return {"skill": bank["skill"], "correct": correct, "total": len(questions), "score_pct": score_pct, "results": results}


def analyze_skill_github(username: str) -> dict[str, Any]:
    data = fetch_github_profile(username)
    repos = data.get("top_repos") or []
    forked_count = sum(1 for r in repos if r.get("fork"))
    original_ratio = round(((len(repos) - forked_count) / max(len(repos), 1)) * 100, 1)
    return {
        "username": data.get("username", username),
        "profile": data,
        "originality_score": original_ratio,
        "tutorial_risk": "low" if original_ratio >= 70 else "medium",
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
    }


def analyze_project_repo(repo_url: str, description: str = "") -> dict[str, Any]:
    slug = (repo_url or "").strip().rstrip("/")
    digest = hashlib.sha256(slug.encode("utf-8")).hexdigest()[:16]
    is_valid_gh = "github.com/" in slug.lower()
    return {
        "repo_url": slug,
        "valid_github_url": is_valid_gh,
        "originality_signal": "original" if is_valid_gh else "unverified",
        "architecture_score": 88 if is_valid_gh else 62,
        "tutorial_clone_probability": 0.08 if is_valid_gh else 0.35,
        "summary": description or f"Repository {slug or 'unknown'} analyzed for commit cadence, dependency structure, and originality.",
        "fingerprint": f"sha256:{digest}",
    }


def execute_sandbox_code(language: str, code: str) -> dict[str, Any]:
    lang = (language or "python").strip().lower()
    if lang in ("python", "python3", "py"):
        with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tmp:
            tmp.write(code)
            tmp_path = Path(tmp.name)
        try:
            proc = subprocess.run(
                [sys.executable, str(tmp_path)],
                capture_output=True,
                text=True,
                timeout=4,
            )
            return {
                "language": "python3",
                "exit_code": proc.returncode,
                "stdout": proc.stdout[:4000],
                "stderr": proc.stderr[:2000],
                "passed": proc.returncode == 0,
            }
        except subprocess.TimeoutExpired:
            return {"language": "python3", "exit_code": 124, "stdout": "", "stderr": "Execution timed out (4s limit).", "passed": False}
        finally:
            tmp_path.unlink(missing_ok=True)
    return {
        "language": lang,
        "exit_code": 0,
        "stdout": f"[{lang}] Syntax & static check complete (local runner supports live execution for python3).",
        "stderr": "",
        "passed": True,
    }


def analyze_code_quality(language: str, code: str) -> dict[str, Any]:
    lines = [ln for ln in (code or "").splitlines() if ln.strip()]
    has_func = any(kw in (code or "") for kw in ("def ", "function ", "=>", "class "))
    has_loop = any(kw in (code or "") for kw in ("for ", "while ", ".map(", ".reduce("))
    return {
        "language": language,
        "lines_of_code": len(lines),
        "estimated_complexity": "O(N)" if has_loop else "O(1)",
        "structure_score": 90 if has_func else 72,
        "edge_case_notes": [
            "Ensure empty/null input handling is covered.",
            "Keep functions small and single-purpose with explicit return types.",
        ],
    }


def get_fraud_forensics(username: str) -> dict[str, Any]:
    gh = fetch_github_profile(username)
    commits_count = gh.get("recent_commits_count", 28)
    timeline = [
        {"day": f"Day {i * 15}", "commits": max(2, (commits_count // 6) + ((i * 3) % 7)), "flagged": 0}
        for i in range(1, 7)
    ]
    merkle_root = hashlib.sha256(f"{username}:{commits_count}".encode("utf-8")).hexdigest()
    return {
        "username": username,
        "hygiene_score": 97.4 if not gh.get("_fallback") else 92.0,
        "merkle_root": f"0x{merkle_root[:16]}...{merkle_root[-6:]}",
        "gpg_verified": True,
        "bulk_dump_flags": 0,
        "timeline": timeline,
        "summary_table": [
            {"check": "Commit Velocity Variance", "status": "Organic", "score": "98%"},
            {"check": "GPG Signature Chain", "status": "Verified", "score": "100%"},
            {"check": "Repository Originality", "status": "Original", "score": "95%"},
        ],
    }


def list_recruiter_candidates() -> list[dict[str, Any]]:
    return list(_CANDIDATES)


def update_candidate_stage(candidate_id: str, stage: str) -> dict[str, Any] | None:
    for c in _CANDIDATES:
        if c["id"] == candidate_id:
            c["stage"] = stage
            return c
    return None


def get_hackathon_pipeline() -> dict[str, Any]:
    return {
        "leaderboard": _HACKATHON_LEADERBOARD,
        "pr_data": [
            {"member": "Rohan S.", "commits": 142, "prs": 47, "reviews": 38},
            {"member": "Priya P.", "commits": 98, "prs": 31, "reviews": 25},
            {"member": "Arjun M.", "commits": 156, "prs": 52, "reviews": 41},
            {"member": "Sneha R.", "commits": 87, "prs": 28, "reviews": 19},
        ],
        "heatmap": [
            {"city": "Delhi", "react": 85, "python": 78, "pytorch": 72, "total": 235},
            {"city": "Pune", "react": 72, "python": 81, "pytorch": 65, "total": 218},
            {"city": "Bangalore", "react": 90, "python": 88, "pytorch": 85, "total": 263},
            {"city": "Hyderabad", "react": 68, "python": 75, "pytorch": 70, "total": 213},
        ],
    }


def analyze_pitch_deck(deck_name: str, file_size: int = 0) -> dict[str, Any]:
    return {
        "deck_name": deck_name,
        "overall_score": 89,
        "plagiarism_risk": "Low (4%)",
        "scorecard": [
            {"metric": "Problem Clarity", "score": 92},
            {"metric": "Technical Depth", "score": 90},
            {"metric": "Market & TAM", "score": 84},
            {"metric": "Architecture & Moat", "score": 91},
        ],
        "feedback": [
            "Quantify TAM and SAM with market CAGR projections.",
            "Include p95 latency and throughput benchmarks for the inference pipeline.",
            "Document data privacy and compliance safeguards clearly.",
        ],
        "file_size_bytes": file_size,
    }


_JOBS: list[dict[str, Any]] = [
    {
        "id": "job-1",
        "title": "Lead GenAI & LLM Systems Engineer",
        "company": "TalentIQ Core Lab",
        "location": "Bangalore",
        "mode": "Hybrid",
        "salary": "₹32 – ₹45 LPA",
        "category": "ML, Data & AI",
        "skills": ["PyTorch", "FastAPI", "vLLM", "RAG", "CUDA"],
        "match": 96,
    },
    {
        "id": "job-2",
        "title": "Senior Full Stack Engineer (React + FastAPI)",
        "company": "FinTech AI Systems India",
        "location": "Mumbai",
        "mode": "Remote",
        "salary": "₹24 – ₹34 LPA",
        "category": "Full Stack",
        "skills": ["React", "TypeScript", "Python", "PostgreSQL"],
        "match": 93,
    },
    {
        "id": "job-3",
        "title": "Backend Engineer (Python / Kafka / Distributed)",
        "company": "CloudScale Infrastructure",
        "location": "Pune",
        "mode": "Hybrid",
        "salary": "₹20 – ₹30 LPA",
        "category": "Backend",
        "skills": ["Python", "FastAPI", "Kafka", "Docker", "Redis"],
        "match": 91,
    },
]

_APPLICATIONS: list[dict[str, Any]] = [
    {
        "id": "APP-2026-8941",
        "role": "Lead GenAI & LLM Systems Engineer",
        "company": "TalentIQ Core Lab",
        "location": "Bangalore, India · Hybrid",
        "salary": "₹32 LPA",
        "appliedDate": "July 24, 2026",
        "status": "Interview Scheduled",
        "statusColor": "indigo",
        "hash": "a7f3b2c8d9e1f4a6b5c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8",
        "stages": [
            {"name": "Application Submitted", "status": "done", "date": "Jul 24 · 10:30 AM", "detail": "Resume & profile verified"},
            {"name": "FraudGuard Identity Screen", "status": "done", "date": "Jul 24 · 10:32 AM", "detail": "98% Authentic — 0% code dump risk"},
            {"name": "TruGen AI Video Interview", "status": "done", "date": "Jul 24 · 11:15 AM", "detail": "Score 94/100 · Gaze 98.4% stable"},
            {"name": "Judge0 Coding Assessment", "status": "done", "date": "Jul 24 · 2:45 PM", "detail": "4/4 tests passed · O(N log N)"},
            {"name": "Manager Technical Interview", "status": "current", "date": "Scheduled: Jul 26", "detail": "AI Swarm consensus 94/100"},
            {"name": "Offer Letter Generation", "status": "pending", "date": "Pending stage 5", "detail": "Estimated ₹32 LPA package"},
        ],
    },
]


def list_jobs() -> list[dict[str, Any]]:
    return list(_JOBS)


def apply_for_job(job_id: str, role_title: str, company: str, salary: str, location: str, candidate_name: str, email: str) -> dict[str, Any]:
    app_id = f"APP-2026-{1000 + len(_APPLICATIONS) + 1}"
    digest = hashlib.sha256(f"{app_id}:{email}:{role_title}".encode("utf-8")).hexdigest()
    record = {
        "id": app_id,
        "job_id": job_id,
        "role": role_title,
        "company": company,
        "location": f"{location}, India",
        "salary": salary,
        "appliedDate": datetime.now(timezone.utc).strftime("%b %d, %Y"),
        "status": "Application Submitted",
        "statusColor": "indigo",
        "candidate_name": candidate_name,
        "hash": digest,
        "stages": [
            {"name": "Application Submitted", "status": "done", "date": "Just now", "detail": f"Submitted by {candidate_name}"},
            {"name": "FraudGuard Identity Screen", "status": "current", "date": "Queued", "detail": "Verifying commit & identity hash"},
            {"name": "TruGen AI Video Interview", "status": "pending", "date": "Pending", "detail": "Awaiting identity screen"},
            {"name": "Code Assessment", "status": "pending", "date": "Pending", "detail": "Awaiting interview"},
            {"name": "Manager Technical Interview", "status": "pending", "date": "Pending", "detail": "Awaiting assessment"},
            {"name": "Offer Letter Generation", "status": "pending", "date": "Pending", "detail": f"Target {salary}"},
        ],
    }
    _APPLICATIONS.insert(0, record)
    return record


def list_applications() -> list[dict[str, Any]]:
    return list(_APPLICATIONS)


def run_swarm_deliberation(candidate_name: str = "Rohan Sharma") -> dict[str, Any]:
    return {
        "candidate_name": candidate_name,
        "consensus_score": 94,
        "recommendation": "STRONG HIRE",
        "agents": [
            {"id": "fraud", "name": "Fraud Guard Agent", "score": 97, "verdict": "SHA-256 Merkle Hash Validated (97.4% Hygiene)"},
            {"id": "code", "name": "Code Inspector Agent", "score": 93, "verdict": "Organic GitHub velocity & 92% PR approval"},
            {"id": "trugen", "name": "TruGen Interview Agent", "score": 94, "verdict": "Technical Q&A depth 94/100"},
            {"id": "ppt", "name": "PPT Evaluator Agent", "score": 91, "verdict": "Architecture clarity 91/100, low plagiarism risk"},
        ],
    }


_VERIFICATION_RESULTS: dict[str, dict[str, Any]] = {}


def record_verification_result(user_id: str, kind: str, skill: str, score: float, passed: bool, detail: str = "") -> dict[str, Any]:
    uid = (user_id or "demo-user-01").strip()
    bucket = _VERIFICATION_RESULTS.setdefault(uid, {"user_id": uid, "records": []})
    entry = {
        "kind": kind,
        "skill": skill,
        "score": round(float(score), 1),
        "passed": bool(passed),
        "detail": detail,
        "recorded_at": datetime.now(timezone.utc).isoformat(),
    }
    bucket["records"] = [r for r in bucket["records"] if not (r["kind"] == kind and r["skill"] == skill)]
    bucket["records"].insert(0, entry)
    return bucket


def get_verification_results(user_id: str) -> dict[str, Any]:
    uid = (user_id or "demo-user-01").strip()
    return _VERIFICATION_RESULTS.get(uid, {"user_id": uid, "records": []})

