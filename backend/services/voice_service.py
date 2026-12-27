"""Voice service abstraction — Sarvam AI (India-first / Hinglish), Deepgram, or browser fallback."""
from __future__ import annotations

import os
from typing import Any

import httpx


def get_voice_status() -> dict[str, Any]:
    has_sarvam = bool(os.getenv("SARVAM_API_KEY"))
    has_deepgram = bool(os.getenv("DEEPGRAM_API_KEY"))
    default_provider = "sarvam" if has_sarvam else ("deepgram" if has_deepgram else "browser")
    return {
        "sarvam_configured": has_sarvam,
        "deepgram_configured": has_deepgram,
        "default_provider": default_provider,
        "supported_languages": ["en-IN", "en-US", "hi-IN", "mr-IN", "ta-IN", "te-IN"],
    }


def transcribe_audio(
    audio_bytes: bytes,
    filename: str = "audio.wav",
    content_type: str = "audio/wav",
    language: str = "en-IN",
    provider: str = "auto",
) -> dict[str, Any]:
    sarvam_key = os.getenv("SARVAM_API_KEY", "")
    deepgram_key = os.getenv("DEEPGRAM_API_KEY", "")

    use_sarvam = (provider == "sarvam" or (provider == "auto" and sarvam_key)) and bool(sarvam_key)
    use_deepgram = (provider == "deepgram" or (provider == "auto" and not use_sarvam and deepgram_key)) and bool(deepgram_key)

    if use_sarvam:
        try:
            r = httpx.post(
                "https://api.sarvam.ai/speech-to-text",
                headers={"api-subscription-key": sarvam_key},
                files={"file": (filename, audio_bytes, content_type)},
                data={"language_code": language},
                timeout=20.0,
            )
            if r.status_code == 200:
                data = r.json()
                return {
                    "success": True,
                    "provider": "sarvam",
                    "language": language,
                    "transcript": data.get("transcript", ""),
                }
        except Exception as e:
            return {"success": False, "provider": "sarvam", "error": str(e), "fallback": "browser"}

    if use_deepgram:
        try:
            r = httpx.post(
                "https://api.deepgram.com/v1/listen?smart_format=true&filler_words=true",
                headers={
                    "Authorization": f"Token {deepgram_key}",
                    "Content-Type": content_type,
                },
                content=audio_bytes,
                timeout=20.0,
            )
            if r.status_code == 200:
                data = r.json()
                alt = (
                    data.get("results", {})
                    .get("channels", [{}])[0]
                    .get("alternatives", [{}])[0]
                )
                return {
                    "success": True,
                    "provider": "deepgram",
                    "language": language,
                    "transcript": alt.get("transcript", ""),
                    "confidence": alt.get("confidence"),
                }
        except Exception as e:
            return {"success": False, "provider": "deepgram", "error": str(e), "fallback": "browser"}

    return {
        "success": True,
        "provider": "browser",
        "language": language,
        "transcript": "",
        "note": "No SARVAM_API_KEY or DEEPGRAM_API_KEY configured — use browser Web Speech API fallback.",
    }
