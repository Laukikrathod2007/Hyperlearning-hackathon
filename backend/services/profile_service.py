"""
Profile Orchestration Service — ties together resume pipeline, fusion, and database.

Flow:
  1. Parse document → per-source structured data
  2. Save raw source to profile_sources table
  3. Collect all sources → fuse via Groq → Master Identity
  4. Save/update profiles table
  5. Return clean, display-ready response
"""
import os
import json
import uuid
from datetime import datetime, timezone
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

from services.resume_pipeline import process_resume, analyze_image
from services.groq_service import fuse_profile
from services import local_profile_store

# Generate a deterministic user_id when no auth is configured
def _ensure_user() -> str:
    """Return a stable user_id even without Supabase Auth."""
    return os.getenv("SUPABASE_USER_ID", "demo-user-01")


def _source_type_from_file(filename: str, explicit_type: str = "") -> str:
    """Infer source type from filename."""
    if explicit_type:
        return explicit_type
    name = filename.lower()
    if "linkedin" in name:
        return "linkedin"
    if any(x in name for x in ["cert", "certificate", "aws", "azure", "google"]):
        return "certificate"
    if any(x in name for x in ["github", "contribution"]):
        return "github"
    return "resume"


def _enrich_parsed_for_display(parsed: dict, source_type: str, filename: str) -> dict:
    """Add display metadata to parsed data so the frontend can render per-source cards."""
    now = datetime.now(timezone.utc).isoformat()

    # Pull the display-friendly fields
    display = {
        "source_type": source_type,
        "file_name": filename,
        "uploaded_at": now,
    }

    if source_type == "resume":
        display["headline"] = parsed.get("current_role") or parsed.get("name") or "Resume"
        display["skills_found"] = len(parsed.get("skills") or [])
        display["experience_years"] = parsed.get("years_of_experience", 0)
        display["education_count"] = len(parsed.get("education") or [])
        display["projects_found"] = len(parsed.get("projects") or [])
        display["parse_method"] = parsed.get("_parse_method", "ai")
        display["provider"] = parsed.get("provider", "")
        display["ai_used"] = parsed.get("ai_used", False)

    elif source_type == "linkedin":
        display["headline"] = parsed.get("current_role") or parsed.get("name") or "LinkedIn Export"
        display["skills_found"] = len(parsed.get("skills") or [])
        display["parse_method"] = parsed.get("_parse_method", "ai")

    elif source_type == "github":
        display["headline"] = f"@{parsed.get('login', parsed.get('github_username', 'unknown'))}"
        display["repos"] = parsed.get("public_repos", 0)
        display["followers"] = parsed.get("followers", 0)
        display["avatar_url"] = parsed.get("avatar_url", "")
        display["bio"] = parsed.get("bio", "")

    elif source_type == "certificate":
        display["headline"] = parsed.get("professional_assessment") or parsed.get("image_type") or "Certificate"
        display["image_type"] = parsed.get("image_type", "certificate")
        display["parse_method"] = parsed.get("_method", "gemini-vision")

    merged = {**parsed, "_display": display}
    # Remove internal pipeline keys from display
    for key in list(merged.keys()):
        if key.startswith("_"):
            # Keep _display, remove others
            if key != "_display":
                merged.pop(key)
    return merged


def ingest_document(file_path: str, filename: str, user_id: str = None, source_type: str = "") -> dict:
    """
    Step 1: Parse a document, save to DB, return display-ready result.
    Works even when Supabase is not configured (falls back to in-memory).
    """
    uid = user_id or _ensure_user()
    stype = _source_type_from_file(filename, source_type)

    # Parse based on type
    if stype in ("certificate",):
        parsed = analyze_image(file_path)
        # Flatten parsed_data if present
        if parsed.get("parsed_data"):
            parsed = {**parsed, **parsed["parsed_data"]}
    else:
        result = process_resume(file_path, filename)
        if not result.get("success"):
            return {"success": False, "error": result.get("error", "Parse failed")}
        parsed = result.get("profile", result)

    # Enrich with display metadata
    enriched = _enrich_parsed_for_display(parsed, stype, filename)

    saved = local_profile_store.add_source(uid, stype, enriched)
    source_id = saved["id"]
    profile_id = saved["profile_id"]
    enriched["_saved"] = True

    return {
        "success": True,
        "source_type": stype,
        "source_id": source_id,
        "profile_id": profile_id,
        "data": enriched,
    }


def resolve_and_save(user_id: str = None) -> dict:
    """
    Step 2: Collect all sources from DB, fuse them, save master profile, return display-ready result.
    """
    uid = user_id or _ensure_user()

    profile = local_profile_store.get_profile(uid)
    profile_id = profile["id"] if profile else None
    sources_from_db = [{
        "type": src["source_type"],
        "name": src["raw_data"].get("_display", {}).get("file_name", ""),
        "status": "ready",
        "data": src["raw_data"],
    } for src in local_profile_store.get_sources(uid)]

    if not sources_from_db:
        return {
            "success": False,
            "error": "No sources found. Upload a document first.",
        }

    # Fuse
    result = fuse_profile(sources_from_db)

    # Save master profile
    completeness = result.get("profile_completeness", 0)
    local_profile_store.save_profile(uid, result, completeness)

    return {
        "success": True,
        "fused_profile": result,
        "sources_count": len(sources_from_db),
        "profile_id": profile_id,
    }


def load_full_profile(user_id: str = None) -> dict:
    """
    Load everything: master profile + all raw sources + source list.
    Returns display-ready, no extra calls needed.
    """
    uid = user_id or _ensure_user()

    db_profile = local_profile_store.get_profile(uid)

    if not db_profile:
        return {
            "success": False,
            "error": "No profile found. Upload your first document.",
            "has_db": False,
        }

    profile_id = db_profile.get("id")
    sources = []
    try:
        raw_sources = local_profile_store.get_sources(uid)
        for src in raw_sources:
            rd = src.get("raw_data", {})
            sources.append({
                "id": src.get("id"),
                "type": src.get("source_type", "unknown"),
                "name": rd.get("_display", {}).get("file_name", ""),
                "display": rd.get("_display", {}),
                "uploaded_at": src.get("uploaded_at", ""),
            })
    except Exception:
        sources = []

    return {
        "success": True,
        "has_db": True,
        "profile_id": profile_id,
        "master_profile": json.loads(db_profile.get("profile_data", "{}")),
        "fused_profile": json.loads(db_profile.get("profile_data", "{}")),
        "completeness": db_profile.get("completeness", 0),
        "sources_connected": len(sources),
        "updated_at": str(db_profile.get("updated_at", "")),
        "sources": sources,
    }
