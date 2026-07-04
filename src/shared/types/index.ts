export type User = {
  id: number;
  name: string;
  handle: string;
  email?: string;
  role?: string;
  chips?: number;
  headline?: string;
  bio?: string;
  location?: string;
  website?: string;
  avatar?: string;
  followers?: number;
  created_at?: string;
};

export type ItemReport = {
  id?: number;
  report_type?: string;
  summary?: string;
  clarity_score?: number;
  demand_score?: number;
  viability_score?: number;
  risk_score?: number;
  strengths?: string[] | string;
  risks?: string[] | string;
  next_steps?: string[] | string;
  challenge?: Record<string, unknown>;
  challenge_data?: Record<string, unknown>;
};

import type { ItemOverview } from "@/shared/types/overview";

export type { ItemOverview, OverviewFeature } from "@/shared/types/overview";

export type Item = {
  id: number;
  kind: "idea" | "need";
  title: string;
  summary: string;
  category?: string;
  target?: string;
  problem?: string;
  solution?: string;
  looking_for?: string;
  price_hint?: string;
  score: number;
  project_votes?: number;
  comment_count?: number;
  has_voted?: boolean;
  top_objection?: string;
  creator?: User;
  comments?: Comment[];
  reports?: ItemReport[];
  signals?: Record<string, number>;
  image_url?: string;
  video_url?: string;
  updated_at?: string;
  recent_signals?: SignalEntry[];
  signal_entries?: SignalEntry[];
  overview?: ItemOverview;
  stack?: import("@/shared/types/stack").ItemStackPlan;
  audience?: import("@/shared/types/audience").ItemAudiencePlan;
  need_solutions?: import("@/shared/types/needSolutions").ItemNeedSolutions;
  publish_status?: "draft" | "published";
};

export type SignalEntry = {
  id?: number;
  type: string;
  strength?: number;
  note?: string;
  price?: string;
  user_id?: number;
  name?: string;
  handle?: string;
  avatar?: string;
  created_at?: string;
};

export type AppNotificationKind = "vote" | "rank" | "comment" | "message" | "follow";

export type AppNotification = {
  id: string;
  kind: AppNotificationKind;
  title: string;
  body: string;
  created_at: string;
  read: boolean;
  targetView: "home" | "project" | "inbox" | "network" | "notifications";
  itemId?: number;
};

export type Comment = {
  id: number;
  body: string;
  mode?: string;
  handle?: string;
  name?: string;
  user?: User;
  user_id?: number;
  parent_id?: number | null;
  section_key?: string;
  upvotes?: number;
  has_voted?: boolean;
  created_at?: string;
};

export type Post = {
  id: number;
  kind?: string;
  title?: string;
  excerpt?: string;
  body: string;
  category?: string;
  image_url?: string;
  source?: string;
  upvotes?: number;
  downvotes?: number;
  score?: number;
  my_vote?: number;
  reply_count?: number;
  created_at?: string;
  item_id?: number;
  item?: Item;
  replies?: { id: number; body: string; handle?: string; user?: User; created_at?: string }[];
  user?: User;
  external_url?: string;
  is_live?: boolean;
};

export type Person = User & {
  is_following?: boolean;
};

export type Message = {
  id: number;
  body: string;
  sender_id: number;
  created_at?: string;
};

export type Conversation = {
  id: number;
  title?: string;
  unread?: boolean;
  participant?: User;
  members?: User[];
  last_message?: Message;
  messages?: Message[];
};

export type Stats = Record<string, number>;

export type BootstrapData = {
  user: User | null;
  stats: Stats;
  items: Item[];
  posts: Post[];
  people: Person[];
  conversations: Conversation[];
  aiProjects?: AiProject[];
  authenticated?: boolean;
  accountExists?: boolean;
};

export type AiChat = {
  id: number;
  project_id: number;
  title: string;
  category?: string;
  messages: AiMessage[];
  created_at?: string;
  updated_at?: string;
};

export type AiProject = {
  id: number;
  user_id?: number;
  item_id?: number | null;
  title: string;
  goal?: string;
  privacy_mode?: boolean;
  phase?: string;
  canvas?: import("@/features/ai/lib/aiCanvasItems").CanvasItem[];
  chats: AiChat[];
  created_at?: string;
  updated_at?: string;
};

export type RoadmapPhase = {
  title: string;
  objective?: string;
  proof?: string;
  risk?: string;
  duration?: string;
};

export type AiCapture = {
  id: string;
  category: string;
  title: string;
};

export type PendingRoadmap = {
  verdict?: string;
  conviction?: number;
  summary?: string;
  phases: RoadmapPhase[];
  missing?: string[];
};

export type AiMessage = {
  role: "user" | "assistant";
  body: string;
  variant?: "text" | "research" | "status" | "copilot" | "roadmap" | "thinking" | "ultraplan";
  meta?: {
    title?: string;
    sources?: number;
    insight?: string;
    canvasItemIds?: string[];
    captures?: AiCapture[];
    ultraplan?: import("@/features/ai/lib/parseUltraplan").Ultraplan;
  };
};

export type HomeSection =
  | "start"
  | "news"
  | "ideas-top"
  | "ideas-week"
  | "ideas-all"
  | "ideas-yesterday"
  | "needs-top"
  | "needs-questions"
  | "forum-top"
  | "forum-challenge"
  | "need-advisor";

export type SignalType =
  | "problem"
  | "test"
  | "pay"
  | "interview"
  | "cobuild"
  | "intro"
  | "doubt";

export type AuthModalMode = "signin" | "signup" | null;

export type ItemModalKind = "idea" | "need" | null;

export type CofounderFilter = {
  role: string;
  skill: string;
};

export type NeedAnalysis = {
  summary: string;
  stack: Record<string, string>;
  budget: { label: string; amount: string; note: string }[];
  revenue: Record<string, string>;
  roadmap: string[];
  risks: string[];
};
