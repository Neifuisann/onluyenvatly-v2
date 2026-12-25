import { describe, expect, it } from "vitest";
import { evenSections } from "./mix";
import { defaultMixState, restoreMixState } from "./state";

const header = { school: "", title: "Đề", subject: "Vật lí", minutes: 50 };
const base = defaultMixState(20, header, 5);

describe("restoreMixState", () => {
  it("brings the same settings and seed back", () => {
    const saved = { ...base, count: 6, seed: 99, solutions: true };
    expect(restoreMixState(JSON.stringify(saved), base, 20)).toEqual(saved);
  });

  it("falls back when the store is empty, broken or out of range", () => {
    expect(restoreMixState(null, base, 20)).toBe(base);
    expect(restoreMixState("{oops", base, 20)).toBe(base);
    expect(
      restoreMixState(JSON.stringify({ ...base, count: 999 }), base, 20),
    ).toBe(base);
  });

  it("resets only the sections when the lesson changed length", () => {
    const saved = { ...base, count: 7 };
    const now = defaultMixState(25, header, 1);
    expect(restoreMixState(JSON.stringify(saved), now, 25)).toEqual({
      ...saved,
      sections: evenSections(25, 10),
    });
  });
});
