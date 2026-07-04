import { AppContext } from "@/app/providers/context";
import { useAppState } from "@/app/hooks/useAppState";
import { RootLayout } from "@/app/layouts/RootLayout";
import { BootstrapError } from "@/shared/ui/BootstrapError";
import { LoadingScreen } from "@/shared/ui/LoadingScreen";

export function AppProvider() {
  const { context, loadState, loadError, retryBootstrap } = useAppState();

  if (loadState === "loading") {
    return <LoadingScreen />;
  }

  if (loadState === "error") {
    return <BootstrapError message={loadError ?? "Erreur inconnue"} onRetry={retryBootstrap} />;
  }

  return (
    <AppContext.Provider value={context}>
      <RootLayout />
    </AppContext.Provider>
  );
}
