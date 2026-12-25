import type { CSSProperties } from "react";
import { RacerChip } from "@/features/games/components/racer";
import type { Racer } from "@/features/games/domain/rules";
import { trackProgress } from "@/features/games/domain/scoring";
import { racerNames } from "@/features/games/messages";
import { filmCopy } from "../messages";
import { Scene } from "./scene";

const t = filmCopy.race;
const QUESTIONS = 10;
/** Finishing order; `pace` is how each one gets there, so they overtake. */
const LANES: { racer: Racer; color: number; score: number; pace: string }[] = [
  { racer: "rabbit", color: 7, score: 9150, pace: "cubic-bezier(.6,.1,.7,.7)" },
  { racer: "turtle", color: 3, score: 8420, pace: "linear" },
  { racer: "cat", color: 1, score: 7680, pace: "cubic-bezier(.1,.7,.5,1)" },
  { racer: "rocket", color: 5, score: 6240, pace: "cubic-bezier(.2,.9,.4,1)" },
  {
    racer: "sailboat",
    color: 2,
    score: 4870,
    pace: "cubic-bezier(.5,0,.8,.6)",
  },
];

/** A class race: the real track and racers, run by the scroll. */
export function Race() {
  return (
    <Scene
      id="race-heading"
      ink
      thread={{ motion: "harmonic", turns: 5 }}
      className="space-y-10 py-20 sm:space-y-14 sm:py-32"
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
        <h2 id="race-heading" className="ld-title">
          {t.title}
        </h2>
        <p className="max-w-xl text-ink-muted text-lg leading-relaxed">
          {t.body}
        </p>
      </div>
      <ol aria-label={t.label} className="ld-race space-y-3 sm:space-y-4">
        {LANES.map((lane) => (
          <li key={lane.racer} className="space-y-1.5">
            <p className="flex justify-between text-sm sm:text-base">
              <span className="font-semibold">{racerNames[lane.racer]}</span>
              <span className="num text-ink-muted">{t.points(lane.score)}</span>
            </p>
            <div
              aria-hidden
              className="race-lane relative h-11 overflow-hidden rounded-full sm:h-14"
            >
              <span className="finish-line absolute inset-y-0 right-0 w-3 opacity-70" />
              <span
                className="absolute inset-y-0 left-0"
                style={{
                  width: `${trackProgress(lane.score, QUESTIONS) * 100}%`,
                }}
              >
                <span
                  className="ld-racer absolute inset-0"
                  style={{ "--ld-pace": lane.pace } as CSSProperties}
                >
                  <span className="ticker-tape absolute inset-y-0 right-8 left-3" />
                  <RacerChip
                    racer={lane.racer}
                    color={lane.color}
                    className="-translate-y-1/2 absolute top-1/2 right-0.5"
                  />
                </span>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </Scene>
  );
}
