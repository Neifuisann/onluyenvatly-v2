"use client";

import { type ComponentProps, lazy, Suspense } from "react";

/**
 * Parts most results do not have, loaded only by those that do (and still
 * server-rendered): the player of a video lesson, the teacher's delete button.
 */
const Replay = lazy(() =>
  import("@/features/video/components/video-replay").then((m) => ({
    default: m.VideoReplay,
  })),
);
const Delete = lazy(() =>
  import("@/features/attempts/components/result/delete-attempt").then((m) => ({
    default: m.DeleteAttempt,
  })),
);

export function VideoReplay(props: ComponentProps<typeof Replay>) {
  return (
    <Suspense>
      <Replay {...props} />
    </Suspense>
  );
}

export function DeleteAttempt(props: ComponentProps<typeof Delete>) {
  return (
    <Suspense>
      <Delete {...props} />
    </Suspense>
  );
}
