/** Délais d'animation échelonnés (ms) pour le dashboard Review IA */
export const AI_REVEAL = {
  verdict: 0,
  hero: 80,
  kpi: (index: number) => 140 + index * 55,
  dashCard: (index: number) => 360 + index * 90,
  section: (index: number) => 720 + index * 70,
  agent: (index: number) => 40 + index * 60,
} as const;
