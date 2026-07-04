import { X } from "lucide-react";
import { useState } from "react";
import { ValidationStancePicker } from "@/features/ideas/components/project/validation/ValidationStancePicker";
import { stanceHintsForSignal } from "@/features/ideas/lib/stanceHints";
import type { ValidationSignalKey } from "@/features/ideas/lib/validationSignals";
import { SIGNAL_LABELS } from "@/shared/lib/constants/signals";

export function SignalModal({ signal, onClose, onSubmit }) {
  const [stance, setStance] = useState<"yes" | "no">("yes");
  const hints = stanceHintsForSignal(signal.type as ValidationSignalKey);

  return (
    <div className="modal-backdrop">
      <section className="modal small-modal" role="dialog" aria-modal="true">
        <header className="modal-header">
          <div>
            <p className="eyebrow">Signal qualifié</p>
            <h2>{SIGNAL_LABELS[signal.type] || "Ajouter un signal"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </header>
        <form className="form-grid single" onSubmit={onSubmit}>
          <input type="hidden" name="item_id" value={signal.itemId} />
          <input type="hidden" name="type" value={signal.type} />
          <input type="hidden" name="stance" value={stance} />

          <ValidationStancePicker
            value={stance}
            onChange={setStance}
            yesHint={hints.yes}
            noHint={hints.no}
          />

          <label>
            Commentaire
            <textarea name="note" required minLength={4} maxLength="220" placeholder="Explique ton choix…" />
          </label>
          {signal.type === "pay" && stance === "yes" && (
            <label>
              Prix ou condition
              <input name="price" maxLength="80" placeholder="Ex. 19 €/mois si…" />
            </label>
          )}
          <footer className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              Annuler
            </button>
            <button className="primary-button" type="submit">
              Envoyer
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
