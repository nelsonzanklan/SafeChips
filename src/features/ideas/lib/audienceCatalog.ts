import type { LucideIcon } from "lucide-react";
import {
  Ban,
  Building2,
  Crosshair,
  Globe2,
  MapPin,
  Megaphone,
  MessageSquareQuote,
  Radar,
  Target,
  Timer,
  UserCircle2,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { resolveItemOverview } from "@/features/ideas/lib/itemOverview";
import type { Item } from "@/shared/types";
import type { AudienceLaneId, AudiencePhaseId, ItemAudiencePlan, NicheLevelId } from "@/shared/types/audience";

export type AudienceLaneDef = {
  id: AudienceLaneId;
  label: string;
  phase: AudiencePhaseId;
  icon: LucideIcon;
  lead: string;
  placeholder: string;
  suggestions: string[];
};

export const NICHE_LEVELS: {
  id: NicheLevelId;
  label: string;
  hint: string;
  example: string;
}[] = [
  {
    id: "broad",
    label: "Large",
    hint: "Catégorie entière",
    example: "Tous les développeurs",
  },
  {
    id: "segment",
    label: "Segment",
    hint: "Sous-marché clair",
    example: "Devs frontend en startup",
  },
  {
    id: "niche",
    label: "Niche",
    hint: "ICP précis",
    example: "Fondateurs solo SaaS B2B early-stage",
  },
  {
    id: "micro",
    label: "Micro-niche",
    hint: "Wedge ultra ciblé",
    example: "CTO fintech EU, 10–50 employés, stack React",
  },
];

export const AUDIENCE_PHASES: { id: AudiencePhaseId; label: string; hint: string }[] = [
  { id: "define", label: "Définir", hint: "Niche & ICP" },
  { id: "profile", label: "Profil", hint: "Qui exactement" },
  { id: "pain", label: "Douleur", hint: "Jobs & urgence" },
  { id: "reach", label: "Atteindre", hint: "Canaux & message" },
];

export const AUDIENCE_LANES: AudienceLaneDef[] = [
  {
    id: "niche_statement",
    label: "Niche visée",
    phase: "define",
    icon: Crosshair,
    lead: "En une phrase : la niche exacte que tu attaques en premier.",
    placeholder: "Ex. Fondateurs solo B2B qui perdent 5h/semaine sur l'outbound LinkedIn",
    suggestions: ["Early-stage founders", "Indie hackers", "Équipes ops", "Étudiants tech"],
  },
  {
    id: "icp_core",
    label: "ICP principal",
    phase: "define",
    icon: Target,
    lead: "Profil idéal du premier client qui paie sans convaincre.",
    placeholder: "Ex. CEO/CTO solo, 0–5 employés, SaaS, budget outils 50–200€/mois",
    suggestions: ["Solo founder", "PM produit", "Lead dev", "Ops manager"],
  },
  {
    id: "market_size",
    label: "Taille du segment",
    phase: "define",
    icon: Radar,
    lead: "Ordre de grandeur — pas besoin d'être parfait, mais honnête.",
    placeholder: "Ex. ~40k fondateurs SaaS EU early-stage · SAM réaliste : 8k",
    suggestions: ["TAM large", "SAM ciblable", "SOM 12 mois", "Beachhead < 500"],
  },
  {
    id: "persona",
    label: "Persona nommé",
    phase: "profile",
    icon: UserCircle2,
    lead: "Donne un visage à ta cible — rôle, contexte, citation.",
    placeholder: "Ex. « Léa, 28 ans, fondatrice solo edtech — j'ai pas le temps de faire du contenu ET du produit »",
    suggestions: ["Prénom + rôle", "Citation douleur", "Contexte quotidien"],
  },
  {
    id: "role_level",
    label: "Rôle & niveau",
    phase: "profile",
    icon: Users,
    lead: "Décideur, utilisateur, ou les deux ? Quel seniority ?",
    placeholder: "Ex. Décideur = fondateur · Utilisateur = le fondateur aussi · Niveau : early, pas enterprise",
    suggestions: ["Fondateur", "CTO", "Senior IC", "Junior", "Étudiant"],
  },
  {
    id: "company_size",
    label: "Taille d'organisation",
    phase: "profile",
    icon: Building2,
    lead: "Solo, startup, PME, enterprise — où est ton wedge ?",
    placeholder: "Ex. Solo ou équipe 2–10 — pas de comité d'achat, cycle court",
    suggestions: ["Solo", "2–10", "11–50", "51–200", "Enterprise"],
  },
  {
    id: "geography",
    label: "Géographie & langue",
    phase: "profile",
    icon: MapPin,
    lead: "Où vivent tes premiers clients ? Quelle langue ?",
    placeholder: "Ex. France + francophonie · puis EU anglophone · remote OK",
    suggestions: ["France", "EU", "US", "Remote global", "Francophone"],
  },
  {
    id: "core_pain",
    label: "Douleur principale",
    phase: "pain",
    icon: Zap,
    lead: "Le problème concret, mesurable, récurrent.",
    placeholder: "Ex. Perte de 5h/semaine à rédiger des posts LinkedIn sans ROI clair",
    suggestions: ["Temps perdu", "Coût caché", "Risque erreur", "Frustration outil"],
  },
  {
    id: "job_to_be_done",
    label: "Job to be done",
    phase: "pain",
    icon: MessageSquareQuote,
    lead: "Quand ils « embauchent » ton produit, quel job accomplissent-ils ?",
    placeholder: "Ex. Publier 3 posts/semaine crédibles sans y passer ma matinée",
    suggestions: ["Gagner du temps", "Réduire risque", "Paraître pro", "Scaler sans recruter"],
  },
  {
    id: "urgency",
    label: "Urgence & fréquence",
    phase: "pain",
    icon: Timer,
    lead: "À quelle fréquence la douleur frappe ? Quel délai pour agir ?",
    placeholder: "Ex. Douleur hebdo · décision d'achat en < 2 semaines si démo convaincante",
    suggestions: ["Quotidien", "Hebdo", "Mensuel", "Décision rapide", "Cycle long"],
  },
  {
    id: "budget",
    label: "Budget & volonté de payer",
    phase: "pain",
    icon: Wallet,
    lead: "Combien ils paient déjà pour des alternatives ? Ton prix cible ?",
    placeholder: "Ex. 29–79€/mois acceptable si ROI visible en 2 semaines",
    suggestions: ["< 20€/mois", "29–49€", "50–99€", "Freemium", "Pilote payant"],
  },
  {
    id: "channels",
    label: "Où les trouver",
    phase: "reach",
    icon: Globe2,
    lead: "Canaux concrets pour toucher les 100 premiers.",
    placeholder: "Ex. LinkedIn outbound · Slack indie hackers · newsletters niche · events meetup",
    suggestions: ["LinkedIn", "Discord", "Newsletter", "SEO niche", "Partenariats"],
  },
  {
    id: "anti_persona",
    label: "Anti-persona",
    phase: "reach",
    icon: Ban,
    lead: "Qui tu refuses volontairement — pour rester focus.",
    placeholder: "Ex. Grandes entreprises, agences, étudiants sans budget, « curious » gratuits",
    suggestions: ["Enterprise", "Agences", "Free riders", "Hors ICP"],
  },
  {
    id: "buying_triggers",
    label: "Déclencheurs d'achat",
    phase: "reach",
    icon: Zap,
    lead: "Quels événements les poussent à chercher une solution maintenant ?",
    placeholder: "Ex. Lancement produit · levée · embauche commerciale · échec campagne ads",
    suggestions: ["Lancement", "Levée", "Churn outil", "Deadline", "Douleur aiguë"],
  },
  {
    id: "messaging",
    label: "Message & promesse ICP",
    phase: "reach",
    icon: Megaphone,
    lead: "La phrase qu'ils doivent lire et se dire « c'est pour moi ».",
    placeholder: "Ex. « Publie sur LinkedIn en 20 min/semaine sans sonner comme un robot »",
    suggestions: ["Promesse temps", "Promesse revenu", "Promesse simplicité", "Preuve sociale"],
  },
];

function inferNicheLevel(target: string): NicheLevelId {
  const words = target.split(/[\s,;]+/).filter(Boolean).length;
  if (words >= 8) return "micro";
  if (words >= 5) return "niche";
  if (words >= 3) return "segment";
  return "broad";
}

function toolsFromChallenge(item: Item): Partial<Record<AudienceLaneId, string>> {
  const challenge = (item.reports?.[0]?.challenge || item.reports?.[0]?.challenge_data || {}) as {
    go_to_market?: { niche?: string; wedge?: string; channels?: { name: string; note?: string }[]; marketing_plays?: string[] };
    intake?: { target?: string; problem?: string };
    canvas?: { segment?: string; problem?: string; hypotheses?: string[] };
  };
  const gtm = challenge.go_to_market;
  const intake = challenge.intake;
  const canvas = challenge.canvas;
  const mapped: Partial<Record<AudienceLaneId, string>> = {};

  const target = item.target || intake?.target || "";
  if (target) {
    mapped.niche_statement = target.split(",")[0]?.trim() || target;
    mapped.icp_core = target;
  }
  if (item.problem || intake?.problem || canvas?.problem) {
    mapped.core_pain = item.problem || intake?.problem || canvas?.problem || "";
  }
  if (gtm?.niche) mapped.market_size = gtm.niche;
  if (gtm?.wedge) mapped.messaging = gtm.wedge;
  if (gtm?.channels?.length) {
    mapped.channels = gtm.channels.map((c) => c.name).join(" · ");
  }
  if (canvas?.hypotheses?.[0]) mapped.job_to_be_done = canvas.hypotheses[0];
  if (item.price_hint) mapped.budget = `Hypothèse : ${item.price_hint}`;

  return mapped;
}

export function defaultAudienceLanes(item: Item): ItemAudiencePlan["lanes"] {
  const overview = resolveItemOverview(item);
  const fromChallenge = toolsFromChallenge(item);
  const lanes: ItemAudiencePlan["lanes"] = {};

  for (const lane of AUDIENCE_LANES) {
    const content = fromChallenge[lane.id] || "";
    if (content) lanes[lane.id] = { content };
  }

  if (overview.persona) {
    const quote = overview.persona.quote ? ` — « ${overview.persona.quote} »` : "";
    lanes.persona = {
      content: `${overview.persona.name}, ${overview.persona.role}${quote}`,
      notes: overview.persona.pain,
    };
  }

  if (overview.hypothesis && !lanes.job_to_be_done) {
    lanes.job_to_be_done = { content: overview.hypothesis };
  }

  if (item.top_objection && !lanes.anti_persona) {
    lanes.anti_persona = { content: `Friction communauté : ${item.top_objection}` };
  }

  return lanes;
}

export function defaultAudienceMeta(item: Item): Pick<ItemAudiencePlan, "niche_level" | "summary" | "wedge"> {
  const challenge = (item.reports?.[0]?.challenge || item.reports?.[0]?.challenge_data || {}) as {
    go_to_market?: { wedge?: string; niche?: string };
  };
  return {
    niche_level: inferNicheLevel(item.target || ""),
    summary: item.target
      ? `Cible actuelle : ${item.target}. Affine chaque bloc pour verrouiller ton wedge.`
      : "",
    wedge: challenge.go_to_market?.wedge || "",
  };
}
