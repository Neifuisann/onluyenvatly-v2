/**
 * The thread that runs down the landing page: scrolling is time, a bob swings
 * and leaves its trace. One list of samples gives both the drawn path and the
 * bob's CSS `linear()` easing, so the bob is always on its own line.
 */

/** Displacement (−1…1) at `turns` periods since the start. */
export type Motion = (turns: number, total: number) => number;

const sin = (turns: number) => Math.sin(2 * Math.PI * turns);

export const MOTIONS = {
  /** x = A sin ωt */
  harmonic: (t) => sin(t),
  /** Friction: the amplitude falls by the same factor every period. */
  damped: (t, total) => sin(t) * Math.exp((-3.2 * t) / total),
  /** Driven at its own frequency, without friction: it grows with time. */
  resonance: (t, total) => (sin(t) * t) / total,
  /** Ends at rest, exactly at the equilibrium position. */
  settling: (t, total) =>
    sin(t) * Math.exp((-4.5 * t) / total) * (1 - t / total),
} satisfies Record<string, Motion>;
export type MotionName = keyof typeof MOTIONS;

const PER_TURN = 20;

export function sampleMotion(motion: Motion, turns: number): number[] {
  const steps = Math.ceil(turns * PER_TURN);
  return Array.from({ length: steps + 1 }, (_, i) =>
    motion((i / steps) * turns, turns),
  );
}

/** Up to 3 decimals, without trailing zeros (and never "-0"). */
const short = (x: number, digits = 3) => String(Number(x.toFixed(digits)) || 0);

/** Time runs down, displacement sideways around x = 0; 100 high. */
export function threadPath(samples: readonly number[], amplitude: number) {
  const last = samples.length - 1;
  return samples
    .map(
      (x, i) =>
        `${i ? "L" : "M"}${short(x * amplitude, 1)} ${short((i / last) * 100, 2)}`,
    )
    .join("");
}

/** The same samples as an easing: progress 1 is the full amplitude. */
export const linearEasing = (samples: readonly number[]) =>
  `linear(${samples.map((x) => short(x)).join(",")})`;

/**
 * Height (1 → 0) of a ball let go at 1 that keeps `restitution` of its speed
 * at each of `bounces` bounces, as progress 0 → 1 of the way down.
 */
export function bounceSamples(
  restitution: number,
  bounces: number,
  steps = 72,
): number[] {
  // The fall lasts 1; bounce k lasts 2e^k.
  const flights = Array.from(
    { length: bounces },
    (_, k) => 2 * restitution ** (k + 1),
  );
  const total = 1 + flights.reduce((s, f) => s + f, 0);
  return Array.from({ length: steps + 1 }, (_, i) => {
    let t = (i / steps) * total;
    if (t <= 1) return t * t;
    t -= 1;
    for (const f of flights) {
      if (t <= f) return 1 - t * (f - t);
      t -= f;
    }
    return 1;
  });
}

/** y = sin over `loops` half waves between two fixed ends, as an SVG path. */
export function stringPath(
  loops: number,
  box: { width: number; middle: number; amplitude: number },
): string {
  const steps = loops * 16;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const y =
      box.middle - box.amplitude * Math.sin((i / steps) * loops * Math.PI);
    return `${i ? "L" : "M"}${short((i / steps) * box.width, 1)} ${short(y, 1)}`;
  }).join("");
}

/** Amplitude left after each period of the "mistakes fade" graph. */
export const FADE_PER_TURN = Math.exp(-1.1);

/** x(t) = e^(−1.1t)·cos(2πt) and its envelope, `turns` periods wide. */
export function fadePaths(
  turns: number,
  box: { width: number; middle: number; amplitude: number },
) {
  const steps = turns * 40;
  const line = (f: (t: number) => number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = (i / steps) * turns;
      return `${i ? "L" : "M"}${short((i / steps) * box.width, 1)} ${short(box.middle - box.amplitude * f(t), 1)}`;
    }).join("");
  const envelope = (t: number) => FADE_PER_TURN ** t;
  return {
    curve: line((t) => envelope(t) * Math.cos(2 * Math.PI * t)),
    above: line(envelope),
    below: line((t) => -envelope(t)),
  };
}

/**
 * From the hero's card (right) to the top of the thread (left, x = 0): down
 * out of the card, a wave packet travelling left, then down into the axis.
 * 1000 × 100 units.
 */
export function leadPath(): string {
  const [from, to, steps] = [720, 90, 150];
  const packet = Array.from({ length: steps + 1 }, (_, i) => {
    const u = i / steps;
    const y = 50 - 40 * Math.sin(Math.PI * u) ** 2 * sin(7 * u);
    return `L${short(from + (to - from) * u, 1)} ${short(y, 1)}`;
  }).join("");
  return `M790 -60C790 20 780 50 720 50${packet}C30 50 0 50 0 100`;
}
