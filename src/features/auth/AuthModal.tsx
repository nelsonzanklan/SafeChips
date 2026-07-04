import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Loader2, X } from "lucide-react";

type AuthMode = "signin" | "signup";

type AuthModalProps = {
  mode: AuthMode;
  accountExists: boolean;
  onClose: () => void;
  onSubmit: (
    mode: AuthMode,
    credentials: { email: string; password: string; name?: string },
  ) => Promise<{ ok: boolean; error?: string }>;
};

export function AuthModal({ mode: initialMode, accountExists, onClose, onSubmit }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);

  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const result = await onSubmit(mode, {
      email: email.trim(),
      password,
      name: name.trim(),
    });
    setSubmitting(false);
    if (!result.ok) setError(result.error ?? "Une erreur est survenue");
  }

  function switchMode(next: AuthMode) {
    setMode(next);
    setError(null);
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        className="modal auth-modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <p className="eyebrow">SafeChips</p>
            <h2>{isSignup ? "Créer un compte" : "Se connecter"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </header>

        {isSignup && (
          <ul className="auth-benefits">
            <li>Ultraplan : verdict GO / PIVOT / KILL avec preuves web</li>
            <li>100 % privé — aucune publication requise</li>
            <li>Adapté à ton marché (France, Afrique, mobile money…)</li>
            <li>Idées alternatives si la tienne ne tient pas</li>
          </ul>
        )}

        <form className="form-grid single" onSubmit={handleSubmit}>
          {isSignup && (
            <label>
              Nom
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ton nom"
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="vous@exemple.com"
              autoComplete="email"
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete={isSignup ? "new-password" : "current-password"}
            />
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <footer className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose} disabled={submitting}>
              Annuler
            </button>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? (
                <Loader2 size={16} className="spin" />
              ) : isSignup ? (
                "S'inscrire — gratuit"
              ) : (
                "Se connecter"
              )}
            </button>
          </footer>
        </form>

        <p className="auth-switch">
          {isSignup ? (
            <>
              Déjà un compte ?{" "}
              <button type="button" onClick={() => switchMode("signin")}>
                Se connecter
              </button>
            </>
          ) : (
            <>
              {accountExists ? "Pas encore de compte ?" : "Première visite ?"}{" "}
              <button type="button" onClick={() => switchMode("signup")}>
                Créer un compte
              </button>
            </>
          )}
        </p>
      </section>
    </div>
  );
}
