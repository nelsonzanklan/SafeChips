import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ProjectLaunchAside } from "@/features/ideas/components/project/ProjectLaunchAside";
import { ProjectTabs } from "@/features/ideas/components/project/ProjectTabs";
import { WishlistSection } from "@/features/ideas/components/project/sections/WishlistSection";
import { NeedChallengeSection } from "@/features/needs/components/NeedChallengeSection";
import { NeedHeader } from "@/features/needs/components/NeedHeader";
import { NeedOverviewSection } from "@/features/needs/components/NeedOverviewSection";
import { NeedSolutionsSection } from "@/features/needs/components/NeedSolutionsSection";
import { adjacentRankedProjects, projectRank } from "@/features/ideas/lib/projectMetrics";
import { NEED_TABS, parseNeedTab, type NeedTabId } from "@/features/needs/lib/needTabs";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Item, User } from "@/shared/types";

type NeedDetailProps = {
  item: Item;
  allItems: Item[];
  user: User;
  openProject: (id: number) => Promise<void>;
  voteItem: (id: number) => Promise<void>;
  openAi: () => void;
  openSignal: (itemId: number, type: string) => void;
  submitItemSignal: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
  submitComment: (event: FormEvent<HTMLFormElement>, itemId?: number) => Promise<Item | undefined>;
  voteComment: (commentId: number) => Promise<void>;
  submitNeedProposal: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
  followUser: (id: number) => Promise<void>;
  openConversation: (userId: number) => void;
};

export function NeedDetail({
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
  submitNeedProposal,
  followUser,
  openConversation,
}: NeedDetailProps) {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<NeedTabId>("overview");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tab = parseNeedTab(searchParams.get("tab"));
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

  if (!item || item.kind !== "need") {
    return <EmptyState message="Besoin introuvable." />;
  }

  function selectTab(tab: NeedTabId) {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const rank = projectRank(item, allItems);
  const { prev: prevItem, next: nextItem } = adjacentRankedProjects(item, allItems);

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
        return <NeedOverviewSection {...commentProps} />;
      case "challenge":
        return <NeedChallengeSection item={item} user={user} openAi={openAi} submitItemSignal={submitItemSignal} />;
      case "solutions":
        return <NeedSolutionsSection item={item} user={user} submitNeedProposal={submitNeedProposal} />;
      case "contributors":
        return <WishlistSection item={item} user={user} openSignal={openSignal} entityKind="need" />;
      default:
        return <NeedOverviewSection {...commentProps} />;
    }
  }

  return (
    <div className="project-page project-page--need" key={item.id}>
      <div className="project-hero-grid">
        <NeedHeader item={item} />
        <ProjectLaunchAside
          item={item}
          rank={rank}
          prevItem={prevItem}
          nextItem={nextItem}
          voteItem={voteItem}
          followUser={followUser}
          openConversation={openConversation}
          openProject={openProject}
          onShowDiscussion={() => selectTab("overview")}
          entityKind="need"
        />
      </div>

      <div className="project-tabs-sticky">
        <ProjectTabs active={activeTab} onSelect={selectTab} tabs={NEED_TABS} />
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
