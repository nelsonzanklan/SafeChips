import json

from backend.overview_catalog import OVERVIEW_BY_SLUG
from backend.schema import ensure_column


def seed_overview(conn):
    ensure_column(conn, "items", "overview_data", "TEXT NOT NULL DEFAULT '{}'")
    rows = conn.execute("SELECT id, slug FROM items").fetchall()
    for row in rows:
        payload = OVERVIEW_BY_SLUG.get(row["slug"])
        if not payload:
            continue
        pitch = payload.get("pitch", "")
        conn.execute(
            "UPDATE items SET overview_data = ?, summary = ? WHERE id = ?",
            (json.dumps(payload, ensure_ascii=False), pitch, row["id"]),
        )
