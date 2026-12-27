"""Durable storage for TalentIQ text interviews."""
from datetime import datetime, timezone

from services import local_profile_store


def save_interview(interview_id, candidate_id, job_id, transcript, behavioral_signals, report, job_role):
    row = {
        "id": interview_id,
        "candidate_id": candidate_id,
        "job_id": job_id,
        "job_role": job_role,
        "transcript_json": transcript,
        "behavioral_signals_json": behavioral_signals,
        "report_json": report,
        "conducted_at": datetime.now(timezone.utc).isoformat(),
        "storage": "sqlite",
    }
    local_profile_store.save_interview(row)
    return row


def get_interview(interview_id):
    return local_profile_store.get_interview(interview_id)
