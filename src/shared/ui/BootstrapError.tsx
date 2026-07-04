type BootstrapErrorProps = {
  message: string;
  onRetry: () => void;
};

export function BootstrapError({ message, onRetry }: BootstrapErrorProps) {
  return (
    <main className="error-screen">
      <img src="/mark.svg" alt="" />
      <h1>Impossible de charger SafeChips</h1>
      <p>{message}</p>
      <button className="primary-button" type="button" onClick={onRetry}>
        Réessayer
      </button>
    </main>
  );
}
