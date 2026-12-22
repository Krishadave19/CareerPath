from flask import Blueprint, request, jsonify
from ..models import Career, CareerCategory
from ..utils.query import paginate, like_any

bp = Blueprint("careers", __name__, url_prefix="/api/careers")
SEARCH = ["title", "description", "required_qualification", "required_subjects",
          "entrance_exams", "skills", "tags", "job_roles", "higher_education"]


def build_query(level=None):
    a = request.args
    q = Career.query.filter_by(is_published=True)
    if a.get("q"):
        q = q.filter(like_any(Career, SEARCH, a["q"].strip()))
    if a.get("category"):
        q = q.join(CareerCategory).filter(CareerCategory.slug == a["category"])
    lvl = level or a.get("level")
    if lvl:
        q = q.filter(Career.level == lvl)
    if a.get("stream"):
        q = q.filter(Career.stream.in_([a["stream"], "any"]))
    if a.get("duration"):
        q = q.filter(Career.duration.ilike(f"%{a['duration']}%"))
    if a.get("exam"):
        q = q.filter(Career.entrance_exams.ilike(f"%{a['exam']}%"))
    return q.order_by(Career.title)


def ser(c):
    d = c.to_dict()
    d["category"] = c.category.name if c.category else None
    d["category_slug"] = c.category.slug if c.category else None
    return d


@bp.get("")
def list_careers():
    return jsonify(paginate(build_query(), ser))


@bp.get("/categories")
def categories():
    return jsonify([c.to_dict() for c in CareerCategory.query.order_by(CareerCategory.name)])


@bp.get("/after-10th")
def after_10th():
    return jsonify(paginate(build_query("after_10th"), ser))


@bp.get("/after-12th")
def after_12th():
    return jsonify(paginate(build_query("after_12th"), ser))


@bp.get("/<int:career_id>")
def get_career(career_id):
    c = Career.query.filter_by(id=career_id, is_published=True).first_or_404(description="Career not found")
    d = ser(c)
    d["eligibility"] = [e.to_dict() for e in c.eligibility]
    return jsonify(d)
