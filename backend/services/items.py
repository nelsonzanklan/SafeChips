from backend.db import db, now
from backend.payloads import item_payload
from backend.scoring import refresh_item_score
from backend.services.current_user import get_current_user_id
from backend.utils import slugify
import json


def _overview_json(data):
    raw = data.get("overview_data")
    if isinstance(raw, str) and raw.strip():
        return raw.strip()
    if isinstance(raw, dict):
        return json.dumps(raw)
    return "{}"

def list_items(kind=None, query=None, mine=False, user_id=None):
    user_id = user_id if user_id is not None else get_current_user_id()
    sql = "SELECT * FROM items"
    params = []
    where = []
    if not mine:
        where.append("(publish_status = 'published' OR publish_status IS NULL)")
    else:
        where.append("creator_id = ?")
        params.append(user_id or 0)
    if kind in ("idea", "need"):
        where.append("kind = ?")
        params.append(kind)
    if query:
        where.append(
            "(title LIKE ? OR summary LIKE ? OR category LIKE ? OR target LIKE ? OR problem LIKE ?)"
        )
        like = f"%{query}%"
        params.extend([like, like, like, like, like])
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += " ORDER BY score DESC, updated_at DESC"

    with db() as conn:
        return [item_payload(conn, row, include_detail=True) for row in conn.execute(sql, params).fetchall()]

def find_item(item_id):
    with db() as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, row, True) if row else None


def create_item(data):
    publish_status = (data.get("publish_status") or "draft").strip()
    if publish_status not in ("draft", "published"):
        publish_status = "draft"

    if publish_status == "draft":
        if not data.get("title", "").strip():
            return None, "Missing fields: title"
    else:
        required = ["kind", "title", "summary", "target", "problem"]
        missing = [name for name in required if not data.get(name, "").strip()]
        if missing:
            return None, f"Missing fields: {', '.join(missing)}"

    if data.get("kind") not in ("idea", "need"):
        return None, "kind must be idea or need"

    creator_id = get_current_user_id()
    if not creator_id:
        return None, "Authentification requise"

    title = data["title"].strip()
    slug = slugify(title)
    with db() as conn:
        taken = conn.execute(
            "SELECT COUNT(*) AS c FROM items WHERE slug LIKE ?",
            (slug + "%",),
        ).fetchone()["c"]
        if taken:
            slug = f"{slug}-{taken + 1}"

        created = now()
        cursor = conn.execute(
            """
            INSERT INTO items (
                kind, slug, title, summary, target, problem, solution, category, status,
                price_hint, looking_for, creator_id, score, overview_data, image_url, publish_status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data["kind"],
                slug,
                title,
                data.get("summary", "").strip() or title,
                data.get("target", "").strip(),
                data.get("problem", "").strip(),
                data.get("solution", "").strip(),
                data.get("category", "General").strip() or "General",
                "validation" if data["kind"] == "idea" else "open",
                data.get("price_hint", "").strip(),
                data.get("looking_for", "").strip(),
                creator_id,
                36,
                _overview_json(data),
                data.get("image_url", "").strip(),
                publish_status,
                created,
                created,
            ),
        )
        return item_payload(
            conn,
            conn.execute("SELECT * FROM items WHERE id = ?", (cursor.lastrowid,)).fetchone(),
            True,
        ), None


def add_signal(item_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    allowed = {"problem", "test", "pay", "interview", "cobuild", "intro", "doubt"}
    signal_type = data.get("type", "").strip()
    if signal_type not in allowed:
        return None, "Invalid signal type"

    note = data.get("note", "").strip()
    price = data.get("price", "").strip()
    created = now()

    if signal_type == "doubt":
        strength = 2
        if len(note) < 12:
            return None, "Le challenge doit être plus détaillé (12 caractères min.)"
    else:
        stance = data.get("stance", "").strip().lower()
        if stance == "no":
            strength = 1
        elif stance == "yes":
            strength = 3
        else:
            strength = int(data.get("strength", 3) or 3)
            strength = max(1, min(3, strength))

    with db() as conn:
        if not conn.execute("SELECT id FROM items WHERE id = ?", (item_id,)).fetchone():
            return None, "Item not found"

        existing = conn.execute(
            "SELECT id FROM signals WHERE item_id = ? AND user_id = ? AND type = ?",
            (item_id, user_id, signal_type),
        ).fetchone()

        if existing:
            conn.execute(
                """
                UPDATE signals
                SET strength = ?, note = ?, price = ?, created_at = ?
                WHERE id = ?
                """,
                (strength, note, price, created, existing["id"]),
            )
        else:
            conn.execute(
                """
                INSERT INTO signals (item_id, user_id, type, strength, note, price, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (item_id, user_id, signal_type, strength, note, price, created),
            )

        refresh_item_score(conn, item_id)
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, row, True), None


def add_comment(item_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    body = data.get("body", "").strip()
    if len(body) < 4:
        return None, "Comment is too short"
    mode = data.get("mode", "discussion").strip()
    if mode not in {"challenge", "risk", "advice", "question", "proof", "discussion"}:
        mode = "discussion"
    parent_raw = data.get("parent_id")
    parent_id = None
    if parent_raw not in (None, "", "null", "undefined"):
        parent_id = int(parent_raw)
    section_key = (data.get("section_key") or "").strip()
    with db() as conn:
        if not conn.execute("SELECT id FROM items WHERE id = ?", (item_id,)).fetchone():
            return None, "Item not found"
        if parent_id:
            parent = conn.execute(
                "SELECT id, item_id, section_key FROM comments WHERE id = ?",
                (parent_id,),
            ).fetchone()
            if not parent or parent["item_id"] != item_id:
                return None, "Parent comment not found"
            if (parent["section_key"] or "") != section_key:
                return None, "Reply must stay in the same section"
        conn.execute(
            """
            INSERT INTO comments (item_id, user_id, mode, body, parent_id, section_key, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (item_id, user_id, mode, body, parent_id, section_key, now()),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, row, True), None


def toggle_comment_vote(comment_id):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    with db() as conn:
        comment = conn.execute("SELECT id FROM comments WHERE id = ?", (comment_id,)).fetchone()
        if not comment:
            return None, "Comment not found"
        current = conn.execute(
            "SELECT 1 FROM comment_votes WHERE comment_id = ? AND user_id = ?",
            (comment_id, user_id),
        ).fetchone()
        if current:
            conn.execute(
                "DELETE FROM comment_votes WHERE comment_id = ? AND user_id = ?",
                (comment_id, user_id),
            )
        else:
            conn.execute(
                "INSERT INTO comment_votes (comment_id, user_id, created_at) VALUES (?, ?, ?)",
                (comment_id, user_id, now()),
            )
        item_id = conn.execute(
            "SELECT item_id FROM comments WHERE id = ?",
            (comment_id,),
        ).fetchone()["item_id"]
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, row, True), None


def set_item_publish_status(item_id, publish_status, user_id=None):
    user_id = user_id if user_id is not None else get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    if publish_status not in ("draft", "published"):
        return None, "Invalid publish_status"
    with db() as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if not row:
            return None, "Item not found"
        if row["creator_id"] != user_id:
            return None, "Forbidden"
        conn.execute(
            "UPDATE items SET publish_status = ?, updated_at = ? WHERE id = ?",
            (publish_status, now(), item_id),
        )
        updated = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, updated, True), None


def toggle_item_vote(item_id):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    with db() as conn:
        if not conn.execute("SELECT id FROM items WHERE id = ?", (item_id,)).fetchone():
            return None, "Project not found"
        current = conn.execute(
            "SELECT 1 FROM item_votes WHERE item_id = ? AND user_id = ?",
            (item_id, user_id),
        ).fetchone()
        if current:
            conn.execute(
                "DELETE FROM item_votes WHERE item_id = ? AND user_id = ?",
                (item_id, user_id),
            )
        else:
            conn.execute(
                "INSERT INTO item_votes (item_id, user_id, created_at) VALUES (?, ?, ?)",
                (item_id, user_id, now()),
            )
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, row, True), None


def update_stack(item_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    with db() as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if not row:
            return None, "Item not found"
        if row["creator_id"] != user_id:
            return None, "Only the project creator can update the stack"

        stack = data.get("stack")
        if not isinstance(stack, dict):
            return None, "Invalid stack payload"

        stack["updated_at"] = now()
        conn.execute(
            "UPDATE items SET stack_data = ?, updated_at = ? WHERE id = ?",
            (json.dumps(stack, ensure_ascii=False), now(), item_id),
        )
        updated = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, updated, True), None


def add_need_proposal(item_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    title = (data.get("title") or "").strip()
    approach = (data.get("approach") or "").strip()
    if len(title) < 4 or len(approach) < 12:
        return None, "Title and approach are required"

    pros = (data.get("pros") or "").strip()
    cons = (data.get("cons") or "").strip()

    with db() as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if not row:
            return None, "Item not found"
        if row["kind"] != "need":
            return None, "Proposals only apply to needs"

        try:
            payload = json.loads(row["need_solutions_data"] or "{}")
        except (json.JSONDecodeError, TypeError):
            payload = {}

        proposals = payload.get("proposals") or []
        user = conn.execute(
            "SELECT id, name, handle FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        proposal_id = f"p-{item_id}-{len(proposals) + 1}"
        proposals.append(
            {
                "id": proposal_id,
                "title": title,
                "approach": approach,
                "pros": pros,
                "cons": cons,
                "user_id": user_id,
                "author_name": user["name"] if user else "",
                "author_handle": user["handle"] if user else "",
                "created_at": now(),
            }
        )
        payload["proposals"] = proposals
        payload["updated_at"] = now()
        conn.execute(
            "UPDATE items SET need_solutions_data = ?, updated_at = ? WHERE id = ?",
            (json.dumps(payload, ensure_ascii=False), now(), item_id),
        )
        updated = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, updated, True), None


def update_audience(item_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    with db() as conn:
        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if not row:
            return None, "Item not found"
        if row["creator_id"] != user_id:
            return None, "Only the project creator can update the audience"

        audience = data.get("audience")
        if not isinstance(audience, dict):
            return None, "Invalid audience payload"

        audience["updated_at"] = now()
        conn.execute(
            "UPDATE items SET audience_data = ?, updated_at = ? WHERE id = ?",
            (json.dumps(audience, ensure_ascii=False), now(), item_id),
        )
        updated = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        return item_payload(conn, updated, True), None

