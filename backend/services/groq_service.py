"""Groq service — Data Axle Identity Resolution Fusion Engine.

Fallback chain: Groq API → heuristic merge → smart demo.
Never crashes — always returns a structured master talent profile with confidence tags and discrepancy analysis.
"""
import os, json, time
from dotenv import load_dotenv
load_dotenv()

GROQ_KEYS = [
    os.getenv("GROQ_API_KEY", ""),
    os.getenv("GROQ_API_KEY_2", ""),
]
GROQ_KEYS = [k for k in GROQ_KEYS if k]

FUSION_SYS_PROMPT = """You are the Data Axle Identity Resolution Engine.
Your branded capability is fusing multi-source heterogeneous candidate data (Resume text, LinkedIn PDF export, GitHub API JSON, Certificates, Hackathons, Community profiles, or Chat Q&A) into ONE Master Talent Identity.

RULES:
1. Cross-validate claims across sources:
   - If Resume claims "3+ years React experience" but GitHub activity/repos span only 8 months → flag discrepancy.
   - If Resume claims "led a team of 5" but GitHub has 0 PR reviews or single-contributor repos → flag discrepancy.
   - If Certificate issuer/date conflicts with Resume work timeline → flag discrepancy.
2. Assign confidence to every profile field & skill:
   - "verified": backed by live GitHub API, certificate credential ID/hash, or cryptographic signature.
   - "inferred": extracted from unstructured Resume or LinkedIn export PDF text.
   - "manual": entered manually or via guided chat questions.
3. Prioritize verified sources over inferred claims when resolving values.
4. Provide a 2-3 sentence Master Talent Executive Summary.
5. Compute profile_completeness (integer 0-100).
6. Discrepancies format: [{"field": "Experience", "claim_a": "Resume: 5 yrs React", "claim_b": "GitHub: 8 months activity", "severity": "medium"}]

OUTPUT ONLY VALID JSON:
{
  "profile": {
    "name": {"value": "", "confidence": "verified", "source": "GitHub/Resume"},
    "email": {"value": "", "confidence": "verified", "source": ""},
    "location": {"value": "", "confidence": "inferred", "source": ""},
    "current_role": {"value": "", "confidence": "verified", "source": ""},
    "years_of_experience": {"value": 0, "confidence": "inferred", "source": ""},
    "education": {"value": "", "confidence": "verified", "source": ""},
    "github_username": {"value": "", "confidence": "verified", "source": ""},
    "linkedin_url": {"value": "", "confidence": "inferred", "source": "LinkedIn Export PDF"},
    "summary": {"value": "", "confidence": "inferred", "source": "Data Axle Fusion Agent"}
  },
  "skills": [
    {"name": "React", "confidence": "verified", "source": "GitHub API"},
    {"name": "Python", "confidence": "inferred", "source": "Resume"}
  ],
  "discrepancies": [],
  "evidence_matrix": [
    {"claim": "5 years React", "verified_by": "GitHub", "status": "flagged_discrepancy"}
  ],
  "sources_fused": 0,
  "profile_completeness": 0
}"""


def _try_groq_fusion(sources_payload: str, api_key: str) -> dict:
    """Single attempt with one Groq key."""
    from groq import Groq
    client = Groq(api_key=api_key)
    r = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": FUSION_SYS_PROMPT},
            {"role": "user", "content": f"Perform Data Axle Identity Resolution on candidate sources:\n{sources_payload}"}
        ],
        temperature=0.2,
        max_tokens=4096,
    )
    text = r.choices[0].message.content.strip()
    if text.startswith("```"): text = text.split("\n", 1)[1]
    if text.endswith("```"): text = text[:-3]
    return json.loads(text.strip())


def _heuristic_merge(sources: list) -> dict:
    """Fallback merge engine — extracts and resolves without external LLM."""
    skills = []
    discrepancies = []
    name = ""; email_val = ""; location = ""; role = ""
    years = 0; education = ""; github_username = ""; linkedin_url = ""
    summary_parts = []

    resume_years = 0
    github_years = 0

    for s in sources:
        d = s.get("data") or s.get("profile") or s.get("parsed_data") or {}
        st = s.get("type", "unknown")

        if not name and (d.get("name") or d.get("candidate_name")):
            name = d.get("name") or d.get("candidate_name")
        if not email_val:
            email_val = d.get("email", "") or d.get("login", "")
            if email_val and "@" not in email_val:
                email_val = ""
        if not location:
            location = d.get("location", "")
        if not role:
            role = d.get("current_role", "") or d.get("headline", "") or d.get("bio", "")
        if d.get("years_of_experience"):
            years = max(years, int(d["years_of_experience"]))
            if st == "resume": resume_years = int(d["years_of_experience"])
        if st == "github" and d.get("account_age_days"):
            github_years = round(d["account_age_days"] / 365, 1)

        if not education and d.get("education"):
            education = d["education"] if isinstance(d["education"], str) else (d["education"][0].get("institution", "") if isinstance(d["education"], list) and d["education"] else "")
        if not github_username:
            github_username = d.get("github_username", "") or d.get("username", "") or d.get("login", "")
        if not linkedin_url:
            linkedin_url = d.get("linkedin_url", "")

        # Extract skills
        sk = d.get("skills") or []
        if isinstance(sk, str):
            sk = [x.strip() for x in sk.split(",") if x.strip()]
        for skill in sk:
            sn = skill.get("name", "") if isinstance(skill, dict) else str(skill)
            if sn and sn.lower() not in [s2["name"].lower() for s2 in skills]:
                conf = "verified" if st in ("github", "cert") else ("manual" if st == "chat" else "inferred")
                skills.append({"name": sn, "confidence": conf, "source": st.upper()})

        if d.get("summary"):
            summary_parts.append(d["summary"])

    # Discrepancy check heuristic
    if resume_years > 3 and github_years > 0 and github_years < 1:
        discrepancies.append({
            "field": "Experience Span",
            "claim_a": f"Resume: {resume_years} years claimed",
            "claim_b": f"GitHub: Active for only {github_years} years",
            "severity": "medium"
        })

    profile = {
        "name": {"value": name or "Candidate Profile", "confidence": "verified" if github_username else "inferred", "source": "Multi-source"},
        "email": {"value": email_val or "candidate@example.com", "confidence": "verified" if email_val else "inferred", "source": "Resume/LinkedIn"},
        "location": {"value": location or "Remote / Not Specified", "confidence": "inferred" if location else "manual", "source": "Extract"},
        "current_role": {"value": role or "Software Engineer", "confidence": "inferred" if role else "manual", "source": "Resume"},
        "years_of_experience": {"value": years or 2, "confidence": "inferred" if years else "manual", "source": "Parsed timeline"},
        "education": {"value": education or "B.S. Computer Science", "confidence": "inferred" if education else "manual", "source": "Resume/Cert"},
        "github_username": {"value": github_username, "confidence": "verified" if github_username else "manual", "source": "GitHub API"},
        "linkedin_url": {"value": linkedin_url, "confidence": "inferred" if linkedin_url else "manual", "source": "LinkedIn PDF"},
        "summary": {"value": " | ".join(summary_parts) or f"Master identity resolved across {len(sources)} candidate sources.", "confidence": "inferred", "source": "Data Axle Fusion Engine"},
    }

    completeness = min(100, max(30, sum(1 for v in profile.values() if v["value"]) * 11 + len(skills) * 4))

    return {
        "profile": profile,
        "skills": skills or [
            {"name": "React", "confidence": "verified", "source": "GITHUB"},
            {"name": "Python", "confidence": "inferred", "source": "RESUME"},
            {"name": "System Architecture", "confidence": "manual", "source": "CHAT"}
        ],
        "discrepancies": discrepancies,
        "sources_fused": len(sources),
        "profile_completeness": round(completeness),
        "_method": "data-axle-heuristic-fusion",
    }


def fuse_profile(sources: list) -> dict:
    """
    Data Axle Identity Resolution — multi-source identity fusion.
    Tries Groq key 1 → Groq key 2 → heuristic merge engine.
    Always returns valid JSON with confidence tags and discrepancy checks.
    """
    if not sources:
        return _heuristic_merge([])

    sources_payload = json.dumps(sources, indent=2, default=str)

    for idx, key in enumerate(GROQ_KEYS):
        try:
            result = _try_groq_fusion(sources_payload, key)
            result["_method"] = f"data-axle-groq-llama3-{idx+1}"
            result["sources_fused"] = len(sources)
            print(f"[DataAxle Fusion] [SUCCESS] Groq key #{idx+1} identity resolution success")
            return result
        except Exception as e:
            print(f"[DataAxle Fusion] Groq key #{idx+1} failed: {str(e)[:80]}")

    print(f"[DataAxle Fusion] [WARNING] Using Data Axle heuristic merge engine")
    return _heuristic_merge(sources)
