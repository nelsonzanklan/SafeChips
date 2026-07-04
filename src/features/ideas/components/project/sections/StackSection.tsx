import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Layers, MessageCircle, Sparkles, Wallet } from "lucide-react";
import { StackLaneCard } from "@/features/ideas/components/project/stack/StackLaneCard";
import {
  SectionCommentTrigger,
  SectionCommentsPanel,
  sectionCommentCount,
} from "@/features/ideas/components/project/overview/SectionComments";
import { STACK_OVERVIEW_KEY } from "@/features/ideas/lib/commentSections";
import { STACK_LANES, STACK_PHASES, type StackPhaseId } from "@/features/ideas/lib/stackCatalog";
import { resolveStackPlan, stackCompletionStats } from "@/features/ideas/lib/resolveStackPlan";
import type { Item, User } from "@/shared/types";
import type { ItemStackPlan, StackLaneId, StackLaneValue } from "@/shared/types/stack";

type StackSectionProps = {
  item: Item;
  user: User;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
  saveStack: (itemId: number, stack: ItemStackPlan) => Promise<Item | undefined>;
};

export function StackSection({
  item,
  user,
  submitComment,
  voteComment,
  openConversation,
  saveStack,
}: StackSectionProps) {
  const [plan, setPlan] = useState(() => resolveStackPlan(item));
  const [activePhase, setActivePhase] = useState<StackPhaseId | "all">("all");
  const [openLaneComments, setOpenLaneComments] = useState<Partial<Record<StackLaneId, boolean>>>({});
  const [overviewCommentsOpen, setOverviewCommentsOpen] = useState(false);
  const saveTimer = useRef<number>();

  const isOwner = user.id === item.creator?.id;
  const stats = useMemo(() => stackCompletionStats(plan), [plan]);
  const overviewCommentCount = sectionCommentCount(item, STACK_OVERVIEW_KEY);

  const visibleLanes = useMemo(
    () => (activePhase === "all" ? STACK_LANES : STACK_LANES.filter((lane) => lane.phase === activePhase)),
    [activePhase],
  );

  useEffect(() => {
    setPlan(resolveStackPlan(item));
    setOpenLaneComments({});
    setOverviewCommentsOpen(false);
    setActivePhase("all");
  }, [item.id, item.stack?.updated_at]);

  const queueSave = useCallback(
    (next: ItemStackPlan) => {
      if (!isOwner) return;
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => {
        void saveStack(item.id, next);
      }, 700);
    },
    [isOwner, item.id, saveStack],
  );

  function patchPlan(patch: Partial<ItemStackPlan>) {
    setPlan((current) => {
      const next = { ...current, ...patch };
      queueSave(next);
      return next;
    });
  }

  function patchLane(laneId: StackLaneId, patch: Partial<StackLaneValue>) {
    setPlan((current) => {
      const next: ItemStackPlan = {
        ...current,
        lanes: {
          ...current.lanes,
          [laneId]: {
            tools: "",
            notes: "",
            budget: "",
            ...current.lanes?.[laneId],
            ...patch,
          },
        },
      };
      queueSave(next);
      return next;
    });
  }

  function toggleLaneComments(laneId: StackLaneId) {
    setOpenLaneComments((current) => ({ ...current, [laneId]: !current[laneId] }));
  }

  const handleSubmitComment = useCallback(
    (event: FormEvent<HTMLFormElement>) => submitComment(event),
    [submitComment],
  );

  return (
    <section className="stack-shell" id="stack">
      <header className="stack-hero">
        <div className="stack-hero-bg" aria-hidden="true" />
        <div className="stack-hero-copy">
          <p className="stack-hero-eyebrow">De l&apos;idée à la prod</p>
          <h3>
            Stack complète pour <em>{item.title}</em>
          </h3>
          <p>
            Build, CI/CD, production, marketing, stratégie, ops — documente chaque choix. La communauté peut
            challenger via les commentaires sur chaque bloc.
          </p>
        </div>
        <div className="stack-hero-stats">
          <div className="stack-hero-stat">
            <Layers size={18} aria-hidden="true" />
            <strong>{stats.filled}</strong>
            <span>/{stats.total} blocs</span>
          </div>
          <div className="stack-hero-stat is-accent">
            <Sparkles size={18} aria-hidden="true" />
            <strong>{stats.percent}%</strong>
            <span>complété</span>
          </div>
          <div className="stack-hero-stat">
            <Wallet size={18} aria-hidden="true" />
            <strong>{plan.monthly_cost || "—"}</strong>
            <span>coût mensuel</span>
          </div>
        </div>
      </header>

      <div className="stack-overview-card">
        <div className="stack-overview-head">
          <div>
            <h4>Vue d&apos;ensemble</h4>
            <p>Résumé de la stack, arbitrages et notes globales.</p>
          </div>
          <SectionCommentTrigger
            count={overviewCommentCount}
            open={overviewCommentsOpen}
            onToggle={() => setOverviewCommentsOpen((value) => !value)}
          />
        </div>
        {isOwner ? (
          <div className="stack-overview-fields">
            <label className="stack-field">
              <span>Résumé & philosophie stack</span>
              <textarea
                rows={3}
                value={plan.summary || ""}
                placeholder="Ex. MVP lean en 4 semaines — no-code landing + Supabase + outbound LinkedIn avant d'automatiser."
                onChange={(event) => patchPlan({ summary: event.target.value })}
              />
            </label>
            <label className="stack-field is-compact">
              <span>Coût mensuel total estimé</span>
              <input
                type="text"
                value={plan.monthly_cost || ""}
                placeholder="Ex. ~140 €/mois tout compris"
                onChange={(event) => patchPlan({ monthly_cost: event.target.value })}
              />
            </label>
          </div>
        ) : (
          <div className="stack-overview-readonly">
            <p>{plan.summary?.trim() || "Le fondateur n'a pas encore rédigé de résumé global."}</p>
            {plan.monthly_cost ? <span className="stack-overview-cost">{plan.monthly_cost}</span> : null}
          </div>
        )}
        {overviewCommentsOpen ? (
          <div className="stack-overview-comments">
            <SectionCommentsPanel
              item={item}
              user={user}
              sectionKey={STACK_OVERVIEW_KEY}
              sectionLabel="Stack — vue d'ensemble"
              submitComment={handleSubmitComment}
              voteComment={voteComment}
              openConversation={openConversation}
            />
          </div>
        ) : null}
      </div>

      <div className="stack-phase-bar" role="tablist" aria-label="Filtrer par phase">
        <button
          type="button"
          role="tab"
          aria-selected={activePhase === "all"}
          className={activePhase === "all" ? "is-active" : ""}
          onClick={() => setActivePhase("all")}
        >
          Tout
        </button>
        {STACK_PHASES.map((phase) => (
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

      <div className="stack-lanes-grid">
        {visibleLanes.map((lane, index) => {
          const value = plan.lanes?.[lane.id] || { tools: "", notes: "", budget: "" };
          return (
            <StackLaneCard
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

      <footer className="stack-foot">
        <MessageCircle size={16} aria-hidden="true" />
        <p>
          {isOwner
            ? "Tes modifications sont enregistrées automatiquement. Utilise l'icône commentaire sur chaque bloc pour recevoir des retours ciblés."
            : "Clique sur l'icône commentaire d'un bloc pour challenger un choix précis (frontend, CI/CD, marketing…)."}
        </p>
      </footer>
    </section>
  );
}
