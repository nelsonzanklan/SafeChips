from backend.db import db, now
from backend.payloads import post_payload
from backend.services.current_user import get_current_user_id

def list_posts(filter_name="home", query=None):
    sql = """
        SELECT posts.*
        FROM posts
        JOIN users ON users.id = posts.user_id
        LEFT JOIN items ON items.id = posts.item_id
    """
    params = []
    where = []
    if filter_name == "following":
        where.append(
            """
            posts.user_id IN (
                SELECT following_id FROM follows WHERE follower_id = ?
            )
            """
        )
        params.append(get_current_user_id() or 0)
    elif filter_name == "projects":
        where.append("posts.item_id IS NOT NULL")
    elif filter_name == "news":
        where.append("posts.kind = 'news'")
    elif filter_name == "challenge":
        where.append("posts.kind IN ('challenge', 'question', 'build')")
    elif filter_name == "questions":
        where.append("posts.kind = 'question'")
    if query:
        where.append(
            """
            (posts.body LIKE ? OR users.name LIKE ? OR users.handle LIKE ?
             OR items.title LIKE ? OR items.summary LIKE ?)
            """
        )
        like = f"%{query}%"
        params.extend([like, like, like, like, like])
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += " ORDER BY posts.created_at DESC, posts.id DESC"
    with db() as conn:
        return [post_payload(conn, row) for row in conn.execute(sql, params).fetchall()]
def create_post(data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    body = data.get("body", "").strip()
    if len(body) < 4:
        return None, "Post is too short"
    kind = data.get("kind", "update").strip()
    if kind not in {"update", "build", "launch", "question", "need"}:
        kind = "update"
    item_id = data.get("item_id") or None
    if item_id in ("", "none", "null"):
        item_id = None
    with db() as conn:
        if item_id:
            item_id = int(item_id)
            if not conn.execute("SELECT id FROM items WHERE id = ?", (item_id,)).fetchone():
                return None, "Project not found"
        created = now()
        cursor = conn.execute(
            """
            INSERT INTO posts (user_id, item_id, kind, body, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (user_id, item_id, kind, body, created, created),
        )
        row = conn.execute("SELECT * FROM posts WHERE id = ?", (cursor.lastrowid,)).fetchone()
        return post_payload(conn, row), None


def vote_post(post_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    value = int(data.get("value", 1))
    if value not in (-1, 1):
        return None, "Invalid vote"
    with db() as conn:
        if not conn.execute("SELECT id FROM posts WHERE id = ?", (post_id,)).fetchone():
            return None, "Post not found"
        current = conn.execute(
            "SELECT value FROM post_votes WHERE post_id = ? AND user_id = ?",
            (post_id, user_id),
        ).fetchone()
        if current and current["value"] == value:
            conn.execute(
                "DELETE FROM post_votes WHERE post_id = ? AND user_id = ?",
                (post_id, user_id),
            )
        else:
            conn.execute(
                """
                INSERT INTO post_votes (post_id, user_id, value, created_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(post_id, user_id) DO UPDATE SET
                    value = excluded.value,
                    created_at = excluded.created_at
                """,
                (post_id, user_id, value, now()),
            )
        row = conn.execute("SELECT * FROM posts WHERE id = ?", (post_id,)).fetchone()
        return post_payload(conn, row), None


def add_post_reply(post_id, data):
    user_id = get_current_user_id()
    if not user_id:
        return None, "Authentification requise"
    body = data.get("body", "").strip()
    if len(body) < 2:
        return None, "Reply is too short"
    with db() as conn:
        if not conn.execute("SELECT id FROM posts WHERE id = ?", (post_id,)).fetchone():
            return None, "Post not found"
        conn.execute(
            """
            INSERT INTO post_replies (post_id, user_id, body, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (post_id, user_id, body, now()),
        )
        row = conn.execute("SELECT * FROM posts WHERE id = ?", (post_id,)).fetchone()
        return post_payload(conn, row), None


