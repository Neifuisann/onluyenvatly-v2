/**
 * A bar magnet on the axis of a coil (grade 12). Lengths in cm, x to the
 * right, z = 0 with the magnet in the middle of the coil.
 *
 * A thin magnet has the field of a thin solenoid, so what it sends through a
 * loop of radius a on its axis is exact:
 * Φ = (Φm/2)·[u₊/√(u₊² + a²) − u₋/√(u₋² + a²)], u± = z ± L/2,
 * here averaged over the length of the coil.
 *
 * Signs: the coil's normal points right. Φ > 0 when B points right, and
 * e = −N·dΦ/dt > 0 drives a current whose own field points right.
 */
export const COIL = { radius: 2, length: 4 } as const;
export const MAGNET = {
  length: 8,
  /** Φm = Br·S = 1.2 T · 1 cm², in Wb. */
  flux: 1.2e-4,
} as const;

/** Which way the magnet points: 1 with its north pole on the right. */
export type Facing = 1 | -1;

const reach = (u: number) => Math.hypot(u, COIL.radius);
const share = (u: number) => u / reach(u);
const ends = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

/** Mean flux through one turn, in Wb. */
export const fluxAt = (z: number, facing: Facing) =>
  (facing * MAGNET.flux * sumOfEnds(z, reach)) / (2 * COIL.length);

/** dΦ/dz, in Wb per cm. */
export const fluxSlope = (z: number, facing: Facing) =>
  (facing * MAGNET.flux * sumOfEnds(z, share)) / (2 * COIL.length);

/** ± over the magnet's two ends and the coil's two ends. */
const sumOfEnds = (z: number, of: (u: number) => number) =>
  ends.reduce(
    (sum, [m, c]) =>
      sum + m * c * of(z + (m * MAGNET.length) / 2 + (c * COIL.length) / 2),
    0,
  );

/** e = −N·(dΦ/dz)·v, in V, with v in cm/s to the right. */
export const emfAt = (turns: number, z: number, v: number, facing: Facing) =>
  -turns * fluxSlope(z, facing) * v || 0;

/** The magnet goes to and fro this far to each side, cm. */
export const SWING = 13;

/** It starts on the left: z = −A·cosφ, v = Aω·sinφ. */
export const magnetAt = (phase: number, f: number) => ({
  z: -SWING * Math.cos(phase),
  v: SWING * 2 * Math.PI * f * Math.sin(phase),
});

/** The largest |e| of a whole pass. */
export function peakEmf(turns: number, f: number) {
  let most = 0;
  for (let i = 1; i < 400; i++) {
    const { z, v } = magnetAt((Math.PI * i) / 400, f);
    most = Math.max(most, Math.abs(emfAt(turns, z, v, 1)));
  }
  return most;
}

/**
 * Lenz: the coil pushes back what comes and holds back what leaves. −1 when
 * its force on the magnet points left.
 */
export const forceOnMagnet = (e: number, z: number, facing: Facing) =>
  // The power the current takes, e·i, comes from the work against it: the
  // force on the magnet is i·N·dΦ/dz with i along e.
  Math.sign(e * fluxSlope(z, facing)) || 0;
