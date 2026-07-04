import type { Item, ItemReport } from "@/shared/types";

export function generateAiReply(
  prompt: string,
  item: Item,
  report?: ItemReport | null,
  mode = "brutal",
): string {
  const objection = item.top_objection || "La source de demande reste faible.";
  const paySignals = item.signals?.pay || 0;
  const testSignals = item.signals?.test || 0;
  const modeIntros: Record<string, string> = {
    brutal: "Lecture brutale :",
    client: "En tant que client cible :",
    market: "Analyse marché :",
    mvp: "Plan builder :",
    investor: "Verdict investisseur :",
    report: "Rapport de décision :",
  };
  const blocks = [
    `${modeIntros[mode] || modeIntros.brutal} ${item.title} doit prouver la demande auprès de ${item.target || "une audience précise"}, pas des votes bienveillants.`,
    `Signal actuel : ${item.project_votes || 0} votes, ${paySignals} intentions de paiement, ${testSignals} testeurs, ${item.comment_count || 0} challenges.`,
    `Objection principale : ${objection}`,
    "Prochaine étape : un cas d'usage douloureux, 5 utilisateurs cibles, un engagement prix, puis publication du résultat.",
  ];
  if (report?.summary) blocks.splice(1, 0, `Rapport existant : ${report.summary}`);
  if (mode === "market" || /compet/i.test(prompt)) {
    blocks.push(
      "Concurrents : listez d'abord les workarounds manuels. Si les gens utilisent déjà spreadsheets, Slack ou ChatGPT, votre wedge doit être plus rapide et plus fiable.",
    );
  }
  if (mode === "mvp" || /mvp|7 days/i.test(prompt)) {
    blocks.push(
      "MVP 7 jours : version concierge, une landing, une intention de paiement, une boucle feedback privée. Pas de dashboard avant la 2e demande.",
    );
  }
  if (mode === "brutal" || /fatal|risk/i.test(prompt)) {
    blocks.push(
      "Risque fatal : valider avec la mauvaise audience. Chaque signal doit confirmer que la personne est dans l'ICP.",
    );
  }
  if (mode === "client" || /icp|pay/i.test(prompt)) {
    blocks.push(
      "Test ICP : qui dépense déjà temps ou argent sur ce problème ? Ces personnes comptent plus que les curieux.",
    );
  }
  if (mode === "investor") {
    blocks.push(
      `Verdict : clarté ${report?.clarity_score || "?"}/100, demande ${report?.demand_score || "?"}/100. Sans signaux pay qualifiés, un investisseur passe.`,
    );
  }
  if (mode === "report") {
    blocks.push(
      "Recommandation : si <3 signaux pay de la cible → pivot ou abandon. Si >8 signaux pay → build MVP concierge.",
    );
  }
  return blocks.join("\n\n");
}
