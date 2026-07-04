import type { NeedAnalysis } from "@/shared/types";

export function generateNeedAnalysis(form) {
  const budget = form.budget || "5000";
  const timeline = form.timeline || "3 mois";
  return {
    summary: `Analyse pour : ${form.title}. Budget ${budget}€ sur ${timeline}.`,
    stack: {
      front: form.has_front === "yes" ? "Next.js + Tailwind (rapide, SEO, hiring facile)" : "Landing Framer + formulaire — suffisant phase 0",
      back: form.complexity === "high" ? "Node/Encore ou Python FastAPI + Postgres" : "Supabase ou Firebase pour MVP < 2 semaines",
      crm: "Notion CRM ou HubSpot free jusqu'à 10 clients payants",
      marketing: form.channel || "LinkedIn organique + 200€ test Meta ciblés ICP",
    },
    budget: [
      { label: "MVP technique", amount: `${Math.round(Number(budget) * 0.45)}€`, note: "Dev ou no-code + intégrations" },
      { label: "Acquisition test", amount: `${Math.round(Number(budget) * 0.25)}€`, note: "Ads + landing + outils" },
      { label: "Légal / ops", amount: `${Math.round(Number(budget) * 0.1)}€`, note: "Statut, Stripe, CGV" },
      { label: "Réserve", amount: `${Math.round(Number(budget) * 0.2)}€`, note: "Imprévus et itération" },
    ],
    revenue: {
      model: form.monetization || "Abonnement mensuel",
      price: form.price || "29€/mois",
      breakEven: "34 clients à 29€/mois pour couvrir 1k€/mois de coûts",
      margin: "Viser 70%+ marge brute après infra — pas de custom enterprise au début",
    },
    roadmap: [
      "Semaine 1-2 : 10 interviews + landing + test prix",
      "Semaine 3-4 : MVP concierge ou no-code",
      "Mois 2 : premiers payants + boucle feedback",
      "Mois 3 : automatiser le workflow le plus demandé",
    ],
    risks: [
      "Ne pas confondre curiosité et demande payante",
      "Éviter le scope creep avant 5 clients",
      form.competitors ? `Concurrent principal : ${form.competitors}` : "Cartographier les alternatives manuelles",
    ],
  };
}
