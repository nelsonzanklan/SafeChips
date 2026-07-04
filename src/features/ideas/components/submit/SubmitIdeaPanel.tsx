import type { ReactNode } from "react";
import { Plus, Trash2, UserPlus } from "lucide-react";
import { SubmitIdeaMediaUpload } from "@/features/ideas/components/submit/SubmitIdeaMediaUpload";
import type { OverviewSubTabId } from "@/features/ideas/lib/overviewSubTabs";
import {
  collectDraftPersonas,
  emptyPersona,
  type IdeaSubmitDraft,
  type PersonaDraft,
} from "@/features/ideas/lib/ideaSubmitDraft";
import { SUBMIT_IDEA_TABS } from "@/features/ideas/lib/ideaSubmitTabs";

type SubmitIdeaPanelProps = {
  activeTab: OverviewSubTabId;
  draft: IdeaSubmitDraft;
  onChange: (patch: Partial<IdeaSubmitDraft>) => void;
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

export function SubmitIdeaPanel({ activeTab, draft, onChange }: SubmitIdeaPanelProps) {
  const tabMeta = SUBMIT_IDEA_TABS.find((t) => t.id === activeTab);
  const set = (patch: Partial<IdeaSubmitDraft>) => onChange(patch);

  const personas = draft.personas?.length ? draft.personas : collectDraftPersonas(draft);

  const syncLegacyPersona = (list: PersonaDraft[]): Partial<IdeaSubmitDraft> => {
    const first = list[0];
    return {
      personas: list,
      persona_name: first?.name ?? "",
      persona_role: first?.role ?? "",
      persona_pain: first?.pain ?? "",
      persona_quote: first?.quote ?? "",
    };
  };

  const updatePersona = (index: number, patch: Partial<PersonaDraft>) => {
    const list = personas.map((persona, i) => (i === index ? { ...persona, ...patch } : persona));
    set(syncLegacyPersona(list));
  };

  const addPersona = () => set(syncLegacyPersona([...personas, emptyPersona()]));

  const removePersona = (index: number) => {
    const list = personas.filter((_, i) => i !== index);
    set(syncLegacyPersona(list));
  };

  return (
    <div className="submit-idea-panel">
      {tabMeta ? <p className="submit-idea-panel-lead">{tabMeta.hint}</p> : null}

      {activeTab === "pitch" && (
        <div className="submit-field-stack">
          <div className="submit-field-row">
            <Field label="Titre" hint="Court et mémorable">
              <input
                value={draft.title}
                onChange={(e) => set({ title: e.target.value })}
                maxLength={90}
                placeholder="Dependency Radar"
                required
                autoFocus
              />
            </Field>
            <Field label="Catégorie">
              <input
                value={draft.category}
                onChange={(e) => set({ category: e.target.value })}
                maxLength={40}
                placeholder="Developer Tools"
              />
            </Field>
          </div>
          <Field label="Pitch" hint="Une phrase — visible en tête de fiche" full>
            <textarea
              value={draft.pitch || draft.summary}
              onChange={(e) => set({ pitch: e.target.value, summary: e.target.value })}
              maxLength={220}
              rows={2}
              placeholder="Sais quels packages npm vont casser ton build avant la CI…"
              required
            />
          </Field>
          <Field label="Vision" hint="Optionnel — horizon 3–5 ans" full>
            <textarea
              value={draft.vision}
              onChange={(e) => set({ vision: e.target.value })}
              maxLength={400}
              rows={2}
              placeholder="Devenir le standard pour…"
            />
          </Field>
          <SubmitIdeaMediaUpload draft={draft} onChange={onChange} compact />
        </div>
      )}

      {activeTab === "description" && (
        <div className="submit-field-stack">
          <Field label="Description" hint="Contexte, promesse, pourquoi maintenant" full>
            <textarea
              className="is-grow"
              value={draft.description}
              onChange={(e) => set({ description: e.target.value })}
              rows={5}
              placeholder="Qui souffre, comment ils font aujourd'hui, pourquoi ton approche est crédible maintenant…"
              autoFocus
            />
          </Field>
        </div>
      )}

      {activeTab === "problem" && (
        <div className="submit-field-stack">
          <Field label="Problème" hint="Douleur réelle — requis pour publier" full>
            <textarea
              value={draft.problem}
              onChange={(e) => set({ problem: e.target.value })}
              rows={3}
              placeholder="Les équipes découvrent les breaking changes en CI, quand c'est trop tard…"
              required
              autoFocus
            />
          </Field>
          <Field label="Audience cible (ICP)" hint="Requis pour publier" full>
            <input
              value={draft.target}
              onChange={(e) => set({ target: e.target.value })}
              maxLength={120}
              placeholder="Tech leads frontend, équipes 5–30 devs…"
              required
            />
          </Field>
          <Field label="Besoin marché" full>
            <textarea
              value={draft.need}
              onChange={(e) => set({ need: e.target.value })}
              rows={2}
              placeholder="Savoir quoi mettre à jour cette semaine et pourquoi"
            />
          </Field>
          <Field label="Hypothèse à valider" full>
            <input
              value={draft.hypothesis}
              onChange={(e) => set({ hypothesis: e.target.value })}
              maxLength={300}
              placeholder="12€/dev/mois si le digest fait gagner 1h/semaine"
            />
          </Field>
          <div className="submit-personas">
            <div className="submit-personas-head">
              <span className="submit-field-label">Personas</span>
              <span className="submit-field-hint">Ajoute chaque profil cible avec sa douleur propre</span>
            </div>

            {personas.length === 0 ? (
              <p className="submit-personas-empty">Aucun persona pour l&apos;instant. Ajoute le premier profil cible.</p>
            ) : (
              personas.map((persona, index) => (
                <div className="submit-persona-card" key={index}>
                  <div className="submit-persona-card-head">
                    <span className="submit-persona-card-index">Persona {index + 1}</span>
                    <button
                      type="button"
                      className="submit-persona-remove"
                      onClick={() => removePersona(index)}
                      aria-label={`Supprimer le persona ${index + 1}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="submit-field-row">
                    <Field label="Prénom">
                      <input
                        value={persona.name}
                        onChange={(e) => updatePersona(index, { name: e.target.value })}
                        placeholder="Samir"
                      />
                    </Field>
                    <Field label="Rôle">
                      <input
                        value={persona.role}
                        onChange={(e) => updatePersona(index, { role: e.target.value })}
                        placeholder="Tech lead"
                      />
                    </Field>
                  </div>
                  <Field label="Douleur" full>
                    <textarea
                      value={persona.pain}
                      onChange={(e) => updatePersona(index, { pain: e.target.value })}
                      rows={2}
                      placeholder="Perd 2h/semaine à trier les PR Dependabot"
                    />
                  </Field>
                  <Field label="Citation (optionnel)" full>
                    <input
                      value={persona.quote}
                      onChange={(e) => updatePersona(index, { quote: e.target.value })}
                      placeholder="« Je découvre les bugs trop tard »"
                    />
                  </Field>
                </div>
              ))
            )}

            <button type="button" className="submit-persona-add" onClick={addPersona}>
              {personas.length === 0 ? <UserPlus size={15} /> : <Plus size={15} />}
              Ajouter un persona
            </button>
          </div>
        </div>
      )}

      {activeTab === "solution" && (
        <div className="submit-field-stack">
          <Field label="Solution V1" hint="Comment tu résous le problème" full>
            <textarea
              value={draft.solution}
              onChange={(e) => set({ solution: e.target.value })}
              rows={4}
              placeholder="Scan lockfile → scoring risque → résumé changelog → plan migration"
              autoFocus
            />
          </Field>
          <Field label="Différenciation" full>
            <textarea
              value={draft.differentiation}
              onChange={(e) => set({ differentiation: e.target.value })}
              rows={2}
              placeholder="Priorisation risque métier vs alertes brutes Dependabot"
            />
          </Field>
        </div>
      )}

      {activeTab === "product" && (
        <div className="submit-field-stack">
          <Field label="Produit" hint="Interfaces, livrables, outputs" full>
            <textarea
              className="is-grow"
              value={draft.product}
              onChange={(e) => set({ product: e.target.value })}
              rows={4}
              placeholder="GitHub App + dashboard + alertes Slack + rapport hebdo"
              autoFocus
            />
          </Field>
        </div>
      )}

      {activeTab === "features" && (
        <div className="submit-field-stack">
          <Field label="Fonctionnalités V1" hint="Une ligne par feature : Titre | Détail | P0" full>
            <textarea
              className="mono is-grow"
              value={draft.features_text}
              onChange={(e) => set({ features_text: e.target.value })}
              rows={5}
              placeholder={`GitHub App | Connexion 2 clics | P0\nScoring risque | CVE + breaking | P0`}
              autoFocus
            />
          </Field>
        </div>
      )}

      {activeTab === "pricing" && (
        <div className="submit-field-stack">
          <div className="submit-field-row">
            <Field label="Modèle">
              <input
                value={draft.pricing_model}
                onChange={(e) => set({ pricing_model: e.target.value })}
                placeholder="SaaS par abonnement"
              />
            </Field>
            <Field label="Fourchette de prix">
              <input
                value={draft.pricing_range}
                onChange={(e) => set({ pricing_range: e.target.value, price_hint: e.target.value })}
                placeholder="19 EUR/mois"
              />
            </Field>
          </div>
          <Field label="Notes pricing" full>
            <textarea
              value={draft.pricing_notes}
              onChange={(e) => set({ pricing_notes: e.target.value })}
              rows={2}
              placeholder="Gratuit : 1 repo. Pro : illimité + SSO."
            />
          </Field>
          <Field label="Plan de validation" full>
            <textarea
              value={draft.validation_plan}
              onChange={(e) => set({ validation_plan: e.target.value })}
              rows={2}
              placeholder="5 équipes pilotes 2 semaines, mesure temps gagné + NPS"
            />
          </Field>
          <Field label="Métriques de succès" hint="Séparées par des virgules" full>
            <input
              value={draft.validation_metrics}
              onChange={(e) => set({ validation_metrics: e.target.value })}
              placeholder="5 pilotes, 3h/semaine économisées, 8 intentions pay"
            />
          </Field>
        </div>
      )}

      {activeTab === "roadmap" && (
        <div className="submit-field-stack">
          <Field label="Roadmap" hint="Phase | Objectif | Semaines" full>
            <textarea
              className="mono is-grow"
              value={draft.roadmap_text}
              onChange={(e) => set({ roadmap_text: e.target.value })}
              rows={5}
              placeholder={`S0 — Interviews | 10 tech leads | Sem. 1–2\nS1 — MVP | GitHub App + scoring | Sem. 3–6`}
              autoFocus
            />
          </Field>
        </div>
      )}

      {activeTab === "risks" && (
        <div className="submit-field-stack">
          <Field label="Risques" hint="Un risque par ligne" full>
            <textarea
              className="is-grow"
              value={draft.risks_text}
              onChange={(e) => set({ risks_text: e.target.value })}
              rows={4}
              placeholder={"GitHub/Dependabot copie la feature\nAdoption lente sans champion interne"}
              autoFocus
            />
          </Field>
        </div>
      )}

      {activeTab === "looking" && (
        <div className="submit-field-stack">
          <Field label="Ce qu'on cherche" hint="Beta testeurs, co-builders, intros…" full>
            <textarea
              className="is-grow"
              value={draft.looking_for}
              onChange={(e) => set({ looking_for: e.target.value })}
              rows={3}
              placeholder="Beta testeurs tech leads, feedback pricing, builders intégrations GitHub"
              autoFocus
            />
          </Field>
        </div>
      )}
    </div>
  );
}
