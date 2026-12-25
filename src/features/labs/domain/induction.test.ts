import { describe, expect, it } from "vitest";
import {
  COIL,
  emfAt,
  fluxAt,
  fluxSlope,
  forceOnMagnet,
  MAGNET,
  magnetAt,
  peakEmf,
} from "./induction";

describe("the flux of a magnet through a coil", () => {
  it("agrees with the sum over thin loops", () => {
    const loop = (z: number) => {
      const end = (u: number) => u / Math.sqrt(u * u + COIL.radius ** 2);
      return (
        (MAGNET.flux / 2) *
        (end(z + MAGNET.length / 2) - end(z - MAGNET.length / 2))
      );
    };
    for (const z of [-11, -5, 0, 3]) {
      const n = 2000;
      let sum = 0;
      for (let i = 0; i < n; i++)
        sum += loop(z + ((i + 0.5) / n - 0.5) * COIL.length);
      expect(fluxAt(z, 1) * 1e6).toBeCloseTo((sum / n) * 1e6, 4);
    }
  });

  it("is greatest in the middle, even, and turns with the magnet", () => {
    // By hand: 1.2e-4/8 · 2(√(6² + 2²) − √(2² + 2²)) = 1.0488e-4 Wb.
    expect(fluxAt(0, 1)).toBeCloseTo(1.0488e-4, 8);
    expect(fluxAt(4, 1)).toBeCloseTo(fluxAt(-4, 1), 12);
    expect(fluxAt(4, -1)).toBeCloseTo(-fluxAt(4, 1), 12);
    expect(fluxAt(-13, 1)).toBeLessThan(0.02 * fluxAt(0, 1));
  });
});

describe("Faraday and Lenz", () => {
  it("e = −N·ΔΦ/Δt", () => {
    const [z, v, dt] = [-5, 40, 1e-5];
    const change = fluxAt(z + v * dt, 1) - fluxAt(z - v * dt, 1);
    expect(emfAt(400, z, v, 1)).toBeCloseTo((-400 * change) / (2 * dt), 6);
    // The slope by hand at the coil's edge.
    expect(fluxSlope(0, 1)).toBeCloseTo(0, 15);
  });

  it("a north pole coming from the left makes a current that faces it with a north pole", () => {
    // Φ > 0 grows, so e < 0: the coil's own field points left, out of its
    // left face, which is therefore a north pole.
    expect(emfAt(400, -7, 30, 1)).toBeLessThan(0);
    // Pulled back out, or the south pole first: the other way round.
    expect(emfAt(400, -7, -30, 1)).toBeGreaterThan(0);
    expect(emfAt(400, -7, 30, -1)).toBeGreaterThan(0);
    // Leaving on the right, Φ falls.
    expect(emfAt(400, 7, 30, 1)).toBeGreaterThan(0);
  });

  it("nothing without motion, and always a pull against the motion", () => {
    expect(emfAt(1000, -5, 0, 1)).toBe(0);
    for (const facing of [1, -1] as const)
      for (const z of [-9, -3, 2, 8])
        for (const v of [-25, 25])
          expect(forceOnMagnet(emfAt(400, z, v, facing), z, facing)).toBe(
            -Math.sign(v),
          );
    expect(forceOnMagnet(0, 3, 1)).toBe(0);
  });

  it("twice the turns or twice the speed, twice the peak", () => {
    const one = peakEmf(400, 0.5);
    expect(one).toBeCloseTo(0.3225, 3);
    expect(peakEmf(800, 0.5)).toBeCloseTo(2 * one, 9);
    expect(peakEmf(400, 1)).toBeCloseTo(2 * one, 9);
  });

  it("the magnet's speed is how its place changes", () => {
    const f = 0.7;
    const step = 1e-6;
    const a = magnetAt(1, f);
    const b = magnetAt(1 + 2 * Math.PI * f * step, f);
    expect((b.z - a.z) / step).toBeCloseTo(a.v, 3);
  });
});
