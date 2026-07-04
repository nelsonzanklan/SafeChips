import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { OverviewDocSection } from "@/features/ideas/components/project/overview/OverviewDocSection";
import {
  SectionCommentTrigger,
  SectionCommentsPanel,
  sectionCommentCount,
} from "@/features/ideas/components/project/overview/SectionComments";
import { NeedOverviewSubTabs } from "@/features/needs/components/NeedOverviewSubTabs";
import { resolveNeedOverview } from "@/features/needs/lib/resolveNeedOverview";
import { NEED_OVERVIEW_SUB_TABS, type NeedOverviewSubTabId } from "@/features/needs/lib/needOverviewSubTabs";
import { needSectionKey } from "@/features/needs/lib/needTabs";
import type { Item, User } from "@/shared/types";

type SectionExtras = {
  headerAction?: ReactNode;
  footer?: ReactNode;
};

function needDoc(
  props: { index: string; title: string; lead?: string; variant?: "default" | "accent" | "warn" },
  children: ReactNode,
  extras?: SectionExtras,
) {
  return (
    <OverviewDocSection {...props} {...extras}>
      {children}
    </OverviewDocSection>
  );
}

function renderNeedPanel(
  tab: NeedOverviewSubTabId,
  overview: ReturnType<typeof resolveNeedOverview>,
  extras?: SectionExtras,
) {
  switch (tab) {
    case "raw":
      return needDoc(
        { index: "01", title: "Besoin brut", lead: "Ce que tu exprimes sans filtre — point de départ." },
        <p className="brainstorm-text lead">{overview.raw_need}</p>,
        extras,
      );
    case "context":
      return needDoc(
        { index: "02", title: "Contexte", lead: "Qui vit ce besoin, dans quelle situation." },
        <p className="brainstorm-text">{overview.context}</p>,
        extras,
      );
    case "tried":
      return needDoc(
        { index: "03", title: "Déjà essayé", lead: "Solutions testées et pourquoi elles n'ont pas suffi." },
        <p className="brainstorm-text">{overview.tried}</p>,
        extras,
      );
    case "refined":
      return needDoc(
        { index: "04", title: "Besoin affiné", variant: "accent", lead: "Formulation clarifiée avec la communauté." },
        <p className="brainstorm-text lead">{overview.refined}</p>,
        extras,
      );
    case "constraints":
      return needDoc(
        { index: "05", title: "Contraintes", lead: "Budget, délai, technique, organisation." },
        <p className="brainstorm-text">{overview.constraints}</p>,
        extras,
      );
    case "outcome":
      return needDoc(
        { index: "06", title: "Résultat attendu", lead: "À quoi ressemble le besoin une fois résolu." },
        <p className="brainstorm-text">{overview.outcome}</p>,
        extras,
      );
    case "solution-hints":
      return needDoc(
        { index: "07", title: "Pistes de solution", lead: "Directions possibles — pas le produit final." },
        <p className="brainstorm-text">{overview.solution_hints}</p>,
        extras,
      );
    case "criteria":
      return needDoc(
        { index: "08", title: "Critères de succès", lead: "Comment mesurer que c'est résolu." },
        <p className="brainstorm-text">{overview.criteria}</p>,
        extras,
      );
    case "help":
      return needDoc(
        { index: "09", title: "Aide recherchée", lead: "Ce que tu attends de la communauté." },
        <p className="brainstorm-text">{overview.help}</p>,
        extras,
      );
    default:
      return null;
  }
}

export function NeedOverviewSection({
  item,
  user,
  submitComment,
  voteComment,
  openConversation,
}: {
  item: Item;
  user: User;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
}) {
  const [activeSubTab, setActiveSubTab] = useState<NeedOverviewSubTabId>("raw");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const overview = resolveNeedOverview(item);
  const sectionKey = needSectionKey(activeSubTab);
  const sectionLabel = NEED_OVERVIEW_SUB_TABS.find((tab) => tab.id === activeSubTab)?.label ?? activeSubTab;
  const commentCount = sectionCommentCount(item, sectionKey);

  useEffect(() => {
    setActiveSubTab("raw");
    setCommentsOpen(false);
  }, [item.id]);

  useEffect(() => {
    setCommentsOpen(false);
  }, [activeSubTab]);

  const sectionExtras: SectionExtras = {
    headerAction: (
      <SectionCommentTrigger count={commentCount} open={commentsOpen} onToggle={() => setCommentsOpen((v) => !v)} />
    ),
    footer: commentsOpen ? (
      <SectionCommentsPanel
        item={item}
        user={user}
        sectionKey={sectionKey}
        sectionLabel={sectionLabel}
        submitComment={submitComment}
        voteComment={voteComment}
        openConversation={openConversation}
        onPosted={() => setCommentsOpen(true)}
      />
    ) : undefined,
  };

  return (
    <article className="brainstorm-canvas" id="need-overview">
      <NeedOverviewSubTabs active={activeSubTab} onSelect={setActiveSubTab} />
      <div className="overview-subpanel" key={activeSubTab}>
        {renderNeedPanel(activeSubTab, overview, sectionExtras)}
      </div>
    </article>
  );
}
