import { TopBar } from "@/features/layout/TopBar";
import { RightRail } from "@/features/layout/RightRail";
import { MessageDock } from "@/features/layout/MessageDock";
import { SignalModal } from "@/features/ideas/components/SignalModal";
import { AuthModal } from "@/features/auth/AuthModal";
import { TourOverlay } from "@/features/layout/TourOverlay";
import { useApp } from "@/app/providers/context";
import { renderPage } from "@/app/pages/PageRenderer";

export function RootLayout() {
  const app = useApp();

  if (!app.data.user) return null;

  const { main, hideRightRail } = renderPage(app);

  return (
    <>
      <TopBar
        user={app.data.user}
        search={app.search}
        setSearch={app.setSearch}
        profileOpen={app.profileOpen}
        setProfileOpen={app.setProfileOpen}
        view={app.navView}
        navigate={app.guardedNavigate}
        goHome={() => app.navigate("home")}
        openSubmitIdea={app.openSubmitIdea}
        openSubmitNeed={app.openSubmitNeed}
        isAuthenticated={app.isAuthenticated}
        onSignIn={() => app.setAuthModal("signin")}
        onSignUp={() => app.setAuthModal("signup")}
        onSignOut={app.signOut}
        unreadMessages={app.unreadMessages}
        openProfile={() => app.guardedNavigate("profile")}
        notifications={app.notifications}
        unreadNotifications={app.unreadNotifications}
        onOpenNotification={app.openNotification}
        onViewAllNotifications={app.viewAllNotifications}
        markNotificationRead={app.markNotificationRead}
      />

      <main className="app-frame">
        <section className="main-panel">
          {!app.isAuthenticated && app.view === "home" && (
            <section className="guest-cta-bar">
              <div>
                <strong>Rejoins SafeChips</strong>
                <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 14 }}>
                  Co-fondateur IA · Ultraplan · 100 % privé. Décide avant de coder.
                </p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="nav-cta nav-cta-ghost" type="button" onClick={() => app.setAuthModal("signin")}>
                  Se connecter
                </button>
                <button className="nav-cta nav-cta-primary" type="button" onClick={() => app.setAuthModal("signup")}>
                  S&apos;inscrire — gratuit
                </button>
              </div>
            </section>
          )}
          {main}
        </section>
        {!hideRightRail && (
          <RightRail
            posts={app.data.posts}
            people={app.data.people}
            user={app.data.user}
            navigate={app.guardedNavigate}
            followUser={app.followUser}
            votePost={app.votePost}
          />
        )}
      </main>

      {app.isAuthenticated && app.view !== "inbox" && app.view !== "ai" && (
        <MessageDock
          user={app.data.user}
          conversations={app.data.conversations}
          selectedConversation={app.selectedConversation}
          selectConversation={app.selectConversation}
          submitMessage={app.submitMessage}
          dockOpen={app.dockOpen}
          setDockOpen={app.setDockOpen}
          dockMinimized={app.dockMinimized}
          setDockMinimized={app.setDockMinimized}
          onOpenInbox={() => app.guardedNavigate("inbox")}
        />
      )}

      {app.signalModal && (
        <SignalModal signal={app.signalModal} onClose={() => app.setSignalModal(null)} onSubmit={app.submitSignal} />
      )}
      {app.authModal && (
        <AuthModal
          mode={app.authModal}
          accountExists={app.accountExists}
          onClose={() => app.setAuthModal(null)}
          onSubmit={app.authenticate}
        />
      )}
      {app.tourStep !== null && (
        <TourOverlay
          step={app.tourStep}
          onClose={() => app.setTourStep(null)}
          onNext={() => app.goTourStep(app.tourStep! + 1)}
          onBack={() => app.goTourStep(app.tourStep! - 1)}
        />
      )}
    </>
  );
}
