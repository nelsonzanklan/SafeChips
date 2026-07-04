import type { ValidationSignalKey } from "@/features/ideas/lib/validationSignals";

const STANCE_HINTS: Record<ValidationSignalKey, { yes: string; no: string }> = {
  problem: { yes: "Je vis ce problème", no: "Ce n'est pas mon cas" },
  test: { yes: "Je veux tester", no: "Pas intéressé" },
  pay: { yes: "Je paierais", no: "Pas à ce prix" },
  interview: { yes: "Dispo pour un call", no: "Pas le temps" },
  cobuild: { yes: "Je veux contribuer", no: "Pas mon profil" },
  doubt: { yes: "", no: "" },
};

export function stanceHintsForSignal(key: ValidationSignalKey) {
  return STANCE_HINTS[key] ?? { yes: "Je confirme", no: "Pas pour moi" };
}
