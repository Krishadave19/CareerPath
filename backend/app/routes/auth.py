import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from ..extensions import db
from ..models import User, StudentProfile

bp = Blueprint("auth", __name__, url_prefix="/api/auth")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def make_token(user):
    return create_access_token(identity=str(user.id), additional_claims={"role": user.role})


@bp.post("/register")
def register():
    d = request.get_json(silent=True) or {}
    name = (d.get("name") or "").strip()
    email = (d.get("email") or "").strip().lower()
    pw = d.get("password") or ""
    errors = {}
    if len(name) < 2:
        errors["name"] = "Enter your name (at least 2 characters)."
    if not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    if len(pw) < 8:
        errors["password"] = "Password must be at least 8 characters."
    if errors:
        return jsonify(error="Please fix the highlighted fields.", details=errors), 400
    if User.query.filter_by(email=email).first():
        return jsonify(error="This email is already registered."), 409
    user = User(name=name, email=email, role="student")  # role is never taken from the client
    user.set_password(pw)
    db.session.add(user)
    db.session.flush()
    db.session.add(StudentProfile(user_id=user.id, education_level=d.get("education_level"), stream=d.get("stream")))
    db.session.commit()
    return jsonify(token=make_token(user), user=user.full()), 201


@bp.post("/login")
def login():
    d = request.get_json(silent=True) or {}
    user = User.query.filter_by(email=(d.get("email") or "").strip().lower()).first()
    if not user or not user.is_active or not user.check_password(d.get("password") or ""):
        return jsonify(error="Incorrect email or password."), 401
    return jsonify(token=make_token(user), user=user.full())
