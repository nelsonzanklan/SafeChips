import { useEffect, useMemo, useRef, useState } from "react";
import { Archive, FolderKanban, MoreHorizontal, PanelLeftClose, Plus, Search, SquarePen, Trash2 } from "lucide-react";
import type { AiProject } from "@/shared/types";

type AiProjectSidebarProps = {
  projects: AiProject[];
  activeProjectId: number;
  activeChatId: number;
  onSelectProject: (projectId: number) => void;
  onSelectChat: (chatId: number) => void;
  onCreateProject: () => void;
  onCreateChat: () => void;
  onCollapse: () => void;
  onArchiveProject: (projectId: number) => void;
  onDeleteProject: (projectId: number) => void;
  onArchiveChat: (chatId: number) => void;
  onDeleteChat: (chatId: number) => void;
};

type MenuId = `project-${number}` | `chat-${number}` | null;

const SHEET_ORDER = [
  "synthesis",
  "probleme",
  "cible",
  "solution",
  "marche",
  "concurrents",
  "pricing",
  "risques",
  "brainstorm",
  "actions",
];

function sortSheets<T extends { category?: string }>(chats: T[]): T[] {
  return [...chats].sort((a, b) => {
    const ai = SHEET_ORDER.indexOf(a.category || "");
    const bi = SHEET_ORDER.indexOf(b.category || "");
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
}

function SidebarItemMenu({
  menuId,
  openMenuId,
  setOpenMenuId,
  onArchive,
  onDelete,
}: {
  menuId: string;
  openMenuId: MenuId;
  setOpenMenuId: (id: MenuId) => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const open = openMenuId === menuId;

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpenMenuId(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, setOpenMenuId]);

  return (
    <div className="acf-sidebar-item-menu" ref={ref}>
      <button
        type="button"
        className="acf-sidebar-item-menu-btn"
        aria-label="Options"
        onClick={(e) => {
          e.stopPropagation();
          setOpenMenuId(open ? null : (menuId as MenuId));
        }}
      >
        <MoreHorizontal size={14} />
      </button>
      {open ? (
        <div className="acf-sidebar-dropdown" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId(null);
              onArchive();
            }}
          >
            <Archive size={14} />
            Archiver
          </button>
          <button
            type="button"
            role="menuitem"
            className="is-danger"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId(null);
              onDelete();
            }}
          >
            <Trash2 size={14} />
            Supprimer
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function AiProjectSidebar({
  projects,
  activeProjectId,
  activeChatId,
  onSelectProject,
  onSelectChat,
  onCreateProject,
  onCreateChat,
  onCollapse,
  onArchiveProject,
  onDeleteProject,
}: AiProjectSidebarProps) {
  const [query, setQuery] = useState("");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<MenuId>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    if (!normalizedQuery) return projects;
    return projects.filter((project) => project.title.toLowerCase().includes(normalizedQuery));
  }, [projects, normalizedQuery]);

  const visibleProjects = showAllProjects ? filteredProjects : filteredProjects.slice(0, 5);

  function confirmDelete(label: string) {
    return window.confirm(`Supprimer « ${label} » ? Cette action est irréversible.`);
  }

  return (
    <aside className="acf-sidebar" aria-label="Navigation AI">
      <div className="acf-sidebar-toolbar">
        <button type="button" className="acf-sidebar-tool" onClick={onCollapse} aria-label="Replier la barre">
          <PanelLeftClose size={18} />
        </button>
        <button type="button" className="acf-sidebar-tool" onClick={onCreateChat} aria-label="Nouvelle conversation">
          <SquarePen size={18} />
        </button>
      </div>

      <label className="acf-sidebar-search">
        <Search size={15} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher" />
      </label>

      <nav className="acf-sidebar-scroll">
        <div className="acf-sidebar-section">
          <p className="acf-sidebar-section-title">
            <FolderKanban size={14} />
            Projets
          </p>
          <ul className="acf-sidebar-menu">
            {visibleProjects.map((project) => {
              const isActiveProject = project.id === activeProjectId;
              const feuilles = sortSheets(project.chats.filter((chat) => chat.category));
              return (
                <li key={project.id} className="acf-sidebar-item acf-sidebar-item--project">
                  <div className="acf-sidebar-project-row">
                    <button
                      type="button"
                      className={`acf-sidebar-link ${isActiveProject ? "is-active" : ""}`}
                      onClick={() => onSelectProject(project.id)}
                    >
                      {project.title}
                    </button>
                    <SidebarItemMenu
                      menuId={`project-${project.id}`}
                      openMenuId={openMenuId}
                      setOpenMenuId={setOpenMenuId}
                      onArchive={() => onArchiveProject(project.id)}
                      onDelete={() => {
                        if (confirmDelete(project.title)) onDeleteProject(project.id);
                      }}
                    />
                  </div>
                  {isActiveProject && feuilles.length ? (
                    <ul className="acf-sidebar-sheets">
                      {feuilles.map((chat) => (
                        <li key={chat.id}>
                          <button
                            type="button"
                            className={`acf-sidebar-sheet ${chat.id === activeChatId ? "is-active" : ""}`}
                            onClick={() => {
                              onSelectProject(project.id);
                              onSelectChat(chat.id);
                            }}
                          >
                            <span className="acf-sidebar-sheet-dot" />
                            {chat.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {filteredProjects.length > 5 ? (
            <button type="button" className="acf-sidebar-more" onClick={() => setShowAllProjects((v) => !v)}>
              {showAllProjects ? "Voir moins" : "Voir plus"}
            </button>
          ) : null}
          <button type="button" className="acf-sidebar-link acf-sidebar-link--action" onClick={onCreateProject}>
            <Plus size={14} />
            Nouveau projet
          </button>
        </div>

      </nav>
    </aside>
  );
}
