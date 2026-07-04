import type { CanvasItem } from "@/features/ai/lib/aiCanvasItems";
import type { Item } from "@/shared/types";

export type CanvasChange =
  | { kind: "move"; itemId: string; title: string }
  | { kind: "edit"; itemId: string; title: string; preview: string }
  | { kind: "delete"; itemId: string; title: string }
  | { kind: "add"; itemId: string; title: string }
  | { kind: "verify"; itemId: string; title: string; verified: boolean }
  | { kind: "brainstorm" }
  | { kind: "group" }
  | { kind: "market-study" }
  | { kind: "challenge" }
  | { kind: "refine" }
  | { kind: "adapt" }
  | { kind: "competitors" }
  | { kind: "social-scan" };

export function generateCanvasCopilotReply(
  item: Item,
  canvas: CanvasItem[],
  change: CanvasChange | null,
  mode = "brutal",
): string {
  const notes = canvas.filter((c) => c.type === "note");
  const tasks = canvas.filter((c) => c.type === "task");
  const docs = canvas.filter((c) => c.type === "document");
  const verified = canvas.filter((c) => c.verified).length;
  const unverified = canvas.filter((c) => c.type !== "cluster" && !c.verified).length;

  const lines: string[] = [];

  if (change?.kind === "edit") {
    lines.push(
      `Tu as modifié « ${change.title} ». Je relis : « ${change.preview.slice(0, 120)}${change.preview.length > 120 ? "…" : ""} ».`,
    );
    if (/prix|pay|€|\$|monét/i.test(change.preview)) {
      lines.push("Signal positif : tu ancres la réflexion sur la preuve payante.");
    }
    if (change.preview.length < 24) {
      lines.push("Ce bloc est encore vague — ajoute un fait vérifiable (qui, quand, combien).");
    }
  } else if (change?.kind === "delete") {
    lines.push(`Bloc supprimé : « ${change.title} ». Le board est allégé — vérifie qu'aucune hypothèse critique n'a disparu.`);
  } else if (change?.kind === "move") {
    lines.push(`Tu as repositionné « ${change.title} » — priorisation visuelle notée.`);
  } else if (change?.kind === "add") {
    lines.push(`Nouveau bloc « ${change.title} ». Challenge : relie-le à une preuve terrain sous 48 h.`);
  } else if (change?.kind === "verify") {
    lines.push(
      change.verified
        ? `« ${change.title} » est marqué validé. Prochaine étape : exécuter, pas re-débattre.`
        : `« ${change.title} » repasse en revue. Bon réflexe avant de construire.`,
    );
  } else if (change?.kind === "brainstorm") {
    lines.push(`Brainstorm enrichi (${notes.length} idées sur le board). Classe par impact × facilité.`);
  } else if (change?.kind === "market-study") {
    lines.push("Étude marché lancée — lis le rapport, valide l'ICP et les signaux pay avant de builder.");
  } else if (change?.kind === "challenge") {
    lines.push("Mode challenge : chaque bloc doit survivre à l'objection « qui paie aujourd'hui ? ».");
  } else if (change?.kind === "refine") {
    lines.push("Proposition affinée sur le board — une promesse, une cible, une preuve. Coupe le reste.");
  } else if (change?.kind === "adapt") {
    lines.push("Angles d'adaptation ajoutés — choisis le pivot avec le plus court chemin vers une preuve payante.");
  } else if (change?.kind === "competitors") {
    lines.push("Carte concurrentielle posée — ton wedge doit être 10× plus simple ou plus fiable sur 1 job.");
  } else if (change?.kind === "social-scan") {
    lines.push("Scan social en cours — utilise le langage exact de l'ICP trouvé en ligne.");
  } else {
    lines.push("Je resynchronise le board avec la conversation.");
  }

  lines.push(
    `État : ${docs.length} docs, ${notes.length} idées, ${tasks.length} tâches · ${verified} validé(s), ${unverified} à challenger.`,
  );

  if (item.reports?.[0]) {
    const report = item.reports[0];
    lines.push(
      `Rappel challenge : viabilité ${report.viability_score ?? report.clarity_score ?? "?"}/100 — ${item.top_objection || "objection ICP à trancher"}.`,
    );
  }

  if (mode === "brutal" && unverified > 3) {
    lines.push("Trop de blocs non validés : choisis 2 hypothèses max à tester cette semaine.");
  }

  return lines.join("\n\n");
}

export function summarizeCanvasForContext(canvas: CanvasItem[]): string {
  return canvas
    .filter((c) => c.type !== "cluster")
    .map((c) => `[${c.type}] ${c.title}: ${c.preview.slice(0, 80)}${c.verified ? " ✓" : ""}`)
    .join("\n");
}
