import { Handshake, MessagesSquare, Rocket } from "lucide-react";

const TABS = [
  { id: "discussions", label: "Discussions", icon: MessagesSquare },
  { id: "cofounder", label: "Co-founder", icon: Handshake },
  { id: "forum-leaderboard", label: "Classement", icon: Rocket },
] as const;

type ForumSubNavProps = {
  active: (typeof TABS)[number]["id"];
  onNavigate: (view: string) => void;
};

export function ForumSubNav({ active, onNavigate }: ForumSubNavProps) {
  return (
    <nav className="forum-subnav" aria-label="Sections forum">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            className={active === tab.id ? "is-active" : ""}
            aria-current={active === tab.id ? "page" : undefined}
            onClick={() => onNavigate(tab.id)}
          >
            <Icon size={16} strokeWidth={1.75} />
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
