import type { CSSProperties } from "react";
import { ArrowRight, Bot, FlaskConical, MessageSquareQuote, ScanSearch, ShieldCheck } from "lucide-react";

type AiReviewLearnPathProps = {
  openAi: () => void;
  commentTotal: number;
};

const STEPS = [
  {
    id: "comprendre",
    icon: ScanSearch,
    title: "Comprendre",
    body: "L'IA lit la fiche idée et mémorise chaque commentaire par section — discussion, validation, aperçu.",
  },
  {
    id: "analyser",
    icon: MessageSquareQuote,
    title: "Analyser",
    body: "5 agents attaquent l'idée : investisseur, client, concurrent, marché, mentor YC. Budget, GTM, horizon 5 ans.",
  },
  {
    id: "valider",
    icon: ShieldCheck,
    title: "Valider",
    body: "Croise le challenge avec les signaux Oui / Non / Je doute. Décide avec des preuves, pas des likes.",
  },
] as const;

export function AiReviewLearnPath({ openAi, commentTotal }: AiReviewLearnPathProps) {
  return (
    <div className="ai-learn-path">
      <div className="ai-learn-path-intro">
        <p className="ai-learn-path-eyebrow">Comment lire cette page</p>
        <h4>Un parcours pour comprendre, analyser et valider — avant de construire</h4>
        <p>
          Pour l&apos;instant tu postes l&apos;idée <strong>en test</strong> : la communauté challenge, tu itères.
          L&apos;<strong>AI Lab</strong> reste ton atelier privé pour peaufiner ; cette page, c&apos;est la réponse
          publique du moteur de challenge.
        </p>
      </div>

      <div className="ai-learn-steps-wrap">
        <div className="ai-learn-steps-rail" aria-hidden="true">
          <span className="ai-learn-steps-rail-fill" />
        </div>
        <ol className="ai-learn-steps">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li className="ai-learn-step" key={step.id} style={{ "--step-index": index } as CSSProperties}>
              <div className="ai-learn-step-icon">
                <Icon size={20} strokeWidth={2.25} aria-hidden="true" />
              </div>
              <div>
                <span className="ai-learn-step-num">0{index + 1}</span>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </div>
            </li>
          );
        })}
        </ol>
      </div>

      <div className="ai-lab-bridge">
        <article className="ai-lab-bridge-card is-lab">
          <div className="ai-lab-bridge-icon">
            <FlaskConical size={22} strokeWidth={2.25} aria-hidden="true" />
          </div>
          <div>
            <strong>AI Lab</strong>
            <p>Atelier privé — peaufine le pitch, relance le challenge, chat multi-agents.</p>
          </div>
          <button className="ai-lab-bridge-btn" type="button" onClick={openAi}>
            Ouvrir
            <ArrowRight size={14} />
          </button>
        </article>

        <div className="ai-lab-bridge-arrow" aria-hidden="true">
          <ArrowRight size={20} />
        </div>

        <article className="ai-lab-bridge-card is-test is-active">
          <div className="ai-lab-bridge-icon">
            <Bot size={22} strokeWidth={2.25} aria-hidden="true" />
          </div>
          <div>
            <strong>Page idée (test)</strong>
            <p>
              Réponse challenger visible — {commentTotal > 0 ? `${commentTotal} commentaire(s) déjà dans la mémoire` : "invite des retours pour enrichir l'analyse"}.
            </p>
          </div>
          <span className="ai-lab-bridge-tag">Tu es ici</span>
        </article>
      </div>
    </div>
  );
}
