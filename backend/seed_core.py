from backend.db import now

def seed(conn):
    exists = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()["c"]
    if exists:
        return

    created = now()
    users = [
        ("Nelson", "nelson", "founder", 180, created),
        ("Maya Chen", "maya", "product strategist", 80, created),
        ("Samir K.", "samir", "developer", 70, created),
        ("Lea Martin", "lea", "student founder", 60, created),
    ]
    conn.executemany(
        "INSERT INTO users (name, handle, role, chips, created_at) VALUES (?, ?, ?, ?, ?)",
        users,
    )

    items = [
        (
            "idea",
            "studymate-ai",
            "StudyMate AI",
            "Une IA qui transforme les cours en quiz adaptatifs pour les etudiants sous pression.",
            "Etudiants medecine, droit, prepa",
            "Les cours sont trop volumineux et les outils actuels ne savent pas prioriser ce qui tombe vraiment.",
            "Importer un cours, generer des quiz, detecter les lacunes et planifier les revisions.",
            "EdTech",
            "validation",
            "9-15 EUR/mois",
            "beta testers, feedback pricing, expert apprentissage",
            1,
            72,
            created,
            created,
        ),
        (
            "need",
            "prompt-library-team",
            "Une librairie de prompts partageable pour equipes",
            "Notre agence perd ses meilleurs prompts entre Slack, Notion et Google Docs.",
            "Agences marketing et equipes contenu",
            "Les prompts performants ne sont pas versionnes, testes ou reutilisables.",
            "Un espace pour classer, noter, partager et comparer les prompts d'equipe.",
            "AI Ops",
            "open",
            "15-30 EUR/mois",
            "builders, interviews utilisateurs",
            2,
            67,
            created,
            created,
        ),
        (
            "idea",
            "dev-dependency-radar",
            "Dependency Radar",
            "Un dashboard qui detecte les packages npm critiques avant qu'ils cassent votre build.",
            "Maintainers, equipes frontend, CTO de petites equipes",
            "Les alertes arrivent trop tard, et les changelogs importants sont noyes dans le bruit.",
            "Scanner package-lock, mesurer risque, resumer changelogs et proposer un plan de migration.",
            "Developer Tools",
            "validation",
            "19 EUR/mois par repo",
            "maintainers, dev rel, premiers clients B2B",
            3,
            81,
            created,
            created,
        ),
        (
            "need",
            "micro-commerce-stock",
            "Un outil simple pour prevoir les ruptures de stock local",
            "Les petits commerces n'ont pas besoin d'un ERP complet, juste de savoir quoi commander demain.",
            "Epiceries, salons, petits commerces independants",
            "Les commandes sont faites au feeling et les ruptures coutent des ventes.",
            "Prediction simple par ventes passees, saison et calendrier local.",
            "Commerce",
            "open",
            "20-50 EUR/mois",
            "createur no-code, test terrain, commercants pilotes",
            4,
            58,
            created,
            created,
        ),
    ]
    conn.executemany(
        """
        INSERT INTO items (
            kind, slug, title, summary, target, problem, solution, category, status,
            price_hint, looking_for, creator_id, score, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        items,
    )

    signals = [
        (1, 2, "problem", 2, "Je revise avec des fiches eparpillees, ce serait utile.", "", created),
        (1, 3, "pay", 3, "Si les quiz sont vraiment meilleurs que ChatGPT.", "9 EUR/mois", created),
        (1, 4, "doubt", 1, "Le risque c'est que les etudiants copient deja leurs cours dans ChatGPT.", "", created),
        (2, 1, "problem", 2, "Je vis ca aussi dans mes projets IA.", "", created),
        (2, 3, "cobuild", 3, "Je peux aider sur une extension Chrome.", "", created),
        (3, 1, "pay", 3, "Je paierais si ca me fait gagner une heure par semaine.", "19 EUR/mois", created),
        (3, 2, "interview", 3, "Je veux etre interviewee pour expliquer notre workflow frontend.", "", created),
        (3, 4, "test", 2, "Je peux tester sur un projet open source.", "", created),
        (4, 2, "problem", 3, "Mon oncle a exactement ce probleme dans sa boutique.", "", created),
        (4, 1, "intro", 2, "Je peux te presenter un commercant pour tester.", "", created),
    ]
    conn.executemany(
        """
        INSERT INTO signals (item_id, user_id, type, strength, note, price, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        signals,
    )

    comments = [
        (1, 3, "risk", "Pourquoi l'utilisateur ne ferait pas exactement ca avec ChatGPT + un prompt ?", created),
        (1, 2, "advice", "Il faut commencer par une niche dure, par exemple medecine premiere annee.", created),
        (2, 1, "challenge", "La vraie valeur serait peut-etre le scoring des prompts, pas seulement le rangement.", created),
        (3, 2, "risk", "Le marche dev tool est exigeant : il faut une integration GitHub impeccable.", created),
        (3, 4, "advice", "Proposer un rapport hebdo digestible pourrait etre plus fort qu'un dashboard.", created),
        (4, 1, "risk", "Le souci sera l'acquisition terrain, pas la tech.", created),
    ]
    conn.executemany(
        "INSERT INTO comments (item_id, user_id, mode, body, created_at) VALUES (?, ?, ?, ?, ?)",
        comments,
    )

