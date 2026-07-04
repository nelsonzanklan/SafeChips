import { accountApi } from "@/shared/api/endpoints/account";
import { authApi } from "@/shared/api/endpoints/auth";
import { bootstrapApi } from "@/shared/api/endpoints/bootstrap";
import { itemsApi } from "@/shared/api/endpoints/items";
import { postsApi } from "@/shared/api/endpoints/posts";
import { socialApi } from "@/shared/api/endpoints/social";
import { userApi } from "@/shared/api/endpoints/user";
import { aiWorkspaceApi } from "@/shared/api/endpoints/aiWorkspace";
import { aiApi } from "@/shared/api/endpoints/ai";
import { innovationNewsApi } from "@/shared/api/endpoints/innovationNews";

/**
 * Façade API unifiée — point d'entrée pour l'application.
 * Chaque domaine est dans `shared/api/endpoints/`.
 */
export const apiClient = {
  bootstrap: bootstrapApi.load,

  signup: authApi.signup,
  login: authApi.login,
  logout: authApi.logout,

  updateProfile: accountApi.updateProfile,
  changePassword: accountApi.changePassword,
  deleteAccount: accountApi.deleteAccount,

  getItem: itemsApi.get,
  voteItem: itemsApi.vote,
  createItem: itemsApi.create,
  listMyItems: itemsApi.listMyItems,
  setItemPublish: itemsApi.setItemPublish,
  submitSignal: itemsApi.submitSignal,
  submitComment: itemsApi.submitComment,
  voteComment: itemsApi.voteComment,
  aiChallenge: itemsApi.aiChallenge,
  updateStack: itemsApi.updateStack,
  updateAudience: itemsApi.updateAudience,
  submitNeedProposal: itemsApi.submitNeedProposal,

  createPost: postsApi.create,
  votePost: postsApi.vote,
  replyPost: postsApi.reply,

  followUser: socialApi.followUser,
  createConversation: socialApi.createConversation,
  getConversation: socialApi.getConversation,
  sendMessage: socialApi.sendMessage,

  topupChips: userApi.topupChips,

  listAiWorkspace: aiWorkspaceApi.list,
  createAiProject: aiWorkspaceApi.createProject,
  createAiChat: aiWorkspaceApi.createChat,
  updateAiChat: aiWorkspaceApi.updateChat,
  updateAiProject: aiWorkspaceApi.updateProject,

  fetchInnovationNews: innovationNewsApi.fetch,

  aiComplete: aiApi.complete,
};

export type ApiClient = typeof apiClient;
