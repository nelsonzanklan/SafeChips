import { createContext, useContext } from "react";
import type { OpenProjectOptions } from "@/features/ideas/lib/projectTabs";
import type { AppView } from "@/app/navigation";
import type {
  AiMessage,
  AuthModalMode,
  BootstrapData,
  CofounderFilter,
  Conversation,
  HomeSection,
  AppNotification,
  Item,
  ItemModalKind,
  NeedAnalysis,
  SignalType,
} from "@/shared/types";
import type { ProfileUpdatePayload } from "@/shared/api/endpoints/account";

export type SignalModalState = { itemId: number; type: SignalType } | null;

export type AppContextValue = {
  data: BootstrapData;
  view: AppView;
  navView: string;
  search: string;
  setSearch: (value: string) => void;
  selectedItem: Item | null;
  projectItem: Item | null;
  forumPost: import("@/shared/types").Post | null;
  selectedConversation: Conversation | null;
  profileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  welcomeClosed: boolean;
  dismissWelcome: () => void;
  tourStep: number | null;
  setTourStep: (step: number | null) => void;
  itemModalKind: ItemModalKind;
  setItemModalKind: (kind: ItemModalKind) => void;
  signalModal: SignalModalState;
  setSignalModal: (modal: SignalModalState) => void;
  aiMessages: AiMessage[];
  aiProjects: import("@/shared/types").AiProject[];
  activeAiProject: import("@/shared/types").AiProject | null;
  activeAiChat: import("@/shared/types").AiChat | null;
  activeAiItem: Item | null;
  aiWorkspaceLoading: boolean;
  aiCanvasItems: import("@/features/ai/lib/aiCanvasItems").CanvasItem[];
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  selectAiProject: (projectId: number) => void;
  selectAiChat: (chatId: number) => void;
  createAiProject: (title: string, itemId?: number) => Promise<void>;
  createAiChat: () => Promise<void>;
  toggleAiPrivacy: () => Promise<void>;
  archiveAiProject: (projectId: number) => Promise<void>;
  deleteAiProject: (projectId: number) => Promise<void>;
  archiveAiChat: (chatId: number) => Promise<void>;
  deleteAiChat: (chatId: number) => Promise<void>;
  aiMode: string;
  setAiMode: (mode: string) => void;
  isAuthenticated: boolean;
  authModal: AuthModalMode;
  setAuthModal: (mode: AuthModalMode) => void;
  dockOpen: boolean;
  setDockOpen: (open: boolean) => void;
  dockMinimized: boolean;
  setDockMinimized: (minimized: boolean) => void;
  cofounderFilter: CofounderFilter;
  setCofounderFilter: (filter: CofounderFilter) => void;
  homeSection: HomeSection;
  setHomeSection: (section: HomeSection) => void;
  newsCategories: string[];
  setNewsCategories: (categories: string[] | ((prev: string[]) => string[])) => void;
  needAnalysis: NeedAnalysis | null;
  setNeedAnalysis: (analysis: NeedAnalysis | null) => void;
  expandedNewsId: number | null;
  setExpandedNewsId: (id: number | null) => void;
  visibleItems: Item[];
  homeFeed: Record<string, unknown>;
  unreadMessages: number;
  notifications: AppNotification[];
  unreadNotifications: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  openNotification: (notif: AppNotification) => void;
  viewAllNotifications: () => void;
  requireAuth: (mode?: "signin" | "signup") => boolean;
  authenticate: (
    mode: "signin" | "signup",
    credentials: { email: string; password: string; name?: string },
  ) => Promise<{ ok: boolean; error?: string }>;
  accountExists: boolean;
  signOut: () => void | Promise<void>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (current: string, next: string) => Promise<{ ok: boolean; error?: string }>;
  deleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  navigate: (view: string) => void;
  guardedNavigate: (view: string) => void;
  openProject: (id: number, options?: OpenProjectOptions) => Promise<void>;
  voteItem: (id: number) => Promise<void>;
  submitItem: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  submitSignal: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  submitItemSignal: (event: React.FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
  submitComment: (event: React.FormEvent<HTMLFormElement>, itemId?: number) => Promise<Item | undefined>;
  voteComment: (commentId: number) => Promise<void>;
  saveStack: (itemId: number, stack: import("@/shared/types/stack").ItemStackPlan) => Promise<Item | undefined>;
  saveAudience: (itemId: number, audience: import("@/shared/types/audience").ItemAudiencePlan) => Promise<Item | undefined>;
  submitNeedProposal: (event: React.FormEvent<HTMLFormElement>, itemId: number) => Promise<void>;
  submitIdeaDraft: (
    draft: import("@/features/ideas/lib/ideaSubmitDraft").IdeaSubmitDraft,
    options?: import("@/features/ideas/lib/ideaSubmitDraft").SubmitIdeaOptions,
  ) => Promise<void>;
  submitNeedDraft: (draft: import("@/features/needs/lib/needSubmitDraft").NeedSubmitDraft) => Promise<void>;
  setItemPublishStatus: (itemId: number, status: "draft" | "published") => Promise<void>;
  followUser: (id: number) => Promise<void>;
  openConversation: (id: number) => Promise<void>;
  selectConversation: (id: number) => Promise<void>;
  submitMessage: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  submitPost: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  votePost: (id: number) => Promise<void>;
  submitPostReply: (postId: number, body: string) => Promise<void>;
  openForumThread: (postId: number) => void;
  forumPost: import("@/shared/types").Post | null;
  runAi: () => Promise<void>;
  goTourStep: (index: number) => void;
  selectAiItem: (id: number) => void;
  submitAiChat: (event: React.FormEvent<HTMLFormElement>) => void;
  openSubmitIdea: () => void;
  openSubmitIdeaFromAi: () => void;
  openSubmitNeed: () => void;
  openAiLab: () => void;
  publishValidationCard: (itemId: number) => Promise<void>;
  startAnalysis: () => Promise<void>;
  startSynthesis: () => Promise<void>;
  captureCanvasCards: () => Promise<void>;
  analyzeSheet: () => Promise<void>;
  setProjectGoal: (goal: string) => Promise<void>;
  pendingRoadmap: import("@/shared/types").PendingRoadmap | null;
  approveRoadmap: () => Promise<void>;
  dismissRoadmap: () => void;
  addCanvasNote: (category?: string) => Promise<void>;
  addCanvasBoard: (category?: string) => Promise<void>;
};

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
