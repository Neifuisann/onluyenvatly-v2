import { describe, expect, it } from "vitest";
import {
  filterCounts,
  matchesFilter,
  nextMissed,
  REVIEW_FILTERS,
  type Reviewed,
} from "./review-filter";

const questions: Reviewed[] = [
  { outcome: "correct", hinted: true },
  { outcome: "partial", hinted: false },
  { outcome: "blank", hinted: false },
  { outcome: "wrong", hinted: true },
];

describe("filters", () => {
  it("puts every question in exactly one of right, wrong and blank", () => {
    for (const q of questions)
      expect(
        (["right", "wrong", "blank"] as const).filter((f) =>
          matchesFilter(q, f),
        ),
      ).toHaveLength(1);
  });

  it("counts them", () => {
    expect(filterCounts(questions)).toEqual([
      { id: "all", count: 4 },
      { id: "wrong", count: 2 },
      { id: "blank", count: 1 },
      { id: "right", count: 1 },
      { id: "hint", count: 2 },
    ]);
    expect(REVIEW_FILTERS).toHaveLength(5);
  });

  it("offers blank and hint only when there are some", () => {
    expect(
      filterCounts([{ outcome: "correct", hinted: false }]).map((f) => f.id),
    ).toEqual(["all", "wrong", "right"]);
  });
});

describe("nextMissed", () => {
  it("goes to the first one below the line, or the last one above", () => {
    expect(nextMissed([-900, 0, 700], 1)).toBe(2);
    expect(nextMissed([-900, 0, 700], -1)).toBe(0);
    expect(nextMissed([300, 700], 1)).toBe(0);
  });

  it("starts over at the ends", () => {
    expect(nextMissed([-900, -300], 1)).toBe(0);
    expect(nextMissed([300, 700], -1)).toBe(1);
  });

  it("moves on from the last target when it could not reach the line", () => {
    // The end of the page: both are on screen, neither at the line.
    expect(nextMissed([-900, 100, 400], 1, 1)).toBe(2);
    expect(nextMissed([-900, 100, 400], 1, 2)).toBe(0);
    expect(nextMissed([-900, 100, 400], -1, 0)).toBe(2);
  });
});
