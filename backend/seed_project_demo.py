import json

from backend.db import dict_row, now
from backend.queries import signal_counts
from backend.schema import ensure_column
from challenge_engine import generate_challenge_engine

CATEGORY_IMAGES = {
    "EdTech": "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80",
    "AI Ops": "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80",
    "Developer Tools": "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
    "Commerce": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
    "Marketing": "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1200&q=80",
}

DEFAULT_IMAGE = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80"

COMMENT_TEMPLATES = [
    ("challenge", "Le wedge n'est pas assez clair : pourquoi payer plutôt que bricoler avec les outils existants ?"),
    ("risk", "Le marché a déjà des acteurs solides. Quelle est la différenciation 10x sur le premier use case ?"),
    ("advice", "Teste un landing + 10 interviews avant d'écrire une ligne de code."),
    ("question", "Qui est le buyer exact : le fondateur solo, l'équipe, ou l'entreprise ?"),
]

SIGNAL_TEMPLATES = [
    ("test", 3, "Je veux tester la V0 dès qu'elle sort.", ""),
    ("pay", 3, "Budget ok si la valeur est prouvée en 2 semaines.", "29 €/mois"),
    ("interview", 3, "Disponible pour 20 min de feedback utilisateur.", ""),
    ("problem", 3, "Je vis ce problème chaque semaine.", ""),
    ("cobuild", 3, "Je peux aider sur le front 2h/semaine jusqu'au launch.", ""),
    ("intro", 3, "Je connais 3 fondateurs dans l'ICP — je peux faire des intros.", ""),
    ("test", 1, "Pas convaincu par le use case pour mon équipe.", ""),
    ("pay", 1, "Trop cher pour ce que ça promet aujourd'hui.", ""),
    ("doubt", 2, "Le wedge est intéressant mais le go-to-market B2B school est très lent — as-tu un canal d'acquisition plus court ?", ""),
]


def _category_image(category: str) -> str:
    return CATEGORY_IMAGES.get(category or "", DEFAULT_IMAGE)


def _ensure_comments(conn, item_id: int, title: str, created: str) -> None:
    count = conn.execute("SELECT COUNT(*) AS c FROM comments WHERE item_id = ?", (item_id,)).fetchone()["c"]
    if count >= 3:
        return
    for index, (mode, body) in enumerate(COMMENT_TEMPLATES):
        if count + index >= 3:
            break
        user_id = ((item_id + index) % 8) + 1
        conn.execute(
            """
            INSERT INTO comments (item_id, user_id, mode, body, section_key, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (item_id, user_id, mode, f"{body} ({title})", "discussion", created),
        )


def _ensure_signals(conn, item_id: int, price_hint: str, created: str) -> None:
    count = conn.execute("SELECT COUNT(*) AS c FROM signals WHERE item_id = ?", (item_id,)).fetchone()["c"]
    if count >= 4:
        return
    for index, (signal_type, strength, note, price) in enumerate(SIGNAL_TEMPLATES):
        if count + index >= 9:
            break
        user_id = ((item_id + index + 1) % 8) + 1
        exists = conn.execute(
            "SELECT 1 FROM signals WHERE item_id = ? AND user_id = ? AND type = ?",
            (item_id, user_id, signal_type),
        ).fetchone()
        if exists:
            continue
        conn.execute(
            """
            INSERT INTO signals (item_id, user_id, type, strength, note, price, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item_id,
                user_id,
                signal_type,
                strength,
                note,
                price or price_hint or "",
                created,
            ),
        )


def _ensure_report(conn, item_id: int, created: str) -> None:
    existing = conn.execute(
        "SELECT id, challenge_data FROM reports WHERE item_id = ? AND report_type = 'challenge_engine' ORDER BY id DESC LIMIT 1",
        (item_id,),
    ).fetchone()
    if existing:
        try:
            payload = json.loads(existing["challenge_data"] or "{}")
        except json.JSONDecodeError:
            payload = {}
        if payload.get("engine") == "startup_challenge_v3" and payload.get("context_memory"):
            items = (payload.get("competitors") or {}).get("items") or []
            if items and items[0].get("why_same"):
                return

    item = dict_row(conn.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone())
    counts = signal_counts(conn, item_id)
    comments = [
        dict_row(row)
        for row in conn.execute(
            "SELECT * FROM comments WHERE item_id = ? ORDER BY created_at DESC LIMIT 40",
            (item_id,),
        ).fetchall()
    ]
    summary, strengths, risks, next_steps, clarity, demand, risk, challenge_data, viability = (
        generate_challenge_engine(item, counts, comments)
    )
    if existing:
        conn.execute(
            """
            UPDATE reports
            SET summary = ?, strengths = ?, risks = ?, next_steps = ?,
                score_clarity = ?, score_demand = ?, score_risk = ?,
                challenge_data = ?, viability_score = ?, created_at = ?
            WHERE id = ?
            """,
            (
                summary,
                json.dumps(strengths, ensure_ascii=False),
                json.dumps(risks, ensure_ascii=False),
                json.dumps(next_steps, ensure_ascii=False),
                clarity,
                demand,
                risk,
                json.dumps(challenge_data, ensure_ascii=False),
                viability,
                created,
                existing["id"],
            ),
        )
        return

    conn.execute(
        """
        INSERT INTO reports (
            item_id, user_id, report_type, summary, strengths, risks, next_steps,
            score_clarity, score_demand, score_risk, challenge_data, viability_score, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            item_id,
            1,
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
            created,
        ),
    )


def _ensure_thread_replies(conn, item_id: int, title: str, created: str) -> None:
    root = conn.execute(
        """
        SELECT comments.id, users.handle
        FROM comments
        JOIN users ON users.id = comments.user_id
        WHERE comments.item_id = ? AND comments.parent_id IS NULL
        ORDER BY comments.id ASC LIMIT 1
        """,
        (item_id,),
    ).fetchone()
    if not root:
        return

    root_id = root["id"]
    root_handle = root["handle"]
    creator = conn.execute(
        "SELECT id, handle FROM users WHERE id = (SELECT creator_id FROM items WHERE id = ?)",
        (item_id,),
    ).fetchone()

    reply_count = conn.execute(
        "SELECT COUNT(*) AS c FROM comments WHERE parent_id = ?",
        (root_id,),
    ).fetchone()["c"]

    if reply_count < 1:
        conn.execute(
            """
            INSERT INTO comments (item_id, user_id, mode, body, parent_id, section_key, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item_id,
                creator["id"] if creator else 2,
                "discussion",
                f"Came over from a competitor and haven't looked back. Congrats @{root_handle}!",
                root_id,
                "discussion",
                created,
            ),
        )

    first_reply = conn.execute(
        "SELECT id, user_id FROM comments WHERE parent_id = ? ORDER BY id ASC LIMIT 1",
        (root_id,),
    ).fetchone()
    if not first_reply:
        return

    nested = conn.execute(
        "SELECT 1 FROM comments WHERE parent_id = ?",
        (first_reply["id"],),
    ).fetchone()
    if not nested:
        replier = conn.execute("SELECT handle FROM users WHERE id = ?", (first_reply["user_id"],)).fetchone()
        conn.execute(
            """
            INSERT INTO comments (item_id, user_id, mode, body, parent_id, section_key, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item_id,
                2,
                "discussion",
                f"@{replier['handle'] if replier else 'user'} thanks — we're shipping the beta next week.",
                first_reply["id"],
                "discussion",
                created,
            ),
        )

    second_nested = conn.execute(
        "SELECT id FROM comments WHERE parent_id = ? ORDER BY id ASC LIMIT 1",
        (first_reply["id"],),
    ).fetchone()
    if second_nested and creator:
        deep = conn.execute(
            "SELECT 1 FROM comments WHERE parent_id = ?",
            (second_nested["id"],),
        ).fetchone()
        if not deep:
            conn.execute(
                """
                INSERT INTO comments (item_id, user_id, mode, body, parent_id, section_key, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item_id,
                    creator["id"],
                    "discussion",
                    f"@{creator['handle']} perfect timing — happy to be an early tester on {title}.",
                    second_nested["id"],
                    "discussion",
                    created,
                ),
            )

    if reply_count < 2:
        conn.execute(
            """
            INSERT INTO comments (item_id, user_id, mode, body, parent_id, section_key, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item_id,
                4,
                "discussion",
                "Je peux partager notre playbook d'interviews terrain si ça aide.",
                root_id,
                "discussion",
                created,
            ),
        )


def _ensure_comment_votes(conn, item_id: int, created: str) -> None:
    comments = conn.execute(
        "SELECT id FROM comments WHERE item_id = ? ORDER BY id ASC LIMIT 4",
        (item_id,),
    ).fetchall()
    for index, row in enumerate(comments):
        comment_id = row["id"]
        for voter in range(1, 4):
            user_id = ((item_id + index + voter) % 8) + 1
            exists = conn.execute(
                "SELECT 1 FROM comment_votes WHERE comment_id = ? AND user_id = ?",
                (comment_id, user_id),
            ).fetchone()
            if exists:
                continue
            conn.execute(
                "INSERT INTO comment_votes (comment_id, user_id, created_at) VALUES (?, ?, ?)",
                (comment_id, user_id, created),
            )


def _insert_section_comment(conn, item_id, user_id, body, section_key, created, parent_id=None):
    conn.execute(
        """
        INSERT INTO comments (item_id, user_id, mode, body, parent_id, section_key, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (item_id, user_id, "discussion", body, parent_id, section_key, created),
    )
    return conn.execute("SELECT last_insert_rowid() AS id").fetchone()["id"]


def _ensure_overview_section_comments(conn, item_id: int, title: str, created: str) -> None:
    """Fils de commentaires par section d'aperçu pour la démo visuelle."""
    rich_demo = item_id <= 3
    lite_demo = item_id <= 8

    if not lite_demo:
        return

    creator = conn.execute(
        "SELECT id, handle FROM users WHERE id = (SELECT creator_id FROM items WHERE id = ?)",
        (item_id,),
    ).fetchone()
    creator_id = creator["id"] if creator else 1
    creator_handle = creator["handle"] if creator else "maker"

    section_roots = [
        ("overview:pitch", 3, "Le pitch accroche bien mais il manque un chiffre marché (TAM/SAM)."),
        ("overview:description", 4, "Description solide — un exemple concret utilisateur aiderait à se projeter."),
        ("overview:problem", 5, "Je vis ce problème chaque semaine. Combien d'heures perdues en moyenne ?"),
        ("overview:solution", 6, "La solution est claire. Le time-to-value en onboarding est-il < 10 min ?"),
        ("overview:product", 2, "Le produit promet beaucoup — qu'est-ce qui est livré en V1 exactement ?"),
        ("overview:features", 7, "Bonne priorisation P0/P1. J'ajouterais un export ou une intégration Slack."),
        ("overview:pricing", 4, "Le pricing me semble ambitieux pour une V0. Testé avec 5 prospects ?"),
        ("overview:roadmap", 5, "Roadmap réaliste. Le jalon acquisition est peut-être trop tard."),
        ("overview:risks", 6, "Risque marché sous-estimé — les incumbents peuvent copier vite."),
        ("overview:looking", 3, "Je peux aider sur les interviews utilisateurs si besoin."),
    ]

    for section_key, user_id, body in section_roots:
        count = conn.execute(
            "SELECT COUNT(*) AS c FROM comments WHERE item_id = ? AND section_key = ?",
            (item_id, section_key),
        ).fetchone()["c"]
        if count > 0:
            continue
        _insert_section_comment(conn, item_id, user_id, body, section_key, created)

    if not rich_demo:
        return

    threads = [
        (
            "overview:description",
            4,
            "La promesse est claire. @{} est-ce que la cible c'est plutôt solo ou équipe ?".format(creator_handle),
            [
                (creator_id, "@user bonne question — solo d'abord, équipe en V2."),
                (5, "Ça me va. Le solo founder est le bon wedge pour commencer."),
            ],
        ),
        (
            "overview:pitch",
            3,
            "Accroche forte. J'aurais mis le différenciateur dans la première phrase.",
            [
                (creator_id, "Noté — on teste une variante avec le wedge en lead."),
            ],
        ),
        (
            "overview:problem",
            5,
            "Douleur réelle côté ops. Vous avez des données sur le coût mensuel du problème ?",
            [
                (6, "Même question — un benchmark chiffré rendrait le pitch plus crédible."),
                (creator_id, "On compile 8 interviews cette semaine, je partage les chiffres."),
            ],
        ),
    ]

    for section_key, user_id, root_body, replies in threads:
        count = conn.execute(
            "SELECT COUNT(*) AS c FROM comments WHERE item_id = ? AND section_key = ?",
            (item_id, section_key),
        ).fetchone()["c"]
        if count >= 2:
            continue

        if count == 0:
            root_id = _insert_section_comment(conn, item_id, user_id, root_body, section_key, created)
        else:
            root = conn.execute(
                """
                SELECT id FROM comments
                WHERE item_id = ? AND section_key = ? AND parent_id IS NULL
                ORDER BY id ASC LIMIT 1
                """,
                (item_id, section_key),
            ).fetchone()
            root_id = root["id"] if root else None

        if not root_id:
            continue

        for reply_user, reply_body in replies:
            exists = conn.execute(
                "SELECT 1 FROM comments WHERE parent_id = ? AND body = ?",
                (root_id, reply_body),
            ).fetchone()
            if exists:
                continue
            reply_id = _insert_section_comment(
                conn, item_id, reply_user, reply_body, section_key, created, parent_id=root_id
            )
            if reply_user == creator_id and section_key == "overview:problem":
                _insert_section_comment(
                    conn,
                    item_id,
                    7,
                    "@{} parfait, tiens-nous au courant.".format(creator_handle),
                    section_key,
                    created,
                    parent_id=reply_id,
                )

    overview_comment_ids = [
        row["id"]
        for row in conn.execute(
            """
            SELECT id FROM comments
            WHERE item_id = ? AND section_key LIKE 'overview:%'
            ORDER BY id ASC
            """,
            (item_id,),
        ).fetchall()
    ]
    for index, comment_id in enumerate(overview_comment_ids[:12]):
        for voter in range(1, 4):
            user_id = ((item_id + index + voter) % 8) + 1
            exists = conn.execute(
                "SELECT 1 FROM comment_votes WHERE comment_id = ? AND user_id = ?",
                (comment_id, user_id),
            ).fetchone()
            if exists:
                continue
            conn.execute(
                "INSERT INTO comment_votes (comment_id, user_id, created_at) VALUES (?, ?, ?)",
                (comment_id, user_id, created),
            )


def _ensure_stack_section_comments(conn, item_id: int, created: str) -> None:
    if item_id > 3:
        return

    stack_roots = [
        ("stack:overview", 3, "Stack globalement lean — bon choix pour un MVP. Le coût mensuel est-il réaliste à 6 mois ?"),
        ("stack:frontend", 4, "Next.js + Tailwind : classique mais solide. Pourquoi pas Remix ou Astro pour le SEO ?"),
        ("stack:cicd", 5, "GitHub Actions suffit au début. Pense preview deploys sur chaque PR."),
        ("stack:marketing", 6, "LinkedIn organique OK — as-tu un canal secondaire si l'algo coupe la portée ?"),
        ("stack:strategy", 2, "ICP étroit = bon réflexe. Documente le persona dans l'onglet Aperçu aussi."),
    ]

    for section_key, user_id, body in stack_roots:
        count = conn.execute(
            "SELECT COUNT(*) AS c FROM comments WHERE item_id = ? AND section_key = ?",
            (item_id, section_key),
        ).fetchone()["c"]
        if count > 0:
            continue
        _insert_section_comment(conn, item_id, user_id, body, section_key, created)


def _ensure_audience_section_comments(conn, item_id: int, created: str) -> None:
    if item_id > 3:
        return

    audience_roots = [
        ("audience:overview", 3, "ICP encore large — tu vises solo ou équipe 2–10 ? C'est pas la même acquisition."),
        ("audience:niche_statement", 4, "La niche est claire mais le wedge vs ChatGPT manque de précision."),
        ("audience:icp_core", 5, "Bon profil. Ils ont déjà un budget outils ou c'est le premier achat SaaS ?"),
        ("audience:core_pain", 6, "Douleur crédible. As-tu 5 interviews qui la confirment sans prompt ?"),
        ("audience:anti_persona", 2, "Bien de dire qui tu refuses — ça évite le scope creep."),
        ("audience:channels", 7, "LinkedIn seul = risque. Quel canal backup si l'algo coupe ?"),
    ]

    for section_key, user_id, body in audience_roots:
        count = conn.execute(
            "SELECT COUNT(*) AS c FROM comments WHERE item_id = ? AND section_key = ?",
            (item_id, section_key),
        ).fetchone()["c"]
        if count > 0:
            continue
        _insert_section_comment(conn, item_id, user_id, body, section_key, created)


def seed_project_demo(conn):
    """Données de démo pour toutes les idées (sections détail projet)."""
    ensure_column(conn, "items", "image_url", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "items", "video_url", "TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "comments", "section_key", "TEXT NOT NULL DEFAULT ''")

    created = now()
    rows = conn.execute("SELECT id, title, category, price_hint FROM items ORDER BY id").fetchall()

    for row in rows:
        item_id = row["id"]
        conn.execute(
            "UPDATE items SET image_url = ? WHERE id = ? AND (image_url IS NULL OR image_url = '')",
            (_category_image(row["category"]), item_id),
        )
        _ensure_comments(conn, item_id, row["title"], created)
        _ensure_thread_replies(conn, item_id, row["title"], created)
        _ensure_overview_section_comments(conn, item_id, row["title"], created)
        _ensure_stack_section_comments(conn, item_id, created)
        _ensure_audience_section_comments(conn, item_id, created)
        _ensure_comment_votes(conn, item_id, created)
        _ensure_signals(conn, item_id, row["price_hint"] or "", created)
        _ensure_report(conn, item_id, created)
