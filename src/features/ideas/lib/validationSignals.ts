import type { LucideIcon } from "lucide-react";
import {
  CreditCard,
  FlaskConical,
  Handshake,
  Phone,
  ShieldAlert,
  Target,
} from "lucide-react";
import { SIGNAL_HINTS, SIGNAL_LABELS } from "@/shared/lib/constants/signals";

export type ValidationSignalKey = "problem" | "test" | "pay" | "cobuild" | "interview" | "doubt";

export type ValidationSignalMeta = {
  key: ValidationSignalKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  tone: "brand" | "success" | "warm" | "neutral" | "warn";
};

export const VALIDATION_SIGNALS: ValidationSignalMeta[] = [
  { key: "problem", label: SIGNAL_LABELS.problem, hint: SIGNAL_HINTS.problem, icon: Target, tone: "brand" },
  { key: "test", label: SIGNAL_LABELS.test, hint: SIGNAL_HINTS.test, icon: FlaskConical, tone: "success" },
  { key: "pay", label: SIGNAL_LABELS.pay, hint: SIGNAL_HINTS.pay, icon: CreditCard, tone: "warm" },
  { key: "cobuild", label: SIGNAL_LABELS.cobuild, hint: SIGNAL_HINTS.cobuild, icon: Handshake, tone: "neutral" },
];

export function isBinaryValidationSignal(key: ValidationSignalKey): boolean {
  return key !== "doubt";
}

export const VALIDATION_ACTION_GROUPS: {
  title: string;
  description: string;
  keys: ValidationSignalKey[];
  variant?: "warn";
}[] = [
  {
    title: "Demande",
    description: "Confirme le problème ou l'intention d'achat",
    keys: ["problem", "test", "pay"],
  },
  {
    title: "Engagement",
    description: "Va plus loin qu'un simple vote",
    keys: ["interview", "cobuild"],
  },
  {
    title: "Challenge",
    description: "Réponse ouverte — argument, risque ou alternative concrète",
    keys: ["doubt"],
    variant: "warn",
  },
];

export const VALIDATION_ACTION_META: Record<ValidationSignalKey, { label: string; hint: string; icon: LucideIcon }> = {
  problem: { label: SIGNAL_LABELS.problem, hint: SIGNAL_HINTS.problem, icon: Target },
  test: { label: SIGNAL_LABELS.test, hint: SIGNAL_HINTS.test, icon: FlaskConical },
  pay: { label: SIGNAL_LABELS.pay, hint: SIGNAL_HINTS.pay, icon: CreditCard },
  interview: { label: SIGNAL_LABELS.interview, hint: SIGNAL_HINTS.interview, icon: Phone },
  cobuild: { label: SIGNAL_LABELS.cobuild, hint: SIGNAL_HINTS.cobuild, icon: Handshake },
  doubt: { label: SIGNAL_LABELS.doubt, hint: SIGNAL_HINTS.doubt, icon: ShieldAlert },
};

export const RECENT_SIGNAL_LABELS: Record<string, string> = {
  problem: "Problème",
  test: "Test",
  pay: "Paiement",
  interview: "Appel",
  cobuild: "Co-build",
  intro: "Intro",
  doubt: "Doute",
};
