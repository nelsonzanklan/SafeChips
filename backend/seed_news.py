from backend.config import NEWS_IMAGES
from backend.db import now

DEMO_LONG_NEWS_TITLE = "[TEST] Article géant — testez Voir plus / Voir moins"

DEMO_LONG_NEWS_BODY = """
Les fondateurs qui construisent sur SafeChips vivent une accélération sans précédent de l'innovation produit. Ce billet de démonstration est volontairement très long pour valider le comportement pliable du fil d'actualités : repli à trois lignes, dégradé en bas du texte, animation fluide à l'ouverture, et retour au repli avec « Voir moins ».

Premier bloc de contexte. L'intelligence artificielle générative a déplacé le goulot d'étranglement de l'exécution vers la validation marché. Avant, une équipe passait six mois à coder un MVP ; aujourd'hui, le même MVP peut exister en deux semaines. La conséquence directe : les idées se multiplient, la concurrence sur chaque niche s'intensifie, et la capacité à prouver la demande avant de scaler devient le différenciateur numéro un.

Deuxième bloc. Les investisseurs early-stage observent une montée des signaux qualitatifs : votes communautaires, commentaires structurés, demandes de contact, et taux de rétention sur des waitlists organiques. Les métriles vanity — followers, likes sans intention — perdent du terrain face aux indicateurs d'intention d'achat. Sur SafeChips, chaque upvote sur une idée, chaque message au créateur, chaque « je paierais pour ça » compte dans le score de validation.

Troisième bloc. La fragmentation des canaux de distribution complique la vie des indie hackers. SEO saturé, ads plus chers, algorithmes sociaux imprévisibles. Les builders qui gagnent en 2026 combinent trois leviers : une audience propriétaire (newsletter, communauté), un wedge produit ultra-spécifique (un workflow, un métier), et une boucle de feedback rapide avec leurs premiers utilisateurs. Ce n'est plus « build in public » pour le spectacle — c'est build in public pour apprendre plus vite que la concurrence.

Quatrième bloc — marché B2B. Les acheteurs professionnels veulent moins de démos génériques et plus de preuves que vous comprenez leur douleur opérationnelle. Les meilleurs pitchs commencent par une histoire client réelle, pas par une slide « TAM ». Les fondateurs B2B qui utilisent SafeChips pour tester leurs hypothèses avant un premier appel commercial réduisent leurs cycles de vente de plusieurs semaines.

Cinquième bloc — conformité et confiance. L'AI Act européen, les audits SOC2 attendus par les entreprises US, et la sensibilité croissante aux données personnelles imposent aux startups de concevoir la compliance dès le jour un. Ignorer ce sujet jusqu'à la série A coûte cher : refontes produit, deals perdus, équipes juridiques externes facturées au quart d'heure.

Sixième bloc — équipe fondatrice. Le co-founding reste le facteur de succès le plus sous-estimé dans les études longitudinales. Solo founders réussissent, mais les duos complémentaires (produit + distribution, tech + domaine métier) survivent plus longtemps et lèvent plus facilement. SafeChips facilite la découverte de co-fondateurs via les profils builders et les fils de discussion thématiques.

Septième bloc — pricing et packaging. Trop de SaaS se lancent avec un seul plan à 29$/mois sans tester l'élasticité prix. Les expérimentations A/B sur les landing pages, les offres lifetime pour early adopters, et les plans annuels avec onboarding premium révèlent souvent une willingness-to-pay 2 à 4 fois supérieure à ce que le fondateur imaginait.

Huitième bloc — internationalisation. Traduire une app ne suffit pas. Paiements locaux, support dans la langue, conformité fiscale, et adaptation du messaging culturel séparent les produits qui « marchent en France » de ceux qui deviennent vraiment globaux. Les niches verticales (comptables en Allemagne, cliniques au Brésil) offrent parfois plus de marge que les marchés horizontaux saturés.

Neuvième bloc — rétention. L'acquisition sans rétention est un trou sans fond. Les équipes data-driven instrumentent leurs funnels dès la beta : activation (première valeur en moins de 10 minutes), habitude (retour J7), et expansion (upsell naturel). Un churn mensuel de 8% vs 3% fait la différence entre une entreprise viable et un zombie à metrics flat.

Dixième bloc — levée de fonds. Le marché VC 2026 est sélectif mais pas fermé. Les rounds seed se font sur des preuves de traction reproductibles, pas sur des visions PowerPoint. Les fondateurs qui arrivent en meeting avec une liste de clients payants, un NPS documenté, et une roadmap co-construite avec les users ont un avantage structurel.

Onzième bloc — outillage développeur. Rust, TypeScript, Python, les stacks convergent vers des monorepos avec CI rapide et preview deployments. Le temps gagné sur l'infra se réinvestit dans la conversation client. Les agents IA qui génèrent du code accélèrent les prototypes mais n' remplacent pas la judgment call sur ce qu'il faut construire ensuite.

Douzième bloc — éthique produit. Dark patterns, dark growth, et engagement artificiel se retournent contre les marques quand la communauté les expose. La confiance long terme se construit avec transparence sur les limitations du produit, politique de données claire, et support humain accessible. Les utilisateurs SafeChips valorisent les créateurs qui assument leurs choix.

Treizième bloc — scénario de conclusion. Si vous lisez jusqu'ici après avoir cliqué « Voir plus », le test est réussi : le déploiement du texte est fluide, le bouton « Voir moins » vous ramène au repli sans saut visuel brutal, et le fil reste lisible. Vous pouvez supprimer cet article de démo quand vous n'en avez plus besoin — il est repérable par son titre préfixé [TEST].

Merci de tester SafeChips. Continuez à valider vos idées, challenger les hypothèses des autres builders, et construire des produits que les gens veulent vraiment payer — pas seulement liker.
""".strip()

def patch_news_images(conn):
    rows = conn.execute("SELECT id, title, image_url FROM posts WHERE kind = 'news'").fetchall()
    for row in rows:
        if row["image_url"]:
            continue
        url = ""
        for prefix, img in NEWS_IMAGES.items():
            if row["title"].startswith(prefix):
                url = img
                break
        if url:
            conn.execute("UPDATE posts SET image_url = ? WHERE id = ?", (url, row["id"]))

def seed_news(conn):
    if conn.execute("SELECT COUNT(*) AS c FROM posts WHERE kind = 'news'").fetchone()["c"] > 0:
        return
    created = now()
    articles = [
        (1, "news", "Les agents IA autonomes passent en production chez les Fortune 500", "Des équipes ops déploient des agents capables d'enchaîner 20+ étapes sans intervention humaine.", "IA", "TechCrunch", NEWS_IMAGES["Les agents IA"], "Les géants de la tech accélèrent sur les workflows agentiques : support client, compliance, et revue de contrats. Les fondateurs indie ont une fenêtre de 12-18 mois pour des outils verticaux avant la consolidation.", created, created),
        (3, "news", "YC W26 : 40% des batchs touchent à l'infrastructure IA", "La nouvelle vague YC mise sur les couches outils, pas seulement les apps chat.", "Startups", "YC Blog", NEWS_IMAGES["YC W26"], "Co-founder matching, evals, fine-tuning pipelines et observabilité dominent les candidatures. Signal fort pour les builders B2B dev tools.", created, created),
        (6, "news", "L'UE finalise l'AI Act : ce que les fondateurs doivent anticiper", "Transparence, documentation et risque systémique : checklist pratique.", "Policy", "EU Commission", NEWS_IMAGES["L'UE finalise"], "Les startups qui vendent en Europe doivent documenter leurs modèles et prévoir des processus de revue humaine pour les cas à haut risque.", created, created),
        (2, "news", "Le marché des micro-SaaS franchit les 12 Md$ de ARR cumulé", "Indie hackers et petites équipes captent des niches ignorées par les géants.", "Business", "Indie Hackers", NEWS_IMAGES["Le marché des micro-SaaS"], "Les wedges verticaux (un métier, un workflow) battent les plateformes horizontales sur la conversion et le churn.", created, created),
        (8, "news", "Apple Intelligence s'ouvre aux développeurs tiers en 2026", "On-device models et Private Cloud Compute changent la donne privacy-first.", "Hardware", "Apple Newsroom", NEWS_IMAGES["Apple Intelligence"], "Opportunité pour des apps qui combinent local + cloud sans envoyer les données utilisateur en clair.", created, created),
        (5, "news", "TikTok Shop dépasse Amazon sur certains segments beauté US", "Le social commerce redéfinit la découverte produit pour les DTC.", "Commerce", "Modern Retail", NEWS_IMAGES["TikTok Shop"], "Les marques qui maîtrisent UGC + créateurs ont un CAC 3-5x inférieur au paid search classique.", created, created),
        (7, "news", "Rust devient le langage #1 pour les nouveaux projets infra", "Survey Stack Overflow 2026 : sécurité mémoire et perf au sommet.", "Dev Tools", "Stack Overflow", NEWS_IMAGES["Rust devient"], "Fenêtre pour des outils DX Rust (testing, deploy, observabilité) encore sous-servie comparé à l'écosystème JS.", created, created),
        (4, "news", "Open-source LLM à 70B rivalise avec GPT-4 sur le raisonnement code", "La démocratisation des modèles compresse les marges des API pures.", "IA", "Hugging Face", NEWS_IMAGES["Open-source LLM"], "Les fondateurs doivent construire sur workflow + données propriétaires, pas sur le wrapper modèle seul.", created, created),
    ]
    conn.executemany(
        """
        INSERT INTO posts (user_id, kind, title, excerpt, category, source, image_url, body, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        articles,
    )
    news_ids = [r["id"] for r in conn.execute("SELECT id FROM posts WHERE kind = 'news' ORDER BY id").fetchall()]
    for pid in news_ids:
        for uid in [1, 2, 3]:
            conn.execute(
                "INSERT OR IGNORE INTO post_votes (post_id, user_id, value, created_at) VALUES (?, ?, 1, ?)",
                (pid, uid, created),
            )
    replies = [
        (news_ids[0], 2, "Ça change tout pour les SaaS verticals ops — qui construit le Zapier des agents ?", created),
        (news_ids[0], 3, "Le risque c'est la fiabilité en prod. Besoin d'observabilité native.", created),
        (news_ids[1], 1, "On voit la même chose sur SafeChips : les fondateurs veulent des outils, pas des chatbots.", created),
        (news_ids[3], 4, "Micro-SaaS = parfait pour valider avant de lever. Moins de vanity metrics.", created),
    ]
    for pid, uid, body, ts in replies:
        if pid:
            conn.execute(
                "INSERT INTO post_replies (post_id, user_id, body, created_at) VALUES (?, ?, ?, ?)",
                (pid, uid, body, ts),
            )


def seed_news_demo_long(conn):
    """Article de test très long — idempotent, ré-inséré si absent."""
    exists = conn.execute(
        "SELECT id FROM posts WHERE kind = 'news' AND title = ?",
        (DEMO_LONG_NEWS_TITLE,),
    ).fetchone()
    if exists:
        return
    created = now()
    conn.execute(
        """
        INSERT INTO posts (user_id, kind, title, excerpt, category, source, image_url, body, created_at, updated_at)
        VALUES (?, 'news', ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            1,
            DEMO_LONG_NEWS_TITLE,
            "Post de démo volontairement énorme pour tester le pliage « Voir plus » sur le fil actualités.",
            "IA",
            "SafeChips QA",
            NEWS_IMAGES["Les agents IA"],
            DEMO_LONG_NEWS_BODY,
            created,
            created,
        ),
    )
    post_id = conn.execute("SELECT last_insert_rowid() AS id").fetchone()["id"]
    for uid in [1, 2, 3]:
        conn.execute(
            "INSERT OR IGNORE INTO post_votes (post_id, user_id, value, created_at) VALUES (?, ?, 1, ?)",
            (post_id, uid, created),
        )
    conn.execute(
        "INSERT INTO post_replies (post_id, user_id, body, created_at) VALUES (?, ?, ?, ?)",
        (
            post_id,
            2,
            "Parfait pour tester le Voir plus — le texte devrait se replier sur 3 lignes.",
            created,
        ),
    )

