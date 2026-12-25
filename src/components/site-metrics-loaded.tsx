"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export function SiteMetricsLoaded() {
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
