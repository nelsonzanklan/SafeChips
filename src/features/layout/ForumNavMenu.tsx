import { ChevronRight, MessagesSquare } from "lucide-react";
import { FORUM_MENU } from "@/shared/lib/constants/navigation";

export function ForumNavMenu({ view, forumActive, navigate }) {
  return (
    <div className={`nav-forum-menu ${forumActive ? "is-active" : ""}`}>
      <button className="nav-forum-trigger" type="button" aria-haspopup="true" aria-expanded={forumActive}>
        <MessagesSquare size={20} strokeWidth={1.75} />
        <span>Forum</span>
        <ChevronRight size={13} className="nav-forum-chevron" aria-hidden="true" />
      </button>
      <div className="nav-forum-panel" role="menu" aria-label="Menu Forum">
        {FORUM_MENU.map((item) => {
          const ItemIcon = item.icon;
          return (
            <button
              className={`nav-forum-option ${view === item.id ? "is-current" : ""}`}
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => navigate(item.id)}
            >
              <span className={`nav-forum-option-icon tone-${item.tone}`}>
                <ItemIcon size={20} strokeWidth={1.75} />
              </span>
              <span className="nav-forum-option-text">
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
