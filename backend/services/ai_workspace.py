import json

from backend.db import db, dict_row, now
from backend.services.current_user import get_current_user_id


def _resolve_user(user_id):
    return user_id if user_id is not None else get_current_user_id()


def project_owner(project_id):
    """Id du propriétaire d'un projet IA, ou None."""
    with db() as conn:
        row = conn.execute(
            "SELECT user_id FROM ai_projects WHERE id = ?", (project_id,)
        ).fetchone()
        return row["user_id"] if row else None


def chat_owner(chat_id):
    """Id du propriétaire (via projet) d'un chat IA, ou None."""
    with db() as conn:
        row = conn.execute(
            """
            SELECT ai_projects.user_id AS uid
            FROM ai_chats
            JOIN ai_projects ON ai_projects.id = ai_chats.project_id
            WHERE ai_chats.id = ?
            """,
            (chat_id,),
        ).fetchone()
        return row["uid"] if row else None

# Feuilles (sous-conversations) ouvertes par l'IA pour chaque projet.
# (category, titre, message d'ouverture orienté challenge)
SHEET_DEFS = [
    (
        "probleme",
        "Problème",
        "On creuse UNIQUEMENT le problème ici. Qui souffre, à quel point, et comment tu le sais ? Donne-moi une preuve, pas une intuition.",
    ),
    (
        "cible",
        "Cible & demande",
        "Feuille cible & demande. Qui est l'ICP exact qui paierait dans les 30 jours ? Décris une personne réelle, pas un segment flou.",
    ),
    (
        "solution",
        "Solution",
        "Feuille solution. Quelle est la plus petite version qui prouve la valeur ? Je vais challenger chaque fonctionnalité non essentielle.",
    ),
    (
        "marche",
        "Marché",
        "Feuille marché. Taille, timing, dynamique. Pourquoi maintenant ? Quelles preuves que le marché bouge ?",
    ),
    (
        "concurrents",
        "Concurrents",
        "Feuille concurrents. Liste les substituts (même ChatGPT ou Excel). En une phrase testable : pourquoi toi plutôt qu'eux ?",
    ),
    (
        "pricing",
        "Pricing",
        "Feuille pricing. Combien, à qui, sous quel modèle ? Je vais tester si quelqu'un paierait vraiment ce prix.",
    ),
    (
        "risques",
        "Challenge & risques",
        "Feuille challenge & risques. Je joue l'avocat du diable : quelle hypothèse, si elle est fausse, tue le projet ?",
    ),
    (
        "brainstorm",
        "Brainstorming",
        "Feuille brainstorming. Espace ouvert pour explorer des angles, des pivots et des idées folles.",
    ),
    (
        "actions",
        "Actions",
        "Feuille actions. Les preuves concrètes à obtenir cette semaine. On transforme les décisions en tâches terrain.",
    ),
    (
        "synthesis",
        "Final Plan",
        "Feuille Final Plan — la dernière. Ne la travaille pas tant que les autres feuilles ne sont pas validées : je construis la roadmap petit à petit à partir de ce qui est validé. Lance « Analyser : Final Plan » pour avancer la roadmap, ou « Synthèse Final Plan » pour le plan complet (verdict go / pivot / kill + phases).",
    ),
]


def ensure_sheets(conn, project_id):
    """Garantit qu'une feuille (chat) existe par catégorie pour le projet."""
    rows = conn.execute(
        "SELECT id, category FROM ai_chats WHERE project_id = ? AND archived = 0",
        (project_id,),
    ).fetchall()
    existing = {row["category"] for row in rows if row["category"]}
    uncategorized = [row["id"] for row in rows if not row["category"]]

    created = False
    # Renomme l'ancienne feuille « Synthèse » en « Final Plan ».
    renamed = conn.execute(
        "UPDATE ai_chats SET title = 'Final Plan' WHERE project_id = ? AND category = 'synthesis' AND title = 'Synthèse'",
        (project_id,),
    ).rowcount
    if renamed:
        created = True
    for category, title, message in SHEET_DEFS:
        if category in existing:
            continue
        # Réutilise un ancien chat sans catégorie pour la 1re feuille (Synthèse)
        if category == "synthesis" and uncategorized:
            chat_id = uncategorized.pop(0)
            conn.execute(
                "UPDATE ai_chats SET category = ?, title = ? WHERE id = ?",
                (category, title, chat_id),
            )
            created = True
            continue
        stamp = now()
        conn.execute(
            """
            INSERT INTO ai_chats (project_id, title, category, messages_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (project_id, title, category, json.dumps([{"role": "assistant", "body": message}]), stamp, stamp),
        )
        created = True
    if created:
        conn.commit()


def _parse_messages(raw):
    if not raw:
        return []
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return []


def _chat_row(row):
    if not row:
        return None
    data = dict_row(row)
    data["messages"] = _parse_messages(data.pop("messages_json", "[]"))
    return data


def _project_row(row, chats):
    if not row:
        return None
    data = dict_row(row)
    canvas_raw = data.pop("canvas_json", "{}")
    try:
        canvas = json.loads(canvas_raw) if canvas_raw else []
    except json.JSONDecodeError:
        canvas = []
    data["canvas"] = canvas
    data["chats"] = chats
    return data


def list_workspace(user_id=None):
    user_id = _resolve_user(user_id)
    if not user_id:
        return []
    with db() as conn:
        projects = conn.execute(
            """
            SELECT id, user_id, item_id, title, goal, privacy_mode, phase, canvas_json, created_at, updated_at
            FROM ai_projects
            WHERE user_id = ? AND archived = 0
            ORDER BY updated_at DESC
            """,
            (user_id,),
        ).fetchall()
        result = []
        for project in projects:
            ensure_sheets(conn, project["id"])
            chats = conn.execute(
                """
                SELECT id, project_id, title, category, messages_json, created_at, updated_at
                FROM ai_chats
                WHERE project_id = ? AND archived = 0
                ORDER BY updated_at DESC
                """,
                (project["id"],),
            ).fetchall()
            result.append(_project_row(project, [_chat_row(chat) for chat in chats]))
        return result


def ensure_default_workspace(user_id=None):
    """Crée un workspace par défaut si l'utilisateur n'en a aucun."""
    user_id = _resolve_user(user_id)
    if not user_id:
        return []
    projects = list_workspace(user_id)
    if projects:
        return projects
    create_project({"title": "Mon workspace"}, user_id=user_id)
    return list_workspace(user_id)


def ensure_workspace_for_items(user_id=1):
    with db() as conn:
        existing = {
            row["item_id"]
            for row in conn.execute(
                "SELECT item_id FROM ai_projects WHERE user_id = ? AND item_id IS NOT NULL",
                (user_id,),
            ).fetchall()
        }
        items = conn.execute(
            "SELECT id, title, summary FROM items ORDER BY id ASC LIMIT 12"
        ).fetchall()
        for item in items:
            if item["id"] in existing:
                continue
            stamp = now()
            cursor = conn.execute(
                """
                INSERT INTO ai_projects (user_id, item_id, title, privacy_mode, phase, canvas_json, created_at, updated_at)
                VALUES (?, ?, ?, 1, 'context', '[]', ?, ?)
                """,
                (user_id, item["id"], item["title"], stamp, stamp),
            )
            project_id = cursor.lastrowid
            messages = [
                {
                    "role": "assistant",
                    "variant": "status",
                    "body": "Je lis ton projet et prépare le plan…",
                },
                {
                    "role": "assistant",
                    "body": f'Pour « {item["title"]} » : qui souffre vraiment de ce problème aujourd\'hui, et comment tu le sais ?',
                },
            ]
            conn.execute(
                """
                INSERT INTO ai_chats (project_id, title, messages_json, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (project_id, "Market and customer research", json.dumps(messages), stamp, stamp),
            )
        conn.commit()


def create_project(data, user_id=None):
    user_id = _resolve_user(user_id)
    title = (data.get("title") or "New project").strip() or "New project"
    item_id = data.get("item_id")
    stamp = now()
    with db() as conn:
        cursor = conn.execute(
            """
            INSERT INTO ai_projects (user_id, item_id, title, privacy_mode, phase, canvas_json, created_at, updated_at)
            VALUES (?, ?, ?, 1, 'context', '[]', ?, ?)
            """,
            (user_id, item_id, title, stamp, stamp),
        )
        project_id = cursor.lastrowid
        if item_id:
            messages = [
                {
                    "role": "assistant",
                    "body": f"Projet « {title} » relié. Lance « Start analyse » pour que je décortique ton idée, ou pose-moi une question.",
                },
            ]
        else:
            messages = [
                {
                    "role": "assistant",
                    "body": "Décris ce que tu veux construire ou explorer. Je vais te guider étape par étape.",
                },
            ]
        chat_cursor = conn.execute(
            """
            INSERT INTO ai_chats (project_id, title, messages_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (project_id, title, json.dumps(messages), stamp, stamp),
        )
        chat_id = chat_cursor.lastrowid
        conn.commit()
    return get_project(project_id)


def get_project(project_id):
    with db() as conn:
        project = conn.execute(
            """
            SELECT id, user_id, item_id, title, goal, privacy_mode, phase, canvas_json, created_at, updated_at
            FROM ai_projects WHERE id = ?
            """,
            (project_id,),
        ).fetchone()
        if not project:
            return None
        ensure_sheets(conn, project_id)
        chats = conn.execute(
            """
            SELECT id, project_id, title, category, messages_json, created_at, updated_at
            FROM ai_chats WHERE project_id = ? AND archived = 0 ORDER BY updated_at DESC
            """,
            (project_id,),
        ).fetchall()
        return _project_row(project, [_chat_row(chat) for chat in chats])


def create_chat(project_id, data=None):
    data = data or {}
    title = (data.get("title") or "New chat").strip() or "New chat"
    category = (data.get("category") or "").strip()
    stamp = now()
    messages = [
        {
            "role": "assistant",
            "body": "Nouvelle conversation. Sur quoi veux-tu travailler ?",
        },
    ]
    with db() as conn:
        cursor = conn.execute(
            """
            INSERT INTO ai_chats (project_id, title, category, messages_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (project_id, title, category, json.dumps(messages), stamp, stamp),
        )
        chat_id = cursor.lastrowid
        conn.execute("UPDATE ai_projects SET updated_at = ? WHERE id = ?", (stamp, project_id))
        conn.commit()
        row = conn.execute(
            "SELECT id, project_id, title, category, messages_json, created_at, updated_at FROM ai_chats WHERE id = ?",
            (chat_id,),
        ).fetchone()
    return _chat_row(row)


def update_chat(chat_id, data):
    stamp = now()
    with db() as conn:
        row = conn.execute(
            "SELECT id, project_id, title, messages_json FROM ai_chats WHERE id = ?",
            (chat_id,),
        ).fetchone()
        if not row:
            return None, "Chat not found"
        title = data.get("title", row["title"])
        messages = data.get("messages")
        if messages is None:
            messages = _parse_messages(row["messages_json"])
        conn.execute(
            """
            UPDATE ai_chats SET title = ?, messages_json = ?, updated_at = ? WHERE id = ?
            """,
            (title, json.dumps(messages), stamp, chat_id),
        )
        conn.execute("UPDATE ai_projects SET updated_at = ? WHERE id = ?", (stamp, row["project_id"]))
        conn.commit()
        updated = conn.execute(
            "SELECT id, project_id, title, category, messages_json, created_at, updated_at FROM ai_chats WHERE id = ?",
            (chat_id,),
        ).fetchone()
    return _chat_row(updated), None


def update_project(project_id, data):
    stamp = now()
    with db() as conn:
        row = conn.execute("SELECT * FROM ai_projects WHERE id = ?", (project_id,)).fetchone()
        if not row:
            return None, "Project not found"
        title = data.get("title", row["title"])
        goal = data.get("goal", row["goal"])
        privacy_mode = 1 if data.get("privacy_mode", row["privacy_mode"]) else 0
        phase = data.get("phase", row["phase"])
        canvas = data.get("canvas")
        if canvas is None:
            canvas_json = row["canvas_json"]
        else:
            canvas_json = json.dumps(canvas)
        conn.execute(
            """
            UPDATE ai_projects
            SET title = ?, goal = ?, privacy_mode = ?, phase = ?, canvas_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (title, goal, privacy_mode, phase, canvas_json, stamp, project_id),
        )
        conn.commit()
    return get_project(project_id), None


def delete_chat(chat_id):
    with db() as conn:
        row = conn.execute("SELECT id FROM ai_chats WHERE id = ?", (chat_id,)).fetchone()
        if not row:
            return "Chat not found"
        conn.execute("DELETE FROM ai_chats WHERE id = ?", (chat_id,))
        conn.commit()
    return None


def archive_chat(chat_id, archived=True):
    stamp = now()
    with db() as conn:
        row = conn.execute("SELECT id, project_id FROM ai_chats WHERE id = ?", (chat_id,)).fetchone()
        if not row:
            return None, "Chat not found"
        conn.execute(
            "UPDATE ai_chats SET archived = ?, updated_at = ? WHERE id = ?",
            (1 if archived else 0, stamp, chat_id),
        )
        conn.execute("UPDATE ai_projects SET updated_at = ? WHERE id = ?", (stamp, row["project_id"]))
        conn.commit()
    return list_workspace(), None


def delete_project(project_id):
    with db() as conn:
        row = conn.execute("SELECT id FROM ai_projects WHERE id = ?", (project_id,)).fetchone()
        if not row:
            return "Project not found"
        conn.execute("DELETE FROM ai_projects WHERE id = ?", (project_id,))
        conn.commit()
    return None


def archive_project(project_id, archived=True):
    stamp = now()
    with db() as conn:
        row = conn.execute("SELECT id FROM ai_projects WHERE id = ?", (project_id,)).fetchone()
        if not row:
            return None, "Project not found"
        conn.execute(
            "UPDATE ai_projects SET archived = ?, updated_at = ? WHERE id = ?",
            (1 if archived else 0, stamp, project_id),
        )
        if archived:
            conn.execute(
                "UPDATE ai_chats SET archived = 1, updated_at = ? WHERE project_id = ?",
                (stamp, project_id),
            )
        conn.commit()
    return list_workspace(), None
