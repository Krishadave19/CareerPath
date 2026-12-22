import os
import re
import json
import requests
from ..models import Career

STOP = {"and", "the", "for", "with", "that", "this", "love", "like", "good", "want", "become", "work", "working",
        "very", "from", "into", "about", "have", "are", "also", "etc", "who", "can"}
DISCLAIMER = ("These are suggestions to help you explore, not official eligibility decisions. "
              "Always confirm eligibility, dates and fees on the official websites. "
              "No admission, selection, salary or job is guaranteed.")


def tokens(*values):
    words = set()
    for v in values:
        for w in re.findall(r"[a-zA-Z+]{3,}", (v or "").lower()):
            if w not in STOP:
                words.add(w)
    return words


def llm_summary(profile, picks):
    key = os.getenv("ANTHROPIC_API_KEY")
    if not key or not picks:
        return None
    try:
        r = requests.post(
            "https://api.anthropic.com/v1/messages",
            headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
            json={"model": os.getenv("AI_MODEL", "claude-sonnet-4-6"), "max_tokens": 400,
                  "system": ("You are a career counsellor for Indian students. Use only the careers provided. "
                             "Never guarantee admission, selection, salary or jobs. Max 120 words, plain language."),
                  "messages": [{"role": "user", "content": json.dumps({"student": profile, "careers": [p["title"] for p in picks]})}]},
            timeout=20)
        r.raise_for_status()
        return r.json()["content"][0]["text"]
    except Exception:
        return None


def recommend(p):
    edu = p.get("education_level", "")
    stream = (p.get("stream") or "").lower()
    want = tokens(p.get("interests"), p.get("skills"), p.get("subjects"), p.get("favourite_subjects"),
                  p.get("hobbies"), p.get("goals"), p.get("work_environment"))
    scored = []
    for c in Career.query.filter_by(is_published=True).all():
        if edu == "10th" and c.level != "after_10th":
            continue
        if edu != "10th" and c.level != "after_12th":
            continue
        if edu == "12th" and stream and c.stream not in (stream, "any"):
            continue
        blob = tokens(c.title, c.description, c.skills, c.tags, c.required_subjects, c.job_roles)
        hits = sorted(want & blob)
        scored.append((len(hits) * 2 + (1 if stream and c.stream == stream else 0), c, hits))
    scored.sort(key=lambda t: (-t[0], t[1].title))
    picks = []
    for score, c, hits in scored[:5]:
        reason = (f"Your interests/skills overlap with this career: {', '.join(hits[:6])}." if hits
                  else "Included as a broad option for your level; no strong keyword match was found.")
        picks.append({"id": c.id, "title": c.title, "category": c.category.name,
                      "category_slug": c.category.slug, "level": c.level, "stream": c.stream,
                      "match_score": min(98, 45 + score * 9) if hits else 50,
                      "matched_keywords": hits[:6],
                      "match_reason": reason,
                      "required_qualification": c.required_qualification, "entrance_exams": c.entrance_exams,
                      "suggested_courses": c.higher_education or c.title, "duration": c.duration,
                      "skills_to_build": c.skills, "official_url": c.official_url})
    top_skills = picks[0]["skills_to_build"] if picks else ""
    return {
        "recommendations": picks,
        "summary": llm_summary(p, picks),
        "short_term_goals": ["Read the official details of your top 3 careers.",
                             "Check eligibility and exam dates on the official websites.",
                             f"Start building skills: {top_skills}" if top_skills else "List the skills you want to build."],
        "long_term_goals": ["Complete the qualification required for your chosen path.",
                            "Prepare for the entrance exam(s) listed for that path.",
                            "Gain practical experience through projects, internships or apprenticeships."],
        "alternatives": [s[1].title for s in scored[5:8]],
        "notes": "Budget and location are not used for ranking yet. Compare fees and seats on official college websites.",
        "disclaimer": DISCLAIMER,
    }
