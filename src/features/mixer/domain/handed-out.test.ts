import { describe, expect, it } from "vitest";
import type { Question } from "../../lessons/schema.ts";
import { changedCodes, layouts, restoreHandedOut } from "./handed-out.ts";
import { buildExams } from "./mix.ts";
import { defaultMixState } from "./state.ts";

const bank: Question[] = Array.from({ length: 12 }, (_, i) => ({
  id: `q${i}`,
  type: "mcq",
  stem: `Câu số ${i}`,
  options: ["w", "x", "y", "z"].map((t) => ({ text: `${t}${i}` })),
  answer: i % 4,
}));
const state = defaultMixState(
  12,
  { school: "", title: "Đề", subject: "Vật lí", minutes: 45 },
  7,
);
const of = (questions: Question[], patch: Partial<typeof state> = {}) =>
  layouts(buildExams(questions, { ...state, ...patch }), questions);

describe("papers already handed out", () => {
  const printed = of(bank);

  it("still fit after more exams, a new typo fix or a corrected key", () => {
    expect(changedCodes(printed, of(bank))).toEqual([]);
    expect(changedCodes(printed, of(bank, { count: 9 }))).toEqual([]);
    const fixed = bank.map((q) => ({ ...q, stem: `${q.stem}.`, answer: 0 }));
    expect(changedCodes(printed, of(fixed as Question[]))).toEqual([]);
  });

  it("no longer fit after a remix or a removed question", () => {
    expect(changedCodes(printed, of(bank, { seed: 8 }))).toHaveLength(4);
    expect(changedCodes(printed, of(bank.slice(1)))).toHaveLength(4);
  });

  it("are not mixed up with exams that have other codes", () => {
    expect(
      changedCodes(printed, of(bank, { seed: 8, firstCode: "201" })),
    ).toEqual([]);
  });

  it("come back from storage, or not at all when it is broken", () => {
    const saved = { at: "2026-12-25T03:00:00.000Z", papers: printed, state };
    expect(restoreHandedOut(JSON.stringify(saved))).toEqual(saved);
    for (const bad of [
      null,
      "",
      "{",
      "[]",
      JSON.stringify({ ...saved, at: 1 }),
    ])
      expect(restoreHandedOut(bad)).toBeNull();
  });
});
