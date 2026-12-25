"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { trackProgress } from "../../domain/scoring";
import { minStageHeight, stageLayout } from "../../domain/stage-layout";
import type { Standing } from "../../domain/standings";
import { RaceTrack } from "../race-track";
import { RaceScene } from "./race-scene";
import { openStory, tellStory } from "./race-story";

/** Below this height the scene is only a stripe: the lanes take it all. */
const MIN_SCENE = 150;
const SCENE_GAP = 16;

/**
 * Height for the race scene (B-16) above the lanes: what is left once every
 * lane is a comfortable size, up to half the screen. A full class on a small
 * projector gets no scene, so names never pay for scenery.
 */
function sceneHeight(players: number, width: number, height: number) {
  const columns =
    players <= 8 || width < 900 ? 1 : players <= 20 || width < 1200 ? 2 : 3;
  const slot = columns === 1 ? 72 : columns === 2 ? 60 : 46;
  const left = height - Math.ceil(players / columns) * slot - SCENE_GAP;
  const scene = Math.min(left, height * 0.56, width * 0.36);
  return scene < MIN_SCENE ? 0 : Math.floor(scene);
}

/**
 * The track on the projector (B-16). Measures the space it is given and
 * sizes the lanes so the whole class is on screen: nobody can scroll a wall.
 * `fill` takes the height left on the page, with the race scene on top where
 * there is room; otherwise it is a plain list.
 */
export function StageTrack({
  players,
  questionCount,
  waves,
  label,
  fill = false,
}: {
  players: readonly Standing[];
  questionCount: number;
  waves: number | null;
  label: string;
  fill?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  // Before paint: the lanes appear in place instead of sliding into it.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const progress = useCallback(
    (p: Standing) =>
      waves !== null
        ? Math.min(1, p.answered / Math.max(1, waves))
        : trackProgress(p.score, questionCount),
    [waves, questionCount],
  );
  // The story moves on with each new poll (state derived while rendering).
  const [story, setStory] = useState(() => openStory(players, progress));
  if (story.players !== players) setStory(tellStory(story, players, progress));

  const { width, height } = size ?? { width: 1200, height: 600 };
  const scene = fill ? sceneHeight(players.length, width, height) : 0;
  const rest = height - (scene ? scene + SCENE_GAP : 0);
  const layout = stageLayout(players.length, width, fill ? rest : null);
  return (
    <div
      ref={box}
      className="relative flex-1"
      style={{
        minHeight: fill ? minStageHeight(players.length, width) : layout.height,
      }}
    >
      {size && (
        <>
          {scene > 0 && (
            <RaceScene
              players={players}
              progress={progress}
              story={story}
              survival={waves !== null}
              width={width}
              height={scene}
            />
          )}
          <div
            className="absolute inset-x-0"
            // A handful of racers sit a little above the middle.
            style={{
              top: fill
                ? height - rest + Math.max(0, (rest - layout.height) / 3)
                : 0,
            }}
          >
            <RaceTrack
              players={players}
              questionCount={questionCount}
              waves={waves}
              layout={layout}
              story={story}
              label={label}
            />
          </div>
        </>
      )}
    </div>
  );
}
