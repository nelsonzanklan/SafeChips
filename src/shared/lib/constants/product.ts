/** Promesse produit — solo first, décision avant code. */
export const PRODUCT_TAGLINE =
  "Le co-fondateur IA qui te dit non avant que tu codes.";

export const PRODUCT_PITCH_SHORT =
  "Dépose ton idée en privé. L'IA consulte internet, analyse ton marché (France, Afrique, etc.) et te rend un Ultraplan : GO, PIVOT ou KILL — avec preuves, pivots et quoi faire demain.";

export const PRODUCT_LOOP = [
  {
    step: "1",
    title: "Dépose en privé",
    body: "Ton idée reste chez toi. Pas besoin de la poster — ce n'est même pas recommandé tant que tu n'as pas tranché.",
  },
  {
    step: "2",
    title: "Deep dive web",
    body: "L'IA cherche concurrents, substituts et signaux marché sur internet, adaptés à ton écosystème (mobile money, WhatsApp, FCFA…).",
  },
  {
    step: "3",
    title: "Ultraplan · décision",
    body: "Verdict GO / PIVOT / KILL, checklist de preuves, et si l'idée est faible — des alternatives mieux positionnées pour toi.",
  },
] as const;

export const PRODUCT_VS_CHATGPT = [
  { them: "Réponse à une question", us: "Verdict sur ton idée entière" },
  { them: "Pas de mémoire projet", us: "Canvas + historique par idée" },
  { them: "Générique", us: "Écosystème local (Dakar, Abidjan, Paris…)" },
  { them: "Pas de suite claire", us: "Action 48h + Ultraplan structuré" },
] as const;
