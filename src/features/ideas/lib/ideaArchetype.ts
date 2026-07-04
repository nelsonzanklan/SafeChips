import type { Item } from "@/shared/types";

export type IdeaArchetype =
  | "ai_general"
  | "ai_code"
  | "edtech"
  | "devtools"
  | "marketing"
  | "commerce"
  | "productivity"
  | "general";

const ARCHETYPE_SIGNALS: Record<IdeaArchetype, string[]> = {
  ai_code: [
    "cursor",
    "copilot",
    "code",
    "dev",
    "developer",
    "ide",
    "programm",
    "github",
    "repo",
    "npm",
    "debug",
  ],
  ai_general: [
    "ai",
    "ia",
    "gpt",
    "llm",
    "chatbot",
    "assistant",
    "openai",
    "claude",
    "gemini",
    "agent",
    "génér",
    "generat",
  ],
  edtech: ["étud", "etud", "cours", "learn", "study", "school", "univers", "flashcard", "quiz", "exam"],
  devtools: ["depend", "security", "vuln", "api", "sdk", "deploy", "ci/cd", "snyk", "audit", "package"],
  marketing: ["linkedin", "post", "content", "social", "seo", "ads", "marketing", "newsletter", "twitter"],
  commerce: ["shop", "ecommerce", "e-commerce", "payment", "pay", "store", "merchant", "checkout", "panier"],
  productivity: ["notion", "wiki", "docs", "workspace", "team", "ops", "workflow", "crm"],
  general: [],
};

export function detectIdeaArchetype(item: Item): IdeaArchetype {
  const blob = [item.title, item.summary, item.problem, item.solution, item.target, item.category]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const order: IdeaArchetype[] = [
    "ai_code",
    "ai_general",
    "edtech",
    "devtools",
    "marketing",
    "commerce",
    "productivity",
  ];

  for (const archetype of order) {
    const hits = ARCHETYPE_SIGNALS[archetype].filter((kw) => blob.includes(kw)).length;
    if (hits >= 1 && archetype === "ai_code") return "ai_code";
    if (hits >= 2) return archetype;
    if (hits === 1 && ["edtech", "devtools", "marketing", "commerce"].includes(archetype)) return archetype;
  }

  if (ARCHETYPE_SIGNALS.ai_general.some((kw) => blob.includes(kw))) return "ai_general";

  const cat = (item.category || "").toLowerCase();
  if (cat.includes("edtech")) return "edtech";
  if (cat.includes("developer")) return "devtools";
  if (cat.includes("marketing")) return "marketing";
  if (cat.includes("commerce")) return "commerce";
  if (cat.includes("ai")) return "ai_general";

  return "general";
}

/** Vrais leaders du marché par type d'idée — pas des placeholders. */
export const TOP_TOOLS_BY_ARCHETYPE: Record<IdeaArchetype, string[]> = {
  ai_general: ["ChatGPT", "Claude", "Gemini", "Perplexity"],
  ai_code: ["Cursor", "GitHub Copilot", "Codeium", "Windsurf"],
  edtech: ["Quizlet", "Duolingo", "Khan Academy", "Anki"],
  devtools: ["GitHub", "Snyk", "Datadog", "Dependabot"],
  marketing: ["HubSpot", "Canva", "Taplio", "Buffer"],
  commerce: ["Shopify", "Stripe", "Square", "Amazon"],
  productivity: ["Notion", "Slack", "Airtable", "Monday.com"],
  general: ["ChatGPT", "Notion", "Google Workspace", "Manual process"],
};

/** Géants qu'on ne bat pas en frontal — jamais promettre "tu gagnes". */
export const MARKET_GIANTS = new Set([
  "ChatGPT",
  "Claude",
  "Gemini",
  "Perplexity",
  "Cursor",
  "GitHub Copilot",
  "Copilot",
  "Codeium",
  "Windsurf",
  "GitHub",
  "Google Workspace",
  "Shopify",
  "Stripe",
  "Amazon",
  "HubSpot",
  "Duolingo",
  "Notion",
  "Datadog",
]);

export type SegmentPivot = {
  title: string;
  description: string;
  icp: string;
};

const SEGMENT_PIVOTS: Record<IdeaArchetype, SegmentPivot[]> = {
  ai_general: [
    {
      title: "Verticale métier étroite",
      description: "IA entraînée ou configurée pour un métier précis — pas un chat ouvert.",
      icp: "Notaires, kinés, comptables, agents immo…",
    },
    {
      title: "Workflow fermé + outcome mesurable",
      description: "Une tâche bout-en-bout (ex. « dossier complet en 10 min ») — pas « pose une question ».",
      icp: "PME avec process répétitif et budget outil",
    },
    {
      title: "Couche sur APIs existantes",
      description: "Orchestration, mémoire métier, conformité — tu ne trains pas un fondamental.",
      icp: "Équipes ops qui utilisent déjà ChatGPT mais perdent le contexte",
    },
    {
      title: "Marché langue / région sous-servi",
      description: "Données locales, réglementation, ton adapté — là où les géants sont génériques.",
      icp: "Francophone EU, Afrique, secteur régulé",
    },
  ],
  ai_code: [
    {
      title: "Stack ou framework niche",
      description: "IDE/agent spécialisé React Native, Solidity, data eng… — pas « tout le code ».",
      icp: "Devs sur une stack précise avec douleur quotidienne",
    },
    {
      title: "Contexte repo + métier",
      description: "Mémoire architecture, conventions d'équipe, tickets Jira — au-delà de l'autocomplete.",
      icp: "Scale-ups 20–80 devs avec dette de doc",
    },
    {
      title: "Compliance / secteur régulé",
      description: "Banque, santé, gov — où Cursor/Copilot ne sont pas validés.",
      icp: "CTO en environnement audité",
    },
    {
      title: "No-code pour un persona non-dev",
      description: "Produit qui génère du code pour des analystes ou PM — pas l'IDE du dev senior.",
      icp: "Ops, data analysts, fondateurs non techniques",
    },
  ],
  edtech: [
    {
      title: "Matière + examen précis",
      description: "Prépa concours médecine, code de la route, certification AWS — pas « apprendre ».",
      icp: "Candidats avec date d'examen fixe",
    },
    {
      title: "B2B école / université",
      description: "Outil pour profs ou admin — pas l'étudiant grand public.",
      icp: "Enseignants, responsables pédagogiques",
    },
    {
      title: "Apprentissage actif sur contenu importé",
      description: "L'étudiant upload son cours — différenciation vs catalogue générique.",
      icp: "Lycée / prépa / première année sup",
    },
  ],
  devtools: [
    {
      title: "Intégration unique (ex. un seul PaaS)",
      description: "Profondeur sur Vercel, Supabase, Salesforce… — pas un scanner générique.",
      icp: "Équipes all-in sur une plateforme",
    },
    {
      title: "Persona non-dev (security pour PM)",
      description: "Alertes compréhensibles, pas de dashboard SRE.",
      icp: "Fondateurs solo, petites équipes produit",
    },
    {
      title: "Open-source + self-host",
      description: "Confiance et contrôle données — wedge vs SaaS US.",
      icp: "EU, healthcare, entreprises sensibles",
    },
  ],
  marketing: [
    {
      title: "Un seul canal maîtrisé",
      description: "LinkedIn fondateurs B2B, newsletter niche, TikTok local — pas « tout social ».",
      icp: "ICP ultra défini sur un canal",
    },
    {
      title: "Industrie verticale",
      description: "Templates et KPIs pour agences immo, cliniques, SaaS devtools…",
      icp: "CMO segment vertical",
    },
    {
      title: "Service + outil",
      description: "Done-for-you + logiciel — concurrence sur l'exécution, pas la feature.",
      icp: "PME sans équipe marketing",
    },
  ],
  commerce: [
    {
      title: "Verticale commerce (resto, mode, B2B)",
      description: "Checkout, stock, fidélité pour un type de marchand — pas Shopify général.",
      icp: "Commerçants d'un secteur précis",
    },
    {
      title: "Géographie ou réglementation",
      description: "Paiement, TVA, facturation locale — là où Stripe/Shopify sont génériques.",
      icp: "Marchands EU/Afrique/MOYEN-ORIENT",
    },
    {
      title: "Outil autour du géant",
      description: "Apps, analytics, migration Shopify — écosystème pas remplacement.",
      icp: "Marchands déjà sur Shopify/Amazon",
    },
  ],
  productivity: [
    {
      title: "Template + process métier",
      description: "Notion-like mais pré-configuré pour recrutement, OKR, onboarding…",
      icp: "Head of People, ops 10–50 pers.",
    },
    {
      title: "Intégration deux outils existants",
      description: "Glue Slack + CRM, Notion + Jira — tu ne remplaces pas tout.",
      icp: "Équipes avec stack déjà figée",
    },
  ],
  general: [
    {
      title: "ICP 10x plus étroit",
      description: "Couper la cible jusqu'à ce que le géant ne serve plus bien ce cas.",
      icp: "Redéfinir « pour qui » avant « quoi »",
    },
    {
      title: "Résultat garanti ou remboursé",
      description: "Vendre un outcome, pas un abonnement logiciel.",
      icp: "Acheteurs avec ROI clair en 30 jours",
    },
    {
      title: "Distribution propriétaire",
      description: "Communauté, audience, partenaires — wedge go-to-market pas produit.",
      icp: "Fondateur avec accès canal existant",
    },
  ],
};

export function resolveSegmentPivots(item: Item, archetype?: IdeaArchetype): SegmentPivot[] {
  const arch = archetype ?? detectIdeaArchetype(item);
  const base = SEGMENT_PIVOTS[arch] ?? SEGMENT_PIVOTS.general;
  const target = item.target?.split(",")[0]?.trim();
  if (!target) return base;
  return base.map((p) => ({
    ...p,
    description: `${p.description} (ex. pour ${target})`,
  }));
}

export function resolveHonestHeadline(item: Item, archetype?: IdeaArchetype): { title: string; body: string } {
  const arch = archetype ?? detectIdeaArchetype(item);
  const idea = item.title;

  const headlines: Record<IdeaArchetype, { title: string; body: string }> = {
    ai_general: {
      title: `« ${idea} » ne battra pas ChatGPT, Claude ou Gemini en chat généraliste.`,
      body:
        "Ces acteurs ont des milliards en R&D, des modèles propriétaires et une marque mondiale. " +
        "Gagner en frontal = suicide. La seule voie : segment étroit, workflow fermé ou données métier que les géants n'ont pas.",
    },
    ai_code: {
      title: `Tu ne bats pas Cursor ni GitHub Copilot sur « l'IDE IA pour tous ».`,
      body:
        "Ils sont intégrés à l'éditeur, financés massivement, et améliorés chaque semaine. " +
        "Ton wedge : une stack, un persona (non-dev), ou un contexte repo/métier qu'ils ne couvrent pas bien.",
    },
    edtech: {
      title: `Quizlet et Duolingo dominent l'apprentissage grand public — pas ton terrain en frontal.`,
      body:
        "Millions d'utilisateurs, contenu, habitudes. Gagne sur un examen, une matière, ou un B2B école — pas « réviser » en général.",
    },
    devtools: {
      title: `GitHub, Snyk et Datadog ont la confiance dev et l'enterprise — évite le scanner générique.`,
      body: "Profondeur sur une intégration, un persona non-dev, ou self-host EU peut créer une place.",
    },
    marketing: {
      title: `HubSpot et Canva couvrent déjà 80 % des besoins marketing généralistes.`,
      body: "Un canal unique + verticale métier, ou service+outil, bat une feature de plus.",
    },
    commerce: {
      title: `Shopify, Stripe et Amazon sont l'infrastructure — ne les remplace pas, orbite autour.`,
      body: "Verticale marchande, géo/réglementation, ou apps écosystème = angles réalistes.",
    },
    productivity: {
      title: `Notion et Slack sont le défaut des équipes — « un Notion de plus » ne suffit pas.`,
      body: "Process métier pré-packagé ou glue entre outils existants = wedge crédible.",
    },
    general: {
      title: `Les géants couvrent déjà le use case large de « ${idea} ».`,
      body: "Resserre l'ICP, vends un résultat mesurable, ou trouve une distribution que personne n'a.",
    },
  };

  return headlines[arch];
}
