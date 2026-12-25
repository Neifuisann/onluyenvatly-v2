/** Uniform circular motion (grade 10), SI units. */
export const circular = (m: number, r: number, omega: number) => {
  const acceleration = omega * omega * r;
  return {
    period: (2 * Math.PI) / omega,
    speed: omega * r,
    acceleration,
    /** What keeps it on the circle, towards the middle. */
    force: m * acceleration,
  };
};

/** Where it is and where it is heading; counter-clockwise, y upwards. */
export const onCircle = (r: number, omega: number, phase: number) => ({
  x: r * Math.cos(phase),
  y: r * Math.sin(phase),
  vx: -omega * r * Math.sin(phase),
  vy: omega * r * Math.cos(phase),
});
