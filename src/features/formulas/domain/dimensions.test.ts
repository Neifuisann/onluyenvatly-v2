import { describe, expect, it } from "vitest";
import {
  checkDimensions,
  sameDimension,
  showDimension,
  unitDimension,
} from "./dimensions";
import { NO_UNIT } from "./types";

describe("unitDimension", () => {
  it("reads products, quotients, brackets and powers", () => {
    expect(unitDimension("J/(kg·K)")).toEqual({ m: 2, s: -2, K: -1 });
    expect(unitDimension("m⁻³")).toEqual({ m: -3 });
    expect(unitDimension("N·m²/C²")).toEqual({ kg: 1, m: 3, s: -4, A: -2 });
    expect(sameDimension(unitDimension("V/m"), unitDimension("N/C"))).toBe(
      true,
    );
    expect(sameDimension(unitDimension("Ω·F"), unitDimension("s"))).toBe(true);
    expect(sameDimension(unitDimension("H"), unitDimension("Ω·s"))).toBe(true);
    expect(unitDimension(NO_UNIT)).toEqual({});
    expect(() => unitDimension("dặm")).toThrow(/Unknown unit/);
  });

  it("prints a dimension", () => {
    expect(showDimension(unitDimension("m/s²"))).toBe("m·s^-2");
    expect(showDimension({})).toBe("1");
  });
});

describe("checkDimensions", () => {
  const symbols = [
    { tex: "v, v_0", meaning: "", unit: "m/s" },
    { tex: "a", meaning: "", unit: "m/s²" },
    { tex: "t", meaning: "", unit: "s" },
    { tex: "\\omega", meaning: "", unit: "rad/s" },
  ];
  const check = (tex: string) => () =>
    checkDimensions({ lines: [{ tex }], symbols });

  it("accepts right formulas", () => {
    expect(check("v=v_0+at")).not.toThrow();
    expect(check("v=\\sqrt{v_0^2+a^2t^2}")).not.toThrow();
    expect(check("v=-v_0\\sin^2\\omega t")).not.toThrow();
    expect(check("v=v_0e^{-\\omega t}")).toThrow(/not in the symbol list/);
  });

  it("catches a lost power, a bad sum, an unlisted letter and bad angles", () => {
    expect(check("v=v_0+at^2")).toThrow(/m·s\^-1 against m/);
    expect(check("v=\\frac{v_0}{t}")).toThrow(/against/);
    expect(check("v=gt")).toThrow(/not in the symbol list/);
    expect(check("v=v_0\\cos(t)")).toThrow(/against/);
    expect(check("v=2^{t}")).toThrow(/against/);
    expect(check("v=")).toThrow(/missing factor/);
    expect(check("v=v_0)")).toThrow(/left over/);
    expect(check("v=(v_0")).toThrow(/expected/);
  });
});
