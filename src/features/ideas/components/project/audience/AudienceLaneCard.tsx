import type { FormEvent } from "react";
import {
  SectionCommentTrigger,
  SectionCommentsPanel,
  sectionCommentCount,
} from "@/features/ideas/components/project/overview/SectionComments";
import { audienceSectionKey } from "@/features/ideas/lib/commentSections";
import type { AudienceLaneDef } from "@/features/ideas/lib/audienceCatalog";
import type { Item, User } from "@/shared/types";
import type { AudienceLaneValue } from "@/shared/types/audience";

type AudienceLaneCardProps = {
  lane: AudienceLaneDef;
  value: AudienceLaneValue;
  item: Item;
  user: User;
  editable: boolean;
  index: number;
  commentsOpen: boolean;
  onToggleComments: () => void;
  onChange: (patch: Partial<AudienceLaneValue>) => void;
  submitComment: (event: FormEvent<HTMLFormElement>) => Promise<unknown>;
  voteComment: (commentId: number) => void;
  openConversation: (userId: number) => void;
};

export function AudienceLaneCard({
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
}: AudienceLaneCardProps) {
  const sectionKey = audienceSectionKey(lane.id);
  const commentCount = sectionCommentCount(item, sectionKey);
  const Icon = lane.icon;
  const filled = Boolean(value.content?.trim());

  function addSuggestion(chip: string) {
    if (!editable) return;
    const current = value.content?.trim() || "";
    if (current.toLowerCase().includes(chip.toLowerCase())) return;
    onChange({ content: current ? `${current} · ${chip}` : chip });
  }

  return (
    <article
      className={`audience-lane-card ${filled ? "is-filled" : ""} ${commentsOpen ? "is-comments-open" : ""}`}
      style={{ "--audience-delay": `${index * 40}ms` } as React.CSSProperties}
    >
      <header className="audience-lane-head">
        <div className="audience-lane-icon" aria-hidden="true">
          <Icon size={18} strokeWidth={2} />
        </div>
        <div className="audience-lane-titles">
          <h4>{lane.label}</h4>
          <p>{lane.lead}</p>
        </div>
        <SectionCommentTrigger count={commentCount} open={commentsOpen} onToggle={onToggleComments} />
      </header>

      <div className="audience-lane-body">
        {editable ? (
          <>
            <label className="audience-field">
              <span>Définition</span>
              <textarea
                value={value.content || ""}
                rows={2}
                placeholder={lane.placeholder}
                onChange={(event) => onChange({ content: event.target.value })}
              />
            </label>
            <label className="audience-field is-compact">
              <span>Note interne</span>
              <input
                type="text"
                value={value.notes || ""}
                placeholder="Hypothèse à valider, source interview…"
                onChange={(event) => onChange({ notes: event.target.value })}
              />
            </label>
            <div className="audience-suggestions" aria-label="Suggestions rapides">
              {lane.suggestions.map((chip) => (
                <button key={chip} type="button" className="audience-suggestion-chip" onClick={() => addSuggestion(chip)}>
                  + {chip}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="audience-lane-readonly">
            <p className={filled ? "" : "is-empty"}>
              {filled ? value.content : "Pas encore renseigné par le fondateur."}
            </p>
            {value.notes ? <p className="audience-lane-notes">{value.notes}</p> : null}
          </div>
        )}
      </div>

      {commentsOpen ? (
        <footer className="audience-lane-footer">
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
