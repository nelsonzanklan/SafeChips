import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { User } from "@/shared/types";
import type { ProfileUpdatePayload } from "@/shared/api/endpoints/account";

type Result = { ok: boolean; error?: string };

type SettingsPageProps = {
  user: User;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<Result>;
  changePassword: (current: string, next: string) => Promise<Result>;
  deleteAccount: () => Promise<Result>;
  onBack: () => void;
};

export function SettingsPage({ user, updateProfile, changePassword, deleteAccount, onBack }: SettingsPageProps) {
  const [profile, setProfile] = useState({
    name: user.name ?? "",
    handle: user.handle ?? "",
    headline: user.headline ?? "",
    bio: user.bio ?? "",
    location: user.location ?? "",
    website: user.website ?? "",
  });
  const [profileState, setProfileState] = useState<{ saving: boolean; error: string | null; ok: boolean }>(
    { saving: false, error: null, ok: false },
  );

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwState, setPwState] = useState<{ saving: boolean; error: string | null; ok: boolean }>(
    { saving: false, error: null, ok: false },
  );

  const [confirmDelete, setConfirmDelete] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function onSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (profileState.saving) return;
    setProfileState({ saving: true, error: null, ok: false });
    const result = await updateProfile(profile);
    setProfileState({ saving: false, error: result.ok ? null : result.error ?? "Erreur", ok: result.ok });
  }

  async function onChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pwState.saving) return;
    if (pw.next !== pw.confirm) {
      setPwState({ saving: false, error: "Les mots de passe ne correspondent pas", ok: false });
      return;
    }
    setPwState({ saving: true, error: null, ok: false });
    const result = await changePassword(pw.current, pw.next);
    setPwState({ saving: false, error: result.ok ? null : result.error ?? "Erreur", ok: result.ok });
    if (result.ok) setPw({ current: "", next: "", confirm: "" });
  }

  async function onDelete() {
    if (deleting) return;
    setDeleteError(null);
    setDeleting(true);
    const result = await deleteAccount();
    setDeleting(false);
    if (!result.ok) setDeleteError(result.error ?? "Erreur");
  }

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button className="icon-button" type="button" onClick={onBack} aria-label="Retour">
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="eyebrow">Compte</p>
          <h1>Réglages</h1>
        </div>
      </header>

      <section className="detail-card settings-card">
        <h2>Profil public</h2>
        <p className="settings-hint">Ces informations sont visibles par la communauté.</p>
        <form className="form-grid single" onSubmit={onSaveProfile}>
          <label>
            Nom
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              placeholder="Ton nom"
              required
            />
          </label>
          <label>
            Pseudo
            <input
              type="text"
              value={profile.handle}
              onChange={(e) => setProfile((p) => ({ ...p, handle: e.target.value }))}
              placeholder="pseudo"
            />
          </label>
          <label>
            Titre
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))}
              placeholder="Founder, builder, designer…"
            />
          </label>
          <label>
            Bio
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Quelques mots sur toi"
            />
          </label>
          <div className="settings-row">
            <label>
              Localisation
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                placeholder="Paris"
              />
            </label>
            <label>
              Site / lien
              <input
                type="text"
                value={profile.website}
                onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))}
                placeholder="tonsite.com"
              />
            </label>
          </div>
          {profileState.error && <p className="auth-error" role="alert">{profileState.error}</p>}
          {profileState.ok && <p className="settings-success">Profil enregistré.</p>}
          <div className="settings-actions">
            <button className="primary-button" type="submit" disabled={profileState.saving}>
              {profileState.saving ? <Loader2 size={16} className="spin" /> : "Enregistrer"}
            </button>
          </div>
        </form>
      </section>

      <section className="detail-card settings-card">
        <h2>Mot de passe</h2>
        <p className="settings-hint">
          Email de connexion : <strong>{user.email || "—"}</strong>
        </p>
        <form className="form-grid single" onSubmit={onChangePassword}>
          <label>
            Mot de passe actuel
            <input
              type="password"
              value={pw.current}
              onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
              autoComplete="current-password"
            />
          </label>
          <div className="settings-row">
            <label>
              Nouveau mot de passe
              <input
                type="password"
                minLength={6}
                value={pw.next}
                onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
                autoComplete="new-password"
                required
              />
            </label>
            <label>
              Confirmer
              <input
                type="password"
                minLength={6}
                value={pw.confirm}
                onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
                autoComplete="new-password"
                required
              />
            </label>
          </div>
          {pwState.error && <p className="auth-error" role="alert">{pwState.error}</p>}
          {pwState.ok && <p className="settings-success">Mot de passe mis à jour.</p>}
          <div className="settings-actions">
            <button className="secondary-button" type="submit" disabled={pwState.saving}>
              {pwState.saving ? <Loader2 size={16} className="spin" /> : "Changer le mot de passe"}
            </button>
          </div>
        </form>
      </section>

      <section className="detail-card settings-card settings-danger">
        <h2>Supprimer le compte</h2>
        <p className="settings-hint">
          Action définitive : ton compte, tes idées, besoins, posts et messages seront supprimés.
          Tape <strong>SUPPRIMER</strong> pour confirmer.
        </p>
        <div className="form-grid single">
          <input
            type="text"
            value={confirmDelete}
            onChange={(e) => setConfirmDelete(e.target.value)}
            placeholder="SUPPRIMER"
            aria-label="Confirmer la suppression"
          />
          {deleteError && <p className="auth-error" role="alert">{deleteError}</p>}
          <div className="settings-actions">
            <button
              className="danger-button"
              type="button"
              onClick={onDelete}
              disabled={deleting || confirmDelete !== "SUPPRIMER"}
            >
              {deleting ? <Loader2 size={16} className="spin" /> : "Supprimer définitivement"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
