/**
 * A thing thrown without air resistance (grade 10). SI units; angles in
 * radians above the horizontal, `h` the height it is thrown from.
 */
export type Throw = { v0: number; angle: number; h: number; g: number };

export const throwAt = ({ v0, angle, h, g }: Throw, t: number) => {
  const vx = v0 * Math.cos(angle);
  const vy = v0 * Math.sin(angle) - g * t;
  return { x: vx * t, y: h + (vy + (g * t) / 2) * t, vx, vy };
};

/** Seconds until y = 0: the positive root of h + v₀·sinα·t − ½gt². */
export const flightTime = ({ v0, angle, h, g }: Throw) => {
  const up = v0 * Math.sin(angle);
  return (up + Math.sqrt(up * up + 2 * g * h)) / g;
};

export const throwRange = (s: Throw) =>
  s.v0 * Math.cos(s.angle) * flightTime(s);

/** The greatest height above the ground. */
export const throwPeak = ({ v0, angle, h, g }: Throw) =>
  h + Math.max(0, v0 * Math.sin(angle)) ** 2 / (2 * g);

/** Energy says it: the angle does not matter. */
export const landingSpeed = ({ v0, h, g }: Throw) =>
  Math.sqrt(v0 * v0 + 2 * g * h);
