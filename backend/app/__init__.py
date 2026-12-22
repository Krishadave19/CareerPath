from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException
from config import Config
from .extensions import db, jwt, cors


def create_app(config=Config):
    app = Flask(__name__)
    app.config.from_object(config)
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    from .routes import auth, careers, content, user, ai, admin
    for module in (auth, careers, content, user, ai, admin):
        app.register_blueprint(module.bp)

    @app.get("/api/health")
    def health():
        return jsonify(status="ok")

    @app.errorhandler(HTTPException)
    def http_error(e):
        return jsonify(error=e.description), e.code

    @app.errorhandler(Exception)
    def server_error(e):
        app.logger.exception(e)
        db.session.rollback()
        return jsonify(error="Internal server error"), 500

    @jwt.unauthorized_loader
    def missing(reason):
        return jsonify(error="Login required"), 401

    @jwt.invalid_token_loader
    def invalid(reason):
        return jsonify(error="Invalid token"), 401

    @jwt.expired_token_loader
    def expired(header, payload):
        return jsonify(error="Session expired. Please log in again."), 401

    with app.app_context():
        from . import models  # noqa: F401
        db.create_all()
    return app
