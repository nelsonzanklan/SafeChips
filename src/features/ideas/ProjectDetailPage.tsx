import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ProjectLaunchAside } from "@/features/ideas/components/project/ProjectLaunchAside";
import { ProjectHeader } from "@/features/ideas/components/project/ProjectHeader";
import { ProjectTabs, type ProjectTabId } from "@/features/ideas/components/project/ProjectTabs";
import { AiReviewSection } from "@/features/ideas/components/project/sections/AiReviewSection";
import { AlternativesSection } from "@/features/ideas/components/project/sections/AlternativesSection";
import { AudienceSection } from "@/features/ideas/components/project/sections/AudienceSection";
import { DiscussionSection } from "@/features/ideas/components/project/sections/DiscussionSection";
import { OverviewSection } from "@/features/ideas/components/project/sections/OverviewSection";
import { StackSection } from "@/features/ideas/components/project/sections/StackSection";
import { ValidationSection } from "@/features/ideas/components/project/sections/ValidationSection";
import { WishlistSection } from "@/features/ideas/components/project/sections/WishlistSection";
import { projectRank, similarItems, adjacentRankedProjects } from "@/features/ideas/lib/projectMetrics";
import { parseProjectTab, type OpenProjectOptions } from "@/features/ideas/lib/projectTabs";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Item, User } from "@/shared/types";

type ProjectDetailProps = {
  item: Item;
  allItems: Item[];
  user: User;
  openProject: (id: number, options?: OpenProjectOptions) => Promise<void>;
  voteItem: (id: number) => Promise<void>;
  openAi: () => void;
  openSignal: (itemId: number, type: string) => void;
  submitItemSignal: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
  submitComment: (event: FormEvent<HTMLFormElement>, itemId?: number) => Promise<Item | undefined>;
  voteComment: (commentId: number) => Promise<void>;
  saveStack: (itemId: number, stack: import("@/shared/types/stack").ItemStackPlan) => Promise<Item | undefined>;
  saveAudience: (itemId: number, audience: import("@/shared/types/audience").ItemAudiencePlan) => Promise<Item | undefined>;
  followUser: (id: number) => Promise<void>;
  openConversation: (userId: number) => void;
  onPublishValidation?: () => void;
};

export function ProjectDetail({
  item,
  allItems,
  user,
  openProject,
  voteItem,
  openAi,
  openSignal,
  submitItemSignal,
  submitComment,
  voteComment,
  saveStack,
  saveAudience,
  followUser,
  openConversation,
  onPublishValidation,
}: ProjectDetailProps) {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<ProjectTabId>("overview");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tab = parseProjectTab(searchParams.get("tab"));
    setActiveTab(tab);
    if (tab !== "overview") {
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [item?.id, searchParams]);

  const handleSubmitComment = useCallback(
    (event: FormEvent<HTMLFormElement>) => submitComment(event, item.id),
    [submitComment, item.id],
  );

  if (!item) return <EmptyState message="Aucune idée sélectionnée." />;

  function selectTab(tab: ProjectTabId) {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const rank = projectRank(item, allItems);
  const { prev: prevItem, next: nextItem } = adjacentRankedProjects(item, allItems);
  const alternatives = similarItems(item, allItems);
  const commentCount = item.comment_count || item.comments?.length || 0;

  const commentProps = {
    item,
    user,
    submitComment: handleSubmitComment,
    voteComment,
    openConversation,
  };

  function renderPanel() {
    switch (activeTab) {
      case "overview":
        return <OverviewSection {...commentProps} />;
      case "validation":
        return <ValidationSection item={item} user={user} submitItemSignal={submitItemSignal} />;
      case "ai-review":
        return <AiReviewSection item={item} openAi={openAi} />;
      case "alternatives":
        return (
          <AlternativesSection
            item={item}
            alternatives={alternatives}
            openProject={openProject}
            voteItem={voteItem}
          />
        );
      case "stack":
        return <StackSection {...commentProps} saveStack={saveStack} />;
      case "discussion":
        return <DiscussionSection {...commentProps} />;
      case "audience":
        return <AudienceSection {...commentProps} saveAudience={saveAudience} />;
      case "wishlist":
        return <WishlistSection item={item} user={user} openSignal={openSignal} />;
      default:
        return <OverviewSection {...commentProps} />;
    }
  }

  return (
    <div className="project-page" key={item.id}>
      <div className="project-hero-grid">
        <ProjectHeader item={item} />
        <ProjectLaunchAside
          item={item}
          rank={rank}
          prevItem={prevItem}
          nextItem={nextItem}
          voteItem={voteItem}
          followUser={followUser}
          openConversation={openConversation}
          openProject={openProject}
          onShowDiscussion={() => selectTab("discussion")}
        />
      </div>

      <div className="project-tabs-sticky">
        <ProjectTabs active={activeTab} onSelect={selectTab} discussionCount={commentCount} />
      </div>

      <main className="project-main" ref={panelRef}>
        <div className="project-panel-shell">
          <div className="project-panel" key={activeTab}>
            {renderPanel()}
          </div>
        </div>
      </main>
    </div>
  );
}
