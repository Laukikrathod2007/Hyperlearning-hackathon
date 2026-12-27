"""Durable profile storage for local demo sessions."""
import json
import os
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(os.getenv("PROFILE_DB_PATH", str(Path(__file__).resolve().parents[1] / "profiles.sqlite3")))


@contextmanager
def connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    try:
        db.execute("PRAGMA journal_mode=WAL")
        db.execute("CREATE TABLE IF NOT EXISTS profiles (user_id TEXT PRIMARY KEY, id TEXT NOT NULL, profile_data TEXT NOT NULL DEFAULT '{}', completeness INTEGER NOT NULL DEFAULT 0)")
        db.execute("CREATE TABLE IF NOT EXISTS sources (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, source_type TEXT NOT NULL, raw_data TEXT NOT NULL, uploaded_at TEXT NOT NULL)")
        db.execute("CREATE TABLE IF NOT EXISTS applications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, job_id TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL)")
        db.execute("CREATE TABLE IF NOT EXISTS verification_results (user_id TEXT NOT NULL, kind TEXT NOT NULL, skill TEXT NOT NULL, payload TEXT NOT NULL, recorded_at TEXT NOT NULL, PRIMARY KEY (user_id, kind, skill))")
        db.execute("CREATE TABLE IF NOT EXISTS candidate_stages (candidate_id TEXT PRIMARY KEY, stage TEXT NOT NULL)")
        db.execute("CREATE TABLE IF NOT EXISTS interviews (id TEXT PRIMARY KEY, candidate_id TEXT NOT NULL, payload TEXT NOT NULL)")
        db.execute("CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL)")
        db.execute("CREATE TABLE IF NOT EXISTS code_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, job_id TEXT NOT NULL, result TEXT NOT NULL, created_at TEXT NOT NULL)")
        yield db
        db.commit()
    finally:
        db.close()


def add_source(user_id, source_type, raw_data):
    now = datetime.now(timezone.utc).isoformat()
    source_id = str(uuid.uuid4())
    with connection() as db:
        row = db.execute("SELECT id FROM profiles WHERE user_id = ?", (user_id,)).fetchone()
        profile_id = row["id"] if row else str(uuid.uuid4())
        db.execute("INSERT OR IGNORE INTO profiles (user_id, id) VALUES (?, ?)", (user_id, profile_id))
        db.execute("DELETE FROM sources WHERE user_id = ? AND source_type = ?", (user_id, source_type))
        db.execute("INSERT INTO sources VALUES (?, ?, ?, ?, ?)", (source_id, user_id, source_type, json.dumps(raw_data), now))
        db.execute("UPDATE profiles SET profile_data = '{}', completeness = 0 WHERE user_id = ?", (user_id,))
    return {"id": source_id, "profile_id": profile_id}


def get_profile(user_id):
    with connection() as db:
        row = db.execute("SELECT * FROM profiles WHERE user_id = ?", (user_id,)).fetchone()
        return dict(row) if row else None


def get_sources(user_id):
    with connection() as db:
        rows = db.execute("SELECT * FROM sources WHERE user_id = ? ORDER BY uploaded_at DESC", (user_id,)).fetchall()
        return [{**dict(row), "raw_data": json.loads(row["raw_data"])} for row in rows]


def save_profile(user_id, profile_data, completeness):
    with connection() as db:
        db.execute("UPDATE profiles SET profile_data = ?, completeness = ? WHERE user_id = ?", (json.dumps(profile_data), completeness, user_id))


def remove_source(user_id, source_id):
    with connection() as db:
        result = db.execute("DELETE FROM sources WHERE user_id = ? AND id = ?", (user_id, source_id))
        if result.rowcount:
            db.execute("UPDATE profiles SET profile_data = '{}', completeness = 0 WHERE user_id = ?", (user_id,))
        return result.rowcount > 0


def add_application(user_id, job_id, payload):
    now = datetime.now(timezone.utc).isoformat()
    payload = {**payload, "job_id": job_id}
    with connection() as db:
        # Treat a retried submission for the same role and user as the same application.
        db.execute("BEGIN IMMEDIATE")
        existing = db.execute(
            "SELECT payload FROM applications WHERE user_id = ? AND job_id = ? ORDER BY id DESC LIMIT 1",
            (user_id, job_id),
        ).fetchone()
        if existing:
            return json.loads(existing["payload"])
        cursor = db.execute("INSERT INTO applications (user_id, job_id, payload, created_at) VALUES (?, ?, ?, ?)", (user_id, job_id, json.dumps(payload), now))
        application_id = cursor.lastrowid
        payload["id"] = f"APP-{now[:4]}-{application_id}"
        db.execute("UPDATE applications SET payload = ? WHERE id = ?", (json.dumps(payload), application_id))
    return payload


def get_applications(user_id):
    with connection() as db:
        rows = db.execute("SELECT payload FROM applications WHERE user_id = ? ORDER BY id DESC", (user_id,)).fetchall()
        applications = [json.loads(row["payload"]) for row in rows]
        results = [json.loads(row["payload"]) for row in db.execute("SELECT payload FROM verification_results WHERE user_id = ?", (user_id,))]
        stages = {row["candidate_id"]: row["stage"] for row in db.execute("SELECT candidate_id, stage FROM candidate_stages")}
        for application in applications:
            job_id = application.get("job_id")
            if application["id"] in stages:
                application["status"] = stages[application["id"]]
            for stage in application.get("stages", []):
                kind = {"Interview": "interview", "Code Assessment": "code"}.get(stage["name"])
                result = next((item for item in results if item.get("kind") == kind and item.get("job_id") == application["job_id"]), None)
                if result and result.get("passed"):
                    stage.update({"status": "done", "date": result["recorded_at"][:10], "detail": f"Verified score {result['score']}/100"})
            interview_row = db.execute("SELECT payload FROM interviews WHERE candidate_id = ? ORDER BY rowid DESC", (user_id,)).fetchall()
            interview = next((json.loads(row["payload"]) for row in interview_row if job_id and json.loads(row["payload"]).get("job_id") == job_id), None)
            code_row = db.execute("SELECT result, created_at FROM code_runs WHERE user_id = ? AND job_id = ? ORDER BY id DESC LIMIT 1", (user_id, job_id)).fetchone() if job_id else None
            for stage in application.get("stages", []):
                if stage["name"] == "Interview" and interview:
                    score = interview["report_json"].get("overall_score")
                    stage.update({"status": "done", "date": interview["conducted_at"][:10], "detail": f"Evaluated score {score}/100" if score is not None else "Transcript saved; evaluation pending"})
                if stage["name"] == "Code Exercise" and code_row:
                    code_result = json.loads(code_row["result"])
                    stage.update({"status": "done" if code_result.get("passed") else "current", "date": code_row["created_at"][:10], "detail": "Code ran successfully; review pending" if code_result.get("passed") else "Last run failed"})
        return applications


def upsert_verification(user_id, entry):
    with connection() as db:
        db.execute("INSERT INTO verification_results VALUES (?, ?, ?, ?, ?) ON CONFLICT (user_id, kind, skill) DO UPDATE SET payload = excluded.payload, recorded_at = excluded.recorded_at", (user_id, entry["kind"], entry["skill"], json.dumps(entry), entry["recorded_at"]))


def get_verifications(user_id):
    with connection() as db:
        rows = db.execute("SELECT payload FROM verification_results WHERE user_id = ? ORDER BY recorded_at DESC", (user_id,)).fetchall()
        return [json.loads(row["payload"]) for row in rows]


def get_candidate_stages():
    with connection() as db:
        return {row["candidate_id"]: row["stage"] for row in db.execute("SELECT candidate_id, stage FROM candidate_stages")}


def get_recruiter_candidates(owner_id):
    with connection() as db:
        rows = db.execute("SELECT applications.payload, applications.user_id, jobs.payload AS job_payload FROM applications JOIN jobs ON jobs.id = applications.job_id WHERE jobs.owner_id = ? ORDER BY applications.id DESC", (owner_id,)).fetchall()
        stages = {row["candidate_id"]: row["stage"] for row in db.execute("SELECT candidate_id, stage FROM candidate_stages")}
        candidates = []
        for row in rows:
            application = json.loads(row["payload"])
            job = json.loads(row["job_payload"])
            profile_row = db.execute("SELECT profile_data FROM profiles WHERE user_id = ?", (row["user_id"],)).fetchone()
            profile = json.loads(profile_row["profile_data"]) if profile_row else {}
            skills = [item if isinstance(item, str) else item.get("name", "") for item in profile.get("skills", [])]
            wanted = {skill.casefold() for skill in job.get("skills", [])}
            matched = len(wanted.intersection(skill.casefold() for skill in skills))
            candidates.append({
                "id": application["id"], "name": application["candidate_name"],
                "role": application["role"], "location": application["location"],
                "skills": skills, "match": round(100 * matched / len(wanted)) if wanted else None,
                "stage": stages.get(application["id"], "Discovered"),
            })
        return candidates


def save_candidate_stage(candidate_id, stage):
    with connection() as db:
        db.execute("INSERT INTO candidate_stages VALUES (?, ?) ON CONFLICT (candidate_id) DO UPDATE SET stage = excluded.stage", (candidate_id, stage))


def save_interview(row):
    with connection() as db:
        db.execute("INSERT INTO interviews VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload", (row["id"], row["candidate_id"], json.dumps(row)))


def get_interview(interview_id):
    with connection() as db:
        row = db.execute("SELECT payload FROM interviews WHERE id = ?", (interview_id,)).fetchone()
        return json.loads(row["payload"]) if row else None


def save_code_run(user_id, job_id, result):
    with connection() as db:
        db.execute("INSERT INTO code_runs (user_id, job_id, result, created_at) VALUES (?, ?, ?, ?)", (user_id, job_id, json.dumps(result), datetime.now(timezone.utc).isoformat()))


def add_job(owner_id, payload):
    job_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    job = {**payload, "id": job_id, "created_at": now}
    with connection() as db:
        db.execute("INSERT INTO jobs VALUES (?, ?, ?, ?)", (job_id, owner_id, json.dumps(job), now))
    return job


def get_jobs():
    with connection() as db:
        rows = db.execute("SELECT payload FROM jobs ORDER BY created_at DESC").fetchall()
        return [json.loads(row["payload"]) for row in rows]
