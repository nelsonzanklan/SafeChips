import { SIGNAL_LABELS } from "@/shared/lib/constants/signals";

export function SignalMetric({ item, signalKey }) {
  return (
    <div className="signal-metric">
      <strong>{item.signals?.[signalKey] || 0}</strong>
      <span>{SIGNAL_LABELS[signalKey]}</span>
    </div>
  );
}
