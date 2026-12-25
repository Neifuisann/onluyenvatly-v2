/**
 * The electric field of point charges (grade 11). Lengths in cm, charges in
 * nC, y upwards; fields come out in V/m and potentials in V.
 */
export type Charge = { q: number; x: number; y: number };
export type Vector = { x: number; y: number };

/** k = 9·10⁹ N·m²/C², for nC and cm: 9·10⁹ · 10⁻⁹ / (10⁻²)². */
const FIELD = 9e4;
const POTENTIAL = 900;

/** E = k|Q|/r², away from a positive charge and towards a negative one. */
export function fieldOf(c: Charge, x: number, y: number): Vector {
  const dx = x - c.x;
  const dy = y - c.y;
  const r2 = dx * dx + dy * dy;
  const each = (FIELD * c.q) / (r2 * Math.sqrt(r2));
  return { x: each * dx, y: each * dy };
}

/** The fields of all the charges added as vectors. */
export function fieldAt(charges: readonly Charge[], x: number, y: number) {
  const sum = { x: 0, y: 0 };
  for (const c of charges) {
    const e = fieldOf(c, x, y);
    sum.x += e.x;
    sum.y += e.y;
  }
  return sum;
}

/** V = kQ/r, added as numbers with their signs. */
export const potentialAt = (charges: readonly Charge[], x: number, y: number) =>
  charges.reduce(
    (sum, c) => sum + (POTENTIAL * c.q) / Math.hypot(x - c.x, y - c.y),
    0,
  );

/** Lines start and end on this circle around a charge, cm. */
export const CORE = 0.45;
/** Far enough out that a line will not come back into view. */
const FAR = 90;

export type FieldLine = {
  points: [number, number][];
  /** 1 when the points run along E, −1 when they run against it. */
  along: 1 | -1;
};

/** One line of force from a point, by Runge–Kutta on the direction of E. */
function follow(
  charges: readonly Charge[],
  x0: number,
  y0: number,
  along: 1 | -1,
): FieldLine {
  const points: [number, number][] = [[x0, y0]];
  const way = (x: number, y: number): [number, number] => {
    const e = fieldAt(charges, x, y);
    const size = Math.hypot(e.x, e.y) || 1;
    return [(along * e.x) / size, (along * e.y) / size];
  };
  let [x, y] = [x0, y0];
  for (let i = 0; i < 900; i++) {
    const nearest = Math.min(
      ...charges.map((c) => Math.hypot(x - c.x, y - c.y)),
    );
    // Small steps where lines bend, long ones far out.
    const s = Math.min(2.5, Math.max(0.12, nearest * 0.12));
    const [ax, ay] = way(x, y);
    const [bx, by] = way(x + (s / 2) * ax, y + (s / 2) * ay);
    const [cx, cy] = way(x + (s / 2) * bx, y + (s / 2) * by);
    const [dx, dy] = way(x + s * cx, y + s * cy);
    x += (s * (ax + 2 * bx + 2 * cx + dx)) / 6;
    y += (s * (ay + 2 * by + 2 * cy + dy)) / 6;
    points.push([x, y]);
    if (Math.hypot(x, y) > FAR) break;
    // It has reached a charge of the other sign.
    if (
      charges.some(
        (c) => along * c.q < 0 && Math.hypot(x - c.x, y - c.y) < CORE,
      )
    )
      break;
  }
  return { points, along };
}

/** Lines drawn for each nC of charge. */
const PER_CHARGE = 4;

/**
 * Lines of force of two charges. Of opposite charges every line of the weaker
 * one belongs to the stronger too, so they are drawn from the stronger only.
 */
export function fieldLines(a: Charge, b: Charge): FieldLine[] {
  const from =
    a.q * b.q < 0 ? [Math.abs(a.q) >= Math.abs(b.q) ? a : b] : [a, b];
  const charges = [a, b].filter((c) => c.q !== 0);
  return from.flatMap((c) => {
    const count = Math.abs(c.q) * PER_CHARGE;
    // Half a step off the axis, where a line could run into the point E = 0.
    return Array.from({ length: count }, (_, i) => {
      const angle = ((i + 0.5) / count) * 2 * Math.PI;
      return follow(
        charges,
        c.x + CORE * Math.cos(angle),
        c.y + CORE * Math.sin(angle),
        c.q > 0 ? 1 : -1,
      );
    });
  });
}
