import json

from backend.db import dict_row, now
from backend.queries import signal_counts
from challenge_engine import generate_challenge_engine

def seed_enriched(conn):
    """Ajoute items/users supplémentaires et rapports Challenge Engine."""
    created = now()
    user_count = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
    if user_count < 8:
        extra_users = [
            ("Thomas R.", "thomas", "marketer", 95, created),
            ("Amina B.", "amina", "developer", 110, created),
            ("Julie K.", "julie", "founder", 140, created),
            ("Marc D.", "marc", "investor", 50, created),
        ]
        conn.executemany(
            "INSERT OR IGNORE INTO users (name, handle, role, chips, created_at) VALUES (?, ?, ?, ?, ?)",
            extra_users,
        )
        profiles = [
            ("Growth marketer B2B SaaS", "J'aide les fondateurs à trouver leur ICP et lancer des tests marché.", "Paris", "thomas.growth", "TR", 5),
            ("Full-stack + IA", "Je construis des MVPs en 2 semaines pour fondateurs early-stage.", "Remote", "amina.dev", "AB", 6),
            ("Ex-YC applicant, 2e startup", "Je cherche un co-fondateur tech sur un outil dev tools.", "San Francisco", "julie.build", "JK", 7),
            ("Angel investor early-stage", "J'investis dans des outils dev et edtech avec preuve de demande.", "London", "marc.angel", "MD", 8),
        ]
        for headline, bio, location, website, avatar, uid in profiles:
            conn.execute(
                """
                UPDATE users SET headline = ?, bio = ?, location = ?, website = ?, avatar = ?
                WHERE id = ? AND (headline = '' OR headline IS NULL)
                """,
                (headline, bio, location, website, avatar, uid),
            )

    item_count = conn.execute("SELECT COUNT(*) AS c FROM items").fetchone()["c"]
    if item_count < 8:
        extra_items = [
            (
                "idea",
                "postforge-linkedin",
                "PostForge",
                "Un SaaS qui génère automatiquement des posts LinkedIn à partir de ton expertise et de tes actualités.",
                "Founders, consultants, créateurs B2B",
                "Poster sur LinkedIn prend 2h/semaine et les gens recyclent les mêmes idées sans angle personnel.",
                "Importer ton site, tes articles, ton calendrier — l'IA propose 5 posts/semaine avec ton ton.",
                "Marketing",
                "validation",
                "29-49 EUR/mois",
                "co-fondateur growth, beta testeurs LinkedIn, feedback pricing",
                5,
                68,
                created,
                created,
            ),
            (
                "idea",
                "pr-guardian-ai",
                "PR Guardian",
                "Review IA de pull requests qui comprend le contexte métier du repo, pas seulement le style.",
                "Équipes dev 5-30 personnes, tech leads",
                "Les reviews manuelles sont lentes et les bots actuels flaggent du bruit sans valeur métier.",
                "Analyser diff + issues + ADR, résumer risques, suggérer tests manquants.",
                "Developer Tools",
                "validation",
                "12 EUR/dev/mois",
                "maintainers open source, design partners B2B",
                6,
                74,
                created,
                created,
            ),
            (
                "need",
                "api-uptime-indie",
                "Monitoring API simple pour indie hackers",
                "Je veux savoir quand mon API tombe sans payer Datadog ou configurer 15 alertes.",
                "Indie hackers, solo founders, micro-SaaS",
                "UptimeRobot est basique, Datadog est overkill et cher pour un side project.",
                "Ping + alerte Slack/SMS + page status publique en 5 minutes.",
                "Developer Tools",
                "open",
                "9-15 EUR/mois",
                "builder backend, premiers testeurs",
                7,
                61,
                created,
                created,
            ),
            (
                "idea",
                "chipflow-credits",
                "ChipFlow",
                "Wallet de crédits IA unifié pour les fondateurs qui testent 10 idées en parallèle.",
                "Founders, product builders, agences IA",
                "Chaque outil IA a son propre pricing — impossible de budgétiser la phase d'exploration.",
                "Un solde Chips, dépensé sur challenge IA, landing, ads test, rapports.",
                "AI Ops",
                "validation",
                "49 EUR/mois + crédits",
                "co-fondateur fintech, early adopters SafeChips",
                1,
                77,
                created,
                created,
            ),
        ]
        conn.executemany(
            """
            INSERT OR IGNORE INTO items (
                kind, slug, title, summary, target, problem, solution, category, status,
                price_hint, looking_for, creator_id, score, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            extra_items,
        )
        extra_signals = [
            (5, 2, "pay", 3, "Je paierais 29€ si les posts sonnent vraiment comme moi.", "29 EUR/mois", created),
            (5, 6, "problem", 2, "Je perds 3h/semaine sur LinkedIn.", "", created),
            (5, 8, "doubt", 2, "Taplio fait déjà 80% de ça.", "", created),
            (5, 1, "interview", 3, "Je veux être interviewé — je poste 5x/semaine.", "", created),
            (6, 3, "test", 3, "Je teste sur mon repo monorepo.", "", created),
            (6, 6, "cobuild", 3, "Je peux intégrer l'API GitHub.", "", created),
            (6, 7, "pay", 2, "12€/dev ok si ça réduit les reviews inutiles.", "12 EUR/dev", created),
            (7, 1, "problem", 3, "Exactement mon problème avec mon side project.", "", created),
            (7, 4, "cobuild", 2, "Je peux builder le backend.", "", created),
            (8, 2, "pay", 3, "Je paierais pour unifier mes outils IA.", "49 EUR/mois", created),
            (8, 5, "test", 2, "Je teste sur 3 idées ce mois.", "", created),
        ]
        conn.executemany(
            "INSERT INTO signals (item_id, user_id, type, strength, note, price, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            extra_signals,
        )
        extra_comments = [
            (5, 8, "risk", "Pourquoi pas ChatGPT + un prompt LinkedIn ? Il faut un wedge 10x sur le ton personnel.", created),
            (5, 2, "challenge", "La vraie question : est-ce que les gens paient pour écrire ou pour la distribution/analytics ?", created),
            (6, 2, "advice", "Commence par GitHub App sur 1 langage, pas multi-repo day 1.", created),
            (7, 3, "risk", "Marché saturé — Better Uptime, Checkly existent.", created),
            (8, 8, "advice", "Positionne ça comme couche validation fondateur, pas wallet générique.", created),
        ]
        conn.executemany(
            "INSERT INTO comments (item_id, user_id, mode, body, created_at) VALUES (?, ?, ?, ?, ?)",
            extra_comments,
        )
        extra_votes = [(5, 1, created), (5, 2, created), (5, 6, created), (6, 1, created), (6, 3, created), (7, 1, created), (8, 1, created), (8, 2, created)]
        conn.executemany(
            "INSERT OR IGNORE INTO item_votes (item_id, user_id, created_at) VALUES (?, ?, ?)",
            extra_votes,
        )

    challenge_reports = conn.execute(
        "SELECT COUNT(*) AS c FROM reports WHERE report_type = 'challenge_engine'"
    ).fetchone()["c"]
    if challenge_reports == 0:
        items = conn.execute("SELECT * FROM items ORDER BY id").fetchall()
        for row in items:
            item = dict_row(row)
            item_id = item["id"]
            counts = signal_counts(conn, item_id)
            comments = [
                dict_row(r)
                for r in conn.execute(
                    "SELECT * FROM comments WHERE item_id = ? ORDER BY created_at DESC LIMIT 8",
                    (item_id,),
                ).fetchall()
            ]
            summary, strengths, risks, next_steps, clarity, demand, risk, challenge_data, viability = (
                generate_challenge_engine(item, counts, comments)
            )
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

