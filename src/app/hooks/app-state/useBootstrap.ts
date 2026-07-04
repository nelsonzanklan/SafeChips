import { useCallback } from "react";
import { apiClient } from "@/shared/api/client";
import { getErrorMessage } from "@/shared/api/errors";
import type { LoadState } from "./constants";
import type { BootstrapData, Conversation, Item } from "@/shared/types";

type BootstrapDeps = {
  setLoadState: (state: LoadState) => void;
  setLoadError: (error: string | null) => void;
  setData: React.Dispatch<React.SetStateAction<BootstrapData>>;
  setSelectedItem: React.Dispatch<React.SetStateAction<Item | null>>;
  setSelectedConversation: React.Dispatch<React.SetStateAction<Conversation | null>>;
};

export function useBootstrap({
  setLoadState,
  setLoadError,
  setData,
  setSelectedItem,
  setSelectedConversation,
}: BootstrapDeps) {
  return useCallback(async () => {
    setLoadState("loading");
    setLoadError(null);
    try {
      const bootstrap = await apiClient.bootstrap();
      setData(bootstrap);
      setSelectedItem(bootstrap.items?.[0] ?? null);
      if (bootstrap.conversations?.[0]) {
        const { conversation } = await apiClient.getConversation(bootstrap.conversations[0].id);
        setSelectedConversation(conversation);
      }
      setLoadState("ready");
    } catch (error) {
      setLoadError(getErrorMessage(error));
      setLoadState("error");
    }
  }, [setLoadState, setLoadError, setData, setSelectedItem, setSelectedConversation]);
}
