"""
KaamConnect Rule-Based Skill & Job Matching Engine (Python)
Formula:
Total Match Score = (Skill Match * 0.50) + (Location Match * 0.25) +
                    (Experience Match * 0.15) + (Availability Match * 0.10)
Each sub-score is strictly between 0 and 100.
"""


def compute_skill_score(worker_primary: str, worker_additional: list[str], job_category: str, job_skills: list[str]) -> tuple[float, str]:
    worker_tokens = {s.strip().lower() for s in [worker_primary, *worker_additional] if s and s.strip()}
    job_tokens = {s.strip().lower() for s in [job_category, *job_skills] if s and s.strip()}

    if not job_tokens:
        return 50.0, "General skill alignment"

    exact_matches = worker_tokens.intersection(job_tokens)
    if worker_primary.strip().lower() == job_category.strip().lower() or worker_primary.strip().lower() in job_tokens:
        overlap_ratio = len(exact_matches) / max(1, len(job_tokens))
        score = min(100.0, 85.0 + overlap_ratio * 15.0)
        return round(score, 2), f"Primary skill '{worker_primary}' directly matches job requirements"

    if exact_matches:
        overlap_ratio = len(exact_matches) / max(1, len(job_tokens))
        score = 60.0 + overlap_ratio * 35.0
        return round(score, 2), f"Additional skills match: {', '.join(sorted(exact_matches))}"

    # Partial keyword similarity
    partial = sum(
        1 for w in worker_tokens for j in job_tokens
        if w in j or j in w
    )
    if partial > 0:
        return 45.0, "Related trade skill overlap detected"

    return 15.0, f"Different primary trade ({worker_primary} vs {job_category})"


def compute_location_score(worker_loc: dict, job_loc: dict) -> tuple[float, str]:
    w_city = (worker_loc.get("city_village") or "").strip().lower()
    j_city = (job_loc.get("city_village") or "").strip().lower()
    w_dist = (worker_loc.get("district") or "").strip().lower()
    j_dist = (job_loc.get("district") or "").strip().lower()
    w_state = (worker_loc.get("state") or "").strip().lower()
    j_state = (job_loc.get("state") or "").strip().lower()

    if w_city and j_city and w_city == j_city:
        return 100.0, f"Same city/locality ({job_loc.get('city_village')})"
    if w_dist and j_dist and w_dist == j_dist:
        return 75.0, f"Same district ({job_loc.get('district')})"
    if w_state and j_state and w_state == j_state:
        return 45.0, f"Same state ({job_loc.get('state')})"
    return 15.0, "Different region"


def compute_experience_score(worker_exp: float, required_exp: float) -> tuple[float, str]:
    if required_exp <= 0:
        return 100.0, "No prior experience mandated; worker ready"
    if worker_exp >= required_exp:
        return 100.0, f"{worker_exp:g} yrs meets/exceeds {required_exp:g} yrs required"
    ratio = max(0.0, worker_exp / required_exp)
    score = round(ratio * 80.0, 2)
    return score, f"{worker_exp:g} yrs vs {required_exp:g} yrs required"


def compute_availability_score(worker_avail: str, job_avail: str) -> tuple[float, str]:
    w = (worker_avail or "").lower()
    j = (job_avail or "").lower()
    if "busy" in w or "engaged" in w:
        return 25.0, "Worker currently engaged on another task"
    if "immediate" in w and "immediate" in j:
        return 100.0, "Available immediately for immediate start"
    if "flexible" in j or ("available" in w and "week" in j):
        return 90.0, "Schedule aligns with employer timeline"
    if "part-time" in w:
        return 65.0, "Part-time availability matches partially"
    return 80.0, "Available within schedule window"


def calculate_match(worker: dict, job: dict) -> dict:
    skill_score, skill_reason = compute_skill_score(
        worker.get("primary_skill", ""),
        worker.get("additional_skills", []),
        job.get("category", ""),
        job.get("required_skills", []),
    )
    loc_score, loc_reason = compute_location_score(worker, job)
    exp_score, exp_reason = compute_experience_score(
        float(worker.get("years_experience", 0)),
        float(job.get("experience_required", 0)),
    )
    avail_score, avail_reason = compute_availability_score(
        worker.get("availability_status", ""),
        job.get("required_availability", "Immediate"),
    )

    total = round(
        (skill_score * 0.50) +
        (loc_score * 0.25) +
        (exp_score * 0.15) +
        (avail_score * 0.10),
        1,
    )

    if total >= 80:
        tier = "Excellent Match"
    elif total >= 60:
        tier = "Good Match"
    else:
        tier = "Partial Match"

    return {
        "total_score": total,
        "tier": tier,
        "breakdown": {
            "skill_score": skill_score,
            "location_score": loc_score,
            "experience_score": exp_score,
            "availability_score": avail_score,
        },
        "reasons": [skill_reason, loc_reason, exp_reason, avail_reason],
    }
