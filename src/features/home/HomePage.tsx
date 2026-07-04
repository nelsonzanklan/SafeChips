import { ChevronRight, TrendingUp, X } from "lucide-react";
import { SubmitTypeMenu } from "@/features/layout/SubmitTypeMenu";
import { ForumFeed } from "@/features/home/components/ForumFeed";
import { HomeStart } from "@/features/home/components/HomeStart";
import { IdeaFeedList } from "@/features/home/components/IdeaFeedList";
import { NeedAdvisor } from "@/features/home/components/NeedAdvisor";
import { NewsFeed } from "@/features/home/components/NewsFeed";
import { generateNeedAnalysis } from "@/features/home/lib/generateNeedAnalysis";
import { HOME_NAV, NEWS_CATEGORIES, isGroupActive, resolveHomeContext } from "@/shared/lib/constants/home-nav";
import { formatFrenchDate } from "@/shared/lib/utils";

export function HomeHub({
  welcomeClosed,
  dismissWelcome,
  homeSection,
  setHomeSection,
  newsCategories,
  setNewsCategories,
  newsLoadState,
  newsLoadError,
  homeFeed,
  expandedNewsId,
  setExpandedNewsId,
  openSubmit,
  openSubmitNeed,
  openProject,
  voteItem,
  votePost,
  submitPostReply,
  openForumThread,
  needAnalysis,
  setNeedAnalysis,
  requireAuth,
  isAuthenticated,
  onOpenAiLab,
}) {
  const homeContext = resolveHomeContext(homeSection);
  const pageTitle =
    homeSection === "ideas-top" ? `Top idées à date · ${formatFrenchDate()}` : homeContext.title;
  const BreadcrumbGroupIcon = homeContext.mode === "filter" ? homeContext.group.icon : null;
  const BreadcrumbItemIcon = homeContext.mode === "filter" ? homeContext.item.icon : null;
  const BreadcrumbSoloIcon = homeContext.mode === "solo" ? homeContext.entry.icon : null;

  function toggleCategory(cat) {
    setNewsCategories((current) =>
      current.includes(cat) ? current.filter((c) => c !== cat) : [...current, cat]
    );
  }

  let center = null;
  if (homeSection === "start") {
    center = (
      <HomeStart
        isAuthenticated={isAuthenticated}
        requireAuth={requireAuth}
        onStartIdea={openSubmit}
        onOpenAiLab={onOpenAiLab}
      />
    );
  } else if (homeSection === "news") {
    center = (
      <NewsFeed
        posts={homeFeed.news}
        newsLoadState={newsLoadState}
        newsLoadError={newsLoadError}
        expandedId={expandedNewsId}
        setExpandedId={setExpandedNewsId}
        votePost={votePost}
        submitPostReply={submitPostReply}
        requireAuth={requireAuth}
      />
    );
  } else if (homeSection === "need-advisor") {
    center = <NeedAdvisor analysis={needAnalysis} onAnalyze={(form) => setNeedAnalysis(generateNeedAnalysis(form))} requireAuth={requireAuth} />;
  } else if (homeSection.startsWith("forum")) {
    const posts = homeSection === "forum-top" ? homeFeed.forumTop : homeFeed.forumChallenge;
    center = <ForumFeed posts={posts} votePost={votePost} requireAuth={requireAuth} onOpenThread={openForumThread} />;
  } else {
    const itemsMap = {
      "ideas-top": homeFeed.ideasTop,
      "ideas-week": homeFeed.ideasWeek,
      "ideas-all": homeFeed.ideasAll,
      "ideas-yesterday": homeFeed.ideasYesterday,
      "needs-top": homeFeed.needsTop,
      "needs-questions": homeFeed.needsQuestions,
    };
    const items = itemsMap[homeSection] || homeFeed.ideasTop;
    center = (
      <IdeaFeedList
        key={homeSection}
        items={items}
        openProject={openProject}
        voteItem={voteItem}
        paginate={homeSection === "ideas-top"}
        animateRanks={homeSection === "ideas-top"}
      />
    );
  }

  return (
    <div className="home-shell">
      <aside className="home-sidebar">
        <nav className="home-nav" aria-label="Fil d'accueil">
          {HOME_NAV.map((entry) => {
            if (entry.group) {
              const groupActive = isGroupActive(entry, homeSection);
              const GroupIcon = entry.icon;
              return (
                <div className={`home-nav-group ${groupActive ? "has-active" : ""}`} key={entry.group}>
                  <div className="home-nav-group-header">
                    <span className="home-nav-group-icon" aria-hidden="true">
                      <GroupIcon size={16} strokeWidth={2} />
                    </span>
                    <span className="home-nav-group-title">{entry.group}</span>
                    <span className="home-nav-group-badge">Filtres</span>
                  </div>
                  <div className="home-filter-list" role="list">
                    {entry.items.map((item) => {
                      const ItemIcon = item.icon;
                      const isActive = homeSection === item.id;
                      return (
                        <button
                          className={`home-filter-chip ${isActive ? "is-active" : ""}`}
                          key={item.id}
                          type="button"
                          role="listitem"
                          aria-current={isActive ? "true" : undefined}
                          onClick={() => setHomeSection(item.id)}
                        >
                          <ItemIcon size={15} strokeWidth={isActive ? 2.25 : 1.75} />
                          <span>{item.label}</span>
                          {isActive && <span className="home-filter-dot" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }
            const Icon = entry.icon;
            const isActive = homeSection === entry.id;
            return (
              <button
                className={`home-nav-item top-level ${isActive ? "is-active" : ""}`}
                key={entry.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => setHomeSection(entry.id)}
              >
                <span className="home-nav-item-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={isActive ? 2.25 : 1.75} />
                </span>
                <span className="home-nav-item-label">{entry.label}</span>
              </button>
            );
          })}
        </nav>
        {homeSection === "news" && (
          <div className="home-filters">
            <div className="home-nav-group-header compact">
              <span className="home-nav-group-icon" aria-hidden="true">
                <TrendingUp size={16} />
              </span>
              <span className="home-nav-group-title">Catégories</span>
            </div>
            <div className="home-filter-list wrap">
              {NEWS_CATEGORIES.map((cat) => {
                const selected = newsCategories.includes(cat);
                return (
                  <button
                    className={`home-filter-chip small ${selected ? "is-active" : ""}`}
                    key={cat}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleCategory(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            {newsCategories.length > 0 && (
              <button className="filter-reset" type="button" onClick={() => setNewsCategories([])}>
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}
      </aside>
      <div className="home-center">
        {!welcomeClosed && homeSection === "start" && (
          <section className="welcome-banner compact">
            <div>
              <strong>SafeChips</strong>
              <span>Privé par défaut · Décide avec l&apos;IA · Prouve avec des signaux réels.</span>
            </div>
            <button className="icon-button" type="button" onClick={dismissWelcome} aria-label="Fermer"><X size={18} /></button>
          </section>
        )}
        {homeSection !== "start" && (
        <header className="home-center-head">
          <div className="home-center-head-text">
            {homeContext.mode === "filter" ? (
              <nav className="home-breadcrumb" aria-label="Filtre actif">
                <span className="home-crumb-group">
                  {BreadcrumbGroupIcon && <BreadcrumbGroupIcon size={14} />}
                  {homeContext.group.group}
                </span>
                <ChevronRight size={14} className="home-crumb-sep" aria-hidden="true" />
                <span className="home-crumb-active">
                  {BreadcrumbItemIcon && <BreadcrumbItemIcon size={14} />}
                  {homeContext.item.label}
                </span>
              </nav>
            ) : (
              <p className="home-breadcrumb solo">
                {BreadcrumbSoloIcon && <BreadcrumbSoloIcon size={14} />}
                {homeContext.entry.label}
              </p>
            )}
            <h1>{pageTitle}</h1>
          </div>
          {homeSection !== "need-advisor" && homeSection !== "start" && homeSection !== "news" && homeSection !== "ideas-top" && (
            <SubmitTypeMenu
              variant="primary"
              label="Soumettre"
              onSelectIdea={openSubmit}
              onSelectNeed={openSubmitNeed}
            />
          )}
        </header>
        )}
        {center}
      </div>
    </div>
  );
}
