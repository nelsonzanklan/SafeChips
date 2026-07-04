import { useEffect, useState } from "react";
import { Lightbulb, Loader2, Plus, Sparkles, X } from "lucide-react";
import { apiClient } from "@/shared/api/client";
import type { Item } from "@/shared/types";

type AiCreateProjectModalProps = {
  open: boolean;
  onClose: () => void;
  onSelectItem: (item: Item) => void;
  onNewIdea: () => void;
};

export function AiCreateProjectModal({ open, onClose, onSelectItem, onNewIdea }: AiCreateProjectModalProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([apiClient.listMyItems("idea"), apiClient.listMyItems("need")])
      .then(([ideas, needs]) => {
        if (cancelled) return;
        setItems([...(ideas.items ?? []), ...(needs.items ?? [])]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        className="modal ai-create-modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <p className="eyebrow">AI Lab</p>
            <h2>Nouveau projet</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </header>

        <div className="ai-create-body">
          <button type="button" className="ai-create-new" onClick={onNewIdea}>
            <span className="ai-create-new-icon">
              <Plus size={18} />
            </span>
            <span className="ai-create-new-copy">
              <strong>Partir d&apos;une nouvelle idée</strong>
              <small>Remplis le formulaire, puis analyse avec l&apos;IA</small>
            </span>
          </button>

          <div className="ai-create-divider">
            <span>ou relie une idée / un besoin existant</span>
          </div>

          {loading ? (
            <div className="ai-create-loading">
              <Loader2 size={18} className="spin" />
              Chargement de tes contenus…
            </div>
          ) : items.length === 0 ? (
            <p className="ai-create-empty">
              Tu n&apos;as pas encore d&apos;idée ou de besoin. Commence par une nouvelle idée.
            </p>
          ) : (
            <ul className="ai-create-list">
              {items.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <button type="button" className="ai-create-item" onClick={() => onSelectItem(item)}>
                    <span className={`ai-create-item-icon is-${item.kind}`}>
                      {item.kind === "idea" ? <Lightbulb size={15} /> : <Sparkles size={15} />}
                    </span>
                    <span className="ai-create-item-copy">
                      <strong>{item.title}</strong>
                      <small>{item.kind === "idea" ? "Idée" : "Besoin"}</small>
                    </span>
                    <span className={`ai-create-item-badge ${item.publish_status === "draft" ? "is-draft" : "is-published"}`}>
                      {item.publish_status === "draft" ? "Brouillon" : "Publié"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
