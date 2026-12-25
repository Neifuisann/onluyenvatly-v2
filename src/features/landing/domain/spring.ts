/**
 * The landing page's spring question: the answer a visitor picks is checked
 * by the motion itself. Pure numbers and paths; the drawing is CSS and SVG.
 */

/** T = 2π√(m/k), in seconds. */
export function springPeriod(massKg: number, stiffness: number): number {
  return 2 * Math.PI * Math.sqrt(massKg / stiffness);
}

export type Verdict = "right" | "fast" | "slow";

/** Would a spring with this period keep up with the real one? */
export function verdict(picked: number, real: number): Verdict {
  if (Math.abs(picked - real) < real * 0.01) return "right";
  return picked < real ? "fast" : "slow";
}

/**
 * x(t) = A·cos(2πt/T) from t = 0 to `seconds` as an SVG path: `width` wide,
 * around `middle`, starting at the top (the spring is let go stretched).
 */
export function wavePath(
  period: number,
  seconds: number,
  box: { width: number; middle: number; amplitude: number },
): string {
  // Enough points for the fastest wave to stay round.
  const steps = Math.max(48, Math.ceil((seconds / period) * 24));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * seconds;
    const x = (i / steps) * box.width;
    const y = box.middle - box.amplitude * Math.cos((2 * Math.PI * t) / period);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
}
