import { describe, expect, it } from "vitest";
import { camera, FAR, laneCount, laneScale, project } from "./scene-geometry";

const cam = camera(1000, 400);

describe("the race camera", () => {
  it("shrinks far lanes towards the vanishing point", () => {
    const near = project(cam, 1, 1).x - project(cam, 0, 1).x;
    const far = project(cam, 1, FAR).x - project(cam, 0, FAR).x;
    expect(far / near).toBeCloseTo(FAR);
    expect(project(cam, 0.5, FAR).y).toBeLessThan(project(cam, 0.5, 1).y);
  });

  it("keeps equal progress equal along a lane", () => {
    const x = (p: number) => project(cam, p, 0.7).x;
    expect(x(0.4) - x(0.2)).toBeCloseTo(x(0.8) - x(0.6));
  });

  it("orders the lanes far to near inside the track", () => {
    for (const players of [1, 5, 48]) {
      const n = laneCount(players);
      const scales = Array.from({ length: n }, (_, i) => laneScale(i, n));
      expect(scales).toEqual([...scales].sort((a, b) => a - b));
      expect(scales[0]).toBeGreaterThan(FAR);
      expect(scales.at(-1)).toBeLessThan(1);
    }
  });
});
