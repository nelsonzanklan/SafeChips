import { Bot, ChevronDown, HandHelping, Lightbulb, MessageCircle, Plus, Search, Settings, UserRound } from "lucide-react";
import { ForumNavMenu } from "@/features/layout/ForumNavMenu";
import { SubmitTypeMenu } from "@/features/layout/SubmitTypeMenu";
import { NotificationsMenu } from "@/features/notifications/components/NotificationsMenu";
import {
  FORUM_VIEWS,
  PRIMARY_NAV_AFTER_FORUM,
  PRIMARY_NAV_BEFORE_FORUM,
  SECONDARY_NAV_ITEMS,
} from "@/shared/lib/constants/navigation";
import { initials } from "@/shared/lib/utils";

export function TopBar({
  user,
  search,
  setSearch,
  profileOpen,
  setProfileOpen,
  view,
  navigate,
  goHome,
  openSubmitIdea,
  openSubmitNeed,
  isAuthenticated,
  onSignIn,
  onSignUp,
  onSignOut,
  unreadMessages,
  openProfile,
  notifications,
  unreadNotifications,
  onOpenNotification,
  onViewAllNotifications,
  markNotificationRead,
}) {
  const secondaryNav = SECONDARY_NAV_ITEMS;
  const forumActive = FORUM_VIEWS.includes(view);

  function handleSubmitIdea() {
    setProfileOpen(false);
    openSubmitIdea();
  }

  function handleSubmitNeed() {
    setProfileOpen(false);
    openSubmitNeed();
  }

  return (
    <header className="global-nav">
      <div className="nav-inner">
        <div className="nav-left">
          <button className="brand" type="button" onClick={goHome} aria-label="SafeChips home">
            <img src="/mark.svg" alt="" />
          </button>
          <label className="top-search" aria-label="Rechercher">
            <Search size={15} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Rechercher" />
          </label>
        </div>

        {isAuthenticated && (
          <nav className="nav-center" aria-label="Navigation principale">
            {PRIMARY_NAV_BEFORE_FORUM.map(([id, label, Icon]) => (
              <button
                className={`nav-item ${view === id ? "is-active" : ""}`}
                key={id}
                type="button"
                onClick={() => navigate(id)}
                title={label}
              >
                <Icon size={20} strokeWidth={1.75} />
                <span>{label}</span>
              </button>
            ))}
            <ForumNavMenu view={view} forumActive={forumActive} navigate={navigate} />
            {PRIMARY_NAV_AFTER_FORUM.map(([id, label, Icon]) => (
              <button
                className={`nav-item ${view === id ? "is-active" : ""}`}
                key={id}
                type="button"
                onClick={() => navigate(id)}
                title={label}
              >
                <Icon size={20} strokeWidth={1.75} />
                <span>{label}</span>
              </button>
            ))}
            {secondaryNav.map(([id, label, Icon]) => (
              <button
                className={`nav-item ${view === id ? "is-active" : ""}`}
                key={id}
                type="button"
                onClick={() => navigate(id)}
                title={label}
              >
                <span className="nav-item-icon-wrap">
                  <Icon size={20} strokeWidth={1.75} />
                  {id === "inbox" && unreadMessages > 0 ? (
                    <span className="nav-item-count" aria-label={`${unreadMessages} message${unreadMessages > 1 ? "s" : ""} non lu${unreadMessages > 1 ? "s" : ""}`}>
                      {unreadMessages > 9 ? "9+" : unreadMessages}
                    </span>
                  ) : null}
                </span>
                <span>{label}</span>
              </button>
            ))}
          </nav>
        )}

        <div className="nav-right">
          {isAuthenticated ? (
            <>
              <SubmitTypeMenu onSelectIdea={handleSubmitIdea} onSelectNeed={handleSubmitNeed} />
              <NotificationsMenu
                notifications={notifications}
                unreadCount={unreadNotifications}
                onOpen={onOpenNotification}
                onViewAll={onViewAllNotifications}
                markRead={markNotificationRead}
              />
              <button className="profile-trigger" id="profileButton" type="button" aria-haspopup="true" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen)}>
                <span className="avatar-button">{initials(user)}</span>
                <ChevronDown size={12} />
              </button>
            </>
          ) : (
            <>
              <button className="nav-cta nav-cta-ghost" type="button" onClick={onSignIn}>Se connecter</button>
              <button className="nav-cta nav-cta-primary" type="button" onClick={onSignUp}>S&apos;inscrire</button>
            </>
          )}
        </div>
      </div>

      {profileOpen && isAuthenticated && (
        <div className="profile-menu" id="profileMenu">
          <div className="profile-menu-head">
            <span className="avatar xl">{initials(user)}</span>
            <div>
              <strong>{user.name}</strong>
              <small>@{user.handle}</small>
            </div>
          </div>
          <div className="profile-menu-actions profile-menu-submit-row">
            <button className="menu-submit menu-submit-idea" type="button" onClick={handleSubmitIdea}>
              <Lightbulb size={16} /> Idée
            </button>
            <button className="menu-submit menu-submit-need" type="button" onClick={handleSubmitNeed}>
              <HandHelping size={16} /> Besoin
            </button>
          </div>
          <nav className="profile-menu-nav" aria-label="Menu profil">
            <button type="button" onClick={() => { setProfileOpen(false); navigate("my-ideas"); }}>
              <Lightbulb size={16} /> Mes idées
            </button>
            <button type="button" onClick={() => { setProfileOpen(false); navigate("my-needs"); }}>
              <HandHelping size={16} /> Mes besoins
            </button>
            <button type="button" onClick={openProfile}><UserRound size={16} /> Mon profil</button>
            <button type="button" onClick={() => navigate("inbox")}><MessageCircle size={16} /> Messages</button>
            <button type="button" onClick={() => navigate("ai")}><Bot size={16} /> AI Lab</button>
            <button type="button" onClick={() => { setProfileOpen(false); navigate("settings"); }}><Settings size={16} /> Réglages</button>
            <button type="button" onClick={onSignOut} style={{ color: "var(--danger)" }}>Se déconnecter</button>
          </nav>
        </div>
      )}
    </header>
  );
}
