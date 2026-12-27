import sys
from pathlib import Path

from fastapi.testclient import TestClient

# Ensure backend directory is on sys.path for `services.*` imports
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from main import app  # noqa: E402

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "TalentIQ"
    assert "version" in data


def test_profile_fuse_fallback_with_sources():
    payload = {
        "sources": [
            {
                "type": "resume",
                "name": "resume.pdf",
                "data": {
                    "name": "Aarav Mehta",
                    "current_role": "Full-Stack Engineer",
                    "years_of_experience": 3,
                    "skills": ["React", "Python", "FastAPI"],
                },
            },
            {
                "type": "github",
                "name": "github",
                "data": {
                    "login": "aarav-dev",
                    "skills": ["React", "TypeScript"],
                    "account_age_days": 730,
                },
            },
        ]
    }
    response = client.post("/api/profile/fuse", json=payload)
    assert response.status_code == 200
    fused = response.json()["fused_profile"]
    assert fused["sources_fused"] == 2
    assert fused["profile"]["name"]["value"] == "Aarav Mehta"
    skill_names = {s["name"] for s in fused["skills"]}
    assert "React" in skill_names
    assert "Python" in skill_names


def test_conversational_profile():
    response = client.post(
        "/api/profile/conversational",
        json={
            "answers": {
                "name": "Priya Patel",
                "role": "Backend Engineer",
                "skills": "Python, FastAPI, PostgreSQL",
                "experience_years": "2",
            }
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "fused_profile" in data
    assert data["fused_profile"]["profile"]["name"]["value"] == "Priya Patel"


def test_career_guidance_endpoint():
    response = client.post(
        "/api/career/guidance",
        json={
            "profile": {
                "name": {"value": "Rohan Sharma"},
                "current_role": {"value": "Backend Engineer"},
                "years_of_experience": {"value": 2},
            },
            "skills": [
                {"name": "Python", "confidence": "verified"},
                {"name": "FastAPI", "confidence": "inferred"},
            ],
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, dict)
    assert len(data) > 0


def test_trugen_start_and_evaluate():
    start_res = client.post(
        "/api/trugen/start",
        json={
            "candidate_name": "Rohan Sharma",
            "job_role": "Backend Engineer",
            "skills": ["Python", "FastAPI"],
            "candidate_id": "test-candidate-1",
        },
    )
    assert start_res.status_code == 200
    start_data = start_res.json()
    assert "interview_id" in start_data
    assert isinstance(start_data.get("opening_message"), str)
    assert len(start_data["opening_message"]) > 0

    eval_res = client.post(
        "/api/trugen/evaluate",
        json={
            "interview_id": start_data["interview_id"],
            "candidate_id": "test-candidate-1",
            "job_role": "Backend Engineer",
            "candidate_name": "Rohan Sharma",
            "transcript": [
                {"role": "assistant", "content": "Tell me about your FastAPI experience."},
                {"role": "user", "content": "I built async REST microservices with Pydantic validation and pytest coverage."},
            ],
            "behavioral_signals": {"eye_contact_pct": 88, "wpm": 135},
        },
    )
    assert eval_res.status_code == 200
    eval_data = eval_res.json()
    assert isinstance(eval_data, dict)


def test_skill_verification_mcq_and_grade():
    bank_res = client.get("/api/verification/mcq/python")
    assert bank_res.status_code == 200
    bank = bank_res.json()
    assert bank["skill"] == "python"
    assert bank["count"] >= 3

    grade_res = client.post(
        "/api/verification/mcq/grade",
        json={"skill": "python", "answers": {"py-1": 2, "py-2": 1, "py-3": 0, "py-4": 1, "py-5": 1}},
    )
    assert grade_res.status_code == 200
    graded = grade_res.json()
    assert graded["score_pct"] == 100.0
    assert graded["correct"] == 5


def test_skill_execute_and_analyze(monkeypatch):
    monkeypatch.setenv("ALLOW_LOCAL_CODE_EXEC", "true")
    exec_res = client.post(
        "/api/skill/execute",
        json={"language": "python3", "code": "print(2 + 3)"},
    )
    assert exec_res.status_code == 200
    exec_data = exec_res.json()
    assert exec_data["passed"] is True
    assert exec_data["stdout"].strip() == "5"

    proj_res = client.post(
        "/api/skill/analyze-project",
        json={"repo_url": "https://github.com/octocat/Hello-World"},
    )
    assert proj_res.status_code == 200
    assert proj_res.json()["valid_github_url"] is True

    code_res = client.post(
        "/api/skill/analyze-code",
        json={"language": "python3", "code": "def add(a, b):\n    return a + b"},
    )
    assert code_res.status_code == 200
    assert code_res.json()["structure_score"] == 90


def test_recruiter_hackathon_pitch_and_fraud():
    rec_res = client.get("/api/recruiter/candidates")
    assert rec_res.status_code == 200
    assert len(rec_res.json()["candidates"]) >= 4

    stage_res = client.patch("/api/recruiter/candidates/cand-1/stage", json={"stage": "Hired"})
    assert stage_res.status_code == 200
    assert stage_res.json()["success"] is True

    hack_res = client.get("/api/hackathon/pipeline")
    assert hack_res.status_code == 200
    assert len(hack_res.json()["leaderboard"]) >= 5

    pitch_res = client.post("/api/pitch/analyze", json={"deck_name": "TalentIQ Deck", "file_size": 1024})
    assert pitch_res.status_code == 200
    assert pitch_res.json()["deck_name"] == "TalentIQ Deck"

    fraud_res = client.get("/api/fraud/analyze/octocat")
    assert fraud_res.status_code == 200
    assert "merkle_root" in fraud_res.json()


def test_jobs_applications_and_swarm():
    jobs_res = client.get("/api/jobs")
    assert jobs_res.status_code == 200
    assert len(jobs_res.json()["jobs"]) >= 3

    apply_res = client.post(
        "/api/jobs/apply",
        json={
            "job_id": "job-1",
            "role_title": "Lead GenAI Engineer",
            "company": "TalentIQ Core Lab",
            "salary": "₹32 LPA",
            "location": "Bangalore",
            "candidate_name": "Test Candidate",
            "email": "test@example.com",
        },
    )
    assert apply_res.status_code == 200
    assert apply_res.json()["success"] is True

    apps_res = client.get("/api/applications")
    assert apps_res.status_code == 200
    assert any(a.get("candidate_name") == "Test Candidate" for a in apps_res.json()["applications"])

    swarm_res = client.post("/api/swarm/deliberate")
    assert swarm_res.status_code == 200
    assert swarm_res.json()["consensus_score"] == 94


def test_verification_record_and_results():
    rec = client.post(
        "/api/verification/record",
        json={"user_id": "test-bus-user", "kind": "mcq", "skill": "python", "score": 100, "passed": True, "detail": "3/3"},
    )
    assert rec.status_code == 200
    assert len(rec.json()["records"]) == 1

    get_res = client.get("/api/verification/results/test-bus-user")
    assert get_res.status_code == 200
    assert get_res.json()["records"][0]["skill"] == "python"


def test_pitch_analyze_file_and_dynamic_swarm():
    pitch_res = client.post(
        "/api/pitch/analyze-file",
        files={"file": ("demo-deck.txt", b"Problem friction in hiring. Architecture uses FastAPI and database pipeline. Market TAM growth revenue. Security moat benchmark.", "text/plain")},
    )
    assert pitch_res.status_code == 200
    data = pitch_res.json()
    assert data["parsed_from_file"] is True
    assert data["overall_score"] >= 75

    swarm_res = client.post("/api/swarm/deliberate?candidate_name=Test&user_id=test-bus-user")
    assert swarm_res.status_code == 200
    assert swarm_res.json()["records_used"] >= 1


def test_voice_status_and_expanded_mcq_banks():
    voice_res = client.get("/api/voice/status")
    assert voice_res.status_code == 200
    assert voice_res.json()["default_provider"] in ("sarvam", "deepgram", "browser")

    py_bank = client.get("/api/verification/mcq/python").json()
    re_bank = client.get("/api/verification/mcq/react").json()
    sd_bank = client.get("/api/verification/mcq/system-design").json()
    assert py_bank["count"] >= 5
    assert re_bank["count"] >= 5
    assert sd_bank["count"] >= 4


def test_sandbox_safety_and_honest_fallback(monkeypatch):
    bad_lang = client.post("/api/skill/execute", json={"language": "javascript", "code": "console.log(1)"})
    assert bad_lang.status_code == 422

    monkeypatch.setenv("ALLOW_LOCAL_CODE_EXEC", "false")
    disabled = client.post("/api/skill/execute", json={"language": "python3", "code": "print(1)"})
    assert disabled.status_code == 503

    monkeypatch.setenv("ALLOW_LOCAL_CODE_EXEC", "true")
    huge = b"x" * (10 * 1024 * 1024 + 10)
    oversized = client.post("/api/pitch/analyze-file", files={"file": ("huge.txt", huge, "text/plain")})
    assert oversized.status_code == 413

    from services import trugen_service
    monkeypatch.setattr(trugen_service, "_try_groq_call", lambda *a, **kw: (_ for _ in ()).throw(RuntimeError("down")))
    report = trugen_service.evaluate_interview([], {}, "Engineer", "Test")
    assert report["status"] == "pending_evaluation"
    assert report["overall_score"] is None
    assert report["hiring_recommendation"] == "pending"


def test_local_profile_and_application_persistence(tmp_path, monkeypatch):
    from services import local_profile_store as store

    monkeypatch.setattr(store, "DB_PATH", tmp_path / "profiles.sqlite3")
    source = store.add_source("user-a", "linkedin", {"name": "Jane", "skills": ["Python"]})
    store.save_profile("user-a", {"profile": {"name": {"value": "Jane"}}}, 50)
    application = store.add_application("user-a", "job-1", {"role": "Engineer"})
    store.upsert_verification("user-a", {"kind": "mcq", "skill": "python", "score": 80, "passed": True, "recorded_at": "2026-01-01T00:00:00Z"})

    assert store.get_profile("user-a")["id"] == source["profile_id"]
    assert store.get_sources("user-a")[0]["raw_data"]["skills"] == ["Python"]
    assert store.get_applications("user-a")[0]["id"] == application["id"]
    assert store.get_verifications("user-a")[0]["score"] == 80
    assert store.get_applications("user-b") == []
    assert store.get_verifications("user-b") == []
