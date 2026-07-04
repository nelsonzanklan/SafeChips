import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "@/app/providers/AppProvider";
import { ToastProvider, ToastStack } from "@/app/providers/ToastProvider";
import { ErrorBoundary } from "@/shared/ui/ErrorBoundary";

export default function AppShell() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="*" element={<AppProvider />} />
          </Routes>
        </BrowserRouter>
        <ToastStack />
      </ToastProvider>
    </ErrorBoundary>
  );
}
