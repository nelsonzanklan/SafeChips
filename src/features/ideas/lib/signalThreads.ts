import { isSignalYes, type SignalStance } from "@/features/ideas/lib/signalStance";
import type { Item, SignalEntry } from "@/shared/types";

export function itemSignalEntries(item: Item): SignalEntry[] {
  return item.signal_entries ?? item.recent_signals ?? [];
}

export function signalsForType(item: Item, type: string): SignalEntry[] {
  return itemSignalEntries(item).filter((entry) => entry.type === type);
}

export function countSignalStances(entries: SignalEntry[]) {
  return entries.reduce(
    (counts, entry) => {
      if (isSignalYes(entry.strength)) counts.yes += 1;
      else counts.no += 1;
      return counts;
    },
    { yes: 0, no: 0 },
  );
}

export function filterSignalEntries(entries: SignalEntry[], filter: "all" | SignalStance) {
  if (filter === "all") return entries;
  return entries.filter((entry) => {
    const yes = isSignalYes(entry.strength);
    return filter === "yes" ? yes : !yes;
  });
}
