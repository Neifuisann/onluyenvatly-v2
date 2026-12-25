import { describe, expect, it } from "vitest";
import {
  flightTime,
  landingSpeed,
  throwAt,
  throwPeak,
  throwRange,
} from "./projectile";

const deg = Math.PI / 180;

describe("a throw without air resistance", () => {
  it("thrown level at 15 m/s from 20 m: 2 s, 30 m, 25 m/s", () => {
    const s = { v0: 15, angle: 0, h: 20, g: 10 };
    expect(flightTime(s)).toBeCloseTo(2, 9);
    expect(throwRange(s)).toBeCloseTo(30, 9);
    expect(landingSpeed(s)).toBeCloseTo(25, 9);
    expect(throwPeak(s)).toBe(20);
  });

  it("kicked at 20 m/s and 30° from the ground: 5 m high, 34.6 m far", () => {
    const s = { v0: 20, angle: 30 * deg, h: 0, g: 10 };
    expect(throwPeak(s)).toBeCloseTo(5, 9);
    expect(flightTime(s)).toBeCloseTo(2, 9);
    expect(throwRange(s)).toBeCloseTo(34.641, 3);
  });

  it("reaches as far at α as at 90° − α, and farthest at 45°", () => {
    const range = (d: number) =>
      throwRange({ v0: 20, angle: d * deg, h: 0, g: 9.8 });
    for (const d of [15, 30, 40])
      expect(range(d)).toBeCloseTo(range(90 - d), 9);
    expect(range(45)).toBeCloseTo(400 / 9.8, 9);
    expect(range(45)).toBeGreaterThan(range(44));
    expect(range(45)).toBeGreaterThan(range(46));
  });

  it("moves evenly across and as a falling body up and down", () => {
    // v₀ₓ = 12, v₀ᵧ = 16 m/s from 5 m, g = 10.
    const s = { v0: 20, angle: Math.atan2(16, 12), h: 5, g: 10 };
    const p = throwAt(s, 1);
    expect(p.x).toBeCloseTo(12, 9);
    expect(p.y).toBeCloseTo(16, 9);
    expect(p.vx).toBeCloseTo(12, 9);
    expect(p.vy).toBeCloseTo(6, 9);
    const end = throwAt(s, flightTime(s));
    expect(end.y).toBeCloseTo(0, 9);
    expect(Math.hypot(end.vx, end.vy)).toBeCloseTo(landingSpeed(s), 9);
  });
});
