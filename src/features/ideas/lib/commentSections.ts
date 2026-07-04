import type { Comment } from "@/shared/types";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";

export const DISCUSSION_SECTION_KEY = "discussion";
export const STACK_OVERVIEW_KEY = "stack:overview";
export const AUDIENCE_OVERVIEW_KEY = "audience:overview";

export function overviewSectionKey(tab: OverviewSubTabId): string {
  return `overview:${tab}`;
}

export function stackSectionKey(laneId: string): string {
  return `stack:${laneId}`;
}

export function audienceSectionKey(laneId: string): string {
  return `audience:${laneId}`;
}

export function isStackSectionKey(key: string): boolean {
  return key === STACK_OVERVIEW_KEY || key.startsWith("stack:");
}

export function isAudienceSectionKey(key: string): boolean {
  return key === AUDIENCE_OVERVIEW_KEY || key.startsWith("audience:");
}

export function filterSectionComments(comments: Comment[] = [], sectionKey: string): Comment[] {
  return comments.filter((comment) => (comment.section_key || "") === sectionKey);
}

export function filterDiscussionComments(comments: Comment[] = []): Comment[] {
  return comments.filter((comment) => {
    const key = comment.section_key || "";
    return !key || key === DISCUSSION_SECTION_KEY;
  });
}
