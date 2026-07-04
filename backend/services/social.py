from backend.db import db, dict_row, now
from backend.payloads import public_user_payload
from backend.queries import follower_count, following_count, is_following
from backend.services.current_user import get_current_user_id

def list_people():
    with db() as conn:
        rows = conn.execute(
            """
            SELECT id, name, handle, role, headline, bio, location, website, avatar
            FROM users
            ORDER BY id ASC
            """
        ).fetchall()
        return [public_user_payload(conn, row) for row in rows]


def list_conversations():
    me = get_current_user_id()
    if not me:
        return []
    with db() as conn:
        rows = conn.execute(
            """
            SELECT conversations.*
            FROM conversations
            JOIN conversation_members
              ON conversation_members.conversation_id = conversations.id
            WHERE conversation_members.user_id = ?
            ORDER BY conversations.updated_at DESC
            """,
            (me,),
        ).fetchall()
        payload = []
        for row in rows:
            convo = dict_row(row)
            convo["members"] = [
                dict_row(r)
                for r in conn.execute(
                    """
                    SELECT users.id, users.name, users.handle, users.avatar, users.headline
                    FROM conversation_members
                    JOIN users ON users.id = conversation_members.user_id
                    WHERE conversation_members.conversation_id = ?
                    ORDER BY users.id
                    """,
                    (convo["id"],),
                ).fetchall()
            ]
            last = conn.execute(
                """
                SELECT messages.*, users.name, users.handle
                FROM messages
                JOIN users ON users.id = messages.sender_id
                WHERE messages.conversation_id = ?
                ORDER BY messages.created_at DESC, messages.id DESC
                LIMIT 1
                """,
                (convo["id"],),
            ).fetchone()
            convo["last_message"] = dict_row(last)
            convo["unread"] = bool(last and last["sender_id"] != me)
            payload.append(convo)
        return payload


def get_conversation(conversation_id):
    me = get_current_user_id()
    if not me:
        return None
    with db() as conn:
        member = conn.execute(
            """
            SELECT 1 FROM conversation_members
            WHERE conversation_id = ? AND user_id = ?
            """,
            (conversation_id, me),
        ).fetchone()
        if not member:
            return None
        row = conn.execute(
            "SELECT * FROM conversations WHERE id = ?",
            (conversation_id,),
        ).fetchone()
        convo = dict_row(row)
        convo["members"] = [
            dict_row(r)
            for r in conn.execute(
                """
                SELECT users.id, users.name, users.handle, users.avatar, users.headline
                FROM conversation_members
                JOIN users ON users.id = conversation_members.user_id
                WHERE conversation_members.conversation_id = ?
                ORDER BY users.id
                """,
                (conversation_id,),
            ).fetchall()
        ]
        convo["messages"] = [
            dict_row(r)
            for r in conn.execute(
                """
                SELECT messages.*, users.name, users.handle, users.avatar
                FROM messages
                JOIN users ON users.id = messages.sender_id
                WHERE messages.conversation_id = ?
                ORDER BY messages.created_at ASC, messages.id ASC
                """,
                (conversation_id,),
            ).fetchall()
        ]
        convo["unread"] = False
        return convo


def toggle_follow(user_id):
    me = get_current_user_id()
    if not me:
        return None, "Authentification requise"
    if user_id == me:
        return None, "You cannot follow yourself"
    with db() as conn:
        if not conn.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone():
            return None, "User not found"
        current = conn.execute(
            "SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?",
            (me, user_id),
        ).fetchone()
        if current:
            conn.execute(
                "DELETE FROM follows WHERE follower_id = ? AND following_id = ?",
                (me, user_id),
            )
        else:
            conn.execute(
                "INSERT INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)",
                (me, user_id, now()),
            )
        conn.commit()
        row = conn.execute(
            """
            SELECT id, name, handle, role, headline, bio, location, website, avatar
            FROM users
            WHERE id = ?
            """,
            (user_id,),
        ).fetchone()
        return public_user_payload(conn, row), None


def start_conversation(data):
    me = get_current_user_id()
    if not me:
        return None, "Authentification requise"
    other_id = int(data.get("user_id", 0))
    if not other_id or other_id == me:
        return None, "Invalid user"
    with db() as conn:
        if not conn.execute("SELECT id FROM users WHERE id = ?", (other_id,)).fetchone():
            return None, "User not found"
        existing = conn.execute(
            """
            SELECT cm1.conversation_id
            FROM conversation_members cm1
            JOIN conversation_members cm2
              ON cm2.conversation_id = cm1.conversation_id
            WHERE cm1.user_id = ? AND cm2.user_id = ?
            GROUP BY cm1.conversation_id
            HAVING COUNT(*) = 1
            LIMIT 1
            """,
            (me, other_id),
        ).fetchone()
        if existing:
            return get_conversation(existing["conversation_id"]), None
        created = now()
        other = conn.execute("SELECT name FROM users WHERE id = ?", (other_id,)).fetchone()
        cursor = conn.execute(
            "INSERT INTO conversations (title, updated_at, created_at) VALUES (?, ?, ?)",
            (f"Discussion with {other['name']}", created, created),
        )
        conversation_id = cursor.lastrowid
        conn.executemany(
            "INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)",
            [(conversation_id, me), (conversation_id, other_id)],
        )
        conn.commit()
        return get_conversation(conversation_id), None


def add_message(conversation_id, data):
    me = get_current_user_id()
    if not me:
        return None, "Authentification requise"
    body = data.get("body", "").strip()
    if len(body) < 1:
        return None, "Message is empty"
    with db() as conn:
        member = conn.execute(
            """
            SELECT 1 FROM conversation_members
            WHERE conversation_id = ? AND user_id = ?
            """,
            (conversation_id, me),
        ).fetchone()
        if not member:
            return None, "Conversation not found"
        created = now()
        conn.execute(
            "INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?)",
            (conversation_id, me, body, created),
        )
        conn.execute(
            "UPDATE conversations SET updated_at = ? WHERE id = ?",
            (created, conversation_id),
        )
        conn.commit()
        return get_conversation(conversation_id), None

