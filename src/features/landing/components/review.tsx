import { clsx } from "clsx";
import { Check, X } from "lucide-react";
import type { CSSProperties } from "react";
import { FADE_PER_TURN, fadePaths } from "../domain/trace";
import { filmCopy } from "../messages";
import { Scene } from "./scene";

const t = filmCopy.review;
const BOX = { width: 1000, middle: 200, amplitude: 170 };
const TURNS = 3.25;
const { curve, above, below } = fadePaths(TURNS, BOX);

/** Mistakes as a damped oscillation: each round of review, a smaller swing. */
export function Review() {
  return (
    <Scene
      id="review-heading"
      thread={{ motion: "damped", turns: 5, caption: t.motion }}
      className="space-y-10 py-20 sm:space-y-14 sm:py-32"
    >
      <div className="max-w-3xl space-y-5">
        <h2 id="review-heading" className="ld-title">
          {t.title}
        </h2>
        <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
          {t.body}
        </p>
      </div>
      <div className="ld-fade relative aspect-[10/9] sm:aspect-[5/2]">
        <svg
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          role="presentation"
          aria-hidden
          className="absolute inset-0 size-full fill-none"
        >
          <path
            d="M0 200H1000"
            className="stroke-input"
            vectorEffect="non-scaling-stroke"
          />
          {[above, below].map((d) => (
            <path
              key={d}
              d={d}
              className="stroke-input"
              strokeDasharray="4 6"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path
            d={curve}
            className="ld-fade-curve stroke-primary"
            strokeWidth="4"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ol>
          {t.marks.map((mark, i) => (
            <li
              key={mark}
              className="absolute flex items-center gap-2.5"
              style={
                {
                  left: `${(i / TURNS) * 100}%`,
                  top: `${((BOX.middle - BOX.amplitude * FADE_PER_TURN ** i) / 400) * 100}%`,
                } as CSSProperties
              }
            >
              <span
                aria-hidden
                className={clsx(
                  "-my-4 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-background",
                  i > 0 && "-ml-4",
                  i === 0
                    ? "bg-danger text-danger-foreground"
                    : "bg-success text-success-foreground",
                )}
              >
                {i === 0 ? (
                  <X className="size-4" strokeWidth={3} />
                ) : (
                  <Check className="size-4" strokeWidth={3} />
                )}
              </span>
              <span
                className={clsx(
                  "whitespace-nowrap font-display font-semibold sm:text-xl",
                  i > 0 && "-translate-x-1/2 absolute bottom-7 left-0",
                )}
              >
                {mark}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Scene>
  );
}
