from backend.db import dict_row
import json
from backend.services.current_user import get_current_user_id
from backend.queries import (
    comment_count,
    follower_count,
    following_count,
    has_item_vote,
    is_following,
    item_vote_count,
    signal_counts,
    top_objection,
)
from backend.utils import short_excerpt
from challenge_engine import normalize_report_row


def parse_overview_data(raw):
    if not raw:
        return {}
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return {}


def parse_stack_data(raw):
    if not raw:
        return {}
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return {}


def parse_audience_data(raw):
    if not raw:
        return {}
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return {}


def parse_need_solutions_data(raw):
    if not raw:
        return {}
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return {}


def public_user_payload(conn, row):
    user = dict_row(row)
    if not user:
        return None
    user["followers"] = follower_count(conn, user["id"])
    user["following"] = following_count(conn, user["id"])
    user["is_following"] = is_following(conn, user["id"])
    return user


def item_payload(conn, row, include_detail=False):
    item = dict_row(row)
    item["overview"] = parse_overview_data(item.pop("overview_data", "{}"))
    item["stack"] = parse_stack_data(item.pop("stack_data", "{}"))
    item["audience"] = parse_audience_data(item.pop("audience_data", "{}"))
    item["need_solutions"] = parse_need_solutions_data(item.pop("need_solutions_data", "{}"))
    item["signals"] = signal_counts(conn, item["id"])
    item["top_objection"] = top_objection(conn, item["id"])
    item["project_votes"] = item_vote_count(conn, item["id"])
    item["comment_count"] = comment_count(conn, item["id"])
    item["has_voted"] = has_item_vote(conn, item["id"])
    item["creator"] = public_user_payload(
        conn,
        conn.execute(
            """
            SELECT id, name, handle, role, headline, bio, location, website, avatar
            FROM users
            WHERE id = ?
            """,
            (item["creator_id"],),
        ).fetchone(),
    )

    if include_detail:
        viewer_id = get_current_user_id() or 0
        item["comments"] = []
        for row in conn.execute(
            """
            SELECT comments.*, users.name, users.handle, users.avatar, users.role,
                (SELECT COUNT(*) FROM comment_votes WHERE comment_id = comments.id) AS upvotes,
                EXISTS(
                    SELECT 1 FROM comment_votes
                    WHERE comment_id = comments.id AND user_id = ?
                ) AS has_voted
            FROM comments
            JOIN users ON users.id = comments.user_id
            WHERE item_id = ?
            ORDER BY comments.created_at ASC
            """,
            (viewer_id, item["id"]),
        ).fetchall():
            comment = dict_row(row)
            comment["upvotes"] = row["upvotes"] or 0
            comment["has_voted"] = bool(row["has_voted"])
            comment["user"] = {
                "id": comment["user_id"],
                "name": comment.get("name"),
                "handle": comment.get("handle"),
                "avatar": comment.get("avatar"),
                "role": comment.get("role"),
            }
            item["comments"].append(comment)
        item["reports"] = [
            normalize_report_row(r)
            for r in conn.execute(
                """
                SELECT reports.*, users.name, users.handle
                FROM reports
                JOIN users ON users.id = reports.user_id
                WHERE item_id = ?
                ORDER BY reports.created_at DESC
                """,
                (item["id"],),
            ).fetchall()
        ]
        item["signal_entries"] = [
            dict_row(r)
            for r in conn.execute(
                """
                SELECT signals.*, users.name, users.handle, users.avatar
                FROM signals
                JOIN users ON users.id = signals.user_id
                WHERE item_id = ?
                ORDER BY signals.created_at DESC
                LIMIT 50
                """,
                (item["id"],),
            ).fetchall()
        ]
        item["recent_signals"] = item["signal_entries"][:10]
    return item


def short_excerpt(text, size=140):
    text = (text or "").strip()
    if len(text) <= size:
        return text
    return text[: size - 1].rstrip() + "…"


def post_payload(conn, row):
    post = dict_row(row)
    post["title"] = post.get("title") or ""
    post["excerpt"] = post.get("excerpt") or short_excerpt(post.get("body", ""))
    post["category"] = post.get("category") or "General"
    post["source"] = post.get("source") or ""
    post["image_url"] = post.get("image_url") or ""
    vote_row = conn.execute(
        """
        SELECT COALESCE(SUM(value), 0) AS score,
               SUM(value = 1) AS upvotes,
               SUM(value = -1) AS downvotes
        FROM post_votes
        WHERE post_id = ?
        """,
        (post["id"],),
    ).fetchone()
    post["score"] = vote_row["score"] or 0
    post["upvotes"] = vote_row["upvotes"] or 0
    post["downvotes"] = vote_row["downvotes"] or 0
    my_vote = conn.execute(
        "SELECT value FROM post_votes WHERE post_id = ? AND user_id = ?",
        (post["id"], get_current_user_id() or 0),
    ).fetchone()
    post["my_vote"] = my_vote["value"] if my_vote else 0
    post["reply_count"] = conn.execute(
        "SELECT COUNT(*) AS c FROM post_replies WHERE post_id = ?",
        (post["id"],),
    ).fetchone()["c"]
    post["user"] = public_user_payload(
        conn,
        conn.execute(
            """
            SELECT id, name, handle, role, headline, bio, location, website, avatar
            FROM users
            WHERE id = ?
            """,
            (post["user_id"],),
        ).fetchone(),
    )
    if post["item_id"]:
        item_row = conn.execute("SELECT * FROM items WHERE id = ?", (post["item_id"],)).fetchone()
        post["item"] = item_payload(conn, item_row) if item_row else None
    else:
        post["item"] = None
    post["replies"] = [
        dict_row(r)
        for r in conn.execute(
            """
            SELECT post_replies.*, users.name, users.handle, users.avatar
            FROM post_replies
            JOIN users ON users.id = post_replies.user_id
            WHERE post_replies.post_id = ?
            ORDER BY post_replies.created_at ASC
            """,
            (post["id"],),
        ).fetchall()
    ]
    return post
