import type { CSSProperties } from "react";
import {
  linearEasing,
  MOTIONS,
  type MotionName,
  sampleMotion,
  threadPath,
} from "../domain/trace";

/**
 * One piece of the thread that runs down the page: a pen swings with the
 * scroll and leaves its trace beside the text. Pieces start and end at
 * equilibrium, so they join. Without scroll timelines the whole trace is
 * simply there.
 */
export function Thread({
  id,
  motion,
  turns,
  caption,
}: {
  id: string;
  motion: MotionName;
  /** Periods over the height of the scene. */
  turns: number;
  /** What kind of motion it is; shown where there is room. */
  caption?: string;
}) {
  const samples = sampleMotion(MOTIONS[motion], turns);
  // Drawn twice, sent once.
  const trace = `${id}-trace`;
  return (
    <div
      aria-hidden
      className="ld-thread"
      style={{ "--ld-motion": linearEasing(samples) } as CSSProperties}
    >
      <svg
        viewBox="-50 0 100 100"
        preserveAspectRatio="none"
        role="presentation"
        className="absolute inset-0 size-full fill-none"
      >
        <defs>
          <path
            id={trace}
            d={threadPath(samples, 42)}
            vectorEffect="non-scaling-stroke"
          />
        </defs>
        <path d="M0 0V100" className="ld-thread-axis" />
        <use href={`#${trace}`} className="ld-thread-ghost" />
      </svg>
      <svg
        viewBox="-50 0 100 100"
        preserveAspectRatio="none"
        role="presentation"
        className="ld-thread-drawn absolute inset-0 size-full fill-none"
      >
        <use href={`#${trace}`} />
      </svg>
      <div className="ld-thread-pen">
        <span />
      </div>
      {caption && <span className="ld-thread-caption">{caption}</span>}
    </div>
  );
}
