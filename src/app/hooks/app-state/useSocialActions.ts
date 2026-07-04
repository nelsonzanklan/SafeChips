import { useCallback } from "react";
import type { FormEvent } from "react";
import { apiClient } from "@/shared/api/client";
import type { useRunSafe } from "@/shared/hooks/useRunSafe";
import type { BootstrapData, Conversation, Item } from "@/shared/types";

type Run = ReturnType<typeof useRunSafe>;

type SocialActionDeps = {
  run: Run;
  requireAuth: (mode?: "signin" | "signup") => boolean;
  navigate: (view: string) => void;
  data: BootstrapData;
  selectedItem: Item | null;
  selectedConversation: Conversation | null;
  setData: React.Dispatch<React.SetStateAction<BootstrapData>>;
  setSelectedItem: React.Dispatch<React.SetStateAction<Item | null>>;
  setSelectedConversation: React.Dispatch<React.SetStateAction<Conversation | null>>;
};

export function useSocialActions(deps: SocialActionDeps) {
  const {
    run,
    requireAuth,
    navigate,
    data,
    selectedItem,
    selectedConversation,
    setData,
    setSelectedItem,
    setSelectedConversation,
  } = deps;

  const followUser = useCallback(
    async (userId: number) => {
      if (!userId || userId === data.user?.id || !requireAuth()) return;
      const response = await run(() => apiClient.followUser(userId));
      if (!response) return;
      setData((current) => ({ ...current, people: response.people, stats: response.stats }));
      if (selectedItem?.creator?.id === response.person.id) {
        setSelectedItem({ ...selectedItem, creator: response.person });
      }
    },
    [data.user?.id, requireAuth, run, selectedItem, setData, setSelectedItem],
  );

  const markConversationRead = useCallback(
    (conversationId: number) => {
      setData((current) => ({
        ...current,
        conversations: current.conversations.map((c) =>
          c.id === conversationId ? { ...c, unread: false } : c,
        ),
      }));
    },
    [setData],
  );

  const openConversation = useCallback(
    async (userId: number) => {
      if (!userId || userId === data.user?.id || !requireAuth()) return;
      const response = await run(() => apiClient.createConversation(userId));
      if (!response) return;
      setSelectedConversation(response.conversation);
      setData((current) => ({ ...current, conversations: response.conversations }));
      markConversationRead(response.conversation.id);
      navigate("inbox");
    },
    [data.user?.id, requireAuth, run, navigate, setData, setSelectedConversation, markConversationRead],
  );

  const selectConversation = useCallback(
    async (conversationId: number) => {
      const response = await run(() => apiClient.getConversation(conversationId));
      if (!response) return;
      setSelectedConversation(response.conversation);
      markConversationRead(conversationId);
    },
    [run, setSelectedConversation, markConversationRead],
  );

  const submitMessage = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!selectedConversation) return;
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
      const response = await run(() => apiClient.sendMessage(selectedConversation.id, payload));
      if (!response) return;
      setSelectedConversation(response.conversation);
      setData((current) => ({
        ...current,
        conversations: response.conversations,
        stats: response.stats ?? current.stats,
      }));
      event.currentTarget.reset();
    },
    [selectedConversation, run, setData, setSelectedConversation],
  );

  const submitPost = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!requireAuth()) return;
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
      const response = await run(() => apiClient.createPost(payload), { successMessage: "Post publié" });
      if (!response) return;
      setData((current) => ({
        ...current,
        posts: [response.post, ...current.posts],
        stats: response.stats,
      }));
      event.currentTarget.reset();
    },
    [requireAuth, run, setData],
  );

  const votePost = useCallback(
    async (postId: number) => {
      const response = await run(() => apiClient.votePost(postId), { silent: true });
      if (!response) return;
      setData((current) => ({
        ...current,
        posts: current.posts.map((post) => (post.id === response.post.id ? response.post : post)),
      }));
    },
    [run, setData],
  );

  const submitPostReply = useCallback(
    async (postId: number, body: string) => {
      const response = await run(() => apiClient.replyPost(postId, body));
      if (!response) return;
      setData((current) => ({
        ...current,
        posts: current.posts.map((post) => (post.id === response.post.id ? response.post : post)),
      }));
    },
    [run, setData],
  );

  return {
    followUser,
    openConversation,
    selectConversation,
    submitMessage,
    submitPost,
    votePost,
    submitPostReply,
  };
}
