import { X } from "lucide-react";
import { TOUR_STEPS } from "@/shared/lib/constants/tour";

export function TourOverlay({ step, onClose, onNext, onBack }) {
  const current = TOUR_STEPS[step];
  const last = step === TOUR_STEPS.length - 1;
  return (
    <div className="tour-overlay">
      <section className="tour-card" role="dialog" aria-modal="true" aria-label="SafeChips tour">
        <button className="tour-close" type="button" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <small>{step + 1} of {TOUR_STEPS.length}</small>
        <h2>{current.title}</h2>
        <p>{current.body}</p>
        <footer>
          <button className="secondary-button" type="button" disabled={step === 0} onClick={onBack}>
            Retour
          </button>
          <button className="primary-button" type="button" onClick={onNext}>
            {last ? "C'est parti" : "Suivant"}
          </button>
        </footer>
      </section>
    </div>
  );
}
