"use client";

import dynamic from "next/dynamic";

/**
 * An attempt is a test, a video lesson or a game, never two: the latter two
 * load only when they are the one (still server-rendered). Through a client
 * file because `dynamic` in a server component does not split client code.
 */
export const VideoLesson = dynamic(() =>
  import("@/features/video/components/video-lesson").then((m) => m.VideoLesson),
);
export const ZombieGame = dynamic(() =>
  import("@/features/zombie/components/zombie-game").then((m) => m.ZombieGame),
);
