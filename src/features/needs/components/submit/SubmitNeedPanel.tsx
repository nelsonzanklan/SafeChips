import type { ReactNode } from "react";
import { SubmitMediaUpload } from "@/features/ideas/components/submit/SubmitIdeaMediaUpload";
import type { NeedSubmitDraft } from "@/features/needs/lib/needSubmitDraft";
import { NEED_SUBMIT_TABS } from "@/features/needs/lib/needSubmitTabs";
import type { NeedSubmitTabId } from "@/features/needs/lib/needSubmitTabs";

type SubmitNeedPanelProps = {
  activeTab: NeedSubmitTabId;
  draft: NeedSubmitDraft;
  onChange: (patch: Partial<NeedSubmitDraft>) => void;
};

function Field({
  label,
  hint,
  children,
  full,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`submit-field ${full ? "is-full" : ""}`}>
      <span className="submit-field-label">{label}</span>
      {hint ? <span className="submit-field-hint">{hint}</span> : null}
      {children}
    </label>
  );
}

export function SubmitNeedPanel({ activeTab, draft, onChange }: SubmitNeedPanelProps) {
  const tabMeta = NEED_SUBMIT_TABS.find((t) => t.id === activeTab);
  const set = (patch: Partial<NeedSubmitDraft>) => onChange(patch);

  return (
    <div className="submit-idea-panel">
      {tabMeta ? <p className="submit-idea-panel-lead">{tabMeta.hint}</p> : null}

      {activeTab === "essence" && (
        <div className="submit-field-stack">
          <div className="submit-field-row">
            <Field label="Titre" hint="Court et explicite">
              <input
                value={draft.title}
                onChange={(e) => set({ title: e.target.value })}
                maxLength={90}
                placeholder="Automatiser le suivi fournisseurs"
                required
                autoFocus
              />
            </Field>
            <Field label="Catégorie">
              <input
                value={draft.category}
                onChange={(e) => set({ category: e.target.value })}
                maxLength={40}
                placeholder="Ops, Commerce…"
              />
            </Field>
          </div>
          <Field label="Besoin brut" hint="Ce que tu ressens, sans filtre — requis" full>
            <textarea
              className="is-grow"
              value={draft.raw_need}
              onChange={(e) => set({ raw_need: e.target.value })}
              rows={4}
              placeholder="Je perds trop de temps à relancer les fournisseurs chaque semaine…"
              required
            />
          </Field>
          <SubmitMediaUpload
            images={draft.images}
            onImagesChange={(images) => onChange({ images })}
            compact
          />
        </div>
      )}

      {activeTab === "context" && (
        <div className="submit-field-stack">
          <Field label="Contexte" hint="Qui, où, quand — requis" full>
            <textarea
              value={draft.context}
              onChange={(e) => set({ context: e.target.value })}
              rows={3}
              placeholder="PM supply chez une PME, 12 fournisseurs, équipe achats de 3…"
              required
              autoFocus
            />
          </Field>
          <Field label="Déjà essayé" hint="Solutions testées et limites" full>
            <textarea
              value={draft.tried}
              onChange={(e) => set({ tried: e.target.value })}
              rows={3}
              placeholder="Tableur partagé + relances mail manuelles — pas de vue consolidée"
            />
          </Field>
        </div>
      )}

      {activeTab === "refine" && (
        <div className="submit-field-stack">
          <Field label="Besoin affiné" hint="Formulation clarifiée — requis pour publier" full>
            <textarea
              value={draft.refined}
              onChange={(e) => set({ refined: e.target.value })}
              rows={3}
              placeholder="Centraliser statuts commandes et alertes retard sans outil lourd"
              autoFocus
            />
          </Field>
          <Field label="Contraintes" hint="Budget, délai, technique" full>
            <textarea
              value={draft.constraints}
              onChange={(e) => set({ constraints: e.target.value })}
              rows={2}
              placeholder="Budget < 200€/mois, déploiement < 2 semaines, pas d'ERP"
            />
          </Field>
          <Field label="Budget indicatif" full>
            <input
              value={draft.price_hint}
              onChange={(e) => set({ price_hint: e.target.value })}
              placeholder="50–150 €/mois"
            />
          </Field>
        </div>
      )}

      {activeTab === "outcome" && (
        <div className="submit-field-stack">
          <Field label="Résultat attendu" full>
            <textarea
              value={draft.outcome}
              onChange={(e) => set({ outcome: e.target.value })}
              rows={3}
              placeholder="Vue unique des retards + relance auto aux bons contacts"
              autoFocus
            />
          </Field>
          <Field label="Pistes de solution" hint="Directions possibles, pas le produit final" full>
            <textarea
              value={draft.solution_hints}
              onChange={(e) => set({ solution_hints: e.target.value })}
              rows={2}
              placeholder="Dashboard léger + intégration email/Slack"
            />
          </Field>
          <Field label="Critères de succès" full>
            <textarea
              value={draft.criteria}
              onChange={(e) => set({ criteria: e.target.value })}
              rows={2}
              placeholder="0 retard non traité > 48h, 2h/semaine gagnées"
            />
          </Field>
        </div>
      )}

      {activeTab === "help" && (
        <div className="submit-field-stack">
          <Field label="Aide recherchée" hint="Interviews, prototypes, intros…" full>
            <textarea
              className="is-grow"
              value={draft.help}
              onChange={(e) => set({ help: e.target.value })}
              rows={3}
              placeholder="5 responsables achats pour interview, builders no-code, retours pricing"
              autoFocus
            />
          </Field>
        </div>
      )}
    </div>
  );
}
