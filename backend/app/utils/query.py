import re
from flask import request
from sqlalchemy import or_


def paginate(query, serializer=lambda x: x.to_dict(), default_per_page=12):
    page = max(request.args.get("page", 1, type=int), 1)
    per_page = min(max(request.args.get("per_page", default_per_page, type=int), 1), 100)
    p = query.paginate(page=page, per_page=per_page, error_out=False)
    return {"items": [serializer(i) for i in p.items], "total": p.total, "page": page, "pages": p.pages}


def like_any(model, cols, term):
    return or_(*[getattr(model, c).ilike(f"%{term}%") for c in cols])


def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
