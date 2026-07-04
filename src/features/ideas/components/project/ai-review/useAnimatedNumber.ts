import { useEffect, useState } from "react";

export function useAnimatedNumber(target: number, duration = 1200, enabled = true) {
  const safe = Number.isFinite(target) ? target : 0;
  const [value, setValue] = useState(enabled ? 0 : safe);

  useEffect(() => {
    if (!enabled) {
      setValue(safe);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const from = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(from + (safe - from) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [safe, duration, enabled]);

  return value;
}
