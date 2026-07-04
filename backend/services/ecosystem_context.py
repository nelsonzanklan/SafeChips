"""Profil écosystème / géographie à partir d'une fiche idée — pour adapter le challenge IA."""

import re
from dataclasses import dataclass, field


@dataclass
class EcosystemProfile:
    region_id: str
    label: str
    countries: list[str] = field(default_factory=list)
    is_emerging_market: bool = False
    payment_context: str = ""
    distribution_context: str = ""
    regulatory_context: str = ""
    adaptation_hints: list[str] = field(default_factory=list)


REGION_DEFS = [
    (
        "senegal",
        EcosystemProfile(
            region_id="senegal",
            label="Sénégal · Afrique de l'Ouest francophone",
            countries=["Sénégal"],
            is_emerging_market=True,
            payment_context="Wave, Orange Money, Free Money — mobile money dominant, cash encore fréquent.",
            distribution_context="WhatsApp-first, bouche-à-oreille, réseaux diaspora, agents terrain.",
            regulatory_context="BCEAO / UEMOA, franc CFA, régulation fintech en évolution via BIS.",
            adaptation_hints=[
                "Prix en FCFA avec seuils psychologiques bas (500–5000 FCFA/mois pour B2C).",
                "Onboarding ultra-léger (numéro mobile, pas d'email obligatoire).",
                "Confiance : preuves locales, témoignages, partenaires reconnus.",
                "Concurrence implicite : Excel, WhatsApp, prestataires informels.",
            ],
        ),
    ),
    (
        "cote_ivoire",
        EcosystemProfile(
            region_id="cote_ivoire",
            label="Côte d'Ivoire · Afrique de l'Ouest francophone",
            countries=["Côte d'Ivoire"],
            is_emerging_market=True,
            payment_context="Orange Money, MTN MoMo, Wave — paiement mobile prioritaire.",
            distribution_context="Abidjan d'abord, puis expansion régionale ; influence des micro-influenceurs.",
            regulatory_context="Zone UEMOA, conformité locale pour services financiers.",
            adaptation_hints=[
                "Segmenter Abidjan vs villes secondaires (connectivité, pouvoir d'achat).",
                "Modèle hybride digital + agent/revendeur si B2C mass market.",
            ],
        ),
    ),
    (
        "francophone_wa",
        EcosystemProfile(
            region_id="francophone_wa",
            label="Afrique de l'Ouest francophone (UEMOA)",
            countries=["Sénégal", "Côte d'Ivoire", "Mali", "Burkina Faso", "Bénin", "Togo", "Niger", "Guinée-Bissau"],
            is_emerging_market=True,
            payment_context="Mobile money (Orange, MTN, Wave), faible pénétration carte bancaire.",
            distribution_context="Mobile-first, faible confiance dans les apps inconnues, réseaux communautaires.",
            regulatory_context="BCEAO, franc CFA, barrières réglementaires variables selon secteur.",
            adaptation_hints=[
                "Ne pas copier-coller un playbook US/EU : valider paiement et canal local.",
                "Substituts réels : WhatsApp Business, agents, papier, bouche-à-oreille.",
                "Go-to-market souvent B2B2C ou via partenaires (telcos, coopératives, ONG).",
            ],
        ),
    ),
    (
        "nigeria",
        EcosystemProfile(
            region_id="nigeria",
            label="Nigeria · marché anglophone ouest-africain",
            countries=["Nigeria"],
            is_emerging_market=True,
            payment_context="Paystack, Flutterwave, Opay, cash — fragmentation des rails de paiement.",
            distribution_context="Lagos hub, creator economy, WhatsApp/Telegram, forte concurrence apps.",
            regulatory_context="CAC, régulations fintech CBN, complexité compliance.",
            adaptation_hints=[
                "Pricing en NGN, attention au taux de change et inflation.",
                "Distribution via creators, communautés tech (DevOps, fintech, agri-tech).",
            ],
        ),
    ),
    (
        "kenya",
        EcosystemProfile(
            region_id="kenya",
            label="Kenya · Afrique de l'Est",
            countries=["Kenya"],
            is_emerging_market=True,
            payment_context="M-Pesa omniprésent — tout produit doit s'intégrer ou contourner intelligemment.",
            distribution_context="Nairobi tech scene, USSD legacy, mobile-first mature.",
            regulatory_context="Safaricom ecosystem, CBK pour services financiers.",
            adaptation_hints=[
                "API M-Pesa ou partenaire agrégateur dès le MVP si monétisation.",
                "Modèles agent/network très efficaces (inspiration M-KOPA, Twiga).",
            ],
        ),
    ),
    (
        "africa_general",
        EcosystemProfile(
            region_id="africa_general",
            label="Afrique (multi-pays / continent)",
            countries=[],
            is_emerging_market=True,
            payment_context="Mobile money, cash, cartes faibles — adapter rails par pays.",
            distribution_context="Mobile-first, confiance locale, partenariats terrain.",
            regulatory_context="Hétérogène — ne jamais généraliser une règle continentale.",
            adaptation_hints=[
                "Choisir UN pays pilote avant de viser le continent.",
                "Valider substituts informels (WhatsApp, Excel, prestataires).",
                "Pricing pouvoir d'achat local, pas conversion directe USD/EUR.",
            ],
        ),
    ),
    (
        "france_eu",
        EcosystemProfile(
            region_id="france_eu",
            label="France / Union européenne",
            countries=["France"],
            is_emerging_market=False,
            payment_context="CB, SEPA, Stripe — attentes UX et conformité élevées.",
            distribution_context="SEO, LinkedIn, communautés niche, sales outbound B2B.",
            regulatory_context="RGPD, AI Act, sectoriel (finance, santé, éducation).",
            adaptation_hints=[
                "Concurrence SaaS saturée — wedge ultra-précis obligatoire.",
                "Preuve ROI chiffrée pour B2B ; essai gratuit court pour B2C.",
            ],
        ),
    ),
]

MARKER_TO_REGION = [
    (r"\bsénégal\b|\bsenegal\b|\bdakar\b", "senegal"),
    (r"\bcôte d.?ivoire\b|\bivoirien\b|\babidjan\b|\bcote d.?ivoire\b", "cote_ivoire"),
    (r"\bnigeria\b|\blagos\b|\bnaira\b|\bngn\b", "nigeria"),
    (r"\bkenya\b|\bnairobi\b|\bm-?pesa\b|\bmpesa\b", "kenya"),
    (
        r"\bafrique\b|\bafrica\b|\buemoa\b|\bbceao\b|\bfranc cfa\b|\bcfa\b|"
        r"\bmobile money\b|\borange money\b|\bwave\b|\bflutterwave\b|\bpaystack\b|"
        r"\bwest africa\b|\bafrique de l.?ouest\b|\bsahel\b",
        "africa_general",
    ),
    (r"\bfrance\b|\bfrançais\b|\bfrancophone\b|\bparis\b|\brgpd\b|\bue\b|\beurope\b", "france_eu"),
]

PROFILE_BY_ID = {pid: profile for pid, profile in REGION_DEFS}


def _item_text(item) -> str:
    if not item:
        return ""
    parts = [
        item.get("title"),
        item.get("summary"),
        item.get("target"),
        item.get("problem"),
        item.get("solution"),
        item.get("category"),
        item.get("looking_for"),
        item.get("price_hint"),
    ]
    overview = item.get("overview") or item.get("overview_data")
    if isinstance(overview, dict):
        parts.extend(
            str(overview.get(k, ""))
            for k in ("pitch", "description", "market", "audience", "validation")
        )
    elif isinstance(overview, str):
        parts.append(overview)
    return " ".join(p for p in parts if p).lower()


def profile_ecosystem(item) -> EcosystemProfile:
    text = _item_text(item)
    for pattern, region_id in MARKER_TO_REGION:
        if re.search(pattern, text, re.IGNORECASE):
            return PROFILE_BY_ID[region_id]
    return EcosystemProfile(
        region_id="global",
        label="Marché global (non géolocalisé dans la fiche)",
        is_emerging_market=False,
        payment_context="Cartes, wallets, virement — valider le rail préféré de l'ICP.",
        distribution_context="Canal digital classique — à confirmer par interviews.",
        regulatory_context="Conformité sectorielle selon le domaine (SaaS, santé, finance…).",
        adaptation_hints=[
            "Demander explicitement où vit l'ICP et comment il paie aujourd'hui.",
            "Recherche web obligatoire avant de conclure sur la taille de marché.",
        ],
    )


def build_research_queries(item, profile: EcosystemProfile) -> list[str]:
    title = (item or {}).get("title") or "startup idea"
    problem = (item or {}).get("problem") or ""
    target = (item or {}).get("target") or ""
    category = (item or {}).get("category") or ""
    solution = (item or {}).get("solution") or ""

    short_title = title[:70].strip()
    short_problem = problem[:90].strip() if problem else ""
    short_target = target[:60].strip() if target else ""
    geo = profile.label.split("·")[0].strip() if profile.label else ""

    queries = [
        f"{short_title} competitors alternatives",
        f"{short_title} startup market size",
    ]
    if short_problem:
        queries.append(f"{short_problem} existing solutions {geo}".strip())
        queries.append(f"how people solve {short_problem[:60]} today")
    if short_target:
        queries.append(f"{short_target} pain points willingness to pay")
    if category:
        queries.append(f"{category} startups {geo} funding trends".strip())
    if solution:
        queries.append(f"alternative to {solution[:70]} {geo}".strip())

    if profile.is_emerging_market:
        queries.extend(
            [
                f"{short_title} {geo} mobile money payment",
                f"{short_title} africa startup competitors",
                f"{category or short_title} informal economy substitutes whatsapp",
            ]
        )
        if profile.region_id in ("senegal", "cote_ivoire", "francophone_wa"):
            queries.append(f"{short_title} UEMOA francophone startup")

    if profile.region_id == "france_eu":
        queries.append(f"{short_title} france SaaS competitors pricing")

    # Dédupliquer en gardant l'ordre
    seen = set()
    out = []
    for q in queries:
        q = " ".join(q.split())
        if len(q) < 8 or q.lower() in seen:
            continue
        seen.add(q.lower())
        out.append(q)
    return out[:12]
