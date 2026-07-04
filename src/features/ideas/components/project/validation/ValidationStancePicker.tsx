import { Check, XCircle } from "lucide-react";
import type { SignalStance } from "@/features/ideas/lib/signalStance";

type ValidationStancePickerProps = {
  value: SignalStance;
  onChange: (stance: SignalStance) => void;
  yesHint?: string;
  noHint?: string;
};

export function ValidationStancePicker({
  value,
  onChange,
  yesHint = "Je confirme",
  noHint = "Pas pour moi",
}: ValidationStancePickerProps) {
  return (
    <div className="stance-picker" role="radiogroup" aria-label="Ta réponse">
      <span className="stance-picker-label">Ta réponse</span>
      <div className="stance-picker-grid">
        <button
          type="button"
          role="radio"
          aria-checked={value === "yes"}
          className={`stance-option is-yes ${value === "yes" ? "is-selected" : ""}`}
          onClick={() => onChange("yes")}
        >
          <span className="stance-option-icon" aria-hidden="true">
            <Check size={18} strokeWidth={2.5} />
          </span>
          <span className="stance-option-copy">
            <strong>Oui</strong>
            <small>{yesHint}</small>
          </span>
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={value === "no"}
          className={`stance-option is-no ${value === "no" ? "is-selected" : ""}`}
          onClick={() => onChange("no")}
        >
          <span className="stance-option-icon" aria-hidden="true">
            <XCircle size={18} strokeWidth={2.25} />
          </span>
          <span className="stance-option-copy">
            <strong>Non</strong>
            <small>{noHint}</small>
          </span>
        </button>
      </div>
    </div>
  );
}

type StanceFilter = "all" | SignalStance;

type ValidationStanceFilterProps = {
  value: StanceFilter;
  onChange: (filter: StanceFilter) => void;
  yesCount: number;
  noCount: number;
};

export function ValidationStanceFilter({ value, onChange, yesCount, noCount }: ValidationStanceFilterProps) {
  return (
    <div className="stance-segment" data-active={value} role="group" aria-label="Filtrer les réponses">
      <span className="stance-segment-glider" aria-hidden="true" />
      <button
        type="button"
        className={value === "all" ? "is-active" : ""}
        onClick={() => onChange("all")}
      >
        Tous
      </button>
      <button
        type="button"
        className={`is-yes ${value === "yes" ? "is-active" : ""}`}
        onClick={() => onChange("yes")}
      >
        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
        <span>Oui</span>
        <em>{yesCount}</em>
      </button>
      <button
        type="button"
        className={`is-no ${value === "no" ? "is-active" : ""}`}
        onClick={() => onChange("no")}
      >
        <XCircle size={14} strokeWidth={2.25} aria-hidden="true" />
        <span>Non</span>
        <em>{noCount}</em>
      </button>
    </div>
  );
}

export function ValidationStanceBadge({ stance }: { stance: SignalStance }) {
  const isYes = stance === "yes";
  return (
    <span className={`stance-badge ${isYes ? "is-yes" : "is-no"}`}>
      {isYes ? <Check size={11} strokeWidth={2.75} aria-hidden="true" /> : <XCircle size={11} strokeWidth={2.25} aria-hidden="true" />}
      {isYes ? "Oui" : "Non"}
    </span>
  );
}
