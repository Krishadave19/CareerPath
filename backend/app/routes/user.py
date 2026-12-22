from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_
from ..extensions import db
from ..models import User, StudentProfile, SavedCareer, Career, Notification

bp = Blueprint("user", __name__, url_prefix="/api")
PROFILE_FIELDS = ["education_level", "stream", "subjects", "interests", "skills", "location", "budget", "goals", "phone"]


def me():
    return User.query.get_or_404(int(get_jwt_identity()))


@bp.get("/user/profile")
@jwt_required()
def get_profile():
    return jsonify(me().full())


@bp.put("/user/profile")
@jwt_required()
def update_profile():
    u = me()
    d = request.get_json(silent=True) or {}
    if "name" in d:
        name = (d["name"] or "").strip()
        if len(name) < 2:
            return jsonify(error="Name must be at least 2 characters."), 400
        u.name = name[:100]
    if not u.profile:
        u.profile = StudentProfile(user_id=u.id)
    for f in PROFILE_FIELDS:
        if f in d:
            v = d[f]
            setattr(u.profile, f, (str(v).strip()[:500] or None) if v is not None else None)
    db.session.commit()
    return jsonify(u.full())


@bp.post("/saved-careers")
@jwt_required()
def save_career():
    uid = int(get_jwt_identity())
    cid = (request.get_json(silent=True) or {}).get("career_id")
    if not isinstance(cid, int) or not Career.query.get(cid):
        return jsonify(error="Career not found."), 404
    if SavedCareer.query.filter_by(user_id=uid, career_id=cid).first():
        return jsonify(error="Already saved."), 409
    s = SavedCareer(user_id=uid, career_id=cid)
    db.session.add(s)
    db.session.commit()
    return jsonify(s.to_dict()), 201


@bp.get("/saved-careers")
@jwt_required()
def list_saved():
    rows = SavedCareer.query.filter_by(user_id=int(get_jwt_identity())).order_by(SavedCareer.id.desc()).all()
    return jsonify([{
        **r.to_dict(),
        "career": {
            "id": r.career.id,
            "title": r.career.title,
            "duration": r.career.duration,
            "level": r.career.level,
            "stream": r.career.stream,
            "category": r.career.category.name if r.career.category else None,
            "category_slug": r.career.category.slug if r.career.category else None,
        },
    } for r in rows])


@bp.delete("/saved-careers/<int:saved_id>")
@jwt_required()
def delete_saved(saved_id):
    s = SavedCareer.query.filter_by(id=saved_id, user_id=int(get_jwt_identity())).first_or_404(description="Not found")
    db.session.delete(s)
    db.session.commit()
    return jsonify(message="Removed")


@bp.get("/notifications")
@jwt_required()
def notifications():
    uid = int(get_jwt_identity())
    rows = Notification.query.filter(or_(Notification.user_id == uid, Notification.user_id.is_(None))) \
        .order_by(Notification.id.desc()).limit(20).all()
    return jsonify([r.to_dict() for r in rows])
