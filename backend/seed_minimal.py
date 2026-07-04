"""Utilisateur minimal — toujours actif, sans données de démo."""

from backend.db import now


def seed_minimal_user(conn):
    exists = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
    if exists:
        return
    created = now()
    conn.execute(
        """
        INSERT INTO users (id, name, handle, role, chips, created_at)
        VALUES (1, ?, ?, ?, ?, ?)
        """,
        ("Nelson", "nelson", "founder", 180, created),
    )
