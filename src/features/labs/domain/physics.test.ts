import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  collide,
  decayTimes,
  fallSpeed,
  fallTime,
  fringe,
  fringeSpacing,
  gasPressure,
  halfWaves,
  heatWater,
  leftAfter,
  lightColor,
  maximaBetween,
  minimaBetween,
  molecularEnergy,
  pendulumPeriod,
  pendulumSwing,
  pendulumTruePeriod,
  resonance,
  springPeriod,
} from "./physics";

const deg = Math.PI / 180;

describe("oscillators", () => {
  it("agrees with the textbook", () => {
    expect(springPeriod(1, 100)).toBeCloseTo(0.628, 3);
    expect(pendulumPeriod(1, 9.8)).toBeCloseTo(2.007, 3);
  });

  it("swings slower at large angles, as measured", () => {
    const ratio = (d: number) =>
      pendulumTruePeriod(1, 9.8, d * deg) / pendulumPeriod(1, 9.8);
    expect(ratio(1)).toBeCloseTo(1, 4);
    expect(ratio(10)).toBeCloseTo(1.0019, 4);
    expect(ratio(60)).toBeCloseTo(1.0732, 4);
    expect(ratio(90)).toBeCloseTo(1.1803, 4);
  });

  it("the simulated swing closes after exactly that period", () => {
    for (const d of [5, 30, 80]) {
      const s = pendulumSwing(1.3, 9.8, d * deg);
      expect(s.at(s.period / 2)).toBeCloseTo(-d * deg, 4);
      expect(s.at(s.period * 0.99999)).toBeCloseTo(d * deg, 4);
      expect(s.at(s.period / 4)).toBeCloseTo(0, 4);
      expect(s.at(-s.period / 4)).toBeCloseTo(0, 4);
    }
  });
});

describe("motion", () => {
  it("falls 20 m in 2 s at g = 10", () => {
    expect(fallTime(20, 10)).toBe(2);
    expect(fallSpeed(20, 10)).toBe(20);
  });

  it("collisions keep momentum; elastic ones keep energy too", () => {
    const m = fc.double({ min: 0.1, max: 10, noNaN: true });
    const v = fc.double({ min: -10, max: 10, noNaN: true });
    const e = fc.double({ min: 0, max: 1, noNaN: true });
    fc.assert(
      fc.property(m, v, m, v, e, (m1, v1, m2, v2, c) => {
        const [a, b] = collide(m1, v1, m2, v2, c);
        expect(m1 * a + m2 * b).toBeCloseTo(m1 * v1 + m2 * v2, 6);
        expect(b - a).toBeCloseTo(c * (v1 - v2), 6);
        const [x, y] = collide(m1, v1, m2, v2, 1);
        expect(m1 * x * x + m2 * y * y).toBeCloseTo(
          m1 * v1 * v1 + m2 * v2 * v2,
          5,
        );
      }),
    );
    expect(collide(1, 3, 1, 0, 1)).toEqual([0, 3]);
    expect(collide(1, 3, 2, 0, 0)).toEqual([1, 1]);
  });
});

describe("waves", () => {
  it("counts maxima and minima between the sources by definition", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 200 }),
        fc.integer({ min: 5, max: 60 }),
        (d10, l10) => {
          const ks = Array.from({ length: 201 }, (_, i) => i - 100);
          // Whole tenths: no rounding in the check itself.
          expect(maximaBetween(d10 / 10, l10 / 10)).toBe(
            ks.filter((k) => Math.abs(k * l10) < d10).length,
          );
          expect(minimaBetween(d10 / 10, l10 / 10)).toBe(
            ks.filter((k) => Math.abs((2 * k + 1) * l10) < 2 * d10).length,
          );
        },
      ),
    );
  });

  it("Young: λ = 600 nm, D = 2 m, a = 1 mm gives i = 1.2 mm", () => {
    expect(fringeSpacing(600, 2, 1)).toBeCloseTo(1.2, 9);
    expect(fringe(2.4, 1.2)).toBeCloseTo(1, 9);
    expect(fringe(0.6, 1.2)).toBeCloseTo(0, 9);
  });

  it("a string sounds only at whole half waves", () => {
    expect(resonance(halfWaves(1.2, 24, 30))).toEqual({ loops: 3, on: true });
    expect(resonance(halfWaves(1.2, 24, 34)).on).toBe(false);
  });

  it("light runs from violet to red", () => {
    const [r1, , b1] = lightColor(400);
    expect(b1).toBeGreaterThan(r1);
    expect(lightColor(530)[1]).toBe(255);
    expect(lightColor(660)).toEqual([255, 0, 0]);
  });
});

it("decays by half in a half-life, the same way for the same seed", () => {
  const times = decayTimes(20_000, 7);
  expect(times).toEqual(decayTimes(20_000, 7));
  for (const t of [1, 2, 3])
    expect(times.filter((x) => x > t).length / 20_000).toBeCloseTo(
      leftAfter(t, 1),
      1,
    );
});

describe("ideal gas", () => {
  it("follows pV = nRT and the three simple processes", () => {
    const p = gasPressure(0.2, 300, 5);
    expect(p).toBeCloseTo(99.72, 2);
    expect(gasPressure(0.2, 300, 2.5)).toBeCloseTo(2 * p, 6);
    expect(gasPressure(0.2, 600, 5)).toBeCloseTo(2 * p, 6);
    expect(gasPressure(0.2, 600, 10)).toBeCloseTo(p, 6);
    expect(molecularEnergy(300)).toBeCloseTo(6.21, 2);
  });
});

describe("heating ice", () => {
  const h = heatWater(0.5, 1000);
  it("adds up the heats of each stage", () => {
    expect(h.warm).toBeCloseTo(21, 6);
    expect(h.melted).toBeCloseTo(188, 6);
    expect(h.boiling).toBeCloseTo(398, 6);
    expect(h.gone).toBeCloseTo(1528, 6);
    expect(h.heat).toBeCloseTo(1.528e6, 0);
  });
  it("keeps its temperature while it melts and boils", () => {
    expect(h.at(0)).toEqual({ celsius: -20, melt: 0, boil: 0 });
    expect(h.at(104.5)).toMatchObject({ celsius: 0, boil: 0 });
    expect(h.at(104.5).melt).toBeCloseTo(0.5, 6);
    expect(h.at(293).celsius).toBeCloseTo(50, 6);
    expect(h.at(1000).celsius).toBe(100);
    expect(h.at(5000)).toEqual({ celsius: 100, melt: 1, boil: 1 });
  });
});
