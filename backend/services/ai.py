import json

from backend.db import db, dict_row, now
from backend.payloads import item_payload
from backend.queries import signal_counts
from backend.services.current_user import get_current_user_id
from challenge_engine import generate_challenge_engine

def generate_report_text(item, counts, comments):
    summary, strengths, risks, next_steps, clarity, demand, risk, _, _ = generate_challenge_engine(
        item, counts, comments
    )
    return summary, strengths, risks, next_steps, clarity, demand, risk


def run_ai_challenge(item_id):
    cost = 25
    uid = get_current_user_id()
    if not uid:
        return None, "Authentification requise"
    with db() as conn:
        user = conn.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        if not user or user["chips"] < cost:
            return None, "Not enough Chips"

        row = conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
        if not row:
            return None, "Item not found"
        item = dict_row(row)
        counts = signal_counts(conn, item_id)
        comments = [
            dict_row(r)
            for r in conn.execute(
                "SELECT * FROM comments WHERE item_id = ? ORDER BY created_at DESC LIMIT 40",
                (item_id,),
            ).fetchall()
        ]
        summary, strengths, risks, next_steps, clarity, demand, risk, challenge_data, viability = (
            generate_challenge_engine(item, counts, comments)
        )
        conn.execute("UPDATE users SET chips = chips - ? WHERE id = ?", (cost, uid))
        conn.execute(
            """
            INSERT INTO reports (
                item_id, user_id, report_type, summary, strengths, risks, next_steps,
                score_clarity, score_demand, score_risk, challenge_data, viability_score, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item_id,
                uid,
                "challenge_engine",
                summary,
                json.dumps(strengths, ensure_ascii=False),
                json.dumps(risks, ensure_ascii=False),
                json.dumps(next_steps, ensure_ascii=False),
                clarity,
                demand,
                risk,
                json.dumps(challenge_data, ensure_ascii=False),
                viability,
                now(),
            ),
        )
        return item_payload(
            conn,
            conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone(),
            True,
        ), None


