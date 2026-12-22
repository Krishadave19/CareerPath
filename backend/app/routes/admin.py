from flask import Blueprint, request, jsonify, abort
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from ..extensions import db
from ..models import (User, Career, CareerCategory, GovernmentJob, EntranceExam, College, Scholarship,
                      Notification, ContactMessage, SavedCareer, AIRecommendation)
from ..utils.security import admin_required
from ..utils.query import paginate, like_any, slugify

bp = Blueprint("admin", __name__, url_prefix="/api/admin")
RES = {"careers": Career, "categories": CareerCategory, "government-jobs": GovernmentJob, "exams": EntranceExam,
       "colleges": College, "scholarships": Scholarship, "announcements": Notification}
SKIP = {"id", "created_at", "updated_at"}


def model_for(res):
    m = RES.get(res)
    if not m:
        abort(404, "Unknown resource")
    return m


def columns(model):
    return [c for c in model.__table__.columns if c.name not in SKIP]


def clean(model, data, creating):
    out, missing = {}, []
    for c in columns(model):
        if c.name in data:
            v = data[c.name]
            if isinstance(v, str):
                v = v.strip()
            if v == "":
                if c.nullable:
                    out[c.name] = None
                elif not creating:
                    continue
            else:
                out[c.name] = v
        if creating and c.name not in out and not c.nullable and c.default is None and c.server_default is None:
            missing.append(c.name)
    return out, missing


@bp.get("/dashboard")
@admin_required
def dashboard():
    return jsonify(students=User.query.filter_by(role="student").count(), careers=Career.query.count(),
                   government_jobs=GovernmentJob.query.count(), exams=EntranceExam.query.count(),
                   colleges=College.query.count(), scholarships=Scholarship.query.count(),
                   saved_careers=SavedCareer.query.count(), ai_requests=AIRecommendation.query.count(),
                   contact_messages=ContactMessage.query.count())


@bp.get("/students")
@admin_required
def students():
    q = User.query.filter_by(role="student")
    s = request.args.get("q", "").strip()
    if s:
        q = q.filter(like_any(User, ["name", "email"], s))
    return jsonify(paginate(q.order_by(User.id.desc()), lambda u: u.full(), 20))


@bp.get("/<res>/schema")
@admin_required
def schema(res):
    out = []
    for c in columns(model_for(res)):
        t = c.type.__class__.__name__
        out.append({"name": c.name, "type": "number" if t == "Integer" else "bool" if t == "Boolean" else "text",
                    "required": not c.nullable and c.default is None})
    return jsonify(out)


@bp.get("/<res>")
@admin_required
def list_items(res):
    m = model_for(res)
    return jsonify(paginate(m.query.order_by(m.id.desc()), default_per_page=20))


@bp.post("/<res>")
@admin_required
def create_item(res):
    m = model_for(res)
    data = request.get_json(silent=True) or {}
    if hasattr(m, "slug") and not data.get("slug"):
        data["slug"] = slugify(data.get("title") or data.get("name"))
    values, missing = clean(m, data, True)
    if missing:
        return jsonify(error="Missing required fields.", details={k: "Required" for k in missing}), 400
    try:
        item = m(**values)
        db.session.add(item)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(error="Duplicate value or invalid reference (check slug/name/category_id)."), 409
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="Invalid data."), 400
    return jsonify(item.to_dict()), 201


@bp.put("/<res>/<int:item_id>")
@admin_required
def update_item(res, item_id):
    m = model_for(res)
    item = m.query.get_or_404(item_id, description="Not found")
    values, _ = clean(m, request.get_json(silent=True) or {}, False)
    try:
        for k, v in values.items():
            setattr(item, k, v)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(error="Duplicate value or invalid reference."), 409
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="Invalid data."), 400
    return jsonify(item.to_dict())


@bp.delete("/<res>/<int:item_id>")
@admin_required
def delete_item(res, item_id):
    item = model_for(res).query.get_or_404(item_id, description="Not found")
    try:
        db.session.delete(item)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(error="Cannot delete: other records depend on this item."), 409
    return jsonify(message="Deleted")
