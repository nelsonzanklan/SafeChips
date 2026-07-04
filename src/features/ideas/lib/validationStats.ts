import { isSignalYes } from "@/features/ideas/lib/signalStance";
import { itemSignalEntries, signalsForType } from "@/features/ideas/lib/signalThreads";
import { projectClarity } from "@/features/ideas/lib/projectMetrics";
import type { Item } from "@/shared/types";

export type ValidationHeroStats = {
  clarity: number;
  votes: number;
  testers: number;
  payIntent: number;
  problemYes: number;
  engagementYes: number;
};

export function validationHeroStats(item: Item): ValidationHeroStats {
  const entries = itemSignalEntries(item);
  const yesCount = (type: string) =>
    signalsForType({ ...item, signal_entries: entries }, type).filter((entry) =>
      isSignalYes(entry.strength),
    ).length;

  const interviewYes = yesCount("interview");
  const cobuildYes = yesCount("cobuild");

  return {
    clarity: projectClarity(item),
    votes: item.project_votes || 0,
    testers: yesCount("test") || item.signals?.test || 0,
    payIntent: yesCount("pay") || item.signals?.pay || 0,
    problemYes: yesCount("problem") || item.signals?.problem || 0,
    engagementYes: interviewYes + cobuildYes,
  };
}
