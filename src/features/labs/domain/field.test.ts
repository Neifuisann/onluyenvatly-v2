import { describe, expect, it } from "vitest";
import {
  type Charge,
  CORE,
  fieldAt,
  fieldLines,
  fieldOf,
  potentialAt,
} from "./field";

const charge = (q: number, x: number, y = 0): Charge => ({ q, x, y });

describe("fields of point charges", () => {
  it("40 nC at 20 cm gives 9000 V/m, away from it", () => {
    expect(fieldOf(charge(40, 0), 20, 0)).toEqual({ x: 9000, y: 0 });
    expect(fieldOf(charge(40, 0), 0, -20).y).toBeCloseTo(-9000, 6);
    // Towards a negative one.
    expect(fieldOf(charge(-40, 0), 20, 0).x).toBeCloseTo(-9000, 6);
  });

  it("between +80 and −80 nC, 30 cm apart, the two add to 64 000 V/m", () => {
    const e = fieldAt([charge(80, -15), charge(-80, 15)], 0, 0);
    expect(e.x).toBeCloseTo(64_000, 6);
    expect(e.y).toBeCloseTo(0, 9);
  });

  it("vanishes where it should", () => {
    // Equal charges: half way. +4 and −1: r₁ = 2r₂, outside, by the weaker.
    expect(fieldAt([charge(3, -5), charge(3, 5)], 0, 0).x).toBeCloseTo(0, 9);
    expect(fieldAt([charge(4, -3), charge(-1, 3)], 9, 0).x).toBeCloseTo(0, 9);
    // +4 and +1, 6 cm apart: 4 cm from the first.
    expect(fieldAt([charge(4, -3), charge(1, 3)], 1, 0).x).toBeCloseTo(0, 9);
  });

  it("adds potentials as numbers: 4 nC at 5 cm is 720 V", () => {
    expect(potentialAt([charge(4, 0)], 3, 4)).toBeCloseTo(720, 9);
    const dipole = [charge(4, -5), charge(-4, 5)];
    expect(potentialAt(dipole, 0, 6)).toBeCloseTo(0, 9);
    expect(fieldAt(dipole, 0, 6).x).toBeGreaterThan(0);
  });

  it("is the slope of the potential, downhill", () => {
    const pair = [charge(4, -5), charge(-2, 5)];
    // V per cm is 100 V/m.
    const slope =
      (potentialAt(pair, 1.001, 3) - potentialAt(pair, 0.999, 3)) / 0.002;
    expect(-slope * 100).toBeCloseTo(fieldAt(pair, 1, 3).x, 1);
  });
});

describe("lines of force", () => {
  /** Constant along a line of two charges on the x axis (Gauss's law). */
  const label = (a: Charge, b: Charge, x: number, y: number) =>
    (a.q * (x - a.x)) / Math.hypot(x - a.x, y) +
    (b.q * (x - b.x)) / Math.hypot(x - b.x, y);

  it.each([
    [4, -4],
    [6, -1],
    [-5, 2],
    [3, 3],
    [-2, -6],
  ])("of %i and %i nC really are lines of force", (q1, q2) => {
    const [a, b] = [charge(q1, -4), charge(q2, 4)];
    const lines = fieldLines(a, b);
    expect(lines.length).toBeGreaterThan(0);
    for (const { points, along } of lines) {
      const [x0, y0] = points[0] as [number, number];
      const start = label(a, b, x0, y0);
      for (const [x, y] of points)
        expect(Math.abs(label(a, b, x, y) - start)).toBeLessThan(0.06);
      // And they run the way they say, along E or against it.
      const [x1, y1] = points[1] as [number, number];
      const e = fieldAt([a, b], x0, y0);
      expect(along * (e.x * (x1 - x0) + e.y * (y1 - y0))).toBeGreaterThan(0);
    }
  });

  it("all go from the positive to an equal negative charge", () => {
    const lines = fieldLines(charge(4, -5), charge(-4, 5));
    expect(lines).toHaveLength(16);
    const home = lines.filter(({ points }) => {
      const [x, y] = points.at(-1) as [number, number];
      return Math.hypot(x - 5, y) <= CORE;
    });
    // The two nearest the axis on the far side leave the picture first.
    expect(home.length).toBeGreaterThanOrEqual(14);
  });

  it("no charge, no lines; one charge, straight rays", () => {
    expect(fieldLines(charge(0, -5), charge(0, 5))).toEqual([]);
    const rays = fieldLines(charge(2, -5), charge(0, 5));
    expect(rays).toHaveLength(8);
    for (const { points } of rays) {
      const [x0, y0] = points[0] as [number, number];
      const [x1, y1] = points.at(-1) as [number, number];
      expect(Math.atan2(y1, x1 + 5)).toBeCloseTo(Math.atan2(y0, x0 + 5), 9);
    }
  });
});
