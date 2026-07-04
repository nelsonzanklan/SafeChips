export type AppView =
  | "home"
  | "projects"
  | "needs"
  | "project"
  | "need-detail"
  | "submit-idea"
  | "submit-need"
  | "discussions"
  | "forum-thread"
  | "cofounder"
  | "forum-leaderboard"
  | "trending"
  | "network"
  | "inbox"
  | "notifications"
  | "profile"
  | "settings"
  | "my-ideas"
  | "my-needs"
  | "ai";

const VIEW_TO_PATH: Record<AppView, string> = {
  home: "/",
  projects: "/ideas",
  needs: "/needs",
  project: "/ideas/detail",
  "submit-idea": "/ideas/submit",
  "submit-need": "/needs/submit",
  "need-detail": "/needs/detail",
  discussions: "/forum/discussions",
  "forum-thread": "/forum/discussions/detail",
  cofounder: "/forum/cofounder",
  "forum-leaderboard": "/forum/leaderboard",
  trending: "/trending",
  network: "/network",
  inbox: "/inbox",
  notifications: "/notifications",
  profile: "/profile",
  settings: "/settings",
  "my-ideas": "/my/ideas",
  "my-needs": "/my/needs",
  ai: "/ai",
};

export function pathFromView(
  view: string,
  itemId?: number,
  kind?: "idea" | "need",
  postId?: number,
): string {
  if (view === "project" && itemId) return `/ideas/${itemId}`;
  if (view === "need-detail" && itemId) return `/needs/${itemId}`;
  if (view === "project" && itemId && kind === "need") return `/needs/${itemId}`;
  if (view === "forum-thread" && postId) return `/forum/discussions/${postId}`;
  return VIEW_TO_PATH[view as AppView] || "/";
}

export function viewFromPath(pathname: string): AppView {
  if (pathname === "/") return "home";
  if (pathname === "/ideas") return "projects";
  if (pathname === "/ideas/submit") return "submit-idea";
  if (pathname === "/needs/submit") return "submit-need";
  if (pathname.startsWith("/ideas/")) return "project";
  if (pathname.startsWith("/needs/") && pathname !== "/needs") return "need-detail";
  if (pathname === "/needs") return "needs";
  if (pathname === "/forum/discussions") return "discussions";
  if (/^\/forum\/discussions\/\d+/.test(pathname)) return "forum-thread";
  if (pathname === "/forum/cofounder") return "cofounder";
  if (pathname === "/forum/leaderboard") return "forum-leaderboard";
  if (pathname === "/trending") return "trending";
  if (pathname === "/network") return "network";
  if (pathname === "/inbox") return "inbox";
  if (pathname === "/notifications") return "notifications";
  if (pathname === "/profile") return "profile";
  if (pathname === "/settings") return "settings";
  if (pathname === "/my/ideas") return "my-ideas";
  if (pathname === "/my/needs") return "my-needs";
  if (pathname === "/ai") return "ai";
  return "home";
}

export function navIdFromView(view: AppView): string {
  if (view === "forum-leaderboard") return "forum-leaderboard";
  if (view === "cofounder") return "cofounder";
  if (view === "discussions" || view === "forum-thread") return "discussions";
  if (view === "project" || view === "submit-idea") return "projects";
  if (view === "need-detail" || view === "submit-need") return "needs";
  return view;
}
