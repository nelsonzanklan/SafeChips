from backend.db import db, dict_row
from backend.payloads import public_user_payload
from backend.services.current_user import get_current_user_id

def user_payload(user_id=None):
    uid = user_id if user_id is not None else get_current_user_id()
    if not uid:
        return None
    with db() as conn:
        return public_user_payload(
            conn,
            conn.execute(
                """
                SELECT id, name, handle, role, chips, email, headline, bio, location, website, avatar, created_at
                FROM users
                WHERE id = ?
                """,
                (uid,),
            ).fetchone(),
        )


def stats_payload():
    with db() as conn:
        row = conn.execute(
            """
            SELECT
                COUNT(*) AS total,
                SUM(kind = 'idea') AS ideas,
                SUM(kind = 'need') AS needs,
                COALESCE((SELECT COUNT(*) FROM signals), 0) AS signals,
                COALESCE((SELECT COUNT(*) FROM comments), 0) AS challenges,
                COALESCE((SELECT COUNT(*) FROM posts), 0) AS posts,
                COALESCE((SELECT COUNT(*) FROM item_votes), 0) AS project_votes,
                COALESCE((SELECT COUNT(*) FROM follows), 0) AS follows,
                COALESCE((SELECT COUNT(*) FROM messages), 0) AS messages
            FROM items
            """
        ).fetchone()
        return dict_row(row)


def topup_chips(data):
    uid = get_current_user_id()
    if not uid:
        return None, "Authentification requise"
    try:
        amount = int(data.get("amount", 100))
    except (TypeError, ValueError):
        return None, "Invalid amount"
    amount = max(10, min(1000, amount))
    with db() as conn:
        conn.execute("UPDATE users SET chips = chips + ? WHERE id = ?", (amount, uid))
        conn.commit()
    return user_payload(uid), None

