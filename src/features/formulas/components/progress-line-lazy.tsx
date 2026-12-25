"use client";

import dynamic from "next/dynamic";

/** The progress is only in this browser, so its code can follow the sheet. */
export const ProgressLine = dynamic(
  () => import("./progress-line").then((m) => m.ProgressLine),
  { ssr: false, loading: () => <div aria-hidden className="h-8" /> },
);
