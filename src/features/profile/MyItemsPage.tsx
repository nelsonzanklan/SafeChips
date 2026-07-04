import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { apiClient } from "@/shared/api/client";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { Item } from "@/shared/types";

type MyItemsPageProps = {
  kind: "idea" | "need";
  title: string;
  onBack: () => void;
  openProject: (id: number) => void;
  onPublishChange: (itemId: number, status: "draft" | "published") => Promise<void>;
};

export function MyItemsPage({ kind, title, onBack, openProject, onPublishChange }: MyItemsPageProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void apiClient
      .listMyItems(kind)
      .then((res) => {
        if (!cancelled) setItems(res.items ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [kind]);

  if (loading) return <EmptyState message="Chargement…" />;
  if (!items.length) return <EmptyState message={`Aucun ${kind === "idea" ? "idée" : "besoin"} pour l'instant.`} />;

  return (
    <div className="my-items-page">
      <header className="my-items-head">
        <button type="button" className="submit-idea-topbar-back" onClick={onBack}>
          <ArrowLeft size={18} />
          Retour
        </button>
        <h1>{title}</h1>
      </header>
      <ul className="my-items-list">
        {items.map((item) => {
          const isDraft = item.publish_status === "draft";
          return (
            <li key={item.id} className="my-items-row">
              <button type="button" className="my-items-main" onClick={() => openProject(item.id)}>
                <strong>{item.title}</strong>
                <span className={`my-items-badge ${isDraft ? "is-draft" : "is-published"}`}>
                  {isDraft ? "Privé" : "Validation publique"}
                </span>
              </button>
              <button
                type="button"
                className="my-items-action"
                onClick={() =>
                  void onPublishChange(item.id, isDraft ? "published" : "draft").then(() => {
                    setItems((current) =>
                      current.map((row) =>
                        row.id === item.id
                          ? { ...row, publish_status: isDraft ? "published" : "draft" }
                          : row,
                      ),
                    );
                  })
                }
                title={isDraft ? "Publier la carte de validation" : "Repasser en privé"}
              >
                {isDraft ? <Eye size={16} /> : <EyeOff size={16} />}
                {isDraft ? "Publier carte" : "Privé"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
