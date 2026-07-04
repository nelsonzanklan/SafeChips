"""Startup Idea Challenge Engine — génère un rapport structuré en 7 étapes + 5 agents."""
import json
import re


AGENT_DEFS = [
    ("investor", "Investor", "💼"),
    ("customer", "Customer", "🧑‍💼"),
    ("competitor", "Competitor", "⚔️"),
    ("market", "Market Analyst", "📊"),
    ("mentor", "YC Mentor", "🎯"),
]

COMPETITOR_PRESETS = {
    "EdTech": ["Quizlet", "Anki", "ChatGPT", "Notion AI"],
    "AI Ops": ["Notion", "Slack", "ChatGPT", "PromptLayer"],
    "Developer Tools": ["Dependabot", "Snyk", "Socket.dev", "npm audit"],
    "Commerce": ["Square", "Shopify", "Excel", "WhatsApp Business"],
    "SaaS": ["Taplio", "Hypefury", "AuthoredUp", "ChatGPT"],
    "Marketing": ["Taplio", "Buffer", "Hypefury", "ChatGPT"],
    "General": ["Spreadsheets", "ChatGPT", "Manual process", "Incumbent SaaS"],
}

SECTION_LABELS = {
    "overview": "Aperçu",
    "validation": "Validation",
    "ai-review": "Review IA",
    "discussion": "Discussion",
    "stack": "Stack",
    "alternatives": "Alternatives",
    "": "Discussion générale",
}


def _build_context_memory(item, counts, comments):
    """Mémoire contexte : commentaires + signaux absorbés pour reconstruire le challenge."""
    all_comments = comments or []
    section_map = {}
    for comment in all_comments:
        key = comment.get("section_key") or "discussion"
        section_map.setdefault(key, []).append(comment)

    objections = [
        c["body"]
        for c in all_comments
        if c.get("mode") in ("risk", "challenge", "doubt")
    ]
    insights = []
    if all_comments:
        insights.append(
            f"{len(all_comments)} commentaire(s) lu(s) et mémorisé(s) sur « {item['title']} »."
        )
    if objections:
        insights.append(
            f"{len(objections)} tension(s) communautaire(s) injectée(s) dans le devil's advocate."
        )
    pay = counts.get("pay", 0)
    doubt = counts.get("doubt", 0)
    problem = counts.get("problem", 0)
    if pay:
        insights.append(f"{pay} intention(s) de paiement — le verdict pèse la monétisation.")
    if doubt:
        insights.append(f"{doubt} « je doute » — le challenge exige des preuves, pas des opinions.")

    by_section = []
    for key, rows in section_map.items():
        label = SECTION_LABELS.get(key, key.replace("-", " ").title() or "Discussion")
        latest_body = rows[0].get("body") or ""
        by_section.append({
            "section_key": key,
            "label": label,
            "count": len(rows),
            "latest": latest_body[:160] + ("…" if len(latest_body) > 160 else ""),
        })
    by_section.sort(key=lambda row: row["count"], reverse=True)

    rebuild_notes = [
        "Lecture de la fiche idée (problème, cible, solution, promesse).",
        "Croisement avec les signaux de validation (oui / non / je doute).",
        "Reconstruction du verdict, du budget et du go-to-market.",
    ]
    if all_comments:
        rebuild_notes.insert(1, "Ingestion des commentaires par section — objections prioritaires.")
    if objections:
        rebuild_notes.append("Ajustement des risques selon les remontées terrain de la communauté.")

    synthesis = _context_synthesis(item, counts, all_comments, objections)

    return {
        "engine_linked": True,
        "comment_total": len(all_comments),
        "thread_count": len([c for c in all_comments if not c.get("parent_id")]),
        "objection_count": len(objections),
        "signal_snapshot": {
            "problem": problem,
            "pay": pay,
            "doubt": doubt,
            "test": counts.get("test", 0),
            "interview": counts.get("interview", 0),
        },
        "by_section": by_section,
        "key_objections": objections[:5],
        "insights": insights,
        "rebuild_notes": rebuild_notes,
        "synthesis": synthesis,
    }


def _context_synthesis(item, counts, comments, objections):
    if not comments:
        return (
            f"Challenge initial sur la fiche « {item['title']} » uniquement. "
            "Publie l'idée en test : chaque commentaire enrichira la mémoire et recalculera l'analyse."
        )
    lead = (
        f"Contexte vivant : {len(comments)} échange(s) absorbé(s). "
        "L'IA ne part pas de zéro — elle challenge à partir de ce que la communauté dit déjà."
    )
    if objections:
        snippet = objections[0]
        if len(snippet) > 110:
            snippet = snippet[:110] + "…"
        lead += f' Tension centrale : « {snippet} ».'
    lead += (
        " Relance le challenge dans l'AI Lab après chaque vague de commentaires pour reconstruire le rapport."
    )
    return lead


def _executive_verdict(item, counts, viability, objections):
    pay = counts.get("pay", 0)
    problem = counts.get("problem", 0)
    doubt = counts.get("doubt", 0)
    worth_it = viability >= 62 and (pay >= 1 or problem >= 3)
    real_need = problem >= 2 or pay >= 1

    if worth_it:
        headline = "Signal early crédible — mais ne confonds pas enthousiasme et product-market fit."
        worth_label = "Prometteur avec réserves"
    elif viability >= 48:
        headline = "L'idée mérite d'être testée — pas encore de quoi construire un produit complet."
        worth_label = "À valider avant d'investir du temps"
    else:
        headline = "Fort risque de construire un outil de plus sans distribution ni preuve monétaire."
        worth_label = "Perte de temps probable sans pivot"

    direction_ok = viability >= 50 and len(item.get("target", "")) > 20
    direction_label = (
        "Bonne direction si tu resserres la niche"
        if direction_ok
        else "Direction floue — segment ou promesse à retravailler"
    )

    need_label = (
        "Besoin réel signalé par la communauté"
        if real_need
        else "Besoin non prouvé — opinions sans douleur vérifiable"
    )

    waste = "faible" if worth_it else "élevé" if viability < 45 else "modéré"

    honest = (
        f"{item['title']} n'est pas « cool » ou « nul » en absolu — c'est un pari sur {item['target'].split(',')[0].strip()}. "
        f"Aujourd'hui : {problem} confirmation(s) problème, {pay} intention(s) pay, {doubt} challenge(s). "
    )
    if not pay and not problem:
        honest += "Sans signal qualifié, tu risques un énième outil que personne ne paiera."
    elif pay:
        honest += "La monétisation commence à se dessiner — passe en mode preuve, pas en mode feature."
    else:
        honest += "La douleur est mentionnée mais pas encore monétisée — c'est le goulet d'étranglement."
    if objections:
        honest += f" La communauté pousse déjà : « {objections[0][:90]}{'…' if len(objections[0]) > 90 else ''} »."

    return {
        "headline": headline,
        "worth_it": worth_it,
        "worth_it_label": worth_label,
        "direction_ok": direction_ok,
        "direction_label": direction_label,
        "real_need": real_need,
        "real_need_label": need_label,
        "waste_risk": waste,
        "honest_summary": honest,
    }


def _go_to_market(item, competitors, counts):
    niche = item["target"].split(",")[0].strip()
    category = item.get("category") or "General"
    channels = [
        {
            "name": "Outbound ciblé (email / LinkedIn)",
            "fit": "élevé" if any(k in item["target"].lower() for k in ("founder", "cto", "pm", "dev")) else "moyen",
            "note": f"Liste de 200 {niche} — message problème, pas produit.",
        },
        {
            "name": "Communautés niche (Slack, Discord, forums)",
            "fit": "élevé" if category in ("Developer Tools", "AI Ops") else "moyen",
            "note": "Participer 2 semaines avant de poster — apporter de la valeur.",
        },
        {
            "name": "Pub payante (Meta / Google / LinkedIn)",
            "fit": "faible" if counts.get("pay", 0) == 0 else "moyen",
            "note": "100–300 € test sur landing — uniquement après message validé en interviews.",
        },
        {
            "name": "Contenu SEO / YouTube",
            "fit": "moyen",
            "note": "Long terme — utile seulement si tu tiens 6+ mois sur une niche précise.",
        },
    ]
    return {
        "niche": f"{niche} dans {category}",
        "wedge": f"Ne attaque pas tout le marché — commence par un workflow précis vs {competitors[0]}.",
        "channels": channels,
        "marketing_plays": [
            "10 interviews « raconte la dernière fois » — pas de pitch produit",
            "Landing avec promesse mesurable + waitlist qualifiée",
            "Étude de cas pilote gratuite contre témoignage + droit de citer",
            f"Test prix affiché ({item.get('price_hint') or '15€/mois'}) sans encaisser",
            "Partenariat micro-influenceur ICP (newsletter, podcast niche)",
        ],
        "acquisition_budget_90d": "600 € – 2 500 €" if counts.get("pay") else "200 € – 800 € (tests légers)",
        "first_100_customers": [
            "30 prospects outbound manuel / semaine",
            "1 canal communauté où ton ICP vit déjà",
            "1 lead magnet résolvant un micro-problème du pain principal",
            "Relance systématique J+3 / J+7 sur les intéressés",
            "Convertir 5 pilotes payants avant d'ouvrir le self-serve",
        ],
    }


def _budget_plan(item, viability):
    lean = viability < 65
    return {
        "mvp_build_eur": "2 500 – 6 000 €" if lean else "8 000 – 18 000 €",
        "mvp_build_note": "Solo + no-code / Cursor si lean — évite le full custom au début.",
        "marketing_monthly_eur": "300 – 900 €",
        "tools_monthly_eur": "60 – 220 €",
        "runway_months": 6 if lean else 4,
        "total_90_days_eur": "4 500 – 12 000 €" if lean else "12 000 – 28 000 €",
        "break_even_customers": "25 – 80" if item.get("price_hint") else "40 – 120",
        "notes": (
            "Budget serré : concierge MVP, pas de pub avant 5 interviews validées. "
            "Réalloue 70 % validation / 30 % build tant que pay = 0."
        ),
    }


def _timeline_plan(viability, counts):
    return {
        "validation_weeks": "2 – 3",
        "mvp_weeks": "4 – 8" if viability >= 55 else "6 – 12",
        "first_revenue_weeks": "8 – 16" if counts.get("pay") else "12 – 24",
        "milestones": [
            {"week": "S1–2", "title": "Interviews & devil's advocate", "goal": "10 échanges, 3 douleurs récurrentes"},
            {"week": "S3–4", "title": "Landing + test prix", "goal": "200 visites ICP, >5 % waitlist"},
            {"week": "S5–8", "title": "MVP concierge", "goal": "3–5 utilisateurs actifs hebdo"},
            {"week": "S9–12", "title": "Prévente / pilotes payants", "goal": "5 « je paierais » → 2 encaissements"},
        ],
    }


def _tools_stack(item):
    category = item.get("category") or "General"
    base = [
        {"category": "Landing & analytics", "tools": "Framer ou Webflow · Plausible · Tally", "cost": "~25 €/mois"},
        {"category": "Outreach", "tools": "Lemlist ou Instantly · Apollo (lite)", "cost": "~40 €/mois"},
        {"category": "Produit / dev", "tools": "Cursor · Vercel · Supabase", "cost": "~45 €/mois"},
        {"category": "Support & CRM", "tools": "Notion · Linear · Crisp", "cost": "~30 €/mois"},
    ]
    if category == "Developer Tools":
        base.insert(2, {"category": "Dev spécifique", "tools": "GitHub · Snyk · Postman", "cost": "~20 €/mois"})
    if category == "EdTech":
        base.insert(2, {"category": "Contenu & cohort", "tools": "Loom · Circle · Cal.com", "cost": "~35 €/mois"})
    return base


def _horizon_5y(item, viability, competitors):
    viable = viability >= 55
    return {
        "viable_5y": viable,
        "verdict": (
            "Peut tenir 5 ans si tu captures une niche et un workflow défendable."
            if viable
            else "Peu probable en l'état — marché ou différenciation trop faible."
        ),
        "thesis": (
            f"Si {item['title']} devient le standard pour {item['target'].split(',')[0].strip()}, "
            f"la rétention dépendra de données métier et intégrations, pas du LLM seul."
        ),
        "threats": [
            f"{competitors[0]} copie la feature en un quarter",
            "Modèles IA généralistes rendent le « wrapper GPT » commoditisé",
            "Acquisition payante trop chère sans audience organique",
            "Réglementation / privacy selon secteur",
        ],
        "moat_path": "Données propriétaires, intégrations profondes, distribution communautaire — pas la techno seule.",
    }


def _pick_competitors(category, title):
    base = COMPETITOR_PRESETS.get(category, COMPETITOR_PRESETS["General"])
    if "linkedin" in title.lower() or "post" in title.lower():
        return ["Taplio", "Hypefury", "AuthoredUp", "ChatGPT"]
    if "dependency" in title.lower() or "npm" in title.lower():
        return ["Dependabot", "Snyk", "Socket.dev", "Renovate"]
    return base


def _logo_url(domain: str, name: str) -> str:
    if not domain:
        safe = name.replace(" ", "+")
        return f"https://ui-avatars.com/api/?name={safe}&size=128&background=1d1d1f&color=fff&bold=true"
    return f"https://logo.clearbit.com/{domain}"


COMPETITOR_PROFILES = {
    "ChatGPT": {
        "domain": "openai.com",
        "description": "Assistant IA généraliste par OpenAI — rédaction, analyse, code et brainstorming en chat.",
        "url": "https://chat.openai.com",
        "why_they_win": "Gratuit ou peu cher, marque #1, écosystème plugins, mise à jour constante des modèles.",
    },
    "Quizlet": {
        "domain": "quizlet.com",
        "description": "Plateforme d'étude avec flashcards, jeux et millions d'utilisateurs étudiants.",
        "url": "https://quizlet.com",
        "why_they_win": "Audience massive, contenu généré par la communauté, mobile-first, notoriété étudiante.",
    },
    "Anki": {
        "domain": "apps.ankiweb.net",
        "description": "Répétition espacée open-source — référence pour mémoriser sur le long terme.",
        "url": "https://apps.ankiweb.net",
        "why_they_win": "Gratuit, algorithme SM-2 éprouvé, communauté de decks, contrôle total des cartes.",
    },
    "Notion": {
        "domain": "notion.so",
        "description": "Workspace tout-en-un : docs, bases, wiki et collaboration d'équipe.",
        "url": "https://notion.so",
        "why_they_win": "Flexibilité extrême, templates, viralité équipe, Notion AI intégré.",
    },
    "Notion AI": {
        "domain": "notion.so",
        "description": "IA intégrée à Notion pour résumer, rédiger et structurer dans le workspace existant.",
        "url": "https://notion.so/product/ai",
        "why_they_win": "Déjà dans le flux de travail — pas de nouvel outil à adopter.",
    },
    "Taplio": {
        "domain": "taplio.com",
        "description": "Suite LinkedIn : idées de posts, analytics, scheduling et lead gen B2B.",
        "url": "https://taplio.com",
        "why_they_win": "Spécialisation LinkedIn, analytics créateurs, bibliothèque de posts qui performent.",
    },
    "Hypefury": {
        "domain": "hypefury.com",
        "description": "Automation Twitter/X et LinkedIn pour créateurs et indie hackers.",
        "url": "https://hypefury.com",
        "why_they_win": "Scheduling mature, recycling de threads, intégrations sociales.",
    },
    "Dependabot": {
        "domain": "github.com",
        "description": "Mises à jour automatiques des dépendances, natif GitHub.",
        "url": "https://github.com/dependabot",
        "why_they_win": "Inclus GitHub, zéro config, confiance dev, alertes CVE intégrées.",
    },
    "Snyk": {
        "domain": "snyk.io",
        "description": "Sécurité développeur — scan vulnérabilités code, dépendances et containers.",
        "url": "https://snyk.io",
        "why_they_win": "Enterprise-ready, intégrations CI/CD, base de vulnérabilités massive.",
    },
    "Socket.dev": {
        "domain": "socket.dev",
        "description": "Analyse comportementale des packages npm pour détecter supply-chain attacks.",
        "url": "https://socket.dev",
        "why_they_win": "Approche proactive vs CVE connues, alertes temps réel sur packages suspects.",
    },
    "Shopify": {
        "domain": "shopify.com",
        "description": "Plateforme e-commerce complète — boutique, paiement, inventaire, apps.",
        "url": "https://shopify.com",
        "why_they_win": "Écosystème apps, paiement intégré, scale jusqu'au enterprise.",
    },
    "Square": {
        "domain": "squareup.com",
        "description": "Paiement, POS et outils commerce pour petits commerçants.",
        "url": "https://squareup.com",
        "why_they_win": "Hardware + software, adoption terrain, frais transparents.",
    },
    "Buffer": {
        "domain": "buffer.com",
        "description": "Planification et publication multi-réseaux pour équipes marketing.",
        "url": "https://buffer.com",
        "why_they_win": "Simple, abordable, multi-canal, analytics basiques solides.",
    },
    "Slack": {
        "domain": "slack.com",
        "description": "Messagerie d'équipe avec intégrations et workflows.",
        "url": "https://slack.com",
        "why_they_win": "Standard équipe, milliers d'intégrations, habitudes ancrées.",
    },
    "Spreadsheets": {
        "domain": "",
        "description": "Excel ou Google Sheets — tableurs utilisés comme CRM, suivi ou MVP bricolé.",
        "url": "https://sheets.google.com",
        "why_they_win": "Gratuit, familier, flexible, zéro onboarding.",
    },
    "Manual process": {
        "domain": "",
        "description": "Emails, notes, copier-coller — comment les gens font sans outil dédié.",
        "url": "",
        "why_they_win": "Coût zéro, pas de changement d'habitude, « suffisant » pour beaucoup.",
    },
    "Incumbent SaaS": {
        "domain": "",
        "description": "Acteur établi sur le segment avec base clients et distribution.",
        "url": "",
        "why_they_win": "Confiance marché, sales, support, feature completeness.",
    },
    "PromptLayer": {
        "domain": "promptlayer.com",
        "description": "Observabilité et versioning des prompts LLM en production.",
        "url": "https://promptlayer.com",
        "why_they_win": "First mover prompt ops, logging, A/B tests de prompts.",
    },
    "Renovate": {
        "domain": "renovatebot.com",
        "description": "Bot open-source de mise à jour automatique des dépendances multi-plateforme.",
        "url": "https://renovatebot.com",
        "why_they_win": "Open-source, multi-ecosystem, configurable, self-host possible.",
    },
}


def _build_competitor_item(name, idx, item, counts):
    """Fiche outil concurrente enrichie pour l'onglet Similaires."""
    profile = COMPETITOR_PROFILES.get(name, {})
    target = (item.get("target") or "ta cible").split(",")[0].strip()
    problem = (item.get("problem") or "le problème visé")[:120]
    idea = item.get("title") or "ton idée"
    better = (idx == 0 and counts.get("pay", 0) >= 1) or name in ("Manual process", "Spreadsheets")

    legacy_notes = {
        "ChatGPT": "Gratuit, flexible, mais pas de workflow ni de mémoire métier.",
        "Taplio": "Distribution LinkedIn forte, analytics, mais cher et généraliste.",
        "Dependabot": "Intégré GitHub, gratuit partiel, mais peu de contexte métier.",
        "Quizlet": "Audience étudiante massive, pas adaptatif par cours importé.",
    }

    why_same = (
        f"Même zone de valeur pour {target} : les deux adressent « {problem} » "
        f"avec un angle {name} déjà adopté par le marché."
    )
    why_you_win = (
        f"{idea} peut gagner sur un workflow spécialisé ICP, une promesse mesurable "
        f"et un prix aligné ({item.get('price_hint') or '15€/mois'}) — pas sur la feature générique."
    )
    if better:
        why_you_win = (
            f"Signal pay sur SafeChips : {idea} a un wedge crédible vs {name} "
            f"sur {target} — spécialisation et exécution rapide avant qu'ils n'ajoutent la feature."
        )

    description = profile.get(
        "description",
        legacy_notes.get(name, f"Alternative établie sur le segment {item.get('category', 'General')}."),
    )

    return {
        "name": name,
        "description": description,
        "url": profile.get("url", ""),
        "image_url": _logo_url(profile.get("domain", ""), name),
        "why_same": why_same,
        "why_they_win": profile.get(
            "why_they_win",
            "Marque reconnue, distribution existante et produit plus mature que ton MVP.",
        ),
        "why_you_win": why_you_win,
        "you_better": better,
        "note": legacy_notes.get(name, description[:140]),
        "similarity": max(28, min(98, 92 - idx * 14 - (0 if better else 0))),
        "type": "manual" if name in ("Manual process", "Spreadsheets") else "ai" if "ChatGPT" in name or "AI" in name else "saas",
        "threat": "low" if name in ("Manual process", "Spreadsheets") else "high" if idx == 0 else "medium",
        "pricing": profile.get("pricing", ""),
    }


def _tam_for_category(category):
    presets = {
        "EdTech": ("$12B", "$800M", "$12M"),
        "AI Ops": ("$4.5B", "$320M", "$8M"),
        "Developer Tools": ("$18B", "$1.2B", "$15M"),
        "Commerce": ("$6B", "$450M", "$6M"),
        "SaaS": ("$100M", "$15M", "$1M"),
        "Marketing": ("$2.1B", "$180M", "$4.2M"),
    }
    return presets.get(category, ("$500M", "$40M", "$2M"))


def _agent_verdicts(item, counts, objections):
    title = item["title"]
    target = item["target"]
    pay = counts.get("pay", 0)
    problem = counts.get("problem", 0)
    obj = objections[0] if objections else "Différenciation encore floue."

    return [
        {
            "id": "investor",
            "name": "Investor",
            "emoji": "💼",
            "verdict": (
                f"TAM intéressant mais preuve early faible. "
                f"{pay} signal(s) pay sur {problem} confirmations problème — "
                f"insuffisant pour un seed sans trafic froid qualifié."
            ),
            "score": min(85, 42 + pay * 14 + problem * 6),
        },
        {
            "id": "customer",
            "name": "Customer",
            "emoji": "🧑‍💼",
            "verdict": (
                f"En tant que {target.split(',')[0].strip()}, je veux voir "
                f"une démo sur MON workflow avant de m'engager. "
                f"« {obj[:100]} »"
            ),
            "score": min(88, 38 + problem * 10 + counts.get("test", 0) * 8),
        },
        {
            "id": "competitor",
            "name": "Competitor",
            "emoji": "⚔️",
            "verdict": (
                f"Si {title} ne fait qu'emballer ChatGPT + un template, "
                f"je gagne sur la distribution et la confiance existante. "
                f"Montre un wedge 10x sur un segment précis."
            ),
            "score": min(80, 55 + (8 if pay else 0)),
        },
        {
            "id": "market",
            "name": "Market Analyst",
            "emoji": "📊",
            "verdict": (
                f"Catégorie {item['category']} en croissance mais acquisition "
                f"coûteuse. Le SOM réaliste dépend d'une niche wedge, pas du marché total."
            ),
            "score": min(90, 50 + len(item.get("target", "")) // 4),
        },
        {
            "id": "mentor",
            "name": "YC Mentor",
            "emoji": "🎯",
            "verdict": (
                "Validate with money, not opinions. "
                "10 interviews ciblées → landing → waitlist → prévente. "
                "Pas de dashboard avant que 5 personnes demandent la même feature deux fois."
            ),
            "score": min(92, 48 + pay * 12 + counts.get("interview", 0) * 10),
        },
    ]


def generate_challenge_engine(item, counts, comments):
    """Retourne (summary, strengths, risks, next_steps, clarity, demand, risk, challenge_data, viability)."""
    objections = [c["body"] for c in comments if c.get("mode") in ("risk", "challenge", "doubt")]
    context_memory = _build_context_memory(item, counts, comments)
    competitors = _pick_competitors(item["category"], item["title"])
    tam, sam, som = _tam_for_category(item["category"])

    pain = min(10, 5 + counts.get("problem", 0) * 2)
    freq = min(10, 6 + counts.get("test", 0))
    urgency = min(10, 5 + counts.get("interview", 0) * 2)
    budget = min(10, 4 + counts.get("pay", 0) * 3)
    market = min(10, 7 if item["category"] in ("Developer Tools", "EdTech") else 6)
    problem_global = round((pain + freq + urgency + budget + market) / 5 * 10)

    agents = _agent_verdicts(item, counts, objections)
    viability = round(sum(a["score"] for a in agents) / len(agents))

    value_prop = item["summary"] or item["solution"][:120]
    devils_questions = [
        f"Pourquoi {item['target'].split(',')[0].strip()} n'utilise pas déjà ChatGPT ou une alternative gratuite ?",
        "Pourquoi paieraient-ils maintenant et pas dans 6 mois ?",
        f"Quel est le risque si {competitors[0]} ajoute cette feature en 3 mois ?",
        "Pourquoi toi et pas une équipe avec distribution existante ?",
    ]
    for objection in objections[:2]:
        q = objection.strip().rstrip("?") + " ?"
        if q not in devils_questions:
            devils_questions.append(q)
    devils_risks = [
        "Marché saturé ou mal défini",
        "Acquisition difficile sans audience captive",
        "Faible différenciation vs alternatives",
        "Prix incertain — pas assez de signaux pay",
    ]
    if not counts.get("pay"):
        devils_risks.append("Aucune preuve monétaire — opinions seulement")

    competitor_items = [_build_competitor_item(name, idx, item, counts) for idx, name in enumerate(competitors)]

    roadmap = [
        {"phase": 1, "title": "10 interviews ICP", "metric": "emails / RDV", "target": "10", "status": "active" if counts.get("interview") else "pending"},
        {"phase": 2, "title": "Landing page + promesse", "metric": "visiteurs ciblés", "target": "200", "status": "pending"},
        {"phase": 3, "title": "Waitlist qualifiée", "metric": "inscriptions ICP", "target": "50", "status": "pending"},
        {"phase": 4, "title": "Prévente / intention paiement", "metric": "« je paierais »", "target": "15", "status": "active" if counts.get("pay") else "pending"},
        {"phase": 5, "title": "MVP concierge", "metric": "clients payants", "target": "5", "status": "pending"},
    ]

    canvas = {
        "problem": item["problem"] or "Problème à préciser avec des interviews.",
        "segment": item["target"] or "Segment à définir.",
        "alternatives": ", ".join(competitors[:3]) + " + process manuels",
        "value_prop": value_prop,
        "risks": "; ".join(devils_risks[:3]),
        "hypotheses": [
            f"Les {item['target'].split(',')[0].strip()} souffrent assez pour changer d'outil.",
            f"Un prix autour de {item.get('price_hint') or '15€/mois'} est acceptable.",
            "Le wedge tient face à ChatGPT avec un workflow spécialisé.",
        ],
        "tests": [
            "5 interviews « raconte-moi la dernière fois que tu as eu ce problème »",
            "Landing + 100€ pub Meta ciblée ICP",
            "Test prix sans encaissement sur la page idée",
        ],
        "results": (
            f"{counts.get('problem', 0)} « j'ai ce problème », "
            f"{counts.get('pay', 0)} intentions paiement, "
            f"{counts.get('test', 0)} testeurs — "
            + ("signal encourageant mais à confirmer hors plateforme." if counts.get("pay") else "pas encore de preuve monétaire.")
        ),
    }

    experiments = [
        {"title": "Interview problème", "duration": "3 jours", "success": "3/5 confirment la douleur sans prompt"},
        {"title": "Landing + pub froide", "duration": "7 jours", "success": ">3% conversion waitlist ICP"},
        {"title": "Test prix", "duration": "5 jours", "success": ">10 « je paierais X€ » de la cible"},
    ]

    challenge_data = {
        "engine": "startup_challenge_v3",
        "context_memory": context_memory,
        "executive_verdict": _executive_verdict(item, counts, viability, objections),
        "go_to_market": _go_to_market(item, competitors, counts),
        "budget_plan": _budget_plan(item, viability),
        "timeline": _timeline_plan(viability, counts),
        "tools_stack": _tools_stack(item),
        "horizon_5y": _horizon_5y(item, viability, competitors),
        "intake": {
            "idea": item["title"],
            "problem": item["problem"],
            "target": item["target"],
            "solution": item["solution"],
            "value_prop": value_prop,
        },
        "devils_advocate": {
            "questions": devils_questions,
            "risks": devils_risks,
        },
        "problem_scores": {
            "pain_intensity": pain,
            "pain_frequency": freq,
            "urgency": urgency,
            "budget": budget,
            "market_size": market,
            "global": problem_global,
            "labels": {
                "pain_intensity": "Intensité douleur",
                "pain_frequency": "Fréquence douleur",
                "urgency": "Urgence",
                "budget": "Budget / volonté payer",
                "market_size": "Taille marché",
            },
        },
        "competitors": {
            "you": item["title"],
            "items": competitor_items,
        },
        "tam_sam_som": {
            "tam": tam,
            "sam": sam,
            "som": som,
            "note": f"Estimation catégorie {item['category']} — à affiner par interviews.",
        },
        "roadmap": roadmap,
        "canvas": canvas,
        "agents": agents,
        "viability_score": viability,
        "business_potential": "Élevé" if viability >= 75 else "Moyen" if viability >= 60 else "Faible",
        "experiments": experiments,
    }

    strengths = [
        f"Cible identifiable : {item['target']}.",
        f"Problème concret : {item['problem'][:120]}.",
        f"Score problème {problem_global}/100 — douleur {pain}/10, urgence {urgency}/10.",
    ]
    if counts.get("pay"):
        strengths.append(f"{counts['pay']} intention(s) de paiement — signal monétaire.")
    if counts.get("cobuild"):
        strengths.append(f"{counts['cobuild']} co-builder(s) potentiel(s).")
    strengths.append(f"Potentiel business : {challenge_data['business_potential']} (viabilité {viability}/100).")

    risks = devils_risks[:4]
    if objections:
        risks.insert(0, objections[0])

    next_steps = [step["title"] for step in roadmap if step["status"] != "done"][:4]
    next_steps.append("Publier les résultats d'interviews sur la page SafeChips.")

    clarity = min(92, 40 + len(item["summary"]) // 6 + (12 if item["target"] else 0))
    demand = min(94, problem_global // 2 + counts.get("pay", 0) * 10)
    risk_score = max(15, min(88, 100 - viability // 2 + counts.get("doubt", 0) * 5))

    summary = (
        f"Startup Challenge : viabilité {viability}/100. "
        f"{item['title']} — {challenge_data['business_potential']} potentiel. "
        f"Priorité : {roadmap[0]['title']}, puis preuve monétaire hors votes bienveillants."
    )

    return summary, strengths, risks, next_steps, clarity, demand, risk_score, challenge_data, viability


def normalize_report_row(report):
    """Parse JSON fields et expose challenge_data + alias scores."""
    if not report:
        return None
    r = dict(report)
    for field in ("strengths", "risks", "next_steps"):
        if isinstance(r.get(field), str):
            try:
                r[field] = json.loads(r[field])
            except json.JSONDecodeError:
                r[field] = []
    challenge_raw = r.get("challenge_data") or "{}"
    if isinstance(challenge_raw, str):
        try:
            r["challenge"] = json.loads(challenge_raw) if challenge_raw.strip() else {}
        except json.JSONDecodeError:
            r["challenge"] = {}
    else:
        r["challenge"] = challenge_raw or {}
    r["report_type"] = r.get("report_type", "")
    r["clarity_score"] = r.get("score_clarity", 0)
    r["demand_score"] = r.get("score_demand", 0)
    r["risk_score"] = r.get("score_risk", 0)
    r["viability_score"] = r.get("viability_score") or r["challenge"].get("viability_score", 0)
    return r
