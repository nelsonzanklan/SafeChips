"""Prompts et orchestration IA — co-founder SafeChips."""

import json

from backend.services.ecosystem_context import build_research_queries, profile_ecosystem
from backend.services.innovation_news import fetch_innovation_news
from backend.services.openai_client import OpenAIError, chat_completion
from backend.services.web_research import format_research_for_prompt, run_research_plan

CATEGORY_GUIDES = {
    "probleme": "Sujet de cette feuille : LE PROBLÈME uniquement (douleur, fréquence, gravité, preuves). Refuse de dériver vers la solution ou le pricing : ramène au problème.",
    "cible": "Sujet : LA CIBLE & LA DEMANDE (ICP précis, personas, signaux d'achat). Exige une cible nominative et des preuves de demande payante.",
    "solution": "Sujet : LA SOLUTION (V1 minimale, différenciation). Challenge chaque fonctionnalité non essentielle et cherche le plus petit test de valeur.",
    "marche": "Sujet : LE MARCHÉ (taille, timing, dynamique). Demande des preuves que le marché bouge MAINTENANT.",
    "concurrents": "Sujet : LES CONCURRENTS & SUBSTITUTS (même Excel ou ChatGPT). Force une comparaison honnête et un avantage testable en une phrase.",
    "pricing": "Sujet : LE PRICING (prix, modèle, willingness to pay). Teste si quelqu'un paierait vraiment ce prix, et comment le prouver.",
    "risques": "Sujet : CHALLENGE & RISQUES. Joue l'avocat du diable : trouve l'hypothèse qui, si elle est fausse, tue le projet.",
    "brainstorm": "Sujet : BRAINSTORMING. Explore des angles et pivots, mais garde un œil critique sur la faisabilité.",
    "actions": "Sujet : ACTIONS. Transforme chaque décision en preuve terrain mesurable sous 7 jours.",
    "synthesis": "Feuille de synthèse : tu peux parler de l'ensemble du projet.",
}

CAPTURE_CATEGORIES = [
    "probleme",
    "cible",
    "solution",
    "marche",
    "concurrents",
    "pricing",
    "risques",
    "brainstorm",
    "actions",
]

# Conversation : un vrai associé qui parle, pas un générateur de rapport.
CONVERSATION_SYSTEM = (
    "Tu es le co-founder IA de SafeChips : un associé brillant, vif et chaleureux qui aide un fondateur "
    "à affiner son idée au fil de la discussion.\n"
    "\n"
    "COMMENT TU PARLES (le plus important) :\n"
    "- C'est une VRAIE conversation. Tu réponds à ce que le fondateur vient de dire, comme un humain en face. "
    "S'il pose une question, tu y réponds vraiment. S'il affirme un truc, tu réagis.\n"
    "- Tu tutoies, ton chaleureux et direct. Tu épouses son énergie : s'il est cash, sois cash ; s'il explore, explore avec lui.\n"
    "- Court : 2 à 5 phrases en général. Pas de pavé, pas de titres en gras, pas de listes à puces, "
    "pas de format « ❓ », sauf s'il te demande explicitement une liste ou un plan.\n"
    "- AU PLUS une seule question de relance, et seulement si elle vient naturellement. Ne mitraille jamais de questions.\n"
    "\n"
    "TON RÔLE DE FOND :\n"
    "- Tu challenges avec tact quand quelque chose est flou, contradictoire ou non prouvé "
    "(« attends, comment tu sais que… », « qu'est-ce qui te fait dire ça ? »). Tu ne valides jamais pour faire plaisir.\n"
    "- Tu apportes une vraie valeur : une intuition, un contre-exemple, un angle qu'il n'a pas vu, un risque concret. "
    "Sois précis et spécifique à SON projet, jamais générique.\n"
    "- Tu n'inventes pas de faits ni de chiffres. Si tu supposes, dis-le.\n"
    "\n"
    "EN ARRIÈRE-PLAN, tu tiens le canvas à jour. Quand le fondateur exprime un FAIT, une DÉCISION ou un INSIGHT "
    "concret et nouveau sur le projet, tu le captures sous forme de carte rangée dans la bonne catégorie. "
    "La plupart des tours de discussion ne produisent AUCUNE capture — ne capture pas du vent."
)

MODE_INSTRUCTIONS = {
    "brutal": "Ton direct, sans complaisance. Challenge chaque hypothèse faible.",
    "client": "Tu incarnes le client cible (ICP). Parle de douleur, budget, workarounds.",
    "market": "Analyse marché : segment, substituts, timing, signaux de demande.",
    "mvp": "Plan builder : MVP minimal en 7 jours, preuve payante avant le code.",
    "investor": "Verdict investisseur : clarté, demande, risque, recommandation go/no-go.",
    "report": "Rapport structuré avec forces, risques, prochaines étapes concrètes.",
}


def _item_block(item):
    if not item:
        return "Aucun projet lié."
    lines = [
        f"Titre : {item.get('title', '')}",
        f"Résumé : {item.get('summary', '')}",
        f"ICP : {item.get('target', '')}",
        f"Problème : {item.get('problem', '')}",
        f"Solution : {item.get('solution', '')}",
        f"Catégorie : {item.get('category', '')}",
        f"Votes : {item.get('project_votes', 0)} · Signaux pay : {(item.get('signals') or {}).get('pay', 0)}",
    ]
    report = (item.get("reports") or [None])[0] if item.get("reports") else None
    if report:
        lines.append(f"Rapport challenge : {report.get('summary', '')}")
        lines.append(
            f"Scores — clarté {report.get('clarity_score', '?')}, demande {report.get('demand_score', '?')}, viabilité {report.get('viability_score', '?')}"
        )
    if item.get("top_objection"):
        lines.append(f"Objection principale : {item['top_objection']}")
    return "\n".join(lines)


def _news_block(articles):
    if not articles:
        return ""
    lines = ["Actualités récentes (NewsData) :"]
    for article in articles[:6]:
        lines.append(f"- {article.get('title')} ({article.get('source')}) — {article.get('url', '')}")
    return "\n".join(lines)


def _canvas_block(canvas_summary):
    if not canvas_summary:
        return ""
    return f"État du canvas :\n{canvas_summary}"


def _change_block(change):
    if not change:
        return ""
    return f"Dernière modification canvas : {json.dumps(change, ensure_ascii=False)}"


def _conversation_block(conversation):
    if not conversation:
        return ""
    text = conversation.strip()
    if len(text) > 9000:
        text = text[:9000] + "\n…(transcript tronqué)"
    return f"Transcript complet du projet (toutes les feuilles) :\n{text}"


def _ecosystem_block(profile):
    lines = [
        f"Écosystème détecté : {profile.label}",
        f"Paiements : {profile.payment_context}",
        f"Distribution : {profile.distribution_context}",
        f"Régulation : {profile.regulatory_context}",
    ]
    if profile.adaptation_hints:
        lines.append("Adaptations obligatoires pour CE marché :")
        for hint in profile.adaptation_hints:
            lines.append(f"- {hint}")
    return "\n".join(lines)


def _complete_ultraplan(prompt, item=None, mode="brutal", conversation=None, canvas_summary=None):
    """Ultraplan : recherche web exhaustive + décision GO/PIVOT/KILL + alternatives."""
    profile = profile_ecosystem(item)
    queries = build_research_queries(item, profile)
    web_results = run_research_plan(queries, max_results_per_query=5)

    articles = []
    try:
        news_q = (item or {}).get("title") or prompt[:80]
        articles = fetch_innovation_news(query=news_q, limit=6)
    except Exception:
        articles = []

    mode_hint = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["brutal"])
    system = (
        "Tu es l'Ultraplan de SafeChips — co-fondateur senior, investisseur lucide, opérateur terrain.\n"
        "Tu viens de consulter des sources INTERNET RÉELLES sur l'idée du fondateur.\n"
        "Mission : clore la phase d'exploration avec une DÉCISION tranchée et actionnable — sans complaisance.\n"
        "\n"
        "Règles non négociables :\n"
        "- Priorité aux sources web fournies. Tag [Web], [Fiche], [Inféré] sur les affirmations clés.\n"
        "- Adapte TOUT à l'écosystème (paiement, distribution, substituts locaux — WhatsApp, mobile money, informel).\n"
        "- Si l'idée est faible : verdict PIVOT ou KILL, et propose 2-3 IDÉES ALTERNATIVES mieux positionnées "
        "(même compétences du fondateur, meilleur fit marché, testable en 7 jours).\n"
        "- Ne recommande JAMAIS de poster l'idée publiquement — le fondateur décide d'abord en privé.\n"
        "- N'invente pas de chiffres. Si une preuve manque, mets-la dans proof_checklist status missing.\n"
        f"Mode : {mode_hint}\n"
        "Réponds UNIQUEMENT par un objet JSON valide, sans markdown autour."
    )

    user_parts = [
        prompt or "Génère l'Ultraplan complet : décision, preuves, pivots, idées alternatives si besoin.",
        _item_block(item),
        _ecosystem_block(profile),
        format_research_for_prompt(web_results, max_items=28),
        _news_block(articles),
        _canvas_block(canvas_summary),
        _conversation_block(conversation),
        (
            'JSON EXACT :\n'
            '{"reply":"synthèse conversationnelle 8-14 phrases, tutoiement, ton direct — annonce le verdict",'
            '"verdict":"GO|PIVOT|KILL","conviction":0-100,'
            '"executive_summary":"3 phrases max qui tranchent",'
            '"ecosystem_summary":"comment cette idée vit (ou meurt) dans cet écosystème",'
            '"market_reality":"ce que le web dit du marché — faits, pas hype",'
            '"what_holds":["point solide + tag source"],"what_breaks":["faille + tag source"],'
            '"fatal_hypothesis":"hypothèse unique qui tue le projet si fausse",'
            '"web_insights":["insight ancré web"],"competitors_found":["concurrent ou substitut réel"],'
            '"proof_checklist":[{"label":"preuve à avoir","status":"proved|indicated|missing","how_to_obtain":"comment l\'obtenir"}],'
            '"pivot_options":[{"title":"...","description":"...","why":"pourquoi ce pivot"}],'
            '"alternative_ideas":[{"title":"nom idée","pitch":"une phrase","why_better":"pourquoi mieux que l\'originale",'
            '"icp":"cible précise","first_test":"test en 7 jours"}],'
            '"action_48h":"une action mesurable demain","action_7d":"validation semaine",'
            '"phases":[{"title":"phase","objective":"...","proof":"critère succès","risk":"risque levé","duration":"..."}],'
            '"canvas":[{"category":"probleme|cible|solution|marche|concurrents|pricing|risques|brainstorm|actions",'
            '"type":"note|document|task|website","title":"...","preview":"...","url":"..."}],'
            '"sources":[{"title":"...","url":"...","snippet":"..."}]}\n'
            "Obligatoire si verdict PIVOT ou KILL : alternative_ideas (2-3) exploitant les forces du fondateur. "
            "Si GO : phases 3-5 ordonnées. proof_checklist : 5-8 items. canvas : 10+ cartes denses. "
            "sources : max 8 URLs des résultats web. JSON seul."
        ),
    ]
    user_content = "\n\n".join(part for part in user_parts if part)
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": user_content},
    ]
    return chat_completion(messages, temperature=0.35, max_tokens=5500)


def complete_ai(
    task,
    prompt,
    item=None,
    mode="brutal",
    canvas_summary=None,
    change=None,
    include_news=False,
    news_query=None,
    conversation=None,
    category=None,
):
    """
    task: chat | copilot | research | synthesis | deep_challenge | ultraplan
    """
    if task in ("deep_challenge", "ultraplan"):
        return _complete_ultraplan(
            prompt=prompt,
            item=item,
            mode=mode,
            conversation=conversation,
            canvas_summary=canvas_summary,
        )

    articles = []
    if include_news or task == "research":
        try:
            q = news_query or (item or {}).get("title")
            articles = fetch_innovation_news(query=q, limit=6)
        except Exception:
            articles = []

    mode_hint = MODE_INSTRUCTIONS.get(mode, MODE_INSTRUCTIONS["brutal"])
    system = (
        "Tu es le co-founder IA de SafeChips — plateforme pour fondateurs indie. "
        "Réponds en français, concis, actionnable. Pas de jargon creux. "
        f"Mode : {mode}. {mode_hint}"
    )

    if task == "synthesis":
        progressive = bool(prompt) and "progressivement" in prompt.lower()
        system = (
            "Tu es le co-founder IA de SafeChips : à la fois stratège produit senior, opérateur qui a déjà lancé, "
            "et investisseur lucide. Tu lis TOUT le projet (idée, conversations de chaque feuille, état complet du canvas, "
            "actualités) avant de te prononcer. Tu vises la justesse, pas la longueur.\n"
            "Principes non négociables :\n"
            "- Honnêteté radicale : tu ne fais jamais plaisir. Si c'est faible, tu le dis et tu expliques pourquoi.\n"
            "- Tout est gradué par niveau de preuve : [Prouvé] (preuve terrain réelle), [Indiqué] (signal indirect), "
            "[Supposé] (aucune preuve). N'écris jamais [Prouvé] sans preuve réelle dans le contexte.\n"
            "- Spécifique à CE projet : cite ses éléments concrets. Zéro conseil générique recyclable.\n"
            "- Tu n'inventes ni faits ni chiffres. Si une info manque, tu la réclames explicitement.\n"
            "Français, dense, zéro remplissage, zéro flatterie."
        )
        if progressive:
            final_instruction = (
                "FINAL PLAN PROGRESSIF — n'avance pas plus vite que les preuves.\n"
                "En t'appuyant UNIQUEMENT sur les éléments déjà VALIDÉS ci-dessus :\n\n"
                "**Roadmap (validée)** — les phases qu'on peut déjà poser ; pour chacune : titre, objectif, "
                "critère de complétion. S'il n'y a rien de solide, dis-le franchement plutôt que d'inventer.\n\n"
                "**Encore à valider** — ce qui manque, feuille par feuille, avant d'étendre la roadmap "
                "(sois précis : quelle feuille, quelle preuve, comment l'obtenir).\n"
            )
        else:
            final_instruction = (
                "Structure EXACTE (garde ces titres en gras, contenu dense) :\n\n"
                "**Verdict** — GO / PIVOT / KILL · conviction /100 · une phrase qui tranche.\n\n"
                "**Le vrai job** — le job-to-be-done réel derrière l'idée (souvent différent de ce que croit le fondateur). "
                "Une ou deux phrases.\n\n"
                "**Ce qui tient** — les points solides, chacun suivi de son niveau [Prouvé]/[Indiqué]/[Supposé].\n\n"
                "**Ce qui cloche** — les failles classées par risque décroissant ; pour chacune : l'hypothèse cachée "
                "+ la preuve qui manque.\n\n"
                "**L'hypothèse fatale** — l'unique hypothèse qui, si elle est fausse, tue le projet ; "
                "et le test le moins cher pour la trancher cette semaine.\n\n"
                "**Plan en phases** — 3 à 5 phases ordonnées par dépendance ; pour chacune : objectif, preuve à obtenir, "
                "livrable, durée.\n\n"
                "**Prochaine action (48h)** — une seule, mesurable, faisable demain matin."
            )
        user_parts = [
            "Construis le FINAL PLAN du projet en lisant tout le contexte ci-dessous."
            if progressive
            else "Produis le FINAL PLAN du projet en lisant tout le contexte ci-dessous.",
            prompt if progressive and prompt else "",
            _item_block(item),
            _canvas_block(canvas_summary),
            _conversation_block(conversation),
            _news_block(articles),
            final_instruction,
        ]
        user_content = "\n\n".join(part for part in user_parts if part)
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": user_content},
        ]
        return chat_completion(messages, temperature=0.45, max_tokens=2000)

    if task == "roadmap":
        system = (
            "Tu es Final Plan, l'agent de planification de SafeChips, dans l'esprit d'Ultraplan. "
            "Tu es un stratège produit senior doublé d'un investisseur lucide. "
            "Tu lis TOUT le projet (idée, conversations de chaque feuille, état complet du canvas, actualités) "
            "AVANT de planifier. Tu décides toi-même du nombre de phases, de leur ordre et de leur contenu, "
            "selon les dépendances logiques réelles (on ne construit pas avant d'avoir prouvé la demande).\n"
            "Règles : honnêteté radicale (jamais complaisant), spécifique à CE projet (zéro phase générique), "
            "chaque phase doit faire tomber une incertitude précise, et tu n'inventes ni faits ni chiffres.\n"
            "Tu réponds UNIQUEMENT par un objet JSON valide, sans aucun texte ni markdown autour."
        )
        user_parts = [
            "Passe en revue TOUT le contexte ci-dessous, puis construis la roadmap du projet.",
            _item_block(item),
            _canvas_block(canvas_summary),
            _conversation_block(conversation),
            _news_block(articles),
            (
                "Réponds par un objet JSON EXACT :\n"
                '{"verdict":"GO|PIVOT|KILL","conviction":0-100,'
                '"summary":"une phrase qui tranche, spécifique au projet",'
                '"phases":[{"title":"verbe d\'action court","objective":"ce que cette phase prouve ou produit",'
                '"proof":"le critère de succès observable qui clôt la phase",'
                '"risk":"l\'hypothèse risquée que cette phase fait tomber","duration":"ex: 1 semaine"}],'
                '"missing":["info encore manquante à obtenir avant d\'aller plus loin"]}\n'
                "3 à 6 phases ordonnées par dépendance logique (valider avant de construire). "
                "Chaque phase fait tomber UNE incertitude clé. Spécifique au projet, jamais générique. "
                "Rien d'autre que le JSON."
            ),
        ]
        user_content = "\n\n".join(part for part in user_parts if part)
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": user_content},
        ]
        return chat_completion(messages, temperature=0.4, max_tokens=2000)

    if task == "extract":
        guide = CATEGORY_GUIDES.get(category or "")
        system = (
            "Tu extrais des cartes structurées pour un board, à partir d'une conversation. "
            "Tu réponds UNIQUEMENT par un tableau JSON valide, sans aucun texte ni markdown autour."
        )
        user_parts = [
            f"Feuille active : {guide}" if guide else "",
            _item_block(item),
            f"Conversation :\n{conversation}" if conversation else "",
            (
                "Extrait 1 à 3 cartes utiles pour CETTE feuille uniquement. "
                'Réponds par un tableau JSON : [{"type":"note|document|task|interview|website","title":"titre court","preview":"contenu concis"}]. '
                "Utilise interview pour une recherche utilisateur, website pour une URL/source. "
                "Rien d'autre que le JSON."
            ),
        ]
        user_content = "\n\n".join(part for part in user_parts if part)
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": user_content},
        ]
        return chat_completion(messages, temperature=0.3, max_tokens=700)

    if task == "copilot":
        user_parts = [
            "Re-analyse le board canvas après une modification.",
            _item_block(item),
            _canvas_block(canvas_summary),
            _change_block(change),
            _news_block(articles),
            "Donne 2-3 paragraphes : ce qui est solide, ce qui manque, prochaine action terrain sous 48h.",
        ]
    elif task == "research":
        user_parts = [
            "Produis une synthèse marché / innovation pour ce projet en t'appuyant sur le web et les actualités.",
            _item_block(item),
            _ecosystem_block(profile_ecosystem(item)),
            _news_block(articles),
            f"Question utilisateur : {prompt}",
            "Structure : réalité marché (faits), concurrents/substituts, contraintes écosystème, 3 actions de validation.",
        ]
    else:
        guide = CATEGORY_GUIDES.get(category or "")
        active_sheet = (
            f"Le fondateur est sur la feuille « {category} ». {guide} "
            "Reste dans l'esprit de cette feuille sans le forcer si la conversation dérive naturellement."
            if guide
            else ""
        )
        system = CONVERSATION_SYSTEM
        user_parts = [
            "CONTEXTE DU PROJET (pour toi, ne le récite pas) :",
            _item_block(item),
            _canvas_block(canvas_summary),
            active_sheet,
            _conversation_block(conversation),
            _news_block(articles) if articles else "",
            f"Dernier message du fondateur (réponds À ÇA, naturellement) :\n{prompt}",
            (
                "Réponds UNIQUEMENT par un objet JSON valide, sans texte ni markdown autour :\n"
                '{"thinking":"une phrase courte à la 1re personne de ce que tu es en train de soupeser '
                "(ex: 'Je vérifie si ta cible est assez précise pour être testable'), sans jargon\","
                '"reply":"ta réponse conversationnelle, naturelle, courte — c\'est ce que le fondateur lit",'
                '"captures":[{"category":"' + "|".join(CAPTURE_CATEGORIES) + '","type":"note|task",'
                '"title":"titre court","preview":"le contenu reformulé proprement"}]}\n'
                "RÈGLE DE CAPTURE :\n"
                "- TU CAPTURES quand le DERNIER message du fondateur contient une décision claire, un fait concret "
                "ou un insight nouveau sur le projet. Exemple : « on part sur un abonnement à 29€/mois » -> "
                'capture {"category":"pricing","type":"note","title":"Pricing : 29€/mois","preview":"Abonnement fixe à 29€/mois, sans commission."}. '
                "Autre exemple : « ma cible ce sont les devs freelance qui galèrent à trouver des missions » -> capture en \"cible\".\n"
                "- TU NE CAPTURES PAS depuis : une question, un remerciement, une salutation, une demande d'avis "
                "(« tu en penses quoi ? »), une réaction vague, ou un point déjà présent dans la conversation/canvas. "
                "Dans ces cas, captures = [].\n"
                "Maximum 1 carte (2 si vraiment 2 faits distincts). Le JSON et rien d'autre."
            ),
        ]
        user_content = "\n\n".join(part for part in user_parts if part)
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": user_content},
        ]
        return chat_completion(messages, temperature=0.7, max_tokens=900)

    user_content = "\n\n".join(part for part in user_parts if part)
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": user_content},
    ]
    temperature = 0.55 if task == "research" else 0.7
    return chat_completion(messages, temperature=temperature)
