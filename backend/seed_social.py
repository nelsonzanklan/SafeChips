from backend.config import DEMO_USER_ID
from backend.db import now

def seed_social(conn):
    created = now()
    if conn.execute("SELECT COUNT(*) AS c FROM follows").fetchone()["c"] == 0:
        follows = [
            (1, 2, created),
            (1, 3, created),
            (2, 1, created),
            (2, 3, created),
            (3, 1, created),
            (4, 1, created),
            (4, 2, created),
        ]
        conn.executemany(
            "INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)",
            follows,
        )

    if conn.execute("SELECT COUNT(*) AS c FROM item_votes").fetchone()["c"] == 0:
        votes = [
            (1, 1, created),
            (1, 2, created),
            (1, 4, created),
            (2, 1, created),
            (2, 3, created),
            (3, 1, created),
            (3, 2, created),
            (3, 4, created),
            (4, 1, created),
            (4, 2, created),
        ]
        conn.executemany(
            "INSERT OR IGNORE INTO item_votes (item_id, user_id, created_at) VALUES (?, ?, ?)",
            votes,
        )

    if conn.execute("SELECT COUNT(*) AS c FROM posts").fetchone()["c"] == 0:
        posts = [
            (
                1,
                1,
                "build",
                "Je veux que SafeChips devienne le feed ou une idee se fait vraiment challenger avant de devenir un produit. Pas un concours de likes. Des signaux, des objections et des connexions.",
                created,
                created,
            ),
            (
                3,
                3,
                "launch",
                "Je teste Dependency Radar avec 3 maintainers cette semaine. Question dure: est-ce que le digest hebdo vaut mieux qu'un dashboard permanent ?",
                created,
                created,
            ),
            (
                2,
                2,
                "question",
                "Pour une librairie de prompts d'equipe, vous paieriez plutot pour le rangement, le scoring des prompts, ou l'historique des resultats ?",
                created,
                created,
            ),
            (
                4,
                4,
                "need",
                "J'ai parle a deux petits commerces: ils veulent moins de logiciel, plus de rappel simple. Le besoin est peut-etre WhatsApp + prediction stock.",
                created,
                created,
            ),
        ]
        conn.executemany(
            """
            INSERT INTO posts (user_id, item_id, kind, body, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            posts,
        )
        post_votes = [
            (1, 2, 1, created),
            (1, 3, 1, created),
            (2, 1, 1, created),
            (2, 2, 1, created),
            (3, 1, 1, created),
            (3, 3, 1, created),
            (4, 1, 1, created),
            (4, 2, -1, created),
        ]
        conn.executemany(
            "INSERT OR IGNORE INTO post_votes (post_id, user_id, value, created_at) VALUES (?, ?, ?, ?)",
            post_votes,
        )
        replies = [
            (1, 2, "Le plus dur sera d'eviter que le feed devienne du personal branding.", created),
            (1, 3, "Il faut donner plus de poids aux gens qui sont dans la cible.", created),
            (2, 1, "Le digest me semble plus vendable: une decision par semaine, pas un autre dashboard.", created),
            (3, 1, "Je paierais pour le scoring si les resultats sont compares entre prompts.", created),
            (4, 2, "Exactement: l'UX doit etre plus proche d'une alerte que d'un ERP.", created),
        ]
        conn.executemany(
            "INSERT INTO post_replies (post_id, user_id, body, created_at) VALUES (?, ?, ?, ?)",
            replies,
        )

    if conn.execute("SELECT COUNT(*) AS c FROM conversations").fetchone()["c"] == 0:
        cursor = conn.execute(
            "INSERT INTO conversations (title, updated_at, created_at) VALUES (?, ?, ?)",
            ("Dependency Radar pilot", created, created),
        )
        first = cursor.lastrowid
        conn.executemany(
            "INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)",
            [(first, 1), (first, 3)],
        )
        conn.executemany(
            "INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?)",
            [
                (first, 3, "Tu peux tester Dependency Radar sur un repo frontend cette semaine ?", created),
                (first, 1, "Oui. Envoie-moi le flow ideal et je te donne les objections produit.", created),
            ],
        )

        cursor = conn.execute(
            "INSERT INTO conversations (title, updated_at, created_at) VALUES (?, ?, ?)",
            ("Prompt library validation", created, created),
        )
        second = cursor.lastrowid
        conn.executemany(
            "INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)",
            [(second, 1), (second, 2)],
        )
        conn.executemany(
            "INSERT INTO messages (conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?)",
            [
                (second, 2, "Je cherche 5 agences qui perdent leurs prompts dans Slack.", created),
                (second, 1, "On peut poster ca en Need et mesurer les 'moi aussi'.", created),
            ],
        )

