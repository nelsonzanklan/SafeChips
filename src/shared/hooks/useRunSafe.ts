import { useCallback } from "react";
import { getErrorMessage } from "@/shared/api/errors";

type ToastApi = {
  error: (message: string) => void;
  success?: (message: string) => void;
};

export type RunSafeOptions = {
  /** Ne pas afficher de toast en cas d'erreur */
  silent?: boolean;
  /** Message de succès optionnel */
  successMessage?: string;
};

/**
 * Exécute une action async avec gestion d'erreur centralisée.
 * Retourne `undefined` si l'action échoue.
 */
export function useRunSafe(toast: ToastApi) {
  return useCallback(
    async <T,>(action: () => Promise<T>, options: RunSafeOptions = {}): Promise<T | undefined> => {
      try {
        const result = await action();
        if (options.successMessage && toast.success) {
          toast.success(options.successMessage);
        }
        return result;
      } catch (error) {
        if (!options.silent) {
          toast.error(getErrorMessage(error));
        }
        return undefined;
      }
    },
    [toast],
  );
}
