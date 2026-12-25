import { expect, it } from "vitest";
import { circular, onCircle } from "./circular";

it("0.2 kg on 0.5 m at 4 rad/s: 2 m/s, 8 m/s², 1.6 N", () => {
  const s = circular(0.2, 0.5, 4);
  expect(s.period).toBeCloseTo(1.5708, 4);
  expect(s.speed).toBeCloseTo(2, 9);
  expect(s.acceleration).toBeCloseTo(8, 9);
  expect(s.force).toBeCloseTo(1.6, 9);
  // The other school formula: a = v²/r.
  expect(s.acceleration).toBeCloseTo(s.speed ** 2 / 0.5, 9);
});

it("heads along the tangent, counter-clockwise", () => {
  const right = onCircle(0.5, 4, 0);
  expect(right).toEqual({ x: 0.5, y: 0, vx: -0, vy: 2 });
  for (const phase of [0.3, 2, 5]) {
    const p = onCircle(0.8, 3, phase);
    expect(p.x * p.vx + p.y * p.vy).toBeCloseTo(0, 9);
    expect(Math.hypot(p.vx, p.vy)).toBeCloseTo(2.4, 9);
    // The velocity is how the place changes.
    const next = onCircle(0.8, 3, phase + 3e-6);
    expect((next.x - p.x) / 1e-6).toBeCloseTo(p.vx, 3);
    expect((next.y - p.y) / 1e-6).toBeCloseTo(p.vy, 3);
  }
});
