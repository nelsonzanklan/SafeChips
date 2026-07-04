import { useState } from "react";
import { X } from "lucide-react";

export function ItemModal({ kind, onClose, onSubmit }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({ kind });
  const steps = ["Essentiel", "Problème", "Marché", "Recherche"];

  function field(name) {
    return {
      value: draft[name] || "",
      onChange: (e) => setDraft((c) => ({ ...c, [name]: e.target.value })),
    };
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(event.currentTarget).entries());
    const merged = { ...draft, ...formData, kind };
    setDraft(merged);
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }
    const hiddenForm = document.createElement("form");
    Object.entries(merged).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.name = key;
      input.value = value;
      hiddenForm.appendChild(input);
    });
    onSubmit({ preventDefault: () => {}, currentTarget: hiddenForm });
  }

  return (
    <div className="modal-backdrop">
      <section className="modal idea-wizard" role="dialog" aria-modal="true">
        <header className="modal-header">
          <div>
            <p className="eyebrow">{kind === "idea" ? "Nouvelle idée" : "Nouveau besoin"}</p>
            <h2>{kind === "idea" ? "Soumettre une idée" : "Publier un besoin"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="wizard-steps">
          {steps.map((label, index) => (
            <div className={`wizard-step ${index < step ? "is-done" : ""} ${index === step ? "is-active" : ""}`} key={label} title={label} />
          ))}
        </div>
        <p className="wizard-step-label">Étape {step + 1} — {steps[step]}</p>
        <form className="form-grid" onSubmit={handleFormSubmit}>
          {step === 0 && (
            <>
              <label>Titre<input name="title" required maxLength="90" placeholder="Ex: Dependency Radar" {...field("title")} /></label>
              <label>Catégorie<input name="category" maxLength="40" placeholder="Developer Tools, SaaS, Commerce..." {...field("category")} /></label>
              <label className="span-2">Pitch en une phrase<textarea name="summary" required maxLength="220" placeholder="La promesse en une ligne percutante." {...field("summary")} /></label>
            </>
          )}
          {step === 1 && (
            <>
              <label className="span-2">Quel problème résous-tu ?<textarea name="problem" required maxLength="400" placeholder="Décris la douleur actuelle." {...field("problem")} /></label>
              <label className="span-2">Ta solution (v1)<textarea name="solution" maxLength="400" placeholder="Première version minimale." {...field("solution")} /></label>
            </>
          )}
          {step === 2 && (
            <>
              <label>Audience cible<input name="target" required maxLength="120" placeholder="Équipes frontend, étudiants..." {...field("target")} /></label>
              <label>Prix envisagé<input name="price_hint" maxLength="80" placeholder="19 €/mois" {...field("price_hint")} /></label>
              <label className="span-2">Alternatives actuelles<textarea name="alternatives" maxLength="300" placeholder="Comment les gens font sans ton produit ?" {...field("alternatives")} /></label>
            </>
          )}
          {step === 3 && (
            <>
              <label className="span-2">Tu recherches<input name="looking_for" maxLength="200" placeholder="Co-fondateur, beta testeurs..." {...field("looking_for")} /></label>
              <label className="span-2">Hypothèse à valider<textarea name="hypothesis" maxLength="300" placeholder="Quelle croyance prouver en premier ?" {...field("hypothesis")} /></label>
            </>
          )}
          <footer className="modal-actions span-2">
            {step > 0 && <button className="secondary-button" type="button" onClick={() => setStep(step - 1)}>Retour</button>}
            <button className="secondary-button" type="button" onClick={onClose}>Annuler</button>
            <button className="primary-button" type="submit">{step < steps.length - 1 ? "Continuer" : "Publier"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}
