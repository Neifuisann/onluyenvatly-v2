import { describe, expect, it } from "vitest";
import { outerPower, solveCircuit } from "./circuit";

const base = {
  emf: 12,
  r: 2,
  r1: 6,
  r2: 4,
  parallel: false,
  closed: true,
};

describe("a source with its own resistance", () => {
  it("12 V, 2 Ω and 6 + 4 Ω: 1 A, 10 V, 10 W, 83%", () => {
    const s = solveCircuit(base);
    expect(s).toMatchObject({ outer: 10, current: 1, voltage: 10, power: 10 });
    expect([s.u1, s.u2]).toEqual([6, 4]);
    expect([s.i1, s.i2]).toEqual([1, 1]);
    expect(s.efficiency).toBeCloseTo(0.8333, 4);
  });

  it("3 Ω and 6 Ω side by side are 2 Ω: 3 A, of which 2 and 1", () => {
    const s = solveCircuit({ ...base, r1: 3, r2: 6, parallel: true });
    expect(s.outer).toBeCloseTo(2, 9);
    expect(s.current).toBeCloseTo(3, 9);
    expect(s.voltage).toBeCloseTo(6, 9);
    expect(s.i1).toBeCloseTo(2, 9);
    expect(s.i2).toBeCloseTo(1, 9);
    expect(s.u1).toBeCloseTo(6, 9);
    expect(s.u2).toBeCloseTo(6, 9);
  });

  it("an open switch: no current, and the voltmeter shows ℰ", () => {
    for (const parallel of [false, true])
      expect(solveCircuit({ ...base, parallel, closed: false })).toMatchObject({
        current: 0,
        voltage: 12,
        i1: 0,
        i2: 0,
        u1: 0,
        u2: 0,
        power: 0,
        efficiency: null,
      });
  });

  it("gives most power at R = r: ℰ²/4r = 18 W", () => {
    expect(outerPower(12, 2, 2)).toBeCloseTo(18, 9);
    expect(outerPower(12, 2, 1.9)).toBeLessThan(18);
    expect(outerPower(12, 2, 2.1)).toBeLessThan(18);
  });
});
