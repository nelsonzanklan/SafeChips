import type { Item, ItemReport } from "@/shared/types";

export function findChallengeReport(item: Item): ItemReport | undefined {
  const reports = item.reports ?? [];
  return (
    reports.find((report) => report.report_type === "challenge_engine" || report.challenge) ??
    reports.find((report) => report.challenge_data || report.viability_score) ??
    reports[0]
  );
}

export function hasChallengeDashboard(report?: ItemReport | null): boolean {
  if (!report) return false;
  const challenge = report.challenge ?? report.challenge_data;
  return Boolean(challenge && (report.summary || report.viability_score));
}
