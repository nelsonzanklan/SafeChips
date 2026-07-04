import type { FormEvent } from "react";
import {
  SectionCommentTrigger,
  SectionCommentsPanel,
  sectionCommentCount,
} from "@/features/ideas/components/project/overview/SectionComments";
import { stackSectionKey } from "@/features/ideas/lib/commentSections";
import type { StackLaneDef } from "@/features/ideas/lib/stackCatalog";
import type { Item, User } from "@/shared/types";
import type { StackLaneId, StackLaneValue } from "@/shared/types/stack";

type StackLaneCardProps = {
  lane: StackLaneDef;
  value: StackLaneValue;
  item: Item;
  user: User;
  editable: boolean;
  index: number;
  commentsOpen: boolean;
  onToggleComments: () => void;
  onChange: (patch: Partial<StackLaneValue>) => void;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
};

export function StackLaneCard({
  lane,
  value,
  item,
  user,
  editable,
  index,
  commentsOpen,
  onToggleComments,
  onChange,
  submitComment,
  voteComment,
  openConversation,
}: StackLaneCardProps) {
  const sectionKey = stackSectionKey(lane.id);
  const commentCount = sectionCommentCount(item, sectionKey);
  const Icon = lane.icon;
  const filled = Boolean(value.tools?.trim());

  function addSuggestion(chip: string) {
    if (!editable) return;
    const current = value.tools?.trim() || "";
    if (current.toLowerCase().includes(chip.toLowerCase())) return;
    onChange({ tools: current ? `${current} · ${chip}` : chip });
  }

  return (
    <article
      className={`stack-lane-card ${filled ? "is-filled" : ""} ${commentsOpen ? "is-comments-open" : ""}`}
      style={{ "--stack-delay": `${index * 45}ms` } as React.CSSProperties}
    >
      <header className="stack-lane-head">
        <div className="stack-lane-icon" aria-hidden="true">
          <Icon size={18} strokeWidth={2} />
        </div>
        <div className="stack-lane-titles">
          <h4>{lane.label}</h4>
          <p>{lane.lead}</p>
        </div>
        <SectionCommentTrigger count={commentCount} open={commentsOpen} onToggle={onToggleComments} />
      </header>

      <div className="stack-lane-body">
        {editable ? (
          <>
            <label className="stack-field">
              <span>Outils & choix</span>
              <textarea
                value={value.tools || ""}
                rows={2}
                placeholder={lane.placeholder}
                onChange={(event) => onChange({ tools: event.target.value })}
              />
            </label>
            <label className="stack-field is-compact">
              <span>Budget estimé</span>
              <input
                type="text"
                value={value.budget || ""}
                placeholder="Ex. ~25 €/mois"
                onChange={(event) => onChange({ budget: event.target.value })}
              />
            </label>
            <div className="stack-suggestions" aria-label="Suggestions rapides">
              {lane.suggestions.map((chip) => (
                <button key={chip} type="button" className="stack-suggestion-chip" onClick={() => addSuggestion(chip)}>
                  + {chip}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="stack-lane-readonly">
            <p className={filled ? "" : "is-empty"}>
              {filled ? value.tools : "Pas encore renseigné par le fondateur."}
            </p>
            {value.budget ? <span className="stack-lane-budget">{value.budget}</span> : null}
            {value.notes ? <p className="stack-lane-notes">{value.notes}</p> : null}
          </div>
        )}
      </div>

      {commentsOpen ? (
        <footer className="stack-lane-footer">
          <SectionCommentsPanel
            item={item}
            user={user}
            sectionKey={sectionKey}
            sectionLabel={lane.label}
            submitComment={submitComment}
            voteComment={voteComment}
            openConversation={openConversation}
          />
        </footer>
      ) : null}
    </article>
  );
}

export type { StackLaneId };
