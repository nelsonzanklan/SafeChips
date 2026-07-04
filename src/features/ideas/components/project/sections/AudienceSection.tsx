import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Crosshair, MessageCircle, Target, Users } from "lucide-react";
import { AudienceLaneCard } from "@/features/ideas/components/project/audience/AudienceLaneCard";
import {
  SectionCommentTrigger,
  SectionCommentsPanel,
  sectionCommentCount,
} from "@/features/ideas/components/project/overview/SectionComments";
import { AUDIENCE_OVERVIEW_KEY } from "@/features/ideas/lib/commentSections";
import {
  AUDIENCE_LANES,
  AUDIENCE_PHASES,
  NICHE_LEVELS,
  type AudiencePhaseId,
} from "@/features/ideas/lib/audienceCatalog";
import {
  audienceCompletionStats,
  nicheLevelIndex,
  resolveAudiencePlan,
} from "@/features/ideas/lib/resolveAudiencePlan";
import type { Item, User } from "@/shared/types";
import type { AudienceLaneId, AudienceLaneValue, ItemAudiencePlan, NicheLevelId } from "@/shared/types/audience";

type AudienceSectionProps = {
  item: Item;
  user: User;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
  saveAudience: (itemId: number, audience: ItemAudiencePlan) => Promise<Item | undefined>;
};

export function AudienceSection({
  item,
  user,
  submitComment,
  voteComment,
  openConversation,
  saveAudience,
}: AudienceSectionProps) {
  const [plan, setPlan] = useState(() => resolveAudiencePlan(item));
  const [activePhase, setActivePhase] = useState<AudiencePhaseId | "all">("all");
  const [openLaneComments, setOpenLaneComments] = useState<Partial<Record<AudienceLaneId, boolean>>>({});
  const [overviewCommentsOpen, setOverviewCommentsOpen] = useState(false);
  const saveTimer = useRef<number>();

  const isOwner = user.id === item.creator?.id;
  const stats = useMemo(() => audienceCompletionStats(plan), [plan]);
  const overviewCommentCount = sectionCommentCount(item, AUDIENCE_OVERVIEW_KEY);
  const nicheIndex = nicheLevelIndex(plan.niche_level);

  const visibleLanes = useMemo(
    () => (activePhase === "all" ? AUDIENCE_LANES : AUDIENCE_LANES.filter((lane) => lane.phase === activePhase)),
    [activePhase],
  );

  useEffect(() => {
    setPlan(resolveAudiencePlan(item));
    setOpenLaneComments({});
    setOverviewCommentsOpen(false);
    setActivePhase("all");
  }, [item.id, item.audience?.updated_at]);

  const queueSave = useCallback(
    (next: ItemAudiencePlan) => {
      if (!isOwner) return;
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => {
        void saveAudience(item.id, next);
      }, 700);
    },
    [isOwner, item.id, saveAudience],
  );

  function patchPlan(patch: Partial<ItemAudiencePlan>) {
    setPlan((current) => {
      const next = { ...current, ...patch };
      queueSave(next);
      return next;
    });
  }

  function patchLane(laneId: AudienceLaneId, patch: Partial<AudienceLaneValue>) {
    setPlan((current) => {
      const next: ItemAudiencePlan = {
        ...current,
        lanes: {
          ...current.lanes,
          [laneId]: {
            content: "",
            notes: "",
            ...current.lanes?.[laneId],
            ...patch,
          },
        },
      };
      queueSave(next);
      return next;
    });
  }

  function setNicheLevel(level: NicheLevelId) {
    patchPlan({ niche_level: level });
  }

  function toggleLaneComments(laneId: AudienceLaneId) {
    setOpenLaneComments((current) => ({ ...current, [laneId]: !current[laneId] }));
  }

  const handleSubmitComment = useCallback(
    (event: FormEvent<HTMLFormElement>) => submitComment(event),
    [submitComment],
  );

  const activeNiche = NICHE_LEVELS.find((level) => level.id === plan.niche_level) || NICHE_LEVELS[0];

  return (
    <section className="audience-shell" id="audience">
      <header className="audience-hero">
        <div className="audience-hero-bg" aria-hidden="true" />
        <div className="audience-hero-copy">
          <p className="audience-hero-eyebrow">Qui paie, qui souffre, qui dit non</p>
          <h3>
            Ta niche pour <em>{item.title}</em>
          </h3>
          <p>
            Pas « tout le monde » — le segment précis que tu vises en premier. Définis ton ICP, la douleur, le budget
            et comment les atteindre. La communauté challenge chaque bloc.
          </p>
        </div>
        <div className="audience-hero-stats">
          <div className="audience-hero-stat">
            <Users size={18} aria-hidden="true" />
            <strong>{stats.filled}</strong>
            <span>/{stats.total} blocs</span>
          </div>
          <div className="audience-hero-stat is-accent">
            <Target size={18} aria-hidden="true" />
            <strong>{stats.percent}%</strong>
            <span>cadré</span>
          </div>
          <div className="audience-hero-stat">
            <Crosshair size={18} aria-hidden="true" />
            <strong>{activeNiche.label}</strong>
            <span>niveau niche</span>
          </div>
        </div>
      </header>

      <div className="audience-niche-ladder" aria-label="Niveau de spécificité de la niche">
        <div className="audience-niche-ladder-head">
          <h4>À quel niveau tu vises ?</h4>
          <p>Plus c&apos;est précis, plus tu gagnes en acquisition — mais moins le marché est large.</p>
        </div>
        <div className="audience-niche-steps" role="radiogroup" aria-label="Niveau de niche">
          {NICHE_LEVELS.map((level, index) => (
            <button
              key={level.id}
              type="button"
              role="radio"
              aria-checked={plan.niche_level === level.id}
              disabled={!isOwner}
              className={`audience-niche-step ${plan.niche_level === level.id ? "is-active" : ""} ${index <= nicheIndex ? "is-reached" : ""}`}
              onClick={() => isOwner && setNicheLevel(level.id)}
            >
              <span className="audience-niche-step-index">{index + 1}</span>
              <strong>{level.label}</strong>
              <span>{level.hint}</span>
              <em>{level.example}</em>
            </button>
          ))}
        </div>
        <div className="audience-niche-track" aria-hidden="true">
          <span className="audience-niche-track-fill" style={{ width: `${(nicheIndex / 3) * 100}%` }} />
        </div>
      </div>

      <div className="audience-overview-card">
        <div className="audience-overview-head">
          <div>
            <h4>Vue d&apos;ensemble ICP</h4>
            <p>Résumé de ta cible et ton wedge — ce que tu refuses de diluer.</p>
          </div>
          <SectionCommentTrigger
            count={overviewCommentCount}
            open={overviewCommentsOpen}
            onToggle={() => setOverviewCommentsOpen((value) => !value)}
          />
        </div>
        {isOwner ? (
          <div className="audience-overview-fields">
            <label className="audience-field">
              <span>Résumé cible</span>
              <textarea
                rows={2}
                value={plan.summary || ""}
                placeholder="Ex. Fondateurs solo B2B EU, 0–10 employés, douleur outbound, budget outils < 150€/mois"
                onChange={(event) => patchPlan({ summary: event.target.value })}
              />
            </label>
            <label className="audience-field is-compact">
              <span>Wedge / pourquoi toi pour eux</span>
              <input
                type="text"
                value={plan.wedge || ""}
                placeholder="Ex. Workflow LinkedIn intégré au produit — pas un wrapper ChatGPT générique"
                onChange={(event) => patchPlan({ wedge: event.target.value })}
              />
            </label>
          </div>
        ) : (
          <div className="audience-overview-readonly">
            <p>{plan.summary?.trim() || "Le fondateur n'a pas encore résumé sa cible."}</p>
            {plan.wedge ? <blockquote className="audience-wedge-quote">{plan.wedge}</blockquote> : null}
          </div>
        )}
        {overviewCommentsOpen ? (
          <div className="audience-overview-comments">
            <SectionCommentsPanel
              item={item}
              user={user}
              sectionKey={AUDIENCE_OVERVIEW_KEY}
              sectionLabel="Cible — vue d'ensemble"
              submitComment={handleSubmitComment}
              voteComment={voteComment}
              openConversation={openConversation}
            />
          </div>
        ) : null}
      </div>

      <div className="audience-phase-bar" role="tablist" aria-label="Filtrer par phase">
        <button
          type="button"
          role="tab"
          aria-selected={activePhase === "all"}
          className={activePhase === "all" ? "is-active" : ""}
          onClick={() => setActivePhase("all")}
        >
          Tout
        </button>
        {AUDIENCE_PHASES.map((phase) => (
          <button
            key={phase.id}
            type="button"
            role="tab"
            aria-selected={activePhase === phase.id}
            className={activePhase === phase.id ? "is-active" : ""}
            onClick={() => setActivePhase(phase.id)}
          >
            {phase.label}
            <span>{phase.hint}</span>
          </button>
        ))}
      </div>

      <div className="audience-lanes-grid">
        {visibleLanes.map((lane, index) => {
          const value = plan.lanes?.[lane.id] || { content: "", notes: "" };
          return (
            <AudienceLaneCard
              key={lane.id}
              lane={lane}
              value={value}
              item={item}
              user={user}
              editable={isOwner}
              index={index}
              commentsOpen={Boolean(openLaneComments[lane.id])}
              onToggleComments={() => toggleLaneComments(lane.id)}
              onChange={(patch) => patchLane(lane.id, patch)}
              submitComment={handleSubmitComment}
              voteComment={voteComment}
              openConversation={openConversation}
            />
          );
        })}
      </div>

      <footer className="audience-foot">
        <MessageCircle size={16} aria-hidden="true" />
        <p>
          {isOwner
            ? "Une niche mal définie = acquisition impossible. Affine chaque bloc — les commentaires t'aident à rester honnête."
            : "Challenge la niche : trop large ? ICP flou ? Utilise l'icône commentaire sur le bloc concerné."}
        </p>
      </footer>
    </section>
  );
}
