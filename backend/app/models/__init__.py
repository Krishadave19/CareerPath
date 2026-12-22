from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from ..extensions import db


class Base(db.Model):
    __abstract__ = True
    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self, exclude=()):
        out = {}
        for c in self.__table__.columns:
            if c.name in exclude:
                continue
            v = getattr(self, c.name)
            out[c.name] = v.isoformat() if isinstance(v, datetime) else v
        return out


class User(Base):
    __tablename__ = "users"
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="student")  # student | admin
    is_active = db.Column(db.Boolean, default=True)
    profile = db.relationship("StudentProfile", backref="user", uselist=False, cascade="all, delete-orphan")

    def set_password(self, pw):
        self.password_hash = generate_password_hash(pw)

    def check_password(self, pw):
        return check_password_hash(self.password_hash, pw)

    def to_dict(self, exclude=()):
        return super().to_dict(exclude=("password_hash",) + tuple(exclude))

    def full(self):
        d = self.to_dict()
        d["profile"] = self.profile.to_dict() if self.profile else {}
        return d


class StudentProfile(Base):
    __tablename__ = "student_profiles"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    education_level = db.Column(db.String(30))
    stream = db.Column(db.String(30))
    subjects = db.Column(db.String(300))
    interests = db.Column(db.String(300))
    skills = db.Column(db.String(300))
    location = db.Column(db.String(100))
    budget = db.Column(db.String(30))
    goals = db.Column(db.String(500))
    phone = db.Column(db.String(20))


class AdminUser(Base):
    __tablename__ = "admin_users"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    permissions = db.Column(db.String(300), default="all")


class CareerCategory(Base):
    __tablename__ = "career_categories"
    name = db.Column(db.String(100), nullable=False, unique=True)
    slug = db.Column(db.String(120), nullable=False, unique=True, index=True)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))


class Career(Base):
    __tablename__ = "careers"
    category_id = db.Column(db.Integer, db.ForeignKey("career_categories.id"), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False, index=True)
    slug = db.Column(db.String(220), nullable=False, unique=True)
    level = db.Column(db.String(20), nullable=False, index=True)    # after_10th | after_12th
    stream = db.Column(db.String(20), nullable=False, default="any", index=True)  # science|commerce|arts|any
    description = db.Column(db.Text)
    required_qualification = db.Column(db.Text)
    required_subjects = db.Column(db.Text)
    entrance_exams = db.Column(db.Text)
    duration = db.Column(db.String(120))
    skills = db.Column(db.Text)
    opportunities = db.Column(db.Text)
    job_roles = db.Column(db.Text)
    salary_info = db.Column(db.Text)
    higher_education = db.Column(db.Text)
    official_url = db.Column(db.String(500))
    tags = db.Column(db.String(300))
    is_published = db.Column(db.Boolean, default=True)
    category = db.relationship("CareerCategory", backref="careers")


class CareerEligibility(Base):
    __tablename__ = "career_eligibility"
    career_id = db.Column(db.Integer, db.ForeignKey("careers.id", ondelete="CASCADE"), nullable=False, index=True)
    criterion = db.Column(db.String(120), nullable=False)
    detail = db.Column(db.Text, nullable=False)
    source_url = db.Column(db.String(500))
    notification_year = db.Column(db.Integer)
    career = db.relationship("Career", backref=db.backref("eligibility", cascade="all, delete-orphan"))


class GovernmentJob(Base):
    __tablename__ = "government_jobs"
    title = db.Column(db.String(200), nullable=False, index=True)
    category = db.Column(db.String(50), nullable=False, index=True)  # Defence | Civil Services | Other
    department = db.Column(db.String(150))
    is_military = db.Column(db.Boolean, default=False)
    eligibility = db.Column(db.Text)
    education = db.Column(db.Text)
    age_limit = db.Column(db.Text)
    physical_requirements = db.Column(db.Text)
    selection_process = db.Column(db.Text)
    exam_pattern = db.Column(db.Text)
    syllabus = db.Column(db.Text)
    application_info = db.Column(db.Text)
    official_url = db.Column(db.String(500))
    notification_year = db.Column(db.Integer)
    status_note = db.Column(db.Text)


class EntranceExam(Base):
    __tablename__ = "entrance_exams"
    name = db.Column(db.String(150), nullable=False, index=True)
    conducting_body = db.Column(db.String(150))
    for_courses = db.Column(db.Text)
    level = db.Column(db.String(50))
    eligibility = db.Column(db.Text)
    pattern = db.Column(db.Text)
    official_url = db.Column(db.String(500))
    status_note = db.Column(db.Text)


class College(Base):
    __tablename__ = "colleges"
    name = db.Column(db.String(200), nullable=False, index=True)
    city = db.Column(db.String(100))
    state = db.Column(db.String(100), index=True)
    type = db.Column(db.String(60))
    courses = db.Column(db.Text)
    approvals_note = db.Column(db.Text)
    official_url = db.Column(db.String(500))


class Scholarship(Base):
    __tablename__ = "scholarships"
    name = db.Column(db.String(200), nullable=False, index=True)
    provider = db.Column(db.String(150))
    level = db.Column(db.String(60))
    eligibility = db.Column(db.Text)
    benefit = db.Column(db.Text)
    deadline_note = db.Column(db.Text)
    official_url = db.Column(db.String(500))


class SavedCareer(Base):
    __tablename__ = "saved_careers"
    __table_args__ = (db.UniqueConstraint("user_id", "career_id", name="uq_user_career"),)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    career_id = db.Column(db.Integer, db.ForeignKey("careers.id", ondelete="CASCADE"), nullable=False)
    career = db.relationship("Career")


class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    input_json = db.Column(db.Text)
    result_json = db.Column(db.Text)


class Notification(Base):
    __tablename__ = "notifications"
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)  # NULL = announcement for everyone
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    kind = db.Column(db.String(30), default="announcement")
    is_read = db.Column(db.Boolean, default=False)


class ContactMessage(Base):
    __tablename__ = "contact_messages"
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text, nullable=False)
