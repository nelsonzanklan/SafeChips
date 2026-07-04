import type { ReactNode } from "react";
import { ForumSubNav } from "@/features/forum/components/ForumSubNav";

type ForumPageShellProps = {
  activeTab: "discussions" | "cofounder" | "forum-leaderboard";
  navigate: (view: string) => void;
  stats?: { posts: number; replies: number; members: number };
  title: string;
  lead: string;
  children: ReactNode;
};

export function ForumPageShell({ activeTab, navigate, stats, title, lead, children }: ForumPageShellProps) {
  return (
    <div className="forum-page">
      <header className="forum-hero">
        <div className="forum-hero-copy">
          <p className="forum-hero-eyebrow">Communauté SafeChips</p>
          <h1>{title}</h1>
          <p className="forum-hero-lead">{lead}</p>
        </div>
        {stats ? (
          <div className="forum-hero-stats">
            <div className="forum-stat">
              <strong>{stats.posts}</strong>
              <span>discussions</span>
            </div>
            <div className="forum-stat">
              <strong>{stats.replies}</strong>
              <span>réponses</span>
            </div>
            <div className="forum-stat">
              <strong>{stats.members}</strong>
              <span>membres</span>
            </div>
          </div>
        ) : null}
      </header>

      <ForumSubNav active={activeTab} onNavigate={navigate} />

      <div className="forum-page-body">{children}</div>
    </div>
  );
}
