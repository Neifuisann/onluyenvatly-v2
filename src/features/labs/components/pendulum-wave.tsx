import type * as React from "react";
import { labFrameCopy as t } from "../messages";

/** All of them are back where they started after this many seconds. */
const TOGETHER = 40;
const COUNT = 15;
/** The longest swings this often in that time; each next one once more. */
const SLOWEST = 20;
const RELEASE = 34;
/** The moment shown when nothing may move. */
const STILL = 3.1;

/**
 * The lab room's opening (B-17): pendulums on one pivot whose lengths go as
 * T² (l = gT²/4π²), so they drift apart into a snake and meet again. CSS only.
 */
export function PendulumWave() {
  return (
    <figure className="study-wave-figure">
      <div aria-hidden className="study-wave">
        {Array.from({ length: COUNT }, (_, i) => {
          const period = TOGETHER / (SLOWEST + i);
          const angle = RELEASE * Math.cos((2 * Math.PI * STILL) / period);
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed set
              key={i}
              style={
                {
                  "--long": `${((SLOWEST / (SLOWEST + i)) ** 2 * 100).toFixed(2)}%`,
                  "--half": `${(period / 2).toFixed(5)}s`,
                  "--still": `${angle.toFixed(1)}deg`,
                  "--release": `${RELEASE}deg`,
                  "--mix": `${Math.round((i / (COUNT - 1)) * 100)}%`,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
      <figcaption>{t.heroCaption}</figcaption>
    </figure>
  );
}
