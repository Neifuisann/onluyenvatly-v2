/**
 * The camera on the projector's race scene (B-16). The track is a flat plane
 * seen from the side stands: a point at distance `d` from the camera is drawn
 * at scale `s = near / d`, towards one vanishing point on the horizon. Lanes,
 * the 10 % marks, the finish line and the racers all go through `project`,
 * so they agree.
 */
export type Camera = {
  width: number;
  height: number;
  /** Vanishing point. */
  vx: number;
  vy: number;
  /** Where the nearest lane (scale 1) meets the picture. */
  nearY: number;
  startX: number;
  finishX: number;
};

/** The farthest lane's scale; the nearest is 1. */
export const FAR = 0.5;

/** `crowded`: a higher camera, so the lanes of a full class spread out. */
export function camera(width: number, height: number, crowded = false): Camera {
  return {
    width,
    height,
    vx: width * 0.6,
    vy: height * (crowded ? 0.14 : 0.36),
    nearY: height * 0.92,
    startX: width * 0.07,
    finishX: width * 0.93,
  };
}

/** `progress` 0 is the start, 1 the finish; `s` is the lane's scale. */
export function project(cam: Camera, progress: number, s: number) {
  const x = cam.startX + progress * (cam.finishX - cam.startX);
  return {
    x: cam.vx + (x - cam.vx) * s,
    y: cam.vy + (cam.nearY - cam.vy) * s,
  };
}

/** Lanes across the track: one each for a few racers, shared by a crowd. */
export const laneCount = (players: number) => Math.max(3, Math.min(7, players));

/** Scale of lane `i` of `n`, far to near, evenly spread on the ground. */
export function laneScale(i: number, n: number): number {
  // Equal steps in distance are equal steps in 1 / s.
  const far = 1 / FAR;
  return 1 / (far + ((1 - far) * (i + 0.5)) / n);
}

/** A hill line: a sum of two sine waves, as a closed path. */
export function ridge(
  width: number,
  height: number,
  top: number,
  waves: readonly [amplitude: number, periods: number, phase: number][],
): string {
  const n = 60;
  let d = `M0 ${height}`;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const y = waves.reduce(
      (sum, [a, k, phase]) => sum + a * Math.sin(2 * Math.PI * k * u + phase),
      top,
    );
    d += `L${((u * width) | 0).toString()} ${y.toFixed(1)}`;
  }
  return `${d}L${width} ${height}Z`;
}
