from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models import (GovernmentJob, EntranceExam, College, Scholarship, Career, ContactMessage)
from ..utils.query import paginate, like_any
from .auth import EMAIL_RE

bp = Blueprint("content", __name__, url_prefix="/api")


def listing(model, search_cols, filters=()):
    q = model.query
    s = request.args.get("q", "").strip()
    if s:
        q = q.filter(like_any(model, search_cols, s))
    for f in filters:
        v = request.args.get(f, "").strip()
        if v:
            q = q.filter(getattr(model, f).ilike(f"%{v}%"))
    return q.order_by(model.id)


@bp.get("/government-jobs")
def gov_jobs():
    q = listing(GovernmentJob, ["title", "department", "eligibility", "education", "selection_process"], ["category"])
    return jsonify(paginate(q, default_per_page=20))


@bp.get("/government-jobs/<int:job_id>")
def gov_job(job_id):
    return jsonify(GovernmentJob.query.get_or_404(job_id, description="Job not found").to_dict())


@bp.get("/exams")
def exams():
    q = listing(EntranceExam, ["name", "conducting_body", "for_courses"], ["level"])
    return jsonify(paginate(q, default_per_page=20))


@bp.get("/colleges")
def colleges():
    q = listing(College, ["name", "city", "state", "courses"], ["state", "type", "city"])
    return jsonify(paginate(q, default_per_page=20))


@bp.get("/scholarships")
def scholarships():
    q = listing(Scholarship, ["name", "provider", "eligibility"], ["level"])
    return jsonify(paginate(q, default_per_page=20))


@bp.get("/stats")
def stats():
    return jsonify(careers=Career.query.filter_by(is_published=True).count(),
                   government_jobs=GovernmentJob.query.count(), exams=EntranceExam.query.count(),
                   colleges=College.query.count(), scholarships=Scholarship.query.count())


@bp.post("/contact")
def contact():
    d = request.get_json(silent=True) or {}
    name, email, msg = (d.get("name") or "").strip(), (d.get("email") or "").strip(), (d.get("message") or "").strip()
    if len(name) < 2 or not EMAIL_RE.match(email) or len(msg) < 5:
        return jsonify(error="Please enter your name, a valid email and a message."), 400
    db.session.add(ContactMessage(name=name[:100], email=email[:150], message=msg[:3000]))
    db.session.commit()
    return jsonify(message="Thanks! We received your message."), 201
