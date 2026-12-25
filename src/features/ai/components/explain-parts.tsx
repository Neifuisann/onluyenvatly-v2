"use client";

import { type ComponentProps, lazy, Suspense } from "react";

/**
 * The parts of an AI explanation a student can press. Many results have none,
 * so their code comes only with those that do (and is still server-rendered).
 */
const Ask = lazy(() =>
  import("./explain-button").then((m) => ({ default: m.ExplainButton })),
);
const Votes = lazy(() =>
  import("./explanation-votes").then((m) => ({ default: m.ExplanationVotes })),
);

export function ExplainButton(props: ComponentProps<typeof Ask>) {
  return (
    <Suspense>
      <Ask {...props} />
    </Suspense>
  );
}

export function ExplanationVotes(props: ComponentProps<typeof Votes>) {
  return (
    <Suspense>
      <Votes {...props} />
    </Suspense>
  );
}
