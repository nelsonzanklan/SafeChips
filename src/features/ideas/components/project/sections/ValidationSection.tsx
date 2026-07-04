import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import {
  CreditCard,
  ChevronRight,
  FlaskConical,
  Handshake,
  Target,
  ThumbsUp,
  TrendingUp,
  Users,
} from "lucide-react";
import { ValidationSignalThreadModal } from "@/features/ideas/components/project/validation/ValidationSignalThreadModal";
import { ProjectSection } from "@/features/ideas/components/project/ProjectSection";
import { countSignalStances, signalsForType } from "@/features/ideas/lib/signalThreads";
import { validationHeroStats } from "@/features/ideas/lib/validationStats";
import {
  isBinaryValidationSignal,
  VALIDATION_ACTION_GROUPS,
  VALIDATION_ACTION_META,
  type ValidationSignalKey,
} from "@/features/ideas/lib/validationSignals";
import { initials } from "@/shared/lib/utils";
import type { Item, User } from "@/shared/types";

type ValidationSectionProps = {
  item: Item;
  user: User;
  submitItemSignal: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
};

function clarityTone(value: number): "low" | "mid" | "high" {
  if (value >= 70) return "high";
  if (value >= 45) return "mid";
  return "low";
}

function ValidationTopicRow({
  item,
  signalKey,
  onOpen,
}: {
  item: Item;
  signalKey: ValidationSignalKey;
  onOpen: (key: ValidationSignalKey) => void;
}) {
  const meta = VALIDATION_ACTION_META[signalKey];
  const Icon = meta.icon;
  const entries = signalsForType(item, signalKey);
  const binary = isBinaryValidationSignal(signalKey);
  const { yes, no } = countSignalStances(entries);
  const preview = entries.slice(0, 3);

  return (
    <button type="button" className="validation-topic-row" onClick={() => onOpen(signalKey)}>
      <span className="validation-topic-icon" aria-hidden="true">
        <Icon size={18} strokeWidth={2.25} />
      </span>
      <span className="validation-topic-copy">
        <strong>{meta.label}</strong>
        <small>{meta.hint}</small>
      </span>
      <span className="validation-topic-meta">
        {preview.length > 0 ? (
          <span className="validation-topic-avatars" aria-hidden="true">
            {preview.map((entry, index) => (
              <span key={`${entry.user_id}-${index}`} className="validation-topic-avatar">
                {initials({ name: entry.name, handle: entry.handle, avatar: entry.avatar })}
              </span>
            ))}
          </span>
        ) : null}
        <span className="validation-topic-counts">
          {binary ? (
            <>
              <em className="is-yes">{yes} oui</em>
              <em className="is-no">{no} non</em>
            </>
          ) : (
            <em className="is-challenge">
              {entries.length} retour{entries.length > 1 ? "s" : ""}
            </em>
          )}
        </span>
      </span>
      <ChevronRight size={18} strokeWidth={2.25} className="validation-topic-chevron" aria-hidden="true" />
    </button>
  );
}

export function ValidationSection({ item, user, submitItemSignal }: ValidationSectionProps) {
  const [activeThread, setActiveThread] = useState<ValidationSignalKey | null>(null);
  const stats = validationHeroStats(item);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>, itemId: number) => {
      await submitItemSignal(event, itemId);
    },
    [submitItemSignal],
  );

  return (
    <>
      <ProjectSection id="validation" title="Validation" eyebrow="Preuves avant build">
        <p className="project-lead validation-lead">
          Réponds par oui ou non — chaque réponse met à jour les indicateurs ci-dessus.
        </p>

        <div className="validation-hero">
          <div className={`validation-clarity is-${clarityTone(stats.clarity)}`}>
            <div className="validation-clarity-top">
              <TrendingUp size={18} strokeWidth={2.25} aria-hidden="true" />
              <span>Clarté du pitch</span>
            </div>
            <strong className="validation-clarity-value">{stats.clarity}%</strong>
            <div className="validation-clarity-bar" aria-hidden="true">
              <span style={{ width: `${stats.clarity}%` }} />
            </div>
            <p className="validation-clarity-note">
              {stats.clarity >= 70
                ? "Le positionnement est lisible pour la communauté."
                : stats.clarity >= 45
                  ? "Assez clair, mais des zones restent floues."
                  : "Le pitch mérite d'être affiné avant de scaler."}
            </p>
          </div>

          <div className="validation-stats">
            <div className="validation-stat">
              <ThumbsUp size={16} strokeWidth={2.25} aria-hidden="true" />
              <strong>{stats.votes}</strong>
              <span>Votes</span>
            </div>
            <div className="validation-stat">
              <Target size={16} strokeWidth={2.25} aria-hidden="true" />
              <strong>{stats.problemYes}</strong>
              <span>Problème</span>
            </div>
            <div className="validation-stat">
              <FlaskConical size={16} strokeWidth={2.25} aria-hidden="true" />
              <strong>{stats.testers}</strong>
              <span>Testeurs</span>
            </div>
            <div className="validation-stat">
              <CreditCard size={16} strokeWidth={2.25} aria-hidden="true" />
              <strong>{stats.payIntent}</strong>
              <span>Intention pay</span>
            </div>
            <div className="validation-stat">
              <Users size={16} strokeWidth={2.25} aria-hidden="true" />
              <strong>{stats.engagementYes}</strong>
              <span>Engagement</span>
            </div>
          </div>
        </div>

        {VALIDATION_ACTION_GROUPS.map((group) => (
          <div
            key={group.title}
            className={`validation-topic-group ${group.variant === "warn" ? "is-warn" : ""}`}
          >
            <header className="validation-topic-group-head">
              <h3>{group.title}</h3>
              <p>{group.description}</p>
            </header>
            <div className="validation-topic-list">
              {group.keys.map((key) => (
                <ValidationTopicRow
                  key={key}
                  item={item}
                  signalKey={key as ValidationSignalKey}
                  onOpen={setActiveThread}
                />
              ))}
            </div>
          </div>
        ))}
      </ProjectSection>

      {activeThread ? (
        <ValidationSignalThreadModal
          item={item}
          signalKey={activeThread}
          user={user}
          onClose={() => setActiveThread(null)}
          onSubmit={handleSubmit}
        />
      ) : null}
    </>
  );
}
