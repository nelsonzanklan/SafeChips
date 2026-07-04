import { useMemo, useState } from "react";
import { ChevronRight, FolderKanban, MessageSquare, Plus, Search, X } from "lucide-react";
import { AI_COFUNDER_PHASES } from "@/features/ai/lib/aiPhases";
import type { AiProject } from "@/shared/types";
import { timeAgo } from "@/shared/lib/utils";

type AiProjectDrawerProps = {
  open: boolean;
  projects: AiProject[];
  activeProjectId: number | null;
  activeChatId: number | null;
  onClose: () => void;
  onSelectProject: (projectId: number) => void;
  onSelectChat: (chatId: number) => void;
  onCreateProject: () => void;
  onCreateChat: (projectId: number) => void;
};

function phaseLabel(phaseId?: string) {
  return AI_COFUNDER_PHASES.find((p) => p.id === phaseId)?.label ?? "Contexte";
}

export function AiProjectDrawer({
  open,
  projects,
  activeProjectId,
  activeChatId,
  onClose,
  onSelectProject,
  onSelectChat,
  onCreateProject,
  onCreateChat,
}: AiProjectDrawerProps) {
  const [query, setQuery] = useState("");
  const [focusedProjectId, setFocusedProjectId] = useState<number | null>(activeProjectId);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    if (!normalizedQuery) return projects;
    return projects.filter((project) => {
      const inProject = project.title.toLowerCase().includes(normalizedQuery);
      const inChat = project.chats.some((chat) => chat.title.toLowerCase().includes(normalizedQuery));
      return inProject || inChat;
    });
  }, [projects, normalizedQuery]);

  const focusedProject =
    filteredProjects.find((p) => p.id === (focusedProjectId ?? activeProjectId)) ?? filteredProjects[0] ?? null;

  if (!open) return null;

  return (
    <div className="acf-drawer-backdrop" onClick={onClose} role="presentation">
      <aside className="acf-drawer" onClick={(e) => e.stopPropagation()} aria-label="Workspace IA">
        <header className="acf-drawer-head">
          <div>
            <strong>Workspace IA</strong>
            <p>Projets liés à tes idées SafeChips</p>
          </div>
          <button type="button" className="acf-icon-btn" onClick={onClose} aria-label="Fermer">
            <X size={16} />
          </button>
        </header>

        <label className="acf-drawer-search">
          <Search size={14} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un projet ou une conversation…"
          />
        </label>

        <div className="acf-drawer-body">
          <section className="acf-drawer-pane acf-drawer-pane--projects">
            <div className="acf-drawer-pane-head">
              <FolderKanban size={14} />
              <span>Projets</span>
              <small>{filteredProjects.length}</small>
            </div>
            <ul className="acf-drawer-project-list">
              {filteredProjects.map((project) => {
                const isActive = project.id === activeProjectId;
                const isFocused = project.id === focusedProject?.id;
                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      className={`acf-drawer-project-item ${isActive ? "is-active" : ""} ${isFocused ? "is-focused" : ""}`}
                      onClick={() => {
                        setFocusedProjectId(project.id);
                        onSelectProject(project.id);
                      }}
                    >
                      <span className="acf-drawer-project-item-main">
                        <strong>{project.title}</strong>
                        <span className="acf-drawer-phase">{phaseLabel(project.phase)}</span>
                      </span>
                      <span className="acf-drawer-project-meta">
                        <small>{project.chats.length} conv.</small>
                        <ChevronRight size={14} />
                      </span>
                    </button>
                  </li>
                );
              })}
              {filteredProjects.length === 0 ? (
                <li className="acf-drawer-empty">Aucun projet ne correspond à ta recherche.</li>
              ) : null}
            </ul>
          </section>

          <section className="acf-drawer-pane acf-drawer-pane--chats">
            {focusedProject ? (
              <>
                <div className="acf-drawer-pane-head">
                  <MessageSquare size={14} />
                  <span>Conversations</span>
                  <small>{focusedProject.title}</small>
                </div>
                <ul className="acf-drawer-chat-list">
                  {focusedProject.chats
                    .filter(
                      (chat) =>
                        !normalizedQuery || chat.title.toLowerCase().includes(normalizedQuery),
                    )
                    .map((chat) => {
                      const preview =
                        chat.messages?.find((m) => m.role === "assistant" && m.body)?.body ?? "";
                      return (
                        <li key={chat.id}>
                          <button
                            type="button"
                            className={`acf-drawer-chat-item ${activeChatId === chat.id ? "is-active" : ""}`}
                            onClick={() => onSelectChat(chat.id)}
                          >
                            <strong>{chat.title}</strong>
                            {preview ? <p>{preview}</p> : null}
                            {chat.updated_at ? <small>{timeAgo(chat.updated_at)}</small> : null}
                          </button>
                        </li>
                      );
                    })}
                </ul>
                <button
                  type="button"
                  className="acf-drawer-inline-action"
                  onClick={() => onCreateChat(focusedProject.id)}
                >
                  <Plus size={14} />
                  Nouvelle conversation
                </button>
              </>
            ) : (
              <div className="acf-drawer-empty-pane">
                <p>Sélectionne un projet pour voir ses conversations.</p>
              </div>
            )}
          </section>
        </div>

        <footer className="acf-drawer-foot">
          <button type="button" className="acf-drawer-new-project" onClick={onCreateProject}>
            <Plus size={14} />
            Nouveau projet
          </button>
        </footer>
      </aside>
    </div>
  );
}
