import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity, jwt_required
from ..extensions import db
from ..models import AIRecommendation
from ..services.ai_service import recommend

bp = Blueprint("ai", __name__, url_prefix="/api/ai")
ALLOWED = ["education_level", "stream", "subjects", "favourite_subjects", "interests", "skills", "hobbies",
           "work_environment", "budget", "location", "goals"]


@bp.post("/recommendations")
def recommendations():
    verify_jwt_in_request(optional=True)
    uid = get_jwt_identity()
    raw = request.get_json(silent=True) or {}
    data = {k: str(raw.get(k) or "").strip()[:300] for k in ALLOWED}
    if data["education_level"] not in ("10th", "12th", "diploma", "graduate", "postgraduate"):
        return jsonify(error="Choose your education level."), 400
    result = recommend(data)
    if uid:
        db.session.add(AIRecommendation(user_id=int(uid), input_json=json.dumps(data), result_json=json.dumps(result)))
        db.session.commit()
    return jsonify(result)


@bp.get("/history")
@jwt_required()
def history():
    rows = AIRecommendation.query.filter_by(user_id=int(get_jwt_identity())).order_by(AIRecommendation.id.desc()).limit(10).all()
    return jsonify([{"id": r.id, "created_at": r.created_at.isoformat(), "input": json.loads(r.input_json),
                     "result": json.loads(r.result_json)} for r in rows])
