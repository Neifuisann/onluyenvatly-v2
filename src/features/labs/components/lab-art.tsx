import type * as React from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { LabId } from "../domain/topics";

/** Points of a sine across `from…to`, for the drawings below. */
const wave = (
  from: number,
  to: number,
  mid: number,
  a: number,
  turns: number,
) =>
  Array.from({ length: 49 }, (_, i) => {
    const x = from + ((to - from) * i) / 48;
    const y = mid - a * Math.sin((i / 48) * turns * 2 * Math.PI);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

const sun = "fill-accent";
const main = "stroke-primary";
const quiet = "stroke-ink-muted";

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const vars = (v: Vars) => v;

/** A ball with the stage's light on its upper left. */
const Ball = ({ x = 0, y = 0, r }: { x?: number; y?: number; r: number }) => (
  <>
    <circle cx={x} cy={y} r={r * 2.6} className="study-halo" />
    <circle cx={x} cy={y} r={r} className={sun} />
    <circle cx={x} cy={y} r={r} className="study-lit" />
  </>
);

const Cart = ({ x, tone }: { x: number; tone: string }) => (
  <>
    <rect x={x} y={40} width={28} height={25} rx={5} className={tone} />
    <rect
      x={x + 3}
      y={42.5}
      width={22}
      height={4}
      rx={2}
      className="fill-ink-foreground"
      opacity={0.45}
    />
  </>
);

const NUCLEI = 28;
/** Half-lives the decay drawing covers. */
const HALVES = 3.5;

/**
 * One moving still per experiment, 160 × 90, in the stage's own colours. Each
 * moves as the real thing does (app/styles/study.css): a cosine for what
 * swings, t² for what falls, a straight line for a molecule between walls.
 */
const ART: Record<LabId, ReactNode> = {
  // 0, 1, 4, 9, 16 sixteenths of the way: equal times apart.
  fall: (
    <g className="study-clock">
      {[0, 0.25, 0.5, 0.75, 1].map((at) => (
        <circle
          key={at}
          cx={80}
          cy={12 + 56 * at * at}
          r={6}
          className={cn(sun, "study-strobe")}
          style={vars({ "--at": at })}
        />
      ))}
      <path d="M20 76H140" className={quiet} strokeWidth={2} />
      <path
        d="M112 12V68M108 12H112M108 26H112M108 40H112M108 54H112M108 68H112"
        className={quiet}
        opacity={0.5}
      />
      <g className="study-drop">
        <Ball x={80} y={12} r={7} />
      </g>
    </g>
  ),
  // Equal masses, elastic: the one that hits stops, the other leaves with
  // its speed, and the ends send them back.
  collision: (
    <>
      <path d="M4 68H156" className={quiet} strokeWidth={2} />
      <path
        d="M6 44V66M154 44V66"
        className={quiet}
        strokeWidth={4}
        opacity={0.6}
      />
      <path
        d="M16 73H144"
        className={main}
        strokeWidth={2}
        strokeDasharray="0.1 8"
      />
      <g className="study-cart-1">
        <Cart x={52} tone="fill-primary" />
      </g>
      <g className="study-cart-2">
        <Cart x={80} tone={sun} />
      </g>
      <path
        d="M80 34V24M71 36L65 28M89 36L95 28"
        className="study-hit stroke-ink-foreground"
        strokeWidth={2}
      />
    </>
  ),
  spring: (
    <>
      <path d="M12 26V66H148" className={quiet} strokeWidth={2} />
      <path
        d="M12 50H18L23 41L31 59L39 41L47 59L55 41L63 59L71 41L76 50H82"
        className={cn(main, "study-coil")}
        strokeWidth={2.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <g className="study-mass">
        <rect x={82} y={36} width={29} height={29} rx={5} className={sun} />
        <rect
          x={86}
          y={39}
          width={21}
          height={4}
          rx={2}
          className="fill-ink-foreground"
          opacity={0.6}
        />
      </g>
      <path d="M97 70V75" className={quiet} strokeWidth={2} />
    </>
  ),
  pendulum: (
    <>
      <path d="M58 11H102" className={quiet} strokeWidth={4} />
      <path
        d="M80 12V82"
        className={quiet}
        strokeWidth={1}
        strokeDasharray="2 5"
      />
      <path
        d="M43.8 61.8A61.6 61.6 0 0 0 116.2 61.8"
        className={quiet}
        strokeWidth={1.5}
        strokeDasharray="3 5"
      />
      {[2, 1, 0].map((i) => (
        <g
          key={i}
          className="study-swing"
          opacity={i ? 0.35 / i : 1}
          style={vars({ "--late": `${i * 0.07}s` })}
        >
          <path
            d="M80 12V73"
            className="stroke-ink-foreground"
            strokeWidth={i ? 0.6 : 1.6}
          />
          <Ball x={80} y={73.6} r={8.5} />
        </g>
      ))}
    </>
  ),
  ripple: (
    <>
      {[60, 100].flatMap((cx) =>
        [0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={`${cx}-${i}`}
            cx={cx}
            cy={45}
            r={72}
            className={cn(main, "study-ring")}
            strokeWidth={2.5}
            vectorEffect="non-scaling-stroke"
            style={vars({ "--i": i })}
          />
        )),
      )}
      <Ball x={60} y={45} r={4.5} />
      <Ball x={100} y={45} r={4.5} />
    </>
  ),
  // The screen moves away: i = λD/a grows, the middle fringe stays.
  young: (
    <>
      <g className="study-fringes">
        {Array.from({ length: 15 }, (_, i) => (
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
            key={i}
            className={sun}
            opacity={Math.max(0.12, 1 - Math.abs(i - 7) * 0.14)}
          >
            <rect
              x={-4.5 + (i - 7) * 16}
              y={12}
              width={9}
              height={66}
              rx={4}
              opacity={0.45}
            />
            <rect x={-2 + (i - 7) * 16} y={18} width={4} height={54} rx={2} />
          </g>
        ))}
      </g>
    </>
  ),
  string: (
    <>
      <polygon
        points={wave(16, 144, 45, 26, 1.5)}
        className="fill-primary"
        opacity={0.16}
      />
      <polygon
        points={wave(16, 144, 45, -26, 1.5)}
        className="fill-primary"
        opacity={0.16}
      />
      {[2, 1, 0].map((i) => (
        <polyline
          key={i}
          points={wave(16, 144, 45, 26, 1.5)}
          className={cn(main, "study-string")}
          strokeWidth={i ? 1.5 : 3}
          opacity={i ? 0.4 / i : 1}
          vectorEffect="non-scaling-stroke"
          style={vars({ "--late": `${i * 0.08}s` })}
        />
      ))}
      {[16, 58.7, 101.3, 144].map((x) => (
        <Ball key={x} x={x} y={45} r={3.8} />
      ))}
    </>
  ),
  phase: (
    <g className="study-clock">
      <path d="M22 12V76H146" className={quiet} strokeWidth={2} />
      <path
        d="M22 72L34 58H60L88 26H142"
        className={quiet}
        strokeWidth={1.5}
        strokeDasharray="3 5"
      />
      <path
        d="M22 72L34 58H60L88 26H142"
        className={cn(main, "study-traced")}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <g className="study-heat">
        <Ball r={5} />
      </g>
    </g>
  ),
  gas: (
    <>
      <path d="M102 17H24V73H102" className="fill-primary" opacity={0.12} />
      <path d="M138 17H24V73H138" className={quiet} strokeWidth={2.5} />
      <path d="M105 21V69M105 45H142" className={main} strokeWidth={6} />
      {Array.from({ length: 11 }, (_, i) => (
        <g
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
          key={i}
          className="study-fly-x"
          style={vars({
            "--d": `${(1.5 + ((i * 0.618) % 1) * 1.7).toFixed(2)}s`,
            "--from": `${(-((i * 0.754) % 1) * 5).toFixed(2)}s`,
          })}
        >
          <g
            className="study-fly-y"
            style={vars({
              "--d": `${(0.9 + ((i * 0.382) % 1) * 1.6).toFixed(2)}s`,
              "--from": `${(-((i * 0.569) % 1) * 4).toFixed(2)}s`,
            })}
          >
            <circle cx={29.5} cy={22.5} r={3.8} className={sun} />
          </g>
        </g>
      ))}
    </>
  ),
  // Each nucleus goes dark at its own time; the curve counts what is left.
  decay: (
    <g className="study-clock">
      {Array.from({ length: NUCLEI }, (_, i) => (
        <circle
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
          key={i}
          cx={14 + (i % 7) * 10}
          cy={28 + Math.floor(i / 7) * 11}
          r={3.8}
          className={cn(sun, "study-nucleus")}
          style={vars({
            // 11 and 28 share no factor, so every share of the law is used once.
            "--at": (
              -Math.log2(1 - (((i * 11) % NUCLEI) + 0.5) / NUCLEI) / HALVES
            ).toFixed(3),
          })}
        />
      ))}
      <path d="M94 16V74H150" className={quiet} strokeWidth={2} />
      {["study-ghost", "study-traced"].map((name) => (
        <polyline
          key={name}
          points={Array.from({ length: 29 }, (_, i) => {
            const s = i / 28;
            return `${(94 + 54 * s).toFixed(1)},${(74 - 54 * 2 ** (-HALVES * s)).toFixed(1)}`;
          }).join(" ")}
          className={cn(main, name)}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ))}
    </g>
  ),
};

/**
 * Decoration: the experiment's name always stands next to it. It moves while
 * its link is hovered or focused, and all the time in the lab room.
 */
export function LabArt({ id, className }: { id: LabId; className?: string }) {
  return (
    <span aria-hidden className={cn("dark study-art", className)}>
      <svg
        viewBox="0 0 160 90"
        fill="none"
        strokeLinecap="round"
        role="presentation"
        className="block w-full"
        style={vars({
          "--halo": `url(#halo-${id})`,
          "--lit": `url(#lit-${id})`,
        })}
      >
        <defs>
          <radialGradient id={`halo-${id}`}>
            <stop stopColor="var(--accent)" stopOpacity={0.5} />
            <stop offset={0.5} stopColor="var(--accent)" stopOpacity={0.14} />
            <stop offset={1} stopColor="var(--accent)" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`lit-${id}`} cx={0.34} cy={0.32} r={0.75}>
            <stop stopColor="var(--ink-foreground)" stopOpacity={0.85} />
            <stop
              offset={0.42}
              stopColor="var(--ink-foreground)"
              stopOpacity={0}
            />
            <stop offset={0.6} stopColor="var(--ink)" stopOpacity={0} />
            <stop offset={1} stopColor="var(--ink)" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        {ART[id]}
      </svg>
    </span>
  );
}
