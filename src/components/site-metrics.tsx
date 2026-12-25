"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * Vercel Web Analytics and Speed Insights (12 §5), fetched once the page is
 * interactive: nobody waits for 3 KB of measuring code before reading. Speed
 * Insights still sees the first paint, which browsers keep on record.
 */
export function SiteMetrics() {
  const [metrics, setMetrics] = useState<ReactNode>(null);

  useEffect(() => {
    let gone = false;
    import("./site-metrics-loaded").then(
      ({ SiteMetricsLoaded }) => {
        if (!gone) setMetrics(<SiteMetricsLoaded />);
      },
      // Offline or blocked: the page does not need it.
      () => {},
    );
    return () => {
      gone = true;
    };
  }, []);

  return metrics;
}
