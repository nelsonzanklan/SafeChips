import {
  detectIdeaArchetype,
  MARKET_GIANTS,
  resolveHonestHeadline,
  resolveSegmentPivots,
  TOP_TOOLS_BY_ARCHETYPE,
  type IdeaArchetype,
  type SegmentPivot,
} from "@/features/ideas/lib/ideaArchetype";
import { findChallengeReport } from "@/features/ideas/lib/challengeReport";
import type { Item } from "@/shared/types";

export type SimilarToolType = "saas" | "ai" | "manual" | "platform";
export type SimilarToolThreat = "high" | "medium" | "low";
export type SimilarToolTier = "giant" | "leader" | "niche" | "manual";

export type SimilarTool = {
  id: string;
  name: string;
  description: string;
  url: string;
  imageUrl: string;
  whySame: string;
  whyTheyWin: string;
  whyYouWin: string;
  honestVerdict: string;
  pivotHints: string[];
  note: string;
  similarity: number;
  type: SimilarToolType;
  threat: SimilarToolThreat;
  tier: SimilarToolTier;
  unwinnableHeadOn: boolean;
  youBetter?: boolean;
  pricing?: string;
};

export type SimilarLandscape = {
  archetype: IdeaArchetype;
  headline: { title: string; body: string };
  segmentPivots: SegmentPivot[];
};

type ToolProfile = {
  domain?: string;
  description: string;
  url: string;
  pricing?: string;
  type: SimilarToolType;
  threat?: SimilarToolThreat;
  tier?: SimilarToolTier;
  whyTheyWin: string;
  pivotHints?: string[];
};

function logoUrl(domain: string | undefined, name: string) {
  if (!domain) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=128&background=1d1d1f&color=fff&bold=true`;
  }
  return `https://logo.clearbit.com/${domain}`;
}

const TOOL_PROFILES: Record<string, ToolProfile> = {
  ChatGPT: {
    domain: "openai.com",
    description: "L'assistant IA généraliste #1 — chat, analyse, code, images. OpenAI.",
    url: "https://chat.openai.com",
    pricing: "Gratuit / Plus ~20€",
    type: "ai",
    threat: "high",
    tier: "giant",
    whyTheyWin:
      "Milliards en R&D, GPT-4/o, plugins, marque mondiale, gratuit pour millions d'utilisateurs. Tu ne bats pas ce produit en « meilleur chat ».",
    pivotHints: ["Verticale métier + données propriétaires", "Workflow fermé avec outcome mesurable"],
  },
  Claude: {
    domain: "anthropic.com",
    description: "IA conversationnelle Anthropic — long contexte, raisonnement, API entreprise.",
    url: "https://claude.ai",
    pricing: "Gratuit / Pro ~20€",
    type: "ai",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Modèles frontier, confiance enterprise, intégrations — même course que OpenAI.",
    pivotHints: ["Conformité secteur régulé", "Mémoire métier que le chat n'a pas"],
  },
  Gemini: {
    domain: "google.com",
    description: "IA Google — intégrée Search, Workspace, Android.",
    url: "https://gemini.google.com",
    pricing: "Gratuit / Advanced",
    type: "ai",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Distribution Google (2B+ users), gratuit, données search.",
    pivotHints: ["Hors écosystème Google", "ICP qui refuse Big Tech"],
  },
  Perplexity: {
    domain: "perplexity.ai",
    description: "Moteur de réponses IA avec sources — « search + LLM ».",
    url: "https://perplexity.ai",
    pricing: "Freemium",
    type: "ai",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Réflexe « je cherche une réponse » déjà ancré, citations, rapide.",
    pivotHints: ["Réponses actionnables métier", "Base de connaissance interne entreprise"],
  },
  Cursor: {
    domain: "cursor.com",
    description: "IDE IA-first — autocomplete, chat codebase, agents. Référence dev 2024–26.",
    url: "https://cursor.com",
    pricing: "~20€/mois",
    type: "ai",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Fork VS Code, financement massif, modèles intégrés, habitudes dev early adopters.",
    pivotHints: ["Stack niche (mobile, Web3)", "Agent pour non-devs / PM"],
  },
  "GitHub Copilot": {
    domain: "github.com",
    description: "Autocomplete IA dans l'éditeur — standard Microsoft/GitHub.",
    url: "https://github.com/features/copilot",
    pricing: "10–19€/mois",
    type: "ai",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Inclus dans le flux GitHub, entreprise Microsoft, confiance IT.",
    pivotHints: ["Contexte ticket + doc métier", "Équipes hors GitHub"],
  },
  Codeium: {
    domain: "codeium.com",
    description: "Autocomplete IA gratuite multi-IDE — alternative Copilot.",
    url: "https://codeium.com",
    pricing: "Gratuit / Teams",
    type: "ai",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Gratuit, multi-éditeur, rattrape vite sur les features.",
    pivotHints: ["IDE vertical", "Compliance EU self-host"],
  },
  Windsurf: {
    domain: "codeium.com",
    description: "IDE agentic (ex-Codeium) — flows multi-fichiers.",
    url: "https://windsurf.com",
    pricing: "Freemium",
    type: "ai",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Même course que Cursor avec gros budget.",
    pivotHints: ["Un langage / framework", "B2B process review code"],
  },
  Quizlet: {
    domain: "quizlet.com",
    description: "Flashcards et jeux — des centaines de millions d'étudiants.",
    url: "https://quizlet.com",
    pricing: "Freemium",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Catalogue communautaire, mobile, notoriété étudiante mondiale.",
    pivotHints: ["Un examen précis (médecine, code route)", "Contenu importé par l'élève"],
  },
  Duolingo: {
    domain: "duolingo.com",
    description: "Apprentissage langues gamifié — leader grand public.",
    url: "https://duolingo.com",
    pricing: "Freemium",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Gamification, habitudes quotidiennes, brand consumer.",
    pivotHints: ["Langue professionnelle niche", "B2B école"],
  },
  "Khan Academy": {
    domain: "khanacademy.org",
    description: "Cours gratuits vidéo + exercices — référence éducation.",
    url: "https://khanacademy.org",
    pricing: "Gratuit",
    type: "platform",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Gratuit, confiance parents/écoles, contenu massif.",
    pivotHints: ["Programme pays spécifique", "Prépa concours payant"],
  },
  Anki: {
    domain: "apps.ankiweb.net",
    description: "Répétition espacée — référence mémorisation.",
    url: "https://apps.ankiweb.net",
    pricing: "Gratuit",
    type: "saas",
    threat: "medium",
    tier: "leader",
    whyTheyWin: "Open culture, decks partagés, algorithme éprouvé.",
    pivotHints: ["UX moderne + import cours auto", "B2B formation"],
  },
  GitHub: {
    domain: "github.com",
    description: "Hébergement code, CI, security — centre du monde dev.",
    url: "https://github.com",
    pricing: "Freemium",
    type: "platform",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Monopole social code, Microsoft, intégrations infinies.",
    pivotHints: ["Couche au-dessus de GitHub", "Segment GitLab only"],
  },
  Snyk: {
    domain: "snyk.io",
    description: "Sécurité développeur enterprise.",
    url: "https://snyk.io",
    pricing: "Freemium B2B",
    type: "saas",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Enterprise, CVE, compliance.",
    pivotHints: ["PME sans SRE", "Un écosystème (npm only)"],
  },
  Datadog: {
    domain: "datadoghq.com",
    description: "Monitoring, logs, APM — standard ops.",
    url: "https://datadoghq.com",
    pricing: "Usage-based",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Plateforme complète, enterprise sales, intégrations.",
    pivotHints: ["Monitoring pour solo dev", "Verticale serverless niche"],
  },
  Dependabot: {
    domain: "github.com",
    description: "Mises à jour dépendances native GitHub.",
    url: "https://github.com/dependabot",
    pricing: "Inclus GitHub",
    type: "platform",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Natif, gratuit, confiance.",
    pivotHints: ["Contexte métier des deps", "Polyrepo non-GitHub"],
  },
  HubSpot: {
    domain: "hubspot.com",
    description: "CRM + marketing automation — référence PME.",
    url: "https://hubspot.com",
    pricing: "Freemium → cher",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Suite complète, academy, inbound brand.",
    pivotHints: ["Un canal (LinkedIn only)", "Verticale métier"],
  },
  Canva: {
    domain: "canva.com",
    description: "Design graphique self-service — grand public + pro.",
    url: "https://canva.com",
    pricing: "Freemium",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Templates, AI design, milliards de users.",
    pivotHints: ["Templates secteur précis", "Brand kit automatique B2B"],
  },
  Taplio: {
    domain: "taplio.com",
    description: "Growth LinkedIn — posts, analytics.",
    url: "https://taplio.com",
    pricing: "49€+/mois",
    type: "saas",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Spécialisation LinkedIn mature.",
    pivotHints: ["LinkedIn pour un métier (avocats)", "Done-for-you + outil"],
  },
  Buffer: {
    domain: "buffer.com",
    description: "Scheduling social multi-réseaux.",
    url: "https://buffer.com",
    pricing: "6€+/mois",
    type: "saas",
    threat: "medium",
    tier: "leader",
    whyTheyWin: "Simple, pas cher, fiable.",
    pivotHints: ["Un réseau + une industrie"],
  },
  Shopify: {
    domain: "shopify.com",
    description: "E-commerce platform #1 PME.",
    url: "https://shopify.com",
    pricing: "29€+/mois",
    type: "platform",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Apps, paiement, scale mondiale.",
    pivotHints: ["Verticale (resto, mode)", "App Shopify pas concurrent"],
  },
  Stripe: {
    domain: "stripe.com",
    description: "Infrastructure paiement internet.",
    url: "https://stripe.com",
    pricing: "Commission",
    type: "platform",
    threat: "high",
    tier: "giant",
    whyTheyWin: "API de référence, docs, confiance dev.",
    pivotHints: ["Paiement secteur régulé", "Couche UX marchand"],
  },
  Square: {
    domain: "squareup.com",
    description: "POS + paiement physique.",
    url: "https://squareup.com",
    pricing: "Commission",
    type: "platform",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Terrain, hardware, simplicité.",
    pivotHints: ["Commerçants d'un pays", "Niche food truck"],
  },
  Amazon: {
    domain: "amazon.com",
    description: "Marketplace + fulfilment — infra commerce.",
    url: "https://sellercentral.amazon.com",
    pricing: "Commission",
    type: "platform",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Trafic, logistique, confiance acheteur.",
    pivotHints: ["Outils vendeurs Amazon", "D2C hors marketplace"],
  },
  Notion: {
    domain: "notion.so",
    description: "Workspace all-in-one docs + bases.",
    url: "https://notion.so",
    pricing: "8–15€/mois",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Flexibilité, templates viraux, Notion AI.",
    pivotHints: ["Template métier clé en main", "Glue Notion + X"],
  },
  Slack: {
    domain: "slack.com",
    description: "Messagerie équipe + intégrations.",
    url: "https://slack.com",
    pricing: "7€+/mois",
    type: "saas",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Standard entreprise, Salesforce.",
    pivotHints: ["Bot métier dans Slack", "Async pour remote niche"],
  },
  Airtable: {
    domain: "airtable.com",
    description: "Base données no-code collaborative.",
    url: "https://airtable.com",
    pricing: "Freemium",
    type: "saas",
    threat: "high",
    tier: "leader",
    whyTheyWin: "No-code flexible, templates.",
    pivotHints: ["Airtable pré-configuré recrutement"],
  },
  "Monday.com": {
    domain: "monday.com",
    description: "Work OS — projets et workflows.",
    url: "https://monday.com",
    pricing: "9€+/siège",
    type: "saas",
    threat: "high",
    tier: "leader",
    whyTheyWin: "Marketing agressif, templates verticaux.",
    pivotHints: ["Workflow une équipe (legal ops)"],
  },
  "Google Workspace": {
    domain: "google.com",
    description: "Gmail, Docs, Sheets — défaut PME.",
    url: "https://workspace.google.com",
    pricing: "6€+/user",
    type: "platform",
    threat: "high",
    tier: "giant",
    whyTheyWin: "Gratuit/low cost, collaboration, Gemini intégré.",
    pivotHints: ["Extension Sheets métier", "EU privacy alternative"],
  },
  "Manual process": {
    description: "Emails, Excel, habitudes — sans outil.",
    url: "",
    pricing: "—",
    type: "manual",
    threat: "low",
    tier: "manual",
    whyTheyWin: "Zéro coût, zéro changement.",
    pivotHints: ["10x plus simple que Excel", "Résultat en 1 clic"],
  },
};

type CompetitorRow = {
  name: string;
  description?: string;
  url?: string;
  image_url?: string;
  why_same?: string;
  why_they_win?: string;
  why_you_win?: string;
  honest_verdict?: string;
  pivot_hints?: string[];
  tier?: string;
  unwinnable_head_on?: boolean;
  you_better?: boolean;
  similarity?: number;
  type?: string;
  threat?: string;
  pricing?: string;
};

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function inferTier(name: string, profile?: ToolProfile): SimilarToolTier {
  if (profile?.tier) return profile.tier;
  if (MARKET_GIANTS.has(name)) return "giant";
  if (name === "Manual process") return "manual";
  return "leader";
}

function buildHonestVerdict(name: string, unwinnable: boolean, idea: string): string {
  if (unwinnable) {
    return `En frontal, ${idea} ne bat pas ${name} — capitaux, distribution et R&D hors de portée. Pivot obligatoire.`;
  }
  return `${name} est battable seulement sur un segment étroit ou un workflow que le géant ignore.`;
}

function buildWhyYouWin(
  name: string,
  item: Item,
  unwinnable: boolean,
  pivotHints: string[],
): string {
  if (unwinnable) {
    return `Ne pas attaquer ${name} sur son terrain. Joue plutôt : ${pivotHints.slice(0, 2).join(" · ")}.`;
  }
  const icp = item.target?.split(",")[0]?.trim() || "ton ICP";
  return `Possible si tu verrouilles ${icp} sur un résultat mesurable que ${name} ne optimise pas.`;
}

function buildTool(name: string, index: number, item: Item, archetype: IdeaArchetype, row?: CompetitorRow): SimilarTool {
  const profile = TOOL_PROFILES[name];
  const tier = (row?.tier as SimilarToolTier) || inferTier(name, profile);
  const unwinnable = row?.unwinnable_head_on ?? (tier === "giant" || MARKET_GIANTS.has(name));
  const pivotHints = row?.pivot_hints ?? profile?.pivotHints ?? resolveSegmentPivots(item, archetype).slice(0, 2).map((p) => p.title);
  const target = item.target?.split(",")[0]?.trim() || "ta cible";
  const problem = item.problem?.slice(0, 100) || "le même problème";

  return {
    id: slug(name),
    name,
    description: row?.description || profile?.description || `Outil : ${name}`,
    url: row?.url || profile?.url || "",
    imageUrl: row?.image_url || logoUrl(profile?.domain, name),
    whySame:
      row?.why_same ||
      `Même territoire pour ${target} : ${name} adresse déjà « ${problem} ». Les utilisateurs te compareront à lui avant d'essayer.`,
    whyTheyWin:
      row?.why_they_win || profile?.whyTheyWin || "Produit mature, marque et distribution supérieures.",
    whyYouWin: row?.why_you_win || buildWhyYouWin(name, item, unwinnable, pivotHints),
    honestVerdict: row?.honest_verdict || buildHonestVerdict(name, unwinnable, item.title),
    pivotHints,
    note: profile?.description || "",
    similarity: row?.similarity ?? Math.max(30, 96 - index * 12),
    type: (row?.type as SimilarToolType) || profile?.type || "saas",
    threat: unwinnable ? "high" : ((row?.threat as SimilarToolThreat) || profile?.threat || "medium"),
    tier,
    unwinnableHeadOn: unwinnable,
    youBetter: unwinnable ? false : row?.you_better,
    pricing: row?.pricing || profile?.pricing,
  };
}

export function resolveSimilarLandscape(item: Item): SimilarLandscape {
  const archetype = detectIdeaArchetype(item);
  return {
    archetype,
    headline: resolveHonestHeadline(item, archetype),
    segmentPivots: resolveSegmentPivots(item, archetype),
  };
}

export function resolveSimilarTools(item: Item): SimilarTool[] {
  const archetype = detectIdeaArchetype(item);
  const topNames = TOP_TOOLS_BY_ARCHETYPE[archetype];

  const report = findChallengeReport(item);
  const challenge = (report?.challenge ?? report?.challenge_data) as Record<string, unknown> | undefined;
  const apiItems = (challenge?.competitors as { items?: CompetitorRow[] } | undefined)?.items ?? [];

  const apiByName = new Map(apiItems.map((r) => [r.name, r]));

  return topNames.map((name, index) => buildTool(name, index, item, archetype, apiByName.get(name)));
}

export type SimilarToolFilter = "all" | "giants" | "leaders" | "manual";

export function filterSimilarTools(tools: SimilarTool[], filter: SimilarToolFilter): SimilarTool[] {
  if (filter === "all") return tools;
  if (filter === "giants") return tools.filter((t) => t.tier === "giant");
  if (filter === "leaders") return tools.filter((t) => t.tier === "leader");
  return tools.filter((t) => t.tier === "manual");
}

export function similarToolStats(tools: SimilarTool[]) {
  const giants = tools.filter((t) => t.tier === "giant").length;
  const unwinnable = tools.filter((t) => t.unwinnableHeadOn).length;
  return { count: tools.length, giants, unwinnable };
}
