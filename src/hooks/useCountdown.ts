import { useEffect, useState } from "react";
import { computeCountdown } from "../lib/time";
import type { CountdownSnapshot } from "../types/countdown";

/**
 * Isolated 1-second timer aligned to the next wall-clock second boundary.
 * Scoped to the countdown display so the rest of the application does not re-render every tick.
 */
export function useCountdown(): CountdownSnapshot {
  const [snapshot, setSnapshot] = useState<CountdownSnapshot>(() =>
    computeCountdown(),
  );

  useEffect(() => {
    let intervalId: number | null = null;
    const msUntilNextSecond = 1000 - (Date.now() % 1000);

    const alignTimeoutId = window.setTimeout(() => {
      setSnapshot(computeCountdown());
      intervalId = window.setInterval(() => {
        setSnapshot(computeCountdown());
      }, 1000);
    }, msUntilNextSecond);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setSnapshot(computeCountdown());
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearTimeout(alignTimeoutId);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return snapshot;
}
