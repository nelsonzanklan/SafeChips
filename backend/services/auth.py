"""Authentification multi-utilisateurs — email + mot de passe hashés, sessions par token.

Chaque inscription crée un nouvel utilisateur. Le login valide email + mot de passe
et ouvre une session (token Bearer). Les sessions expirent après SESSION_TTL_DAYS.
"""

import hashlib
import hmac
import re
import secrets
from datetime import datetime, timedelta

from backend.db import db, now

_PBKDF2_ROUNDS = 120_000
SESSION_TTL_DAYS = 90


def _hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    derived = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), _PBKDF2_ROUNDS
    )
    return f"{salt}${derived.hex()}"


def _verify_password(password, stored):
    if not stored or "$" not in stored:
        return False
    salt, _ = stored.split("$", 1)
    return hmac.compare_digest(_hash_password(password, salt), stored)


def _create_session(conn, user_id):
    token = secrets.token_urlsafe(32)
    conn.execute(
        "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
        (token, user_id, now()),
    )
    return token


def _unique_handle(conn, base):
    base = re.sub(r"[^a-z0-9_]+", "", (base or "").strip().lower().replace(" ", ""))
    base = base[:24] or "founder"
    handle = base
    suffix = 1
    while conn.execute("SELECT 1 FROM users WHERE handle = ?", (handle,)).fetchone():
        suffix += 1
        handle = f"{base}{suffix}"
    return handle


def account_exists():
    """Au moins un compte avec un mot de passe défini existe."""
    with db() as conn:
        row = conn.execute(
            "SELECT 1 FROM users WHERE password_hash != '' LIMIT 1"
        ).fetchone()
        return bool(row)


def signup(data):
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    name = (data.get("name") or "").strip()

    if not email or "@" not in email:
        return None, "Email invalide"
    if len(password) < 6:
        return None, "Mot de passe : 6 caractères minimum"

    with db() as conn:
        existing = conn.execute(
            "SELECT id FROM users WHERE email = ? AND email != ''", (email,)
        ).fetchone()
        if existing:
            return None, "Un compte existe déjà avec cet email. Connecte-toi."

        handle = _unique_handle(conn, name or email.split("@")[0])
        created = now()
        cursor = conn.execute(
            """
            INSERT INTO users (name, handle, role, chips, email, password_hash, created_at)
            VALUES (?, ?, 'builder', 120, ?, ?, ?)
            """,
            (name or handle, handle, email, _hash_password(password), created),
        )
        user_id = cursor.lastrowid
        token = _create_session(conn, user_id)
        conn.commit()
    return {"token": token, "user_id": user_id}, None


def login(data):
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    with db() as conn:
        row = conn.execute(
            "SELECT id, password_hash FROM users WHERE email = ? AND password_hash != ''",
            (email,),
        ).fetchone()
        if not row or not _verify_password(password, row["password_hash"]):
            return None, "Email ou mot de passe incorrect"
        token = _create_session(conn, row["id"])
        conn.commit()
    return {"token": token, "user_id": row["id"]}, None


def logout(token):
    if not token:
        return
    with db() as conn:
        conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
        conn.commit()


def user_for_token(token):
    if not token:
        return None
    cutoff = (datetime.utcnow() - timedelta(days=SESSION_TTL_DAYS)).isoformat(
        timespec="seconds"
    ) + "Z"
    with db() as conn:
        row = conn.execute(
            "SELECT user_id, created_at FROM sessions WHERE token = ?", (token,)
        ).fetchone()
        if not row:
            return None
        if (row["created_at"] or "") < cutoff:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
            return None
        return row["user_id"]
