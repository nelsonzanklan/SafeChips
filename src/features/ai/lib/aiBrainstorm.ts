import type { Item } from "@/shared/types";

const PAIN_ANGLES = [
  "Temps perdu sur des tâches manuelles répétitives",
  "Manque de visibilité sur ce qui bloque vraiment la croissance",
  "Outils trop chers ou trop complexes pour l'équipe",
  "Difficulté à prouver la valeur avant d'investir",
  "Onboarding trop long pour les nouveaux utilisateurs",
  "Signaux contradictoires entre équipes produit et sales",
];

export function generateBrainstormIdeas(item: Item, count = 6): string[] {
  const seed = [
    `Raccourcir le parcours pour ${item.target || "l'ICP"} sur « ${item.title} »`,
    item.problem ? `Résoudre : ${item.problem.slice(0, 80)}` : "Clarifier le problème #1 en une phrase",
    item.solution ? `Wedge : ${item.solution.slice(0, 80)}` : "Trouver un wedge 10x plus simple",
    `Preuve payante : ${item.price_hint || "tester un prix dès la semaine 1"}`,
    `Canal d'acquisition : là où ${item.target || "l'ICP"} cherche déjà des réponses`,
  ];
  const mixed = [...seed, ...PAIN_ANGLES.map((p) => `${p} — angle ${item.title}`)];
  return mixed.slice(0, count);
}

export function clusterIdeas(ideas: string[]): { label: string; ideas: string[] }[] {
  const buckets: Record<string, string[]> = {
    Problème: [],
    Solution: [],
    Validation: [],
    "Go-to-market": [],
  };
  for (const idea of ideas) {
    const lower = idea.toLowerCase();
    if (/prix|pay|preuve|signal|validation|test/.test(lower)) buckets.Validation.push(idea);
    else if (/canal|acquisition|marché|reddit|gtm/.test(lower)) buckets["Go-to-market"].push(idea);
    else if (/wedge|solution|résoudre|mvp|produit/.test(lower)) buckets.Solution.push(idea);
    else buckets.Problème.push(idea);
  }
  return Object.entries(buckets)
    .filter(([, list]) => list.length > 0)
    .map(([label, list]) => ({ label, ideas: list }));
}
