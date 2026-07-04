/** strength >= 2 = Oui, strength === 1 = Non */
export type SignalStance = "yes" | "no";

export function isSignalYes(strength = 3): boolean {
  return Number(strength) >= 2;
}

export function strengthFromStance(stance: SignalStance): number {
  return stance === "yes" ? 3 : 1;
}

export function stanceLabel(stance: SignalStance): string {
  return stance === "yes" ? "Oui" : "Non";
}

export function strengthToStance(strength = 3): SignalStance {
  return isSignalYes(strength) ? "yes" : "no";
}
