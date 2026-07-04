from backend.db import dict_row
from backend.services.current_user import get_current_user_id

def signal_counts(conn, item_id):
    rows = conn.execute(
        """
        SELECT type, strength, COUNT(*) AS count
        FROM signals
        WHERE item_id = ?
        GROUP BY type, strength
        """,
        (item_id,),
    ).fetchall()
    counts = {
        "problem": 0,
        "test": 0,
        "pay": 0,
        "interview": 0,
        "cobuild": 0,
        "intro": 0,
        "doubt": 0,
    }
    for row in rows:
        signal_type = row["type"]
        if signal_type not in counts:
            continue
        # Les stats agrégées comptent les « oui » (strength >= 2)
        if row["strength"] >= 2:
            counts[signal_type] += row["count"]
    return counts


def top_objection(conn, item_id):
    row = conn.execute(
        """
        SELECT body
        FROM comments
        WHERE item_id = ? AND mode IN ('risk', 'challenge')
        ORDER BY created_at DESC
        LIMIT 1
        """,
        (item_id,),
    ).fetchone()
    return row["body"] if row else ""


def item_vote_count(conn, item_id):
    return conn.execute(
        "SELECT COUNT(*) AS c FROM item_votes WHERE item_id = ?",
        (item_id,),
    ).fetchone()["c"]


def comment_count(conn, item_id):
    return conn.execute(
        "SELECT COUNT(*) AS c FROM comments WHERE item_id = ?",
        (item_id,),
    ).fetchone()["c"]


def comment_upvote_count(conn, comment_id):
    return conn.execute(
        "SELECT COUNT(*) AS c FROM comment_votes WHERE comment_id = ?",
        (comment_id,),
    ).fetchone()["c"]


def has_comment_vote(conn, comment_id, user_id=None):
    user_id = user_id if user_id is not None else get_current_user_id()
    if not user_id:
        return False
    return (
        conn.execute(
            "SELECT 1 FROM comment_votes WHERE comment_id = ? AND user_id = ?",
            (comment_id, user_id),
        ).fetchone()
        is not None
    )


def has_item_vote(conn, item_id, user_id=None):
    user_id = user_id if user_id is not None else get_current_user_id()
    if not user_id:
        return False
    return (
        conn.execute(
            "SELECT 1 FROM item_votes WHERE item_id = ? AND user_id = ?",
            (item_id, user_id),
        ).fetchone()
        is not None
    )


def follower_count(conn, user_id):
    return conn.execute(
        "SELECT COUNT(*) AS c FROM follows WHERE following_id = ?",
        (user_id,),
    ).fetchone()["c"]


def following_count(conn, user_id):
    return conn.execute(
        "SELECT COUNT(*) AS c FROM follows WHERE follower_id = ?",
        (user_id,),
    ).fetchone()["c"]


def is_following(conn, user_id, follower_id=None):
    follower_id = follower_id if follower_id is not None else get_current_user_id()
    if not follower_id:
        return False
    return (
        conn.execute(
            "SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?",
            (follower_id, user_id),
        ).fetchone()
        is not None
    )


def public_user_payload(conn, row):
    user = dict_row(row)
    if not user:
        return None
    user["followers"] = follower_count(conn, user["id"])
    user["following"] = following_count(conn, user["id"])
    user["is_following"] = is_following(conn, user["id"])
    return user
