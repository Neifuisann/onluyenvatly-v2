import { clsx } from "clsx";
import type { ReactNode } from "react";
import type { Racer } from "../domain/rules";

/*
 * The racers, drawn: side view, facing the finish line, standing on y = 50 of
 * a 72 × 52 box. The body takes the player's color (`currentColor`); ink
 * outlines keep it readable at 40 px on a projector. Wheels, flame and
 * propeller carry `gm-*` classes: games.css turns them only while the racer
 * runs (`.gm-running`). Small chips keep the icons in `racer.tsx`.
 */

const INK = "var(--racer-ink)";
const LIGHT = "var(--ink-foreground)";
/** A shaded part of the body. */
const SHADE = "color-mix(in oklab, currentColor 72%, var(--racer-ink))";

function Wheel({
  x,
  y,
  r,
  thin = false,
}: {
  x: number;
  y: number;
  r: number;
  /** A bicycle's: spokes and a pale rim, open in between. */
  thin?: boolean;
}) {
  if (thin)
    return (
      <g className="gm-wheel" fill="none">
        <circle cx={x} cy={y} r={r - 1} strokeWidth={5} />
        <circle cx={x} cy={y} r={r - 1} stroke={LIGHT} strokeWidth={2} />
        <path
          d={`M${x - r + 2} ${y}h${2 * r - 4}M${x} ${y - r + 2}v${2 * r - 4}`}
          stroke={LIGHT}
          strokeWidth={0.8}
        />
      </g>
    );
  return (
    <g className="gm-wheel">
      <circle cx={x} cy={y} r={r} fill={INK} stroke={LIGHT} strokeWidth={1.2} />
      <circle cx={x} cy={y} r={r * 0.5} fill={LIGHT} strokeWidth={0} />
      <path
        d={`M${x - r * 0.5} ${y}h${r}M${x} ${y - r * 0.5}v${r}`}
        strokeWidth={1.4}
      />
    </g>
  );
}

const ART: Record<Racer, ReactNode> = {
  rabbit: (
    <>
      <path d="M46 19C38 14 30 5 34 3s13 6 16 14" fill={SHADE} />
      <path d="M50 17C45 10 42 1 46 1s9 8 9 16" fill="currentColor" />
      <circle cx="9" cy="31" r="5" fill={LIGHT} />
      <path d="M17 42c-5 2-9 4-10 7h13l6-5" fill={SHADE} />
      <path d="M43 40l7 9h8c0-3-4-5-7-7" fill={SHADE} />
      <path
        d="M11 34c0-9 9-14 18-13 7 0 10 3 16 3 6 7 4 18-6 19-8 2-28 4-28-9z"
        fill="currentColor"
      />
      <path
        d="M17 38c1-7 12-8 14-1 1 6-6 9-10 12H9c0-4 6-5 8-11z"
        fill="currentColor"
      />
      <path
        d="M42 25c0-7 6-10 12-10s12 5 12 10-6 9-12 9-12-3-12-9z"
        fill="currentColor"
      />
      <circle cx="56" cy="22" r="2.2" fill={INK} strokeWidth={0} />
      <path d="M64 25l3 1M59 30c2 0 3-1 4-2" fill="none" />
    </>
  ),
  rocket: (
    <>
      <path
        className="gm-flame"
        d="M17 20C9 19 5 23 1 27c4 4 8 8 16 7z"
        fill="var(--accent)"
      />
      <path d="M26 17L15 5h13l13 10M26 37L15 49h13l13-10" fill={SHADE} />
      <path
        d="M16 18c12-6 34-7 54 9-20 16-42 15-54 9-2-6-2-12 0-18z"
        fill="currentColor"
      />
      <path
        d="M55 17.500c5 2 10 5 15 9.5-5 4.5-10 7.5-15 9.5 3-6 3-13 0-19z"
        fill={LIGHT}
      />
      <circle cx="43" cy="27" r="6" fill={LIGHT} />
      <circle cx="43" cy="27" r="2.6" fill={INK} strokeWidth={0} />
      <path d="M17 27h14" />
    </>
  ),
  car: (
    <>
      <path d="M9 23v11" strokeWidth={4} />
      <path d="M3 19h15v4H3z" fill={SHADE} />
      <path
        d="M4 34c8-3 13-4 18-5 5-8 10-11 18-11 7 0 10 6 13 11 8 1 15 4 17 11 0 3-1 4-3 4H6c-3 0-4-7-2-10z"
        fill="currentColor"
      />
      <path d="M29 29c3-5 6-7 10-7 4 0 6 3 8 7z" fill={LIGHT} />

      <path d="M62 35h7" stroke="var(--accent)" strokeWidth={3.5} />
      <path d="M24 35h28" />
      <Wheel x={18} y={42} r={8} />
      <Wheel x={56} y={42} r={8} />
    </>
  ),
  bike: (
    <>
      <Wheel x={16} y={39} r={11} thin />
      <Wheel x={57} y={39} r={11} thin />
      <path
        d="M16 39l10-15h22l9 15M26 24l10 15H16M36 39l12-15-3-7h7"
        fill="none"
        strokeWidth={6}
      />
      <path
        d="M16 39l10-15h22l9 15M26 24l10 15H16M36 39l12-15-3-7h7"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
      />
      <path
        d="M22 19c3-9 10-12 18-10l8 9-4 3-9-5-6 7 8 8-4 9-4-2 2-6-9-7c-1-2-1-4 0-6z"
        fill="currentColor"
      />
      <circle cx="46" cy="8" r="6.5" fill={LIGHT} />
      <path d="M39 8c0-5 4-7 8-7 4 0 7 3 7 6z" fill={SHADE} />
    </>
  ),
  plane: (
    <>
      <path d="M12 23L4 9h9l11 12" fill={SHADE} />
      <path
        d="M8 24c12-5 34-8 48-6 8 1 11 5 11 9s-4 8-13 9c-14 2-36 0-46-7z"
        fill="currentColor"
      />
      <path d="M42 18c1-5 4-7 8-7s6 3 8 7z" fill={LIGHT} />
      <path d="M44 28L22 45h11l22-15z" fill={SHADE} />
      <path d="M65 24l5 3-5 3z" fill={LIGHT} />
      <path
        className="gm-prop"
        d="M67.5 13h3v28h-3z"
        fill={LIGHT}
        strokeWidth={1.5}
      />
      <path d="M12 27h16" />
    </>
  ),
  sailboat: (
    <>
      <path d="M35 1h3v37h-3z" fill={LIGHT} />
      <path d="M40 4c14 8 20 18 21 29H40z" fill="currentColor" />
      <path d="M32 9c-9 7-15 15-17 24h17z" fill={LIGHT} />
      <path d="M6 37h61c-2 7-7 11-13 11H18C12 48 8 44 6 37z" fill={SHADE} />
      <path d="M9 41h55" stroke={LIGHT} strokeWidth={2} />
      <path
        d="M1 49c6-4 9 2 15-1s9 2 15-1 9 2 15-1 9 2 15-1 6 1 10 0"
        fill="none"
        stroke={LIGHT}
      />
    </>
  ),
  turtle: (
    <>
      <path d="M12 38c-5 0-9 1-11 4 4 1 8 1 11 0" fill={LIGHT} />
      <path d="M15 39l-3 10h11l3-8M43 41l3 8h11l-4-11" fill={LIGHT} />
      <path
        d="M51 36c-1-12 3-17 10-17 6 0 10 4 9 9s-6 6-10 6c0 5-4 8-9 7z"
        fill={LIGHT}
      />
      <circle cx="63" cy="25" r="2.2" fill={INK} strokeWidth={0} />
      <path d="M8 40C8 22 18 12 32 12s23 11 23 28z" fill="currentColor" />
      <path
        d="M32 12l-8 10 4 11h9l4-11zM24 22l-13 5M41 22l11 4M28 33l-4 7M37 33l4 7"
        fill="none"
      />
      <path d="M5 40h53" strokeWidth={5} />
      <path d="M7 40h49" stroke={SHADE} strokeWidth={2.5} />
    </>
  ),
  cat: (
    <>
      <path d="M12 30C2 26 1 12 9 8" fill="none" strokeWidth={8} />
      <path
        d="M12 30C2 26 1 12 9 8"
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
      />
      <path d="M16 38L6 49h10l9-9M41 38l9 11h9L49 36" fill={SHADE} />
      <path
        d="M9 33c1-8 9-10 17-9 8 1 13 1 19-2l6 14c-6 7-14 6-20 6-9 1-22 2-22-9z"
        fill="currentColor"
      />
      <path d="M18 40l-3 9h10l5-8M36 42l3 7h9l-2-10" fill="currentColor" />
      <path
        d="M41 24l-1-17 9 6h9l9-6-1 17c-1 7-7 10-13 10s-12-3-12-10z"
        fill="currentColor"
      />
      <circle cx="51" cy="22" r="2.2" fill={INK} strokeWidth={0} />
      <circle cx="61" cy="22" r="2.2" fill={INK} strokeWidth={0} />
      <path d="M54 27h4l-2 2zM20 25v6M27 25v6" />
    </>
  ),
};

/** Literal class names, so Tailwind sees every racer color. */
const RACER_TEXT = [
  "text-racer-0",
  "text-racer-1",
  "text-racer-2",
  "text-racer-3",
  "text-racer-4",
  "text-racer-5",
  "text-racer-6",
  "text-racer-7",
] as const;

/** A racer in full. Decorative; names carry the meaning. */
export function RacerArt({
  racer,
  color,
  className,
}: {
  racer: string;
  color: number;
  className?: string | undefined;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 52"
      className={clsx(
        "block overflow-visible",
        RACER_TEXT[color] ?? RACER_TEXT[0],
        className,
      )}
      stroke={INK}
      strokeWidth={2.4}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {ART[racer as Racer] ?? ART.rabbit}
    </svg>
  );
}
