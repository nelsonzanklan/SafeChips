import { Bot, CheckCircle2, Lock, Sparkles, XCircle } from "lucide-react";
import {
  PRODUCT_LOOP,
  PRODUCT_PITCH_SHORT,
  PRODUCT_TAGLINE,
  PRODUCT_VS_CHATGPT,
} from "@/shared/lib/constants/product";

type HomeStartProps = {
  isAuthenticated: boolean;
  requireAuth: (mode?: "signin" | "signup") => boolean;
  onStartIdea: () => void;
  onOpenAiLab: () => void;
};

export function HomeStart({
  isAuthenticated,
  requireAuth,
  onStartIdea,
  onOpenAiLab,
}: HomeStartProps) {
  function handleStart() {
    if (!requireAuth("signup")) return;
    onStartIdea();
  }

  function handleAi() {
    if (!requireAuth("signup")) return;
    onOpenAiLab();
  }

  return (
    <div className="home-start">
      <section className="home-start-hero">
        <span className="home-start-badge">
          <Lock size={14} />
          100 % privé · Aucune publication requise
        </span>
        <h1>{PRODUCT_TAGLINE}</h1>
        <p className="home-start-lead">{PRODUCT_PITCH_SHORT}</p>

        <div className="home-start-cta">
          <button type="button" className="primary-button home-start-cta-primary" onClick={handleStart}>
            <Sparkles size={18} />
            Déposer mon idée
          </button>
          <button type="button" className="secondary-button" onClick={handleAi}>
            <Bot size={18} />
            Ouvrir l&apos;AI Lab
          </button>
        </div>

        {!isAuthenticated ? (
          <p className="home-start-guest-hint">
            Gratuit · Ton idée ne quitte jamais ton espace sans ton accord
          </p>
        ) : null}
      </section>

      <section className="home-start-loop" aria-label="Comment ça marche">
        <h2>En 3 étapes, une décision — pas un chat de plus</h2>
        <div className="home-start-steps">
          {PRODUCT_LOOP.map((step) => (
            <article key={step.step} className="home-start-step">
              <span className="home-start-step-num">{step.step}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-start-compare">
        <h2>Pourquoi pas ChatGPT seul ?</h2>
        <div className="home-start-compare-grid">
          {PRODUCT_VS_CHATGPT.map((row) => (
            <div key={row.them} className="home-start-compare-row">
              <span className="home-start-compare-bad">
                <XCircle size={14} />
                {row.them}
              </span>
              <span className="home-start-compare-good">
                <CheckCircle2 size={14} />
                {row.us}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="home-start-ultraplan-note">
        <p>
          <strong>L&apos;Ultraplan</strong> clôt la phase d&apos;exploration : verdict, preuves manquantes,
          pivots concrets, et si ton idée ne tient pas — d&apos;autres idées mieux calibrées sur tes forces
          et ton marché. La communauté SafeChips reste optionnelle, plus tard, si tu veux tester la demande
          en public — ce n&apos;est pas le cœur du produit.
        </p>
      </section>
    </div>
  );
}
