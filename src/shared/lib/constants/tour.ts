export const TOUR_STORAGE_KEY = "safechipsTourDone";

export const TOUR_STEPS = [
  {
    view: "home",
    selector: ".home-start-hero",
    title: "Décide avant de coder",
    body: "SafeChips ne te demande pas de poster ton idée. Tout est privé jusqu'à ta décision GO, PIVOT ou KILL.",
  },
  {
    view: "submit-idea",
    selector: ".submit-idea-publish-bar",
    title: "Privé, puis AI Lab",
    body: "Enregistre en brouillon et lance l'analyse. Publier en public n'est pas recommandé tant que l'Ultraplan n'est pas clair.",
  },
  {
    view: "ai",
    selector: ".acf-chat-main",
    title: "Deep dive + Ultraplan",
    body: "L'IA consulte internet, challenge ton idée sur ton marché réel, et te rend un plan de décision détaillé.",
  },
  {
    view: "ai",
    selector: ".acf-chat-main-foot",
    title: "Verdict structuré",
    body: "GO / PIVOT / KILL, preuves manquantes, pivots — et des idées alternatives si la tienne ne tient pas.",
  },
];
