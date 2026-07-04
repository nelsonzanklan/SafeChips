import fs from "node:fs";
import path from "node:path";

const SRC = path.resolve("src/App.jsx");
const OUT = path.resolve("src/features");

const content = fs.readFileSync(SRC, "utf8");

// Extract top-level function components (not nested)
const fnRegex = /^function (\w+)\(/gm;
const matches = [...content.matchAll(fnRegex)];

const sharedUtils = new Set([
  "resolveHomeContext",
  "isGroupActive",
  "initials",
  "shortText",
  "timeAgo",
  "newsImageFallback",
  "decodeList",
  "generateAiReply",
  "api",
]);

const skip = new Set(["App", ...sharedUtils]);

const componentMap: Record<string, string> = {
  TopBar: "layout/TopBar.tsx",
  ForumNavMenu: "layout/ForumNavMenu.tsx",
  HomeHub: "home/HomePage.tsx",
  NewsFeed: "home/components/NewsFeed.tsx",
  NewsPostCard: "home/components/NewsPostCard.tsx",
  ForumFeed: "home/components/ForumFeed.tsx",
  IdeaFeedList: "home/components/IdeaFeedList.tsx",
  NeedAdvisor: "home/components/NeedAdvisor.tsx",
  ListView: "ideas/IdeasListPage.tsx",
  RankedItem: "ideas/components/RankedItem.tsx",
  ProjectDetail: "ideas/ProjectDetailPage.tsx",
  SignalMetric: "ideas/components/SignalMetric.tsx",
  ReportBox: "ideas/components/ReportBox.tsx",
  ChallengeEngine: "ideas/components/ChallengeEngine.tsx",
  CommentRow: "ideas/components/CommentRow.tsx",
  RightRail: "layout/RightRail.tsx",
  Discussions: "forum/DiscussionsPage.tsx",
  DiscussionPost: "forum/components/DiscussionPost.tsx",
  Network: "network/NetworkPage.tsx",
  Inbox: "inbox/InboxPage.tsx",
  Chat: "inbox/components/Chat.tsx",
  Profile: "profile/ProfilePage.tsx",
  AiLab: "ai/AiLabPage.tsx",
  AiMessage: "ai/components/AiMessage.tsx",
  ItemModal: "ideas/components/ItemModal.tsx",
  AuthModal: "auth/AuthModal.tsx",
  MessageDock: "layout/MessageDock.tsx",
  TrendingFeed: "trending/TrendingPage.tsx",
  ForumLeaderboard: "forum/LeaderboardPage.tsx",
  CofounderMatching: "forum/CofounderPage.tsx",
  SignalModal: "ideas/components/SignalModal.tsx",
  TourOverlay: "layout/TourOverlay.tsx",
  EmptyState: "shared/ui/EmptyState.tsx",
  generateNeedAnalysis: "home/lib/generateNeedAnalysis.ts",
};

for (let i = 0; i < matches.length; i++) {
  const name = matches[i][1];
  if (skip.has(name) || !componentMap[name]) continue;

  const start = matches[i].index!;
  const end = i + 1 < matches.length ? matches[i + 1].index! : content.length;
  let body = content.slice(start, end).trim();

  const relPath = componentMap[name];
  const outPath = path.join(OUT, "..", relPath.startsWith("shared") ? relPath : `features/${relPath}`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const isLib = relPath.includes("/lib/");
  const exportKw = isLib ? "export " : "export ";

  if (!body.startsWith("export ")) {
    body = body.replace(/^function/, `${exportKw}function`);
  }

  const header = `/* Auto-migrated from App.jsx — ${name} */\nimport { useEffect, useMemo, useState } from "react";\nimport {\n  Award, Bot, Calendar, ChevronDown, ChevronRight, ChevronUp, Clock, Coins, Flame,\n  Handshake, Heart, HelpCircle, Home as HomeIcon, Lightbulb, MessageCircle, MessagesSquare,\n  Minus, Newspaper, Plus, Rocket, Search, Sparkles, Star, TrendingUp, Trophy, UserRound, Users, Wand2, X, Zap,\n} from "lucide-react";\nimport { initials, shortText, timeAgo, newsImageFallback } from "@/shared/lib/utils";\nimport { EmptyState } from "@/shared/ui/EmptyState";\n\n`;

  if (name === "EmptyState") {
    fs.writeFileSync(outPath, body.replace(/^function/, "export function") + "\n");
    continue;
  }

  fs.writeFileSync(outPath, header + body + "\n");
  console.log("Wrote", outPath);
}

console.log("Done. Review imports manually.");
