import { describe, expect, it } from "vitest";
import { springPeriod, verdict, wavePath } from "./spring";

const real = springPeriod(1, 100);

it("k = 100 N/m and m = 1 kg swing in 0,2π s", () => {
  expect(real).toBeCloseTo(0.2 * Math.PI, 12);
});

it("judges the picked period against the real one", () => {
  expect(verdict(0.2 * Math.PI, real)).toBe("right");
  expect(verdict(0.1 * Math.PI, real)).toBe("fast");
  expect(verdict(2 * Math.PI, real)).toBe("slow");
});

describe("wavePath", () => {
  const box = { width: 100, middle: 20, amplitude: 10 };
  const points = (path: string) =>
    path
      .slice(1)
      .split("L")
      .map((p) => p.split(" ").map(Number));

  it("starts stretched and is back after one period", () => {
    const all = points(wavePath(1, 1, box));
    expect(all[0]).toEqual([0, 10]);
    expect(all.at(-1)).toEqual([100, 10]);
    expect(all[(all.length - 1) / 2]).toEqual([50, 30]);
  });

  it("samples fast waves more finely", () => {
    expect(points(wavePath(0.1, 1, box)).length).toBeGreaterThan(200);
  });
});
