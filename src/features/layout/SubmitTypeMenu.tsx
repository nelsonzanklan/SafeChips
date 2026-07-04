import { ChevronDown, HandHelping, Lightbulb, Plus } from "lucide-react";

type SubmitTypeMenuProps = {
  onSelectIdea: () => void;
  onSelectNeed: () => void;
  variant?: "nav" | "primary";
  label?: string;
};

const OPTIONS = [
  {
    id: "idea" as const,
    title: "Idée",
    objective: "Valider un concept produit",
    icon: Lightbulb,
    tone: "tone-orange",
  },
  {
    id: "need" as const,
    title: "Besoin",
    objective: "Exprimer une douleur à résoudre",
    icon: HandHelping,
    tone: "tone-violet",
  },
];

export function SubmitTypeMenu({ onSelectIdea, onSelectNeed, variant = "nav", label = "Soumettre" }: SubmitTypeMenuProps) {
  const triggerClass = variant === "primary" ? "primary-button nav-submit-trigger" : "nav-submit-ghost nav-submit-trigger";

  return (
    <div className="nav-submit-menu">
      <button className={triggerClass} type="button" aria-haspopup="menu">
        <Plus size={variant === "primary" ? 16 : 15} strokeWidth={2} />
        <span>{label}</span>
        {variant === "nav" ? <ChevronDown size={13} className="nav-submit-chevron" aria-hidden="true" /> : null}
      </button>
      <div className="nav-submit-panel" role="menu" aria-label="Type de publication">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const onClick = option.id === "idea" ? onSelectIdea : onSelectNeed;
          return (
            <button
              key={option.id}
              type="button"
              role="menuitem"
              className="nav-submit-option"
              onClick={onClick}
            >
              <span className={`nav-submit-option-icon ${option.tone}`}>
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <span className="nav-submit-option-text">
                <strong>{option.title}</strong>
                <small>{option.objective}</small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
