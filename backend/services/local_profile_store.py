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
    with connection() as db:
        cursor = db.execute("INSERT INTO applications (user_id, job_id, payload, created_at) VALUES (?, ?, ?, ?)", (user_id, job_id, json.dumps(payload), now))
        application_id = cursor.lastrowid
        payload["id"] = f"APP-{now[:4]}-{application_id}"
        db.execute("UPDATE applications SET payload = ? WHERE id = ?", (json.dumps(payload), application_id))
    return payload


def get_applications(user_id):
    with connection() as db:
        rows = db.execute("SELECT payload FROM applications WHERE user_id = ? ORDER BY id DESC", (user_id,)).fetchall()
        return [json.loads(row["payload"]) for row in rows]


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
