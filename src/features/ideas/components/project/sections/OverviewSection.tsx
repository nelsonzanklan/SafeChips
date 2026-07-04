import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { OverviewDocSection } from "@/features/ideas/components/project/overview/OverviewDocSection";
import { OverviewSubTabs } from "@/features/ideas/components/project/overview/OverviewSubTabs";
import {
  SectionCommentTrigger,
  SectionCommentsPanel,
  sectionCommentCount,
} from "@/features/ideas/components/project/overview/SectionComments";
import { normalizeFeatures, resolveItemOverview, splitParagraphs } from "@/features/ideas/lib/itemOverview";
import { overviewSectionKey } from "@/features/ideas/lib/commentSections";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import { OVERVIEW_SUB_TABS } from "@/features/ideas/lib/overviewSubTabs";
import type { Item, User } from "@/shared/types";

type SectionExtras = {
  headerAction?: ReactNode;
  footer?: ReactNode;
};

function docSection(
  props: {
    index: string;
    title: string;
    lead?: string;
    variant?: "default" | "accent" | "warn";
  },
  children: ReactNode,
  extras?: SectionExtras,
) {
  return (
    <OverviewDocSection {...props} {...extras}>
      {children}
    </OverviewDocSection>
  );
}

function renderSubPanel(item: Item, tab: OverviewSubTabId, extras?: SectionExtras) {
  const overview = resolveItemOverview(item);
  const features = normalizeFeatures(overview.features);
  const descriptionParagraphs = splitParagraphs(overview.description);

  switch (tab) {
    case "pitch":
      return docSection(
        { index: "01", title: "Pitch & vision", lead: "Accroche et direction long terme." },
        <>
          <p className="brainstorm-text lead">{overview.pitch}</p>
          {overview.vision ? (
            <blockquote className="brainstorm-vision">
              <strong>Vision</strong>
              <p>{overview.vision}</p>
            </blockquote>
          ) : null}
        </>,
        extras,
      );
    case "description":
      return docSection(
        { index: "02", title: "Description complète", lead: "Contexte, promesse et pourquoi maintenant." },
        <div className="brainstorm-prose">
          {descriptionParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)}>{paragraph}</p>
          ))}
        </div>,
        extras,
      );
    case "problem":
      return docSection(
        { index: "03", title: "Problème & besoin", lead: "Douleur réelle et demande marché." },
        <>
          <div className="brainstorm-split">
            <div className="brainstorm-callout problem">
              <h4>Problème</h4>
              <p>{overview.problem}</p>
            </div>
            <div className="brainstorm-callout need">
              <h4>Besoin</h4>
              <p>{overview.need}</p>
            </div>
          </div>
          {overview.persona ? (
            <figure className="brainstorm-persona">
              <figcaption>Persona primaire</figcaption>
              <strong>{overview.persona.name}</strong>
              <span>{overview.persona.role}</span>
              <p>{overview.persona.pain}</p>
              {overview.persona.quote ? <blockquote>&ldquo;{overview.persona.quote}&rdquo;</blockquote> : null}
            </figure>
          ) : null}
          {overview.hypothesis ? (
            <div className="brainstorm-hypothesis">
              <h4>Hypothèse à valider</h4>
              <p>{overview.hypothesis}</p>
            </div>
          ) : null}
        </>,
        extras,
      );
    case "solution":
      return docSection(
        { index: "04", title: "Solution", lead: "Comment on résout le problème." },
        <>
          <p className="brainstorm-text">{overview.solution}</p>
          {overview.differentiation ? (
            <div className="brainstorm-diff">
              <h4>Différenciation</h4>
              <p>{overview.differentiation}</p>
            </div>
          ) : null}
        </>,
        extras,
      );
    case "product":
      return docSection(
        { index: "05", title: "Produit", lead: "Ce que l'utilisateur obtient concrètement." },
        <p className="brainstorm-text">{overview.product}</p>,
        extras,
      );
    case "features":
      return docSection(
        { index: "06", title: "Fonctionnalités V1", lead: "Scope priorisé — P0 en premier." },
        <ul className="brainstorm-features">
          {features.map((feature) => (
            <li key={feature.title}>
              <span className={`brainstorm-priority ${feature.priority?.toLowerCase() || "p1"}`}>
                {feature.priority || "P1"}
              </span>
              <div>
                <strong>{feature.title}</strong>
                {feature.detail ? <p>{feature.detail}</p> : null}
              </div>
            </li>
          ))}
        </ul>,
        extras,
      );
    case "pricing":
      return docSection(
        { index: "07", title: "Prix & validation", lead: "Modèle économique et preuves à collecter." },
        <>
          <div className="brainstorm-pricing-block">
            <span className="brainstorm-price-label">{overview.pricing?.model}</span>
            <strong className="brainstorm-price-value">{overview.pricing?.range}</strong>
            {overview.pricing?.notes ? <p>{overview.pricing.notes}</p> : null}
          </div>
          {overview.validation ? (
            <div className="brainstorm-validation">
              <h4>Plan de validation</h4>
              <p>{overview.validation.plan}</p>
              <div className="brainstorm-metrics">
                {overview.validation.metrics?.map((metric) => (
                  <span className="brainstorm-metric" key={metric}>
                    {metric}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </>,
        extras,
      );
    case "roadmap":
      return docSection(
        { index: "08", title: "Roadmap", lead: "Étapes pour passer du brainstorm au produit." },
        overview.roadmap?.length ? (
          <ol className="brainstorm-roadmap">
            {overview.roadmap.map((step) => (
              <li key={step.phase}>
                <span className="brainstorm-roadmap-time">{step.weeks}</span>
                <div>
                  <strong>{step.phase}</strong>
                  <p>{step.goal}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="brainstorm-text">Roadmap à définir avec la communauté.</p>
        ),
        extras,
      );
    case "risks":
      return docSection(
        { index: "09", title: "Risques", variant: "warn", lead: "Ce qui peut bloquer le projet." },
        overview.risks?.length ? (
          <ul className="brainstorm-risks">
            {overview.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        ) : (
          <p className="brainstorm-text">Aucun risque identifié pour l&apos;instant.</p>
        ),
        extras,
      );
    case "looking":
      return docSection(
        { index: "10", title: "Ce qu'on cherche", lead: "Aide demandée à la communauté." },
        <>
          <p className="brainstorm-text">{overview.looking_for}</p>
          <div className="brainstorm-status-foot">
            <strong>Pas encore construit.</strong>
            <span>Challenge ce brainstorm avant de passer en production.</span>
          </div>
        </>,
        extras,
      );
    default:
      return null;
  }
}

export function OverviewSection({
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
  const [activeSubTab, setActiveSubTab] = useState<OverviewSubTabId>("description");
  const [commentsOpen, setCommentsOpen] = useState(false);
  const sectionKey = overviewSectionKey(activeSubTab);
  const sectionLabel = OVERVIEW_SUB_TABS.find((tab) => tab.id === activeSubTab)?.label ?? activeSubTab;
  const commentCount = sectionCommentCount(item, sectionKey);

  useEffect(() => {
    setActiveSubTab("description");
    setCommentsOpen(false);
  }, [item.id]);

  useEffect(() => {
    setCommentsOpen(false);
  }, [activeSubTab]);

  function toggleComments() {
    setCommentsOpen((value) => !value);
  }

  const sectionExtras: SectionExtras = {
    headerAction: (
      <SectionCommentTrigger
        count={commentCount}
        open={commentsOpen}
        onToggle={toggleComments}
      />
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
    <article className="brainstorm-canvas" id="overview">
      <OverviewSubTabs active={activeSubTab} onSelect={setActiveSubTab} />
      <div className="overview-subpanel" key={activeSubTab}>
        {renderSubPanel(item, activeSubTab, sectionExtras)}
      </div>
    </article>
  );
}
