/** A real source and two resistors (grade 11), SI units, ideal meters. */
export type Circuit = {
  emf: number;
  /** The source's own resistance. */
  r: number;
  r1: number;
  r2: number;
  parallel: boolean;
  closed: boolean;
};

export type Readings = {
  /** Of the two resistors together. */
  outer: number;
  current: number;
  /** Between the terminals: U = ℰ − Ir; ℰ itself while the switch is open. */
  voltage: number;
  i1: number;
  i2: number;
  u1: number;
  u2: number;
  power: number;
  /** U/ℰ; nothing to speak of without a current. */
  efficiency: number | null;
};

export const outerPower = (emf: number, r: number, outer: number) =>
  outer * (emf / (outer + r)) ** 2;

export function solveCircuit(c: Circuit): Readings {
  const outer = c.parallel ? (c.r1 * c.r2) / (c.r1 + c.r2) : c.r1 + c.r2;
  const current = c.closed ? c.emf / (outer + c.r) : 0;
  const voltage = c.emf - current * c.r;
  // Voltage across the resistors; none of it reaches them through a gap.
  const across = current * outer;
  const i1 = c.parallel ? across / c.r1 : current;
  const i2 = c.parallel ? across / c.r2 : current;
  return {
    outer,
    current,
    voltage,
    i1,
    i2,
    u1: i1 * c.r1,
    u2: i2 * c.r2,
    power: current * across,
    efficiency: c.closed ? voltage / c.emf : null,
  };
}
