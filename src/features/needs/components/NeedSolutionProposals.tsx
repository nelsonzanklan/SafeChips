import type { FormEvent } from "react";
import { Lightbulb, ThumbsDown, ThumbsUp } from "lucide-react";
import { initials } from "@/shared/lib/utils";
import type { NeedSolutionProposal } from "@/shared/types/needSolutions";
import type { User } from "@/shared/types";

type NeedSolutionProposalsProps = {
  proposals: NeedSolutionProposal[];
  user: User;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function NeedSolutionProposals({ proposals, user, onSubmit }: NeedSolutionProposalsProps) {
  return (
    <section className="need-proposals-shell" id="need-proposals">
      <header className="need-proposals-head">
        <div>
          <h4>Propositions de la communauté</h4>
          <p>Approches concrètes pour résoudre le besoin — pas des idées startup, des solutions.</p>
        </div>
      </header>

      {proposals.length > 0 ? (
        <div className="need-proposals-grid">
          {proposals.map((proposal, index) => (
            <article
              key={proposal.id}
              className="need-proposal-card"
              style={{ "--need-proposal-delay": `${index * 40}ms` } as React.CSSProperties}
            >
              <header>
                <span className="need-proposal-avatar" aria-hidden="true">
                  {initials({ name: proposal.author_name, handle: proposal.author_handle })}
                </span>
                <div>
                  <strong>{proposal.title}</strong>
                  <span>
                    {proposal.author_name || "Membre"}
                    {proposal.author_handle ? ` · @${proposal.author_handle}` : ""}
                  </span>
                </div>
                <Lightbulb size={18} aria-hidden="true" />
              </header>
              <p className="need-proposal-approach">{proposal.approach}</p>
              {proposal.pros ? (
                <p className="need-proposal-pro">
                  <ThumbsUp size={14} aria-hidden="true" /> {proposal.pros}
                </p>
              ) : null}
              {proposal.cons ? (
                <p className="need-proposal-con">
                  <ThumbsDown size={14} aria-hidden="true" /> {proposal.cons}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p className="need-proposals-empty">Aucune proposition structurée pour l&apos;instant. Sois le premier à suggérer une approche.</p>
      )}

      <form className="need-proposal-form" onSubmit={onSubmit}>
        <h5>Proposer une solution</h5>
        <label>
          Titre de l&apos;approche
          <input name="title" required minLength={4} maxLength={120} placeholder="Ex. Workflow no-code + Airtable pour commerces locaux" />
        </label>
        <label>
          Description de la solution
          <textarea name="approach" required minLength={12} rows={3} placeholder="Comment ça résout le besoin, en quoi c'est réaliste…" />
        </label>
        <div className="need-proposal-form-row">
          <label>
            Points forts
            <input name="pros" maxLength={160} placeholder="Rapide, peu cher…" />
          </label>
          <label>
            Limites / risques
            <input name="cons" maxLength={160} placeholder="Ne scale pas, manuel…" />
          </label>
        </div>
        <button type="submit" className="primary-button">
          Publier la proposition
        </button>
        <p className="need-proposal-form-note">Connecté en tant que {user.name}</p>
      </form>
    </section>
  );
}
