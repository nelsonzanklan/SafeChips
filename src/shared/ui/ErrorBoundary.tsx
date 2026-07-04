import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
};

type State = {
  hasError: boolean;
  message: string;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Erreur inattendue" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[SafeChips] UI error:", error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: "" });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <main className="error-screen">
          <img src="/mark.svg" alt="" />
          <h1>Un problème est survenu</h1>
          <p>{this.state.message}</p>
          <button className="primary-button" type="button" onClick={this.handleRetry}>
            Recharger l'application
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
