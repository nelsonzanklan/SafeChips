import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Cloud,
  Code2,
  CreditCard,
  Database,
  GitBranch,
  Layout,
  LineChart,
  Megaphone,
  Palette,
  Scale,
  Shield,
  Target,
  Users,
  Workflow,
} from "lucide-react";
import type { Item } from "@/shared/types";
import type { ItemStackPlan, StackLaneId, StackPhaseId } from "@/shared/types/stack";

export type StackLaneDef = {
  id: StackLaneId;
  label: string;
  phase: StackPhaseId;
  icon: LucideIcon;
  lead: string;
  placeholder: string;
  suggestions: string[];
};

export const STACK_PHASES: { id: StackPhaseId; label: string; hint: string }[] = [
  { id: "build", label: "Build", hint: "Produit & code" },
  { id: "ship", label: "Ship", hint: "Prod & CI/CD" },
  { id: "grow", label: "Grow", hint: "Marketing & stratégie" },
  { id: "ops", label: "Ops", hint: "Support & légal" },
];

export const STACK_LANES: StackLaneDef[] = [
  {
    id: "frontend",
    label: "Frontend & UI",
    phase: "build",
    icon: Layout,
    lead: "Framework, composants, design system.",
    placeholder: "Ex. Next.js 15 · React · Tailwind · shadcn/ui",
    suggestions: ["Next.js", "React", "Tailwind", "Vite", "Expo"],
  },
  {
    id: "backend",
    label: "Backend & API",
    phase: "build",
    icon: Code2,
    lead: "Serveur, logique métier, intégrations.",
    placeholder: "Ex. Encore · FastAPI · Node · tRPC",
    suggestions: ["Encore", "FastAPI", "Supabase Edge", "GraphQL"],
  },
  {
    id: "database",
    label: "Data & stockage",
    phase: "build",
    icon: Database,
    lead: "Base relationnelle, cache, fichiers.",
    placeholder: "Ex. Postgres · Redis · S3 · Supabase",
    suggestions: ["Postgres", "Supabase", "PlanetScale", "Redis"],
  },
  {
    id: "design",
    label: "Design & prototypage",
    phase: "build",
    icon: Palette,
    lead: "Maquettes, assets, identité visuelle.",
    placeholder: "Ex. Figma · Framer · Lottie · Midjourney",
    suggestions: ["Figma", "Framer", "Spline", "Rive"],
  },
  {
    id: "infra",
    label: "Hosting & infra",
    phase: "ship",
    icon: Cloud,
    lead: "Hébergement, DNS, CDN, scaling.",
    placeholder: "Ex. Vercel · Fly.io · AWS · Cloudflare",
    suggestions: ["Vercel", "Railway", "Fly.io", "AWS"],
  },
  {
    id: "cicd",
    label: "CI/CD & qualité",
    phase: "ship",
    icon: GitBranch,
    lead: "Tests, lint, déploiements automatisés.",
    placeholder: "Ex. GitHub Actions · Playwright · ESLint · preview deploys",
    suggestions: ["GitHub Actions", "Playwright", "Vitest", "Codecov"],
  },
  {
    id: "observability",
    label: "Monitoring & logs",
    phase: "ship",
    icon: LineChart,
    lead: "Erreurs, perf, alertes production.",
    placeholder: "Ex. Sentry · Better Stack · Grafana · PagerDuty",
    suggestions: ["Sentry", "Datadog", "Axiom", "Checkly"],
  },
  {
    id: "auth",
    label: "Auth & sécurité",
    phase: "ship",
    icon: Shield,
    lead: "Connexion, rôles, secrets, conformité.",
    placeholder: "Ex. Clerk · Auth0 · passkeys · Vault",
    suggestions: ["Clerk", "Auth0", "WorkOS", "1Password"],
  },
  {
    id: "payments",
    label: "Paiements & billing",
    phase: "ship",
    icon: CreditCard,
    lead: "Checkout, abonnements, facturation.",
    placeholder: "Ex. Stripe · Lemon Squeezy · Paddle",
    suggestions: ["Stripe", "Lemon Squeezy", "Paddle", "Mollie"],
  },
  {
    id: "marketing",
    label: "Marketing & acquisition",
    phase: "grow",
    icon: Megaphone,
    lead: "Canaux, contenu, ads, outreach.",
    placeholder: "Ex. LinkedIn organique · Lemlist · Meta Ads · SEO",
    suggestions: ["LinkedIn", "Lemlist", "Beehiiv", "Google Ads"],
  },
  {
    id: "analytics",
    label: "Analytics produit",
    phase: "grow",
    icon: BarChart3,
    lead: "Funnel, events, rétention, A/B.",
    placeholder: "Ex. PostHog · Plausible · Mixpanel · Hotjar",
    suggestions: ["PostHog", "Plausible", "Amplitude", "June"],
  },
  {
    id: "strategy",
    label: "Stratégie & GTM",
    phase: "grow",
    icon: Target,
    lead: "ICP, positionnement, pricing, partenariats.",
    placeholder: "Ex. niche B2B · freemium · outbound fondateur · waitlist",
    suggestions: ["ICP étroit", "Concierge MVP", "Communauté", "PLG"],
  },
  {
    id: "support",
    label: "Support & CRM",
    phase: "ops",
    icon: Users,
    lead: "Relation client, tickets, pipeline.",
    placeholder: "Ex. Crisp · Notion CRM · HubSpot free · Intercom",
    suggestions: ["Crisp", "Notion", "HubSpot", "Plain"],
  },
  {
    id: "legal",
    label: "Légal & ops",
    phase: "ops",
    icon: Scale,
    lead: "Statut, CGV, RGPD, compta.",
    placeholder: "Ex. SASU · Stripe Atlas · Legalstart · Pennylane",
    suggestions: ["SASU", "CGV template", "RGPD", "Pennylane"],
  },
];

const CATEGORY_DEFAULTS: Record<string, Partial<Record<StackLaneId, string>>> = {
  "Developer Tools": {
    frontend: "React · TypeScript · Tailwind",
    backend: "Encore · Python · REST",
    cicd: "GitHub Actions · Playwright · preview deploys",
    observability: "Sentry · structured logs",
  },
  EdTech: {
    frontend: "Next.js · Tailwind · Loom embeds",
    marketing: "TikTok étudiants · partenariats écoles",
    strategy: "B2C freemium · upsell cohort premium",
  },
  General: {
    frontend: "Landing Framer ou Next.js",
    backend: "Supabase ou Firebase — MVP rapide",
    marketing: "LinkedIn fondateur · 200€ test ads",
  },
};

function toolsFromChallenge(item: Item): Partial<Record<StackLaneId, string>> {
  const challenge = (item.reports?.[0]?.challenge || item.reports?.[0]?.challenge_data || {}) as {
    tools_stack?: { category?: string; tools?: string; cost?: string }[];
    go_to_market?: { channels?: string[]; messaging?: string };
  };
  const rows = challenge.tools_stack || [];
  const mapped: Partial<Record<StackLaneId, string>> = {};

  for (const row of rows) {
    const cat = (row.category || "").toLowerCase();
    const tools = row.tools || "";
    if (!tools) continue;
    if (cat.includes("landing") || cat.includes("analytics")) {
      mapped.frontend = mapped.frontend ? `${mapped.frontend} · ${tools}` : tools;
      mapped.analytics = tools.includes("Plausible") ? "Plausible" : mapped.analytics;
    } else if (cat.includes("outreach")) {
      mapped.marketing = tools;
    } else if (cat.includes("produit") || cat.includes("dev")) {
      mapped.backend = tools;
      mapped.infra = tools.includes("Vercel") ? "Vercel" : mapped.infra;
    } else if (cat.includes("support") || cat.includes("crm")) {
      mapped.support = tools;
    } else if (cat.includes("contenu") || cat.includes("cohort")) {
      mapped.marketing = tools;
      mapped.design = "Loom · Circle";
    } else if (cat.includes("dev spécifique")) {
      mapped.cicd = tools;
      mapped.observability = "Snyk · monitoring deps";
    }
  }

  const gtm = challenge.go_to_market;
  if (gtm?.channels?.length) {
    mapped.strategy = gtm.channels.join(" · ");
  }

  return mapped;
}

export function defaultStackLanes(item: Item): ItemStackPlan["lanes"] {
  const category = item.category || "General";
  const fromCategory = CATEGORY_DEFAULTS[category] || CATEGORY_DEFAULTS.General;
  const fromChallenge = toolsFromChallenge(item);
  const fromSolution = (item.solution || "")
    .split(/[,;•|]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 2)
    .slice(0, 4)
    .join(" · ");

  const lanes: ItemStackPlan["lanes"] = {};

  for (const lane of STACK_LANES) {
    const tools =
      fromChallenge[lane.id] ||
      fromCategory[lane.id] ||
      (lane.id === "frontend" && fromSolution ? fromSolution : "") ||
      "";
    if (tools) {
      lanes[lane.id] = { tools };
    }
  }

  if (item.price_hint) {
    lanes.strategy = {
      tools: lanes.strategy?.tools || "Pricing testé en validation",
      notes: `Hypothèse prix : ${item.price_hint}`,
    };
  }

  return lanes;
}

export function stackLaneDef(id: StackLaneId): StackLaneDef {
  return STACK_LANES.find((lane) => lane.id === id) ?? STACK_LANES[0];
}

export function stackPhaseIcon(): LucideIcon {
  return Workflow;
}
