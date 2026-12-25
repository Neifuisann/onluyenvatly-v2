"use client";

import { clsx } from "clsx";
import { Check, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import { springPeriod, verdict, wavePath } from "../domain/spring";

/** 1 s of physics lasts 3 s on screen: slow enough to follow. */
const SLOW = 3;
/** Seconds of motion drawn in the graph. */
const SHOWN = 1.4;
/** Screen seconds the springs move after a choice, and once on arrival. */
const RUN = 14;
const GREETING = 5;

const WALL = 14;
const REST = 164;
const REACH = 52;
const LENGTH = REST - WALL;
const REAL = springPeriod(1, 100);

/** Eleven coils between the wall and the mass, drawn at rest length. */
const COILS = `M${WALL} 38h8${Array.from(
  { length: 11 },
  (_, i) => `l6 ${i % 2 ? 22 : i ? -22 : -11}l6 0`,
).join("")}L${REST} 38`;

const GRAPH = { width: 320, middle: 30, amplitude: 22 };
const REAL_WAVE = wavePath(REAL, SHOWN, GRAPH);

export type SpringCopy = {
  question: string;
  type: string;
  badge: string;
  stem: string;
  options: readonly { label: string; seconds: number }[];
  /** Names the group of answers. */
  answers: string;
  invite: string;
  real: string;
  yours: string;
  slow: string;
  verdicts: Record<
    "right" | "fast" | "slow",
    { title: string; body: ReactNode }
  >;
};

/** One spring or mass: half a period per swing, for `seconds` in all. */
const swing = (period: number, seconds: number): CSSProperties => {
  const half = (period * SLOW) / 2;
  return {
    animationDuration: `${half}s`,
    animationIterationCount: seconds / half,
  };
};

/**
 * The landing hero: a question the visitor can answer, marked by physics. A
 * dashed ghost swings with the period they picked; with the right answer it
 * never leaves the real mass. Transforms only (no script per frame), it ends
 * by itself, and with reduced motion the graph alone tells the story.
 */
export function SpringQuestion({
  copy: t,
  cheer,
}: {
  copy: SpringCopy;
  /** Shown next to the verdict of a right answer. */
  cheer: ReactNode;
}) {
  const [picked, setPicked] = useState<number>();
  const choice = picked === undefined ? undefined : t.options[picked];
  const result = choice && verdict(choice.seconds, REAL);
  const right = result === "right";
  const seconds = choice ? RUN : GREETING;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-ink px-3 py-1 font-bold font-display text-ink-foreground text-sm">
          {t.question}
        </span>
        <span className="text-muted-foreground text-sm">{t.type}</span>
        <span className="ml-auto rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent-text text-sm">
          {t.badge}
        </span>
      </div>
      <p className="text-[1.0625rem] leading-relaxed">{t.stem}</p>

      {/* A new choice remounts the drawing, so both masses start together. */}
      <div
        key={picked ?? "idle"}
        aria-hidden
        className="overflow-hidden rounded-lg bg-muted/70"
      >
        <svg viewBox="0 0 320 72" className="block w-full">
          <title>{t.stem}</title>
          <path
            d="M14 12v46h292"
            className="fill-none stroke-input"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={COILS}
            className="animate-coil fill-none stroke-muted-foreground"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={
              {
                ...swing(REAL, seconds),
                transformOrigin: `${WALL}px 38px`,
                "--coil-from": (LENGTH + REACH) / LENGTH,
                "--coil-to": (LENGTH - REACH) / LENGTH,
              } as CSSProperties
            }
          />
          <g
            className="animate-swing"
            style={
              {
                ...swing(REAL, seconds),
                "--swing": `${REACH}px`,
              } as CSSProperties
            }
          >
            <rect
              x={REST}
              y="18"
              width="40"
              height="39"
              rx="8"
              className="fill-primary"
            />
            <text
              x={REST + 20}
              y="43"
              textAnchor="middle"
              className="fill-primary-foreground font-bold font-display text-[13px]"
            >
              m
            </text>
          </g>
          {choice && (
            <g
              className="animate-swing"
              style={
                {
                  ...swing(choice.seconds, seconds),
                  "--swing": `${REACH}px`,
                } as CSSProperties
              }
            >
              <rect
                x={REST - 4}
                y="14"
                width="48"
                height="47"
                rx="11"
                className={clsx(
                  "fill-none",
                  right ? "stroke-success" : "stroke-danger",
                )}
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
            </g>
          )}
        </svg>
        <div className="border-border/70 border-t">
          <svg
            viewBox="0 0 320 60"
            preserveAspectRatio="none"
            className="block h-14 w-full"
          >
            <title>{t.real}</title>
            <path
              d="M0 30H320"
              className="stroke-input/50"
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
            />
            {choice && (
              <g
                className="animate-trace"
                style={{ animationDuration: `${SHOWN * SLOW}s` }}
              >
                <path
                  d={REAL_WAVE}
                  className="fill-none stroke-primary"
                  strokeWidth={right ? 6 : 3}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={wavePath(choice.seconds, SHOWN, GRAPH)}
                  className={clsx(
                    "fill-none",
                    right ? "stroke-success-soft" : "stroke-danger",
                  )}
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Always there, so a choice does not move the page. */}
      <p
        aria-hidden
        className={clsx(
          "flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground text-xs",
          !choice && "invisible",
        )}
      >
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-xs bg-primary" />
          {t.real}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={clsx(
              "size-3 rounded-xs border-2 border-dashed",
              right ? "border-success" : "border-danger",
            )}
          />
          {t.yours}
        </span>
        <span className="ml-auto">{t.slow}</span>
      </p>

      {/* biome-ignore lint/a11y/useSemanticElements: toggle buttons, not a form fieldset */}
      <div
        role="group"
        aria-label={t.answers}
        className="grid grid-cols-2 gap-2"
      >
        {t.options.map((option, i) => {
          const on = i === picked;
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={on}
              onClick={() => setPicked(i)}
              className={clsx(
                "flex min-h-13 items-center gap-3 rounded-lg border-2 px-3 text-left transition-[border-color,background-color,transform] active:scale-[0.98]",
                !on &&
                  "border-border hover:border-primary/60 hover:bg-muted/50",
                on && right && "border-success bg-success-soft",
                on && !right && "border-danger bg-danger-soft",
              )}
            >
              <span
                aria-hidden
                className={clsx(
                  "flex size-8 shrink-0 items-center justify-center rounded-full font-bold font-display text-sm",
                  !on && "bg-muted",
                  on && right && "bg-success text-success-foreground",
                  on && !right && "bg-danger text-danger-foreground",
                )}
              >
                {!on ? (
                  "ABCD"[i]
                ) : right ? (
                  <Check className="size-4" strokeWidth={3} />
                ) : (
                  <X className="size-4" strokeWidth={3} />
                )}
              </span>
              <span className="num whitespace-nowrap">{option.label}</span>
            </button>
          );
        })}
      </div>

      <output className="flex min-h-22 items-center gap-3 text-sm">
        {!result ? (
          <span className="font-medium text-base">{t.invite}</span>
        ) : (
          <>
            {right && cheer}
            <span className="space-y-1">
              <b
                className={clsx(
                  "block text-base",
                  right ? "text-success-text" : "text-danger-text",
                )}
              >
                {t.verdicts[result].title}
              </b>
              <span className="block text-muted-foreground">
                {t.verdicts[result].body}
              </span>
            </span>
          </>
        )}
      </output>
    </div>
  );
}
