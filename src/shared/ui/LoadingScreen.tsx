export function LoadingScreen({ label = "Chargement de SafeChips…" }: { label?: string }) {
  return (
    <main className="loading-screen">
      <img src="/mark.svg" alt="" />
      <strong>{label}</strong>
    </main>
  );
}
