import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import { MessageSquareWarning, Send, X } from "lucide-react";
import { countSignalStances, filterSignalEntries, signalsForType } from "@/features/ideas/lib/signalThreads";
import {
  strengthToStance,
  type SignalStance,
} from "@/features/ideas/lib/signalStance";
import { stanceHintsForSignal } from "@/features/ideas/lib/stanceHints";
import {
  isBinaryValidationSignal,
  VALIDATION_ACTION_META,
  type ValidationSignalKey,
} from "@/features/ideas/lib/validationSignals";
import {
  ValidationStanceBadge,
  ValidationStanceFilter,
  ValidationStancePicker,
} from "@/features/ideas/components/project/validation/ValidationStancePicker";
import { initials, timeAgo } from "@/shared/lib/utils";
import type { Item, User } from "@/shared/types";

type StanceFilter = "all" | SignalStance;

type ValidationSignalThreadModalProps = {
  item: Item;
  signalKey: ValidationSignalKey;
  user: User;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
};

export function ValidationSignalThreadModal({
  item,
  signalKey,
  user,
  onClose,
  onSubmit,
}: ValidationSignalThreadModalProps) {
  const meta = VALIDATION_ACTION_META[signalKey];
  const Icon = meta.icon;
  const isBinary = isBinaryValidationSignal(signalKey);
  const hints = stanceHintsForSignal(signalKey);
  const [filter, setFilter] = useState<StanceFilter>("all");
  const [stance, setStance] = useState<SignalStance>("yes");

  const entries = useMemo(() => signalsForType(item, signalKey), [item, signalKey]);
  const counts = useMemo(() => countSignalStances(entries), [entries]);
  const filtered = useMemo(() => {
    if (!isBinary) return entries;
    return filterSignalEntries(entries, filter);
  }, [entries, filter, isBinary]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await onSubmit(event, item.id);
    event.currentTarget.reset();
    setStance("yes");
  }

  return createPortal(
    <div
      className="validation-thread-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={meta.label}
      onClick={onClose}
    >
      <section className="validation-thread-modal" onClick={(event) => event.stopPropagation()}>
        <header className="validation-thread-header">
          <div className="validation-thread-title">
            <span className="validation-thread-icon" aria-hidden="true">
              <Icon size={20} strokeWidth={2.25} />
            </span>
            <div>
              <h2>{meta.label}</h2>
              <p>{meta.hint}</p>
            </div>
          </div>
          <button type="button" className="validation-thread-close" onClick={onClose} aria-label="Fermer">
            <X size={20} strokeWidth={2.25} />
          </button>
        </header>

        {isBinary ? (
          <div className="validation-thread-toolbar">
            <ValidationStanceFilter
              value={filter}
              onChange={setFilter}
              yesCount={counts.yes}
              noCount={counts.no}
            />
          </div>
        ) : (
          <div className="validation-thread-toolbar is-constructive">
            <p className="validation-thread-constructive-lead">
              Pas de oui/non ici — décris un risque, une faille ou une piste d'amélioration.
            </p>
            <span className="validation-thread-constructive-count">
              {entries.length} contribution{entries.length > 1 ? "s" : ""}
            </span>
          </div>
        )}

        <div className="validation-thread-composer-zone">
          <form className="validation-thread-composer" onSubmit={handleSubmit}>
            <input type="hidden" name="type" value={signalKey} />
            {isBinary ? <input type="hidden" name="stance" value={stance} /> : null}

            {isBinary ? (
              <ValidationStancePicker
                value={stance}
                onChange={setStance}
                yesHint={hints.yes}
                noHint={hints.no}
              />
            ) : null}

            <div className="validation-thread-compose-row">
              <span className="validation-thread-user-avatar" aria-hidden="true">
                {initials(user)}
              </span>
              <textarea
                name="note"
                required
                minLength={isBinary ? 4 : 12}
                maxLength={220}
                rows={isBinary ? 2 : 3}
                placeholder={
                  isBinary
                    ? "Explique ton choix en une phrase…"
                    : "Ex. Le risque principal est… / Une alternative serait… / As-tu validé avec…"
                }
              />
              <button type="submit" className="validation-thread-send" aria-label="Publier">
                <Send size={16} strokeWidth={2.25} />
              </button>
            </div>

            {isBinary && signalKey === "pay" && stance === "yes" ? (
              <label className="validation-thread-price">
                Prix ou condition
                <input name="price" maxLength={80} placeholder="Ex. 19 €/mois si…" />
              </label>
            ) : null}
          </form>
        </div>

        <div className="validation-thread-list" role="list">
          {filtered.length > 0 ? (
            filtered.map((entry, index) => {
              const entryStance = strengthToStance(entry.strength);
              return (
                <article
                  key={`${entry.user_id}-${entry.created_at}-${index}`}
                  className="validation-thread-entry"
                  role="listitem"
                >
                  <span className="validation-thread-entry-avatar" aria-hidden="true">
                    {initials({ name: entry.name, handle: entry.handle, avatar: entry.avatar })}
                  </span>
                  <div className="validation-thread-entry-body">
                    <header className="validation-thread-entry-head">
                      <strong>{entry.name || "Membre"}</strong>
                      <span>@{entry.handle || "membre"}</span>
                      {isBinary ? (
                        <ValidationStanceBadge stance={entryStance} />
                      ) : (
                        <span className="validation-thread-stance is-challenge">
                          <MessageSquareWarning size={12} strokeWidth={2.25} />
                          Challenge
                        </span>
                      )}
                      {entry.created_at ? (
                        <time dateTime={entry.created_at}>{timeAgo(entry.created_at)}</time>
                      ) : null}
                    </header>
                    {entry.note ? <p>{entry.note}</p> : null}
                    {isBinary && entry.price && entryStance === "yes" ? (
                      <p className="validation-thread-price-tag">{entry.price}</p>
                    ) : null}
                  </div>
                </article>
              );
            })
          ) : (
            <p className="validation-thread-empty">
              {isBinary
                ? filter === "all"
                  ? "Personne n'a encore répondu. Sois le premier à donner ton avis."
                  : `Aucune réponse « ${filter === "yes" ? "Oui" : "Non"} » pour l'instant.`
                : "Aucun challenge constructif pour l'instant. Partage un angle que le fondateur n'a pas encore vu."}
            </p>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}
