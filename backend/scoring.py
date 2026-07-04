from backend.db import now

def compute_score(conn, item_id):
    rows = conn.execute(
        """
        SELECT type, strength, COUNT(*) AS count
        FROM signals
        WHERE item_id = ?
        GROUP BY type, strength
        """,
        (item_id,),
    ).fetchall()
    yes_weights = {
        "problem": 6,
        "test": 5,
        "pay": 9,
        "interview": 8,
        "cobuild": 8,
        "intro": 5,
        "doubt": -3,
    }
    no_weights = {
        "problem": -4,
        "test": -4,
        "pay": -6,
        "interview": -2,
        "cobuild": -2,
        "intro": -2,
        "doubt": -3,
    }
    base = 36
    total = base
    for row in rows:
        signal_type = row["type"]
        if row["strength"] >= 2:
            total += yes_weights.get(signal_type, 1) * row["count"]
        else:
            total += no_weights.get(signal_type, -1) * row["count"]
    return max(0, min(98, total))


def refresh_item_score(conn, item_id):
    score = compute_score(conn, item_id)
    conn.execute(
        "UPDATE items SET score = ?, updated_at = ? WHERE id = ?",
        (score, now(), item_id),
    )
    return score
