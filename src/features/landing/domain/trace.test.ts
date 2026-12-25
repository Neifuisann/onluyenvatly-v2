import { describe, expect, it } from "vitest";
import {
  bounceSamples,
  FADE_PER_TURN,
  fadePaths,
  linearEasing,
  MOTIONS,
  sampleMotion,
  stringPath,
  threadPath,
} from "./trace";

describe("the thread", () => {
  it("every motion starts and ends at equilibrium, so pieces join", () => {
    for (const motion of Object.values(MOTIONS)) {
      const s = sampleMotion(motion, 5);
      expect(s[0]).toBeCloseTo(0, 9);
      expect(s.at(-1)).toBeCloseTo(0, 9);
      expect(Math.max(...s.map(Math.abs))).toBeLessThanOrEqual(1);
    }
  });

  it("damped swings shrink, resonance grows", () => {
    const peak = (s: number[], from: number, to: number) =>
      Math.max(...s.slice(from * 20, to * 20).map(Math.abs));
    const damped = sampleMotion(MOTIONS.damped, 4);
    expect(peak(damped, 0, 1)).toBeGreaterThan(2 * peak(damped, 3, 4));
    const grown = sampleMotion(MOTIONS.resonance, 4);
    expect(peak(grown, 3, 4)).toBeGreaterThan(2 * peak(grown, 0, 1));
  });

  it("path and easing carry the same samples", () => {
    expect(threadPath([0, 1, 0], 40)).toBe("M0 0L40 50L0 100");
    expect(linearEasing([0, 1, -0.5, 0])).toBe("linear(0,1,-0.5,0)");
  });
});

it("a dropped ball bounces to restitution² of its height and stays down", () => {
  const s = bounceSamples(0.5, 3, 4000);
  expect(s[0]).toBe(0);
  expect(s.at(-1)).toBeCloseTo(1, 9);
  const landed = s.findIndex((x) => x > 0.999);
  expect(1 - Math.min(...s.slice(landed + 5))).toBeCloseTo(0.25, 2);
});

it("a string with n loops has nodes at both ends", () => {
  const box = { width: 90, middle: 20, amplitude: 10 };
  expect(stringPath(3, box)).toMatch(/^M0 20L.*L90 20$/);
  expect(stringPath(3, box)).toContain("L30 20");
});

it("the fade graph's peaks touch its envelope", () => {
  const { curve, above } = fadePaths(3, {
    width: 300,
    middle: 50,
    amplitude: 40,
  });
  const at = `L100 ${Number((50 - 40 * FADE_PER_TURN).toFixed(1))}`;
  expect(curve).toContain(at);
  expect(above).toContain(at);
});
