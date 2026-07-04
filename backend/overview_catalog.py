"""Contenu brainstorm complet par slug — alimente l'onglet Aperçu."""


def _features(*items):
    return [{"title": t, "detail": d, "priority": p} for t, d, p in items]


OVERVIEW_BY_SLUG = {
    "studymate-ai": {
        "pitch": "Le copilote de révision qui transforme tes cours en quiz adaptatifs et te dit quoi réviser avant le partiel — pas un ChatGPT générique.",
        "description": (
            "StudyMate AI s'adresse aux étudiants en filières exigeantes (médecine, droit, prépa, ingénieur) qui croulent sous le volume de cours et manquent d'un système de révision structuré. "
            "Aujourd'hui ils jonglent entre PDF, Anki manuel, fiches Word et prompts ChatGPT sans vision claire de leurs lacunes.\n\n"
            "Le produit ingère cours PDF, slides et notes, extrait les concepts clés, génère des quiz adaptatifs et construit un planning J-14 → J-1 aligné sur les examens réels. "
            "L'objectif n'est pas de « résumer » mais de prouver la maîtrise par la pratique espacée et la détection des zones à haut risque.\n\n"
            "Pourquoi maintenant : l'IA rend possible une personnalisation par notion à coût marginal, et les étudiants paient déjà pour des outils fragmentés (Anki+, Notion AI, tuteurs privés)."
        ),
        "vision": "Devenir le cockpit de révision n°1 en Europe pour les études longues — là où la pression est maximale et la willingness-to-pay réelle.",
        "problem": "Les cours sont trop volumineux. Les outils actuels ne priorisent pas ce qui tombe vraiment à l'examen et ne suivent pas la progression dans le temps — résultat : révisions paniquées la veille.",
        "need": "Réviser moins mais mieux, avec une preuve chiffrée de maîtrise par chapitre avant le partiel.",
        "solution": "Import → extraction concepts → quiz adaptatifs → heatmap lacunes → planning auto avec rappels.",
        "product": "Web app mobile-first : bibliothèque de cours, mode révision guidée, examen blanc chronométré, tableau de confiance par chapitre.",
        "differentiation": "Spécialisation filière (ex. med L2) + scoring de préparation examen vs résumé générique.",
        "persona": {
            "name": "Lina",
            "role": "Étudiante médecine L2, 22 ans",
            "pain": "4 000 pages à assimiler, aucune idée de ce qu'elle maîtrise vraiment.",
            "quote": "Je n'ai pas besoin d'un autre résumé — j'ai besoin de savoir ce qui va tomber et ce que je rate.",
        },
        "hypothesis": "Les étudiants paieront 9–15€/mois si le score de préparation augmente visiblement en 2 semaines.",
        "features": _features(
            ("Import PDF / OCR / Notion", "Pipeline ingestion multi-format", "P0"),
            ("Quiz adaptatifs par notion", "Difficulté dynamique selon erreurs", "P0"),
            ("Heatmap des lacunes", "Vue chapitre × maîtrise", "P0"),
            ("Planning J-14 → J-1", "Rappels push + sessions courtes", "P0"),
            ("Examen blanc chronométré", "Simulation conditions réelles", "P1"),
            ("Export fiches synthèse", "PDF partageable", "P1"),
        ),
        "pricing": {"model": "Freemium → Pro étudiant", "range": "9–15 EUR/mois", "notes": "Gratuit : 2 cours / 50 questions. Pro : illimité + examens blancs."},
        "validation": {"plan": "50 étudiants med L2 en beta fermée, mesure score préparation avant/après 14 jours.", "metrics": ["40% rétention J7", "5+ sessions/semaine", "15 intentions pay"]},
        "roadmap": [
            {"phase": "S0 — Interviews", "goal": "10 étudiants med + pricing", "weeks": "Sem. 1–2"},
            {"phase": "S1 — MVP med L2", "goal": "Import PDF + quiz + heatmap", "weeks": "Sem. 3–6"},
            {"phase": "S2 — Beta fermée", "goal": "50 users actifs", "weeks": "Sem. 7–10"},
        ],
        "risks": ["ChatGPT gratuit suffit pour une partie des users", "Saisonnalité forte (hors partiels)", "Contenu copyright des cours"],
        "looking_for": "Beta testeurs médecine L2/L3, expert sciences cognitives, feedback pricing.",
    },
    "prompt-library-team": {
        "pitch": "Le GitHub des prompts d'équipe — versionner, scorer et réutiliser les meilleurs prompts sans les perdre dans Slack.",
        "description": (
            "Les agences marketing et équipes contenu IA perdent leurs prompts gagnants entre Slack, Notion et Google Docs. "
            "Personne ne sait quelle version a produit le meilleur output, qui l'a écrite, ni comment la réutiliser avec les bonnes variables.\n\n"
            "Ce produit centralise les prompts en workspace d'équipe : versioning, tags métier, playground multi-modèle, scoring qualitatif et extension Chrome pour capturer un prompt depuis n'importe où.\n\n"
            "Le marché B2B « AI ops » interne explose : chaque équipe de 5+ personnes a ce problème mais utilise des hacks Notion non scalables."
        ),
        "vision": "Devenir le standard de gouvernance des prompts pour les équipes créatives B2B.",
        "problem": "Prompts performants non versionnés, non testés, non partageables — perte de savoir à chaque rotation.",
        "need": "Un repo central avec gouvernance, ownership et historique de performance.",
        "solution": "Workspace + bibliothèque searchable + playground + variables dynamiques + intégrations.",
        "product": "SaaS B2B : workspace, bibliothèque, analytics par prompt, extension Chrome.",
        "differentiation": "Scoring qualitatif par équipe + variables métier vs simple copier-coller Notion.",
        "persona": {"name": "Marc", "role": "Head of content, agence 12 personnes", "pain": "Chaque junior réinvente les prompts du senior parti.", "quote": "On a 200 prompts dans 15 channels Slack — c'est ingérable."},
        "hypothesis": "Une agence paiera 30€/mois si elle gagne 3h/semaine sur la production contenu.",
        "features": _features(
            ("Bibliothèque versionnée", "Tags, owners, historique", "P0"),
            ("Playground multi-modèle", "Test GPT / Claude côte à côte", "P0"),
            ("Variables {client}/{ton}", "Réutilisation sans erreur", "P0"),
            ("Score qualité interne", "Vote + commentaires équipe", "P1"),
            ("Extension Chrome", "Capture prompt depuis le web", "P1"),
            ("Sync Notion / Docs", "Import-export bidirectionnel", "P2"),
        ),
        "pricing": {"model": "Par workspace", "range": "15–30 EUR/mois", "notes": "Starter 5 sièges. Team : SSO + audit log."},
        "validation": {"plan": "5 agences pilotes 2 semaines, mesure temps gagné + NPS.", "metrics": ["5 agences pilotes", "3h/semaine économisées déclarées", "8+ prompts versionnés/équipe"]},
        "roadmap": [
            {"phase": "S0", "goal": "5 interviews agences", "weeks": "Sem. 1–2"},
            {"phase": "S1", "goal": "MVP bibliothèque + playground", "weeks": "Sem. 3–5"},
            {"phase": "S2", "goal": "Extension Chrome + billing", "weeks": "Sem. 6–8"},
        ],
        "risks": ["Notion ajoute versioning prompts", "Adoption lente sans champion interne"],
        "looking_for": "Design partners agences 5–20 personnes, builders intégrations.",
    },
    "dev-dependency-radar": {
        "pitch": "Sais quels packages npm vont casser ton build avant la CI — avec un plan de migration clair.",
        "description": (
            "Les équipes frontend découvrent les breaking changes npm en production ou en CI, quand il est trop tard. "
            "Dependabot et les alertes GitHub noient les équipes dans le bruit sans priorisation métier.\n\n"
            "Dependency Radar scanne package-lock, score le risque (CVE, breaking, maintenance), résume les changelogs en langage clair et propose un plan de migration hebdomadaire digestible pour le tech lead.\n\n"
            "Cible : maintainers et équipes 5–30 devs qui n'ont pas de équipe sécurité dédiée mais portent la dette deps."
        ),
        "vision": "Le Waze des dépendances — toujours savoir quoi mettre à jour cette semaine et pourquoi.",
        "problem": "Alertes tardives, changelogs illisibles, updates groupées risquées.",
        "need": "Vue priorisée : quoi updater, risque, comment migrer sans surprise.",
        "solution": "Scan lockfile + scoring + résumé IA + suggestions PR groupées.",
        "product": "GitHub App + dashboard + alertes Slack + rapport hebdo lead.",
        "differentiation": "Priorisation risque métier + plan migration vs alertes brutes.",
        "persona": {"name": "Samir", "role": "Tech lead, équipe frontend 8", "pain": "Perd 2h/semaine à trier les PR Dependabot.", "quote": "Je veux un digest, pas 40 notifications."},
        "hypothesis": "12€/dev/mois si le rapport hebdo fait gagner 1h+ par dev.",
        "features": _features(
            ("GitHub App multi-repo", "Connexion en 2 clics", "P0"),
            ("Score risque package", "CVE + breaking + bus factor", "P0"),
            ("Résumé changelog IA", "Langage clair par update", "P0"),
            ("Alertes Slack seuils", "Critique / warning / info", "P1"),
            ("Suggestion PR groupée", "Bump sûr en un clic", "P1"),
            ("ROI incidents évités", "Historique valeur", "P2"),
        ),
        "pricing": {"model": "Par dev / mois", "range": "12 EUR/dev/mois", "notes": "14j gratuits. -15% OSS."},
        "validation": {"plan": "3 repos OSS + 2 équipes B2B design partners.", "metrics": ["3 repos connectés", "1h/semaine gagnée déclarée", "2 équipes payantes pilotes"]},
        "roadmap": [
            {"phase": "S0", "goal": "GitHub App + scan basique", "weeks": "Sem. 1–3"},
            {"phase": "S1", "goal": "Scoring + résumés IA", "weeks": "Sem. 4–6"},
            {"phase": "S2", "goal": "PR suggestions + billing", "weeks": "Sem. 7–9"},
        ],
        "risks": ["GitHub améliore Dependabot", "Faux positifs fatiguent les équipes"],
        "looking_for": "Maintainers OSS, design partners B2B monorepo.",
    },
    "micro-commerce-stock": {
        "pitch": "Demain tu commandes quoi ? Réponse en 30 secondes pour ton commerce local — sans ERP.",
        "description": (
            "Épiceries, salons et cavistes commandent au feeling. Les ruptures coûtent des ventes ; le surstock immobilise la trésorerie. "
            "Les ERP sont overkill et les tableurs Excel ne prédisent rien.\n\n"
            "Outil tablette-first : import ventes CSV ou caisse légère, prédiction 7–14 jours par SKU, alertes rupture et bon de commande fournisseur en un tap.\n\n"
            "Go-to-market terrain : commerçants indépendants, acquisition locale, pricing accessible 20–50€/mois."
        ),
        "vision": "L'assistant commande du commerce de proximité — simple comme une app météo.",
        "problem": "Commandes au feeling, ruptures fréquentes, pas de visibilité stock critique.",
        "need": "Savoir quoi commander demain sans formation ERP.",
        "solution": "Ventes passées + saison + calendrier local → liste commande suggérée.",
        "product": "App tablette/mobile : dashboard stock, alertes, export bon commande.",
        "differentiation": "Ultra-simple terrain vs ERP ; vertical commerce local vs solutions retail enterprise.",
        "persona": {"name": "Sophie", "role": "Gérante épicerie fine, 1 employée", "pain": "Ruptures fromage chaque mois, surstock boissons été.", "quote": "Je n'ai pas le temps d'un logiciel compliqué."},
        "hypothesis": "20€/mois si une rupture évitée/mois couvre l'abonnement.",
        "features": _features(
            ("Import CSV ventes", "Setup < 15 min", "P0"),
            ("Prévision 7j par SKU", "Algo saison simple", "P0"),
            ("Alertes rupture", "Push + email", "P0"),
            ("Bon commande fournisseur", "Export PDF / email", "P1"),
            ("Calendrier événements locaux", "Fêtes, marchés, vacances", "P1"),
            ("Inventaire rapide terrain", "Mode scan mobile", "P2"),
        ),
        "pricing": {"model": "Abonnement local", "range": "20–50 EUR/mois", "notes": "Essai 30j. Multi-site en option."},
        "validation": {"plan": "5 commerçants pilotes 4 semaines, mesure ruptures évitées.", "metrics": ["5 pilotes terrain", "1+ rupture évitée/mois", "3 prêts à payer"]},
        "roadmap": [
            {"phase": "S0", "goal": "5 interviews commerçants", "weeks": "Sem. 1–2"},
            {"phase": "S1", "goal": "MVP CSV + prévision", "weeks": "Sem. 3–6"},
            {"phase": "S2", "goal": "Pilotes terrain", "weeks": "Sem. 7–10"},
        ],
        "risks": ["Adoption digitale faible chez seniors", "Données ventes incomplètes"],
        "looking_for": "Commerçants pilotes, créateur no-code, intros terrain.",
    },
    "postforge-linkedin": {
        "pitch": "5 posts LinkedIn/semaine dans TA voix — générés depuis ton vrai expertise, pas des templates génériques.",
        "description": (
            "Poster sur LinkedIn prend 2h/semaine. Les fondateurs recyclent les mêmes angles ; Taplio et ChatGPT sonnent robot sans personnalité.\n\n"
            "PostForge ingère site, articles, newsletter et calendrier, calibre le ton sur tes posts existants et propose 5 drafts/semaine avec hooks testés — validation en 10 minutes.\n\n"
            "Marché : consultants, founders B2B et créateurs qui veulent distribution sans sacrifier le deep work."
        ),
        "vision": "Le calendrier éditorial LinkedIn qui écrit comme toi, pas comme un bot.",
        "problem": "2h/semaine perdues, contenu générique, pas de système éditorial.",
        "need": "Présence régulière authentique sans rédiger from scratch.",
        "solution": "Ingestion sources → calibrage ton → 5 drafts/semaine → planification native.",
        "product": "SaaS : onboarding voix, file idées, éditeur hooks, analytics engagement.",
        "differentiation": "Calibrage voix personnelle vs templates Taplio ; workflow validation 10 min.",
        "persona": {"name": "Thomas", "role": "Consultant B2B SaaS", "pain": "Veut être visible mais déteste rédiger.", "quote": "Si ça sonne comme ChatGPT je ne publie pas."},
        "hypothesis": "29€/mois si 5 posts publiés/semaine avec engagement ≥ baseline.",
        "features": _features(
            ("Import site + newsletter", "Sources expertise réelle", "P0"),
            ("Calibrage ton (5 posts)", "Voice fingerprint", "P0"),
            ("5 drafts / semaine", "Angles variés auto", "P0"),
            ("Hooks par industrie", "Bibliothèque testée", "P1"),
            ("Planification LinkedIn", "Queue native", "P1"),
            ("Analytics vs baseline", "Engagement tracking", "P1"),
        ),
        "pricing": {"model": "Créateur solo → Pro", "range": "29–49 EUR/mois", "notes": "Solo 29€. Pro 49€ équipe 3 sièges."},
        "validation": {"plan": "20 founders LinkedIn actifs, mesure posts publiés + engagement.", "metrics": ["20 beta users", "3+ posts/semaine/user", "10 intentions pay"]},
        "roadmap": [
            {"phase": "S0", "goal": "Calibrage ton MVP", "weeks": "Sem. 1–3"},
            {"phase": "S1", "goal": "Pipeline 5 drafts/sem", "weeks": "Sem. 4–6"},
            {"phase": "S2", "goal": "LinkedIn scheduling", "weeks": "Sem. 7–9"},
        ],
        "risks": ["Taplio copie le calibrage voix", "LinkedIn API restrictions"],
        "looking_for": "Co-fondateur growth, beta testeurs LinkedIn 5x/semaine.",
    },
    "pr-guardian-ai": {
        "pitch": "Review IA de PR qui comprend le contexte métier du repo — pas le style de code.",
        "description": (
            "Les reviews manuelles sont lentes. CodeRabbit et bots similaires flaggent du bruit sans valeur métier — les devs ignorent les commentaires.\n\n"
            "PR Guardian lit diff + issues liées + ADR, résume risques produit, détecte tests manquants et suggère des patches ciblés. Le tech lead reçoit un digest hebdo, pas 40 alertes.\n\n"
            "Cible équipes 5–30 devs B2B qui ship vite mais portent la dette review."
        ),
        "vision": "Chaque PR expliquée en langage métier avant merge.",
        "problem": "Reviews lentes, bots bruyants, risque métier invisible dans le diff.",
        "need": "Reviews qui comprennent le « pourquoi » et les edge cases business.",
        "solution": "GitHub App + contexte issues/ADR + score risque + suggestions ciblées.",
        "product": "App GitHub : commentaires PR, checklist release, rapport hebdo lead.",
        "differentiation": "Contexte métier repo vs lint/style ; digest vs spam.",
        "persona": {"name": "Julie", "role": "Eng manager, startup 18 devs", "pain": "Reviews backlog 3 jours, bots ignorés.", "quote": "Je veux savoir si cette PR casse le billing."},
        "hypothesis": "12€/dev/mois si temps review réduit de 30%.",
        "features": _features(
            ("GitHub App + contexte ADR", "Issues + spec liées", "P0"),
            ("Résumé risque métier/PR", "Langage non-tech friendly", "P0"),
            ("Tests manquants détectés", "Edge cases suggérés", "P0"),
            ("Règles custom équipe", "Par repo / squad", "P1"),
            ("Rapport hebdo lead", "Dette review digest", "P1"),
            ("Suggestions patch ciblées", "Pas le style, le risque", "P1"),
        ),
        "pricing": {"model": "Par dev", "range": "12 EUR/dev/mois", "notes": "14j trial. -15% OSS."},
        "validation": {"plan": "2 monorepos design partners, mesure temps review avant/après.", "metrics": ["2 repos pilotes", "-30% temps review", "5 devs NPS 8+"]},
        "roadmap": [
            {"phase": "S0", "goal": "GitHub App + diff analysis", "weeks": "Sem. 1–4"},
            {"phase": "S1", "goal": "Contexte issues/ADR", "weeks": "Sem. 5–7"},
            {"phase": "S2", "goal": "Billing + rapport lead", "weeks": "Sem. 8–10"},
        ],
        "risks": ["GitHub Copilot reviews natif", "Hallucinations sur gros diffs"],
        "looking_for": "Maintainers OSS, équipes monorepo design partners.",
    },
    "api-uptime-indie": {
        "pitch": "Monitoring API en 5 minutes — ping, alerte Slack et status page sans Datadog.",
        "description": (
            "Indie hackers découvrent les pannes API via les users sur Twitter. UptimeRobot est basique pour JSON ; Datadog est overkill à 50€+/mois.\n\n"
            "Setup guidé : checks HTTP + assertions JSON, alertes Slack/email/SMS, status page brandée, historique 90j. Pensé pour side projects et micro-SaaS.\n\n"
            "Distribution : communautés indie, Product Hunt, intégration SafeChips pour idées en validation."
        ),
        "vision": "Le monitoring par défaut de l'indie hacker — installé avant le premier client payant.",
        "problem": "Pannes découvertes trop tard, outils trop chers ou trop basiques.",
        "need": "Savoir quand l'API tombe et rassurer les users avec une status page pro.",
        "solution": "Checks JSON + alertes multi-canal + status page 5 min setup.",
        "product": "Console : monitors, alertes, status page, webhook incident.",
        "differentiation": "Assertions JSON natives + onboarding 5 min vs Datadog complexity.",
        "persona": {"name": "Alex", "role": "Solo founder micro-SaaS", "pain": "API down 2h sans le savoir, 3 users churn.", "quote": "Je veux juste un ping et une page status."},
        "hypothesis": "9€/mois si setup < 5 min et première alerte utile < 7 jours.",
        "features": _features(
            ("Checks HTTP + JSON", "Assertions body/status", "P0"),
            ("Alertes Slack/email", "Escalade configurable", "P0"),
            ("Status page brandée", "Custom domain option", "P0"),
            ("Setup guidé 5 min", "Wizard onboarding", "P0"),
            ("Historique 90j", "Uptime % export", "P1"),
            ("Webhook incident", "Pause billing trigger", "P2"),
        ),
        "pricing": {"model": "Tier indie", "range": "9–15 EUR/mois", "notes": "Free 3 monitors. Indie 9€. Pro 15€ SMS."},
        "validation": {"plan": "20 indie hackers, mesure time-to-first-alert.", "metrics": ["20 signups", "Setup < 5 min median", "8 payants"]},
        "roadmap": [
            {"phase": "S0", "goal": "MVP monitors + Slack", "weeks": "Sem. 1–3"},
            {"phase": "S1", "goal": "Status page + billing", "weeks": "Sem. 4–6"},
            {"phase": "S2", "goal": "SMS + custom domain", "weeks": "Sem. 7–9"},
        ],
        "risks": ["Better Uptime / Checkly compétition", "Marges SMS faibles"],
        "looking_for": "Indie hackers testeurs, feedback onboarding.",
    },
    "chipflow-credits": {
        "pitch": "Un wallet de crédits IA pour tester 10 idées en parallèle — un solde, une vision budget.",
        "description": (
            "Les fondateurs jonglent entre ChatGPT Plus, Midjourney, outils landing, ads test — impossible de budgétiser la phase d'exploration.\n\n"
            "ChipFlow unifie les crédits Chips : dépensables sur challenge IA, landing, ads sandbox et rapports SafeChips. Dashboard par idée, alertes seuil, ROI par hypothèse.\n\n"
            "Couche fintech légère pour la validation fondateur — pas un wallet crypto générique."
        ),
        "vision": "Le compte courant de l'exploration produit pour fondateurs multi-idées.",
        "problem": "Pricing fragmenté, pas de visibilité budget par idée, surconsommation IA.",
        "need": "Un solde unique pour toute la stack d'exploration early-stage.",
        "solution": "Wallet Chips + tracking par projet + intégrations SafeChips natives.",
        "product": "Dashboard : solde, dépenses/idée, alertes, recharge Stripe.",
        "differentiation": "Couplé validation SafeChips vs wallet générique ; ROI par hypothèse.",
        "persona": {"name": "Nelson", "role": "Founder multi-projets", "pain": "10 idées, 6 abonnements IA, zéro visibilité.", "quote": "Je veux un plafond et savoir quelle idée brûle le budget."},
        "hypothesis": "49€/mois + crédits si économie 20% vs abonnements séparés.",
        "features": _features(
            ("Wallet Chips unifié", "Solde temps réel", "P0"),
            ("Dépense par idée", "Tags projet SafeChips", "P0"),
            ("Intégration challenge IA", "Débit automatique", "P0"),
            ("Alertes seuil", "Plafond mensuel", "P1"),
            ("Rapport ROI/hypothèse", "Coût vs signaux", "P1"),
            ("Recharge Stripe", "Packs crédits", "P1"),
        ),
        "pricing": {"model": "Abo + crédits", "range": "49 EUR/mois + packs", "notes": "Explorer 49€ = 500 chips. Recharge dès 19€."},
        "validation": {"plan": "20 founders SafeChips early adopters, tracking économie vs status quo.", "metrics": ["20 wallets actifs", "3 idées trackées/user", "10 abonnements payants"]},
        "roadmap": [
            {"phase": "S0", "goal": "Wallet + débit challenge IA", "weeks": "Sem. 1–4"},
            {"phase": "S1", "goal": "Dashboard ROI + alertes", "weeks": "Sem. 5–7"},
            {"phase": "S2", "goal": "Stripe recharge + packs", "weeks": "Sem. 8–10"},
        ],
        "risks": ["Régulation wallet/prepaid", "Cannibalisation offre SafeChips gratuite"],
        "looking_for": "Co-fondateur fintech, early adopters, retours modèle crédits.",
    },
}
