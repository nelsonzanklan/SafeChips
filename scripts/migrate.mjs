import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src");
const lines = fs.readFileSync(path.join(root, "App.jsx"), "utf8").split("\n");

function slice(start, end) {
  return lines.slice(start - 1, end).join("\n");
}

function writeFile(rel, body) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, body);
  console.log("✓", rel);
}

const COMPONENT_IMPORTS = `import { useEffect, useMemo, useState } from "react";
import {
  Award, Bot, Calendar, ChevronDown, ChevronRight, ChevronUp, Clock, Coins, Flame,
  Handshake, Heart, HelpCircle, Home as HomeIcon, Lightbulb, MessageCircle, MessagesSquare,
  Minus, Newspaper, Plus, Rocket, Search, Sparkles, Star, TrendingUp, Trophy, UserRound, Users, Wand2, X, Zap,
} from "lucide-react";
import { initials, shortText, timeAgo, newsImageFallback } from "@/shared/lib/utils";
import { SIGNAL_LABELS } from "@/shared/lib/constants/signals";
import { AI_MODES } from "@/shared/lib/constants/ai-modes";
import { TRENDING_TOPICS } from "@/shared/lib/constants/trending";
import { TOUR_STEPS } from "@/shared/lib/constants/tour";
import {
  FORUM_MENU, FORUM_VIEWS, NAV_ITEMS, PRIMARY_NAV_AFTER_FORUM, PRIMARY_NAV_BEFORE_FORUM,
} from "@/shared/lib/constants/navigation";
import {
  HOME_NAV, NEWS_CATEGORIES, SECTION_TITLES, resolveHomeContext, isGroupActive,
} from "@/shared/lib/constants/home-nav";
import { generateAiReply } from "@/shared/lib/ai";
import { generateNeedAnalysis } from "@/features/home/lib/generateNeedAnalysis";
import { EmptyState } from "@/shared/ui/EmptyState";
import { RankedItem } from "@/features/ideas/components/RankedItem";
import { NewsFeed } from "@/features/home/components/NewsFeed";
import { IdeaFeedList } from "@/features/home/components/IdeaFeedList";
import { NeedAdvisor } from "@/features/home/components/NeedAdvisor";
import { ForumFeed } from "@/features/home/components/ForumFeed";
import { ChallengeEngine } from "@/features/ideas/components/ChallengeEngine";
import { CommentRow } from "@/features/ideas/components/CommentRow";
import { SignalMetric } from "@/features/ideas/components/SignalMetric";
import { DiscussionPost } from "@/features/forum/components/DiscussionPost";
import { Chat } from "@/features/inbox/components/Chat";
import { AiMessage } from "@/features/ai/components/AiMessage";
import { ForumNavMenu } from "@/features/layout/ForumNavMenu";

`;

const components = [
  ["features/layout/TopBar.tsx", 974, 1092],
  ["features/layout/ForumNavMenu.tsx", 1094, 1126],
  ["features/home/lib/generateNeedAnalysis.ts", 1128, 1163],
  ["features/home/HomePage.tsx", 1165, 1372],
  ["features/home/components/NewsFeed.tsx", 1374, 1391],
  ["features/home/components/NewsPostCard.tsx", 1393, 1470],
  ["features/home/components/ForumFeed.tsx", 1472, 1480],
  ["features/home/components/IdeaFeedList.tsx", 1482, 1495],
  ["features/home/components/NeedAdvisor.tsx", 1497, 1568],
  ["features/ideas/IdeasListPage.tsx", 1570, 1587],
  ["features/ideas/components/RankedItem.tsx", 1589, 1627],
  ["features/ideas/ProjectDetailPage.tsx", 1629, 1796],
  ["features/ideas/components/SignalMetric.tsx", 1798, 1805],
  ["features/ideas/components/ReportBox.tsx", 1807, 1809],
  ["features/ideas/components/ChallengeEngine.tsx", 1811, 1993],
  ["features/ideas/components/CommentRow.tsx", 1995, 2005],
  ["features/layout/RightRail.tsx", 2007, 2036],
  ["features/forum/DiscussionsPage.tsx", 2038, 2061],
  ["features/forum/components/DiscussionPost.tsx", 2063, 2074],
  ["features/network/NetworkPage.tsx", 2076, 2096],
  ["features/inbox/InboxPage.tsx", 2098, 2126],
  ["features/inbox/components/Chat.tsx", 2128, 2152],
  ["features/profile/ProfilePage.tsx", 2154, 2201],
  ["features/ai/AiLabPage.tsx", 2203, 2287],
  ["features/ai/components/AiMessage.tsx", 2289, 2299],
  ["features/ideas/components/ItemModal.tsx", 2301, 2384],
  ["features/auth/AuthModal.tsx", 2386, 2416],
  ["features/layout/MessageDock.tsx", 2418, 2475],
  ["features/trending/TrendingPage.tsx", 2477, 2501],
  ["features/forum/LeaderboardPage.tsx", 2503, 2546],
  ["features/forum/CofounderPage.tsx", 2548, 2609],
  ["features/ideas/components/SignalModal.tsx", 2611, 2636],
  ["features/layout/TourOverlay.tsx", 2638, 2655],
];

for (const [rel, start, end] of components) {
  let body = slice(start, end).replace(/^function /, "export function ");
  if (rel.includes("/lib/")) {
    body = `import type { NeedAnalysis } from "@/shared/types";\n\n` + body.replace(/^export function generateNeedAnalysis/, "export function generateNeedAnalysis");
    writeFile(rel, body + "\n");
    continue;
  }
  const imports = rel.includes("ForumNavMenu") || rel.includes("TopBar")
    ? COMPONENT_IMPORTS.replace("import { ForumNavMenu } from \"@/features/layout/ForumNavMenu\";\n", "")
    : COMPONENT_IMPORTS;
  writeFile(rel, imports + body + "\n");
}

console.log("Done");
