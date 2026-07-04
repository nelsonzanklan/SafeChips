import { HomeHub } from "@/features/home/HomePage";
import { ListView } from "@/features/ideas/IdeasListPage";
import { ProjectDetail } from "@/features/ideas/ProjectDetailPage";
import { SubmitIdeaPage } from "@/features/ideas/SubmitIdeaPage";
import { MyItemsPage } from "@/features/profile/MyItemsPage";
import { SubmitNeedPage } from "@/features/needs/SubmitNeedPage";
import { NeedDetail } from "@/features/needs/NeedDetailPage";
import { Discussions } from "@/features/forum/DiscussionsPage";
import { ThreadDetail } from "@/features/forum/ThreadDetailPage";
import { Network } from "@/features/network/NetworkPage";
import { Inbox } from "@/features/inbox/InboxPage";
import { Profile } from "@/features/profile/ProfilePage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { CofounderMatching } from "@/features/forum/CofounderPage";
import { TrendingFeed } from "@/features/trending/TrendingPage";
import { ForumLeaderboard } from "@/features/forum/LeaderboardPage";
import { NotificationsPage } from "@/features/notifications/NotificationsPage";
import { AiLab } from "@/features/ai/AiLabPage";
import { TRENDING_TOPICS } from "@/shared/lib/constants/trending";
import type { AppContextValue } from "@/app/providers/context";
import { routeByView } from "@/app/routeRegistry";

export type PageRenderResult = {
  main: React.ReactNode;
  hideRightRail?: boolean;
};

export function renderPage(app: AppContextValue): PageRenderResult {
  const route = routeByView(app.view);
  const hideRightRail = route?.hideRightRail ?? false;

  switch (app.view) {
    case "projects":
      return {
        main: (
          <ListView
            kind="idea"
            items={app.visibleItems}
            openProject={app.openProject}
            voteItem={app.voteItem}
          />
        ),
      };
    case "needs":
      return {
        main: (
          <ListView
            kind="need"
            items={app.visibleItems}
            openProject={app.openProject}
            voteItem={app.voteItem}
          />
        ),
      };
    case "submit-idea":
      return {
        main: (
          <SubmitIdeaPage
            user={app.data.user!}
            onFinish={app.submitIdeaDraft}
            onBack={() => (app.activeAiProject ? app.navigate("ai") : app.navigate("projects"))}
          />
        ),
        hideRightRail: true,
      };
    case "submit-need":
      return {
        main: (
          <SubmitNeedPage
            user={app.data.user!}
            onPublish={app.submitNeedDraft}
            onBack={() => app.navigate("needs")}
          />
        ),
        hideRightRail: true,
      };
    case "project": {
      const item = app.projectItem;
      if (item?.kind === "need") {
        return {
          main: (
            <NeedDetail
              item={item}
              allItems={app.data.items}
              user={app.data.user!}
              openProject={app.openProject}
              voteItem={app.voteItem}
              openAi={() => app.navigate("ai")}
              openSignal={(itemId, type) => app.setSignalModal({ itemId, type })}
              submitItemSignal={app.submitItemSignal}
              submitComment={app.submitComment}
              voteComment={app.voteComment}
              submitNeedProposal={app.submitNeedProposal}
              followUser={app.followUser}
              openConversation={app.openConversation}
            />
          ),
          hideRightRail: true,
        };
      }
      return {
        main: (
          <ProjectDetail
            item={item ?? app.data.items.find((i) => i.kind === "idea")!}
            allItems={app.data.items}
            user={app.data.user!}
            openProject={app.openProject}
            voteItem={app.voteItem}
            openAi={() => app.navigate("ai")}
            openSignal={(itemId, type) => app.setSignalModal({ itemId, type })}
            submitItemSignal={app.submitItemSignal}
            submitComment={app.submitComment}
            voteComment={app.voteComment}
            saveStack={app.saveStack}
            saveAudience={app.saveAudience}
            followUser={app.followUser}
            openConversation={app.openConversation}
            onPublishValidation={undefined}
          />
        ),
        hideRightRail: true,
      };
    }
    case "need-detail":
      return {
        main: (
          <NeedDetail
            item={app.projectItem ?? app.data.items.find((i) => i.kind === "need")!}
            allItems={app.data.items}
            user={app.data.user!}
            openProject={app.openProject}
            voteItem={app.voteItem}
            openAi={() => app.navigate("ai")}
            openSignal={(itemId, type) => app.setSignalModal({ itemId, type })}
            submitItemSignal={app.submitItemSignal}
            submitComment={app.submitComment}
            voteComment={app.voteComment}
            submitNeedProposal={app.submitNeedProposal}
            followUser={app.followUser}
            openConversation={app.openConversation}
          />
        ),
        hideRightRail: true,
      };
    case "discussions":
      return {
        main: (
          <Discussions
            posts={app.data.posts}
            user={app.data.user}
            peopleCount={app.data.people.length}
            submitPost={app.submitPost}
            votePost={app.votePost}
            requireAuth={app.requireAuth}
            navigate={app.guardedNavigate}
            openForumThread={app.openForumThread}
            openProject={app.openProject}
          />
        ),
        hideRightRail: true,
      };
    case "forum-thread":
      return {
        main: (
          <ThreadDetail
            post={app.forumPost}
            user={app.data.user}
            votePost={app.votePost}
            submitPostReply={app.submitPostReply}
            requireAuth={app.requireAuth}
            navigate={app.guardedNavigate}
            openProject={app.openProject}
          />
        ),
        hideRightRail: true,
      };
    case "network":
      return {
        main: (
          <Network
            people={app.data.people}
            user={app.data.user}
            followUser={app.followUser}
            openConversation={app.openConversation}
          />
        ),
      };
    case "inbox":
      return {
        main: (
          <Inbox
            user={app.data.user!}
            conversations={app.data.conversations}
            selectedConversation={app.selectedConversation}
            selectConversation={app.selectConversation}
            submitMessage={app.submitMessage}
          />
        ),
        hideRightRail: true,
      };
    case "notifications":
      return {
        main: (
          <NotificationsPage
            notifications={app.notifications}
            unreadCount={app.unreadNotifications}
            onOpen={app.openNotification}
            markAllRead={app.markAllNotificationsRead}
          />
        ),
        hideRightRail: true,
      };
    case "profile":
      return {
        main: (
          <Profile
            user={app.data.user!}
            items={app.data.items}
            posts={app.data.posts}
            openSubmitIdea={app.openSubmitIdea}
            openSubmitNeed={app.openSubmitNeed}
            navigate={app.guardedNavigate}
            openProject={app.openProject}
            voteItem={app.voteItem}
            votePost={app.votePost}
            openForumThread={app.openForumThread}
          />
        ),
        hideRightRail: true,
      };
    case "settings":
      return {
        main: (
          <SettingsPage
            user={app.data.user!}
            updateProfile={app.updateProfile}
            changePassword={app.changePassword}
            deleteAccount={app.deleteAccount}
            onBack={() => app.navigate("profile")}
          />
        ),
        hideRightRail: true,
      };
    case "my-ideas":
      return {
        main: (
          <MyItemsPage
            kind="idea"
            title="Mes idées"
            onBack={() => app.navigate("profile")}
            openProject={app.openProject}
            onPublishChange={app.setItemPublishStatus}
          />
        ),
        hideRightRail: true,
      };
    case "my-needs":
      return {
        main: (
          <MyItemsPage
            kind="need"
            title="Mes besoins"
            onBack={() => app.navigate("profile")}
            openProject={app.openProject}
            onPublishChange={app.setItemPublishStatus}
          />
        ),
        hideRightRail: true,
      };
    case "forum-leaderboard":
      return {
        main: (
          <ForumLeaderboard
            people={app.data.people}
            user={app.data.user!}
            followUser={app.followUser}
            openConversation={app.openConversation}
            navigate={app.guardedNavigate}
          />
        ),
        hideRightRail: true,
      };
    case "cofounder":
      return {
        main: (
          <CofounderMatching
            people={app.data.people}
            items={app.data.items}
            user={app.data.user!}
            filter={app.cofounderFilter}
            setFilter={app.setCofounderFilter}
            followUser={app.followUser}
            openConversation={app.openConversation}
            navigate={app.guardedNavigate}
            openProject={app.openProject}
          />
        ),
        hideRightRail: true,
      };
    case "trending":
      return {
        main: <TrendingFeed topics={TRENDING_TOPICS} openSubmit={app.openSubmitIdea} openSubmitNeed={app.openSubmitNeed} />,
        hideRightRail: true,
      };
    case "ai": {
      const item = app.activeAiItem ?? app.selectedItem ?? app.data.items[0] ?? null;
      return {
        main: (
          <AiLab
            user={app.data.user!}
            item={item}
            items={app.data.items}
            messages={app.aiMessages}
            projects={app.aiProjects}
            activeProject={app.activeAiProject}
            activeChat={app.activeAiChat}
            workspaceLoading={app.aiWorkspaceLoading}
            canvasItems={app.aiCanvasItems}
            canvasAnalyzing={app.aiCanvasAnalyzing}
            drawerOpen={app.aiDrawerOpen}
            setDrawerOpen={app.setAiDrawerOpen}
            selectItem={app.selectAiItem}
            selectProject={app.selectAiProject}
            selectChat={app.selectAiChat}
            createProject={app.createAiProject}
            createChat={app.createAiChat}
            togglePrivacy={app.toggleAiPrivacy}
            archiveProject={app.archiveAiProject}
            deleteProject={app.deleteAiProject}
            archiveChat={app.archiveAiChat}
            deleteChat={app.deleteAiChat}
            submitAiChat={app.submitAiChat}
            runAi={app.runAi}
            resetAi={app.resetAi}
            voteCanvasItem={app.voteCanvasItem}
            runBrainstorm={app.runBrainstorm}
            groupCanvasTopics={app.groupCanvasTopics}
            applyCanvasTemplate={app.applyCanvasTemplate}
            addCanvasNote={app.addCanvasNote}
            addCanvasBoard={app.addCanvasBoard}
            exportCanvas={app.exportCanvas}
            moveCanvasItem={app.moveCanvasItem}
            updateCanvasItem={app.updateCanvasItem}
            deleteCanvasItem={app.deleteCanvasItem}
            toggleCanvasVerified={app.toggleCanvasVerified}
            runCanvasAction={app.runCanvasAction}
            openSubmitIdeaFromAi={app.openSubmitIdeaFromAi}
            startAnalysis={app.startAnalysis}
            startSynthesis={app.startSynthesis}
            captureCanvasCards={app.captureCanvasCards}
            analyzeSheet={app.analyzeSheet}
            setProjectGoal={app.setProjectGoal}
            pendingRoadmap={app.pendingRoadmap}
            approveRoadmap={app.approveRoadmap}
            dismissRoadmap={app.dismissRoadmap}
            activeUltraplan={app.activeUltraplan}
            onRunUltraplan={() => void app.runUltraplan(
              `Actualise l'Ultraplan pour « ${item?.title ?? "mon idée"} » avec les dernières sources web.`,
              "Ultraplan · mise à jour",
            )}
            onExploreAlternative={() => app.openSubmitIdeaFromAi()}
          />
        ),
        hideRightRail: true,
      };
    }
    default:
      return {
        main: (
          <HomeHub
            welcomeClosed={app.welcomeClosed}
            dismissWelcome={app.dismissWelcome}
            homeSection={app.homeSection}
            setHomeSection={app.setHomeSection}
            newsCategories={app.newsCategories}
            setNewsCategories={app.setNewsCategories}
            newsLoadState={app.newsLoadState}
            newsLoadError={app.newsLoadError}
            homeFeed={app.homeFeed}
            expandedNewsId={app.expandedNewsId}
            setExpandedNewsId={app.setExpandedNewsId}
            openSubmit={app.openSubmitIdea}
            openSubmitNeed={app.openSubmitNeed}
            openProject={app.openProject}
            voteItem={app.voteItem}
            votePost={app.votePost}
            submitPostReply={app.submitPostReply}
            openForumThread={app.openForumThread}
            needAnalysis={app.needAnalysis}
            setNeedAnalysis={app.setNeedAnalysis}
            requireAuth={app.requireAuth}
            isAuthenticated={app.isAuthenticated}
            onOpenAiLab={app.openAiLab}
          />
        ),
      };
  }
}
