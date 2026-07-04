import type { ComponentType, ReactNode } from "react";
import type { AppView } from "@/app/navigation";

/**
 * Registre central des routes — pour ajouter une feature :
 * 1. Créer `features/ma-feature/MaPage.tsx`
 * 2. Ajouter une entrée ici (path + view + composant)
 * 3. Ajouter le path dans `app/navigation.ts`
 * 4. Brancher le rendu dans `app/pages/PageRenderer.tsx`
 */
export type AppRoute = {
  path: string;
  view: AppView;
  /** Masquer le rail droit sur cette page */
  hideRightRail?: boolean;
  /** Auth requise pour accéder */
  auth?: boolean;
  label: string;
};

export const APP_ROUTES: AppRoute[] = [
  { path: "/", view: "home", label: "Accueil" },
  { path: "/ideas", view: "projects", label: "Idées" },
  { path: "/ideas/submit", view: "submit-idea", hideRightRail: true, auth: true, label: "Soumettre une idée" },
  { path: "/ideas/:id", view: "project", hideRightRail: true, label: "Détail idée" },
  { path: "/needs", view: "needs", label: "Besoins" },
  { path: "/needs/submit", view: "submit-need", hideRightRail: true, auth: true, label: "Publier un besoin" },
  { path: "/needs/:id", view: "need-detail", hideRightRail: true, label: "Détail besoin" },
  { path: "/forum/discussions", view: "discussions", hideRightRail: true, label: "Forum" },
  { path: "/forum/discussions/:id", view: "forum-thread", hideRightRail: true, label: "Discussion" },
  { path: "/forum/cofounder", view: "cofounder", auth: true, hideRightRail: true, label: "Co-founder" },
  { path: "/forum/leaderboard", view: "forum-leaderboard", auth: true, hideRightRail: true, label: "Classement" },
  { path: "/trending", view: "trending", hideRightRail: true, label: "Trending" },
  { path: "/network", view: "network", label: "Réseau" },
  { path: "/inbox", view: "inbox", auth: true, hideRightRail: true, label: "Messages" },
  { path: "/notifications", view: "notifications", auth: true, hideRightRail: true, label: "Notifications" },
  { path: "/profile", view: "profile", auth: true, hideRightRail: true, label: "Profil" },
  { path: "/settings", view: "settings", auth: true, hideRightRail: true, label: "Réglages" },
  { path: "/my/ideas", view: "my-ideas", auth: true, hideRightRail: true, label: "Mes idées" },
  { path: "/my/needs", view: "my-needs", auth: true, hideRightRail: true, label: "Mes besoins" },
  { path: "/ai", view: "ai", auth: true, hideRightRail: true, label: "AI Lab" },
];

export type RoutePageProps = {
  children?: ReactNode;
};

export type RouteDefinition = AppRoute & {
  Page?: ComponentType<RoutePageProps>;
};

export function routeByView(view: AppView): AppRoute | undefined {
  return APP_ROUTES.find((route) => route.view === view);
}
