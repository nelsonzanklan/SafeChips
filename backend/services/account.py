"""Gestion du compte de l'utilisateur courant : profil, mot de passe, suppression (RGPD)."""

import re

from backend.db import db
from backend.payloads import public_user_payload
from backend.services.auth import _hash_password, _verify_password
from backend.services.current_user import get_current_user_id

_USER_SELECT = (
    "SELECT id, name, handle, role, chips, email, headline, bio, location, website, avatar, created_at "
    "FROM users WHERE id = ?"
)


def update_profile(data):
    uid = get_current_user_id()
    if not uid:
        return None, "Authentification requise"

    name = (data.get("name") or "").strip()
    if len(name) < 2:
        return None, "Le nom est requis (2 caractères min.)"

    headline = (data.get("headline") or "").strip()
    bio = (data.get("bio") or "").strip()
    location = (data.get("location") or "").strip()
    website = (data.get("website") or "").strip()
    avatar = (data.get("avatar") or "").strip()

    handle_in = re.sub(r"[^a-z0-9_]+", "", (data.get("handle") or "").strip().lower())[:24]

    with db() as conn:
        if handle_in:
            taken = conn.execute(
                "SELECT 1 FROM users WHERE handle = ? AND id != ?", (handle_in, uid)
            ).fetchone()
            if taken:
                return None, "Ce pseudo est déjà pris"
            conn.execute(
                """
                UPDATE users
                SET name = ?, handle = ?, headline = ?, bio = ?, location = ?, website = ?, avatar = ?
                WHERE id = ?
                """,
                (name, handle_in, headline, bio, location, website, avatar, uid),
            )
        else:
            conn.execute(
                """
                UPDATE users
                SET name = ?, headline = ?, bio = ?, location = ?, website = ?, avatar = ?
                WHERE id = ?
                """,
                (name, headline, bio, location, website, avatar, uid),
            )
        conn.commit()
        return public_user_payload(conn, conn.execute(_USER_SELECT, (uid,)).fetchone()), None


def change_password(data):
    uid = get_current_user_id()
    if not uid:
        return None, "Authentification requise"

    current = data.get("current_password") or ""
    new = data.get("new_password") or ""
    if len(new) < 6:
        return None, "Nouveau mot de passe : 6 caractères minimum"

    with db() as conn:
        row = conn.execute("SELECT password_hash FROM users WHERE id = ?", (uid,)).fetchone()
        if not row:
            return None, "Compte introuvable"
        if row["password_hash"] and not _verify_password(current, row["password_hash"]):
            return None, "Mot de passe actuel incorrect"
        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?", (_hash_password(new), uid)
        )
        conn.commit()
    return {"ok": True}, None


def delete_account():
    """Supprime le compte courant et toutes ses données (RGPD)."""
    uid = get_current_user_id()
    if not uid:
        return None, "Authentification requise"

    with db() as conn:
        # Contributions de l'utilisateur sur du contenu tiers (pas de cascade sur user_id).
        conn.execute("DELETE FROM comment_votes WHERE user_id = ?", (uid,))
        conn.execute("DELETE FROM comments WHERE user_id = ?", (uid,))
        conn.execute("DELETE FROM signals WHERE user_id = ?", (uid,))
        conn.execute("DELETE FROM reports WHERE user_id = ?", (uid,))
        # Ses items (cascade : signals/comments/comment_votes/reports/item_votes liés).
        conn.execute("DELETE FROM items WHERE creator_id = ?", (uid,))
        # L'utilisateur (cascade : posts, votes, replies, follows, messages, sessions, ai_projects → ai_chats).
        conn.execute("DELETE FROM users WHERE id = ?", (uid,))
        conn.commit()
    return {"ok": True}, None
