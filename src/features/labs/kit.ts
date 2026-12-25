import type { Pen } from "./pen";

export type Param = {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  hint?: string;
  /** Named choices instead of a slider: the value is the index of one. */
  options?: readonly string[];
};
export type Values = Record<string, number>;

export type Size = Pick<Pen, "w" | "h">;
export type Point = readonly [x: number, y: number];

export type Grab = {
  hint: string;
  /** Pulled aside and let go: its clock waits at 0 while it is held. */
  release?: boolean;
  /** Its world follows the hand, so the clock runs while it is held. */
  live?: boolean;
  /** Whether the point lies on it; with several things to hold, which one. */
  holds: (
    size: Size,
    v: Values,
    time: number,
    ready: unknown,
    at: Point,
  ) => boolean | string;
  /** The values after pulling it to a point. */
  pull: (
    size: Size,
    v: Values,
    at: Point,
    part?: string,
    world?: unknown,
  ) => Values;
  /** The hand let go of something in the world. */
  drop?: (world: unknown) => void;
};

/**
 * One experiment: its sliders, what is measured, the challenges, and how to
 * draw it at time `time` (seconds of physics).
 */
export type Lab = {
  title: string;
  lead: string;
  /** Height of the stage for its width. */
  ratio: number;
  params: readonly Param[];
  /** No motion: drawn once per change, without a play button. */
  still?: boolean;
  /** Runs once, then waits for "Làm lại"; seconds. */
  duration?: (v: Values) => number;
  /** Physics seconds per real second. */
  pace?: number | ((v: Values) => number);
  /**
   * For what cannot be worked out from the time alone: `world` makes it anew
   * on every run, `step` moves it on by real seconds, `draw` gets it as
   * `ready`.
   */
  world?: () => unknown;
  step?: (world: unknown, v: Values, seconds: number) => void;
  /** Heavy numbers that depend on the sliders only. */
  prepare?: (v: Values) => unknown;
  draw: (pen: Pen, v: Values, time: number, ready: unknown) => void;
  /** What a finger can take hold of on the stage, besides the sliders. */
  grab?: Grab;
  facts: (v: Values) => readonly (readonly [label: string, value: string])[];
  missions: readonly { text: string; done: (v: Values) => boolean }[];
};

/** 1.234 → "1,23": Vietnamese decimal comma. */
export const num = (x: number, digits = 2) =>
  (Object.is(Math.round(x * 10 ** digits), -0) ? 0 : x)
    .toFixed(digits)
    .replace(".", ",")
    .replace("-", "−");

/** 14400 → "14 400": thousands apart by a space that does not break. */
export const whole = (x: number) =>
  num(x, 0).replace(/\B(?=(\d{3})+$)/g, "\u00a0");

/** The slider's stop nearest to `x`. */
export const snap = (p: Param, x: number) =>
  Number(
    Math.min(
      p.max,
      Math.max(p.min, p.min + Math.round((x - p.min) / p.step) * p.step),
    ).toFixed(6),
  );

/** `v` with one slider moved as near to `x` as it goes. */
export const moved = (lab: Lab, v: Values, key: string, x: number): Values => {
  const p = lab.params.find((q) => q.key === key);
  return p ? { ...v, [key]: snap(p, x) } : v;
};

/** Which side it was let go from; only pulling on the stage sets it. */
export const sideOf = (v: Values) => (v.side === -1 ? -1 : 1);

export const close = ([x, y]: Point, [a, b]: Point, by: number) =>
  Math.hypot(x - a, y - b) <= by;

export const near = (x: number, target: number, by: number) =>
  Math.abs(x - target) <= by + 1e-9;
export const get = (v: Values, key: string) => v[key] ?? 0;
export const missions = (
  texts: readonly string[],
  ...done: ((v: Values) => boolean)[]
) => texts.map((text, i) => ({ text, done: done[i] ?? (() => false) }));
