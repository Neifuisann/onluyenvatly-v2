import { describe, expect, it } from "vitest";
import { readingIndex } from "./reading-position";

const VIEW = { top: 100, bottom: 700 };
/** Cards of these heights, 16 px apart, scrolled by `scroll`. */
const list = (heights: number[], scroll: number) => {
  let top = 120 - scroll;
  return heights.map((h) => {
    const card = { top, bottom: top + h };
    top += h + 16;
    return card;
  });
};

describe("readingIndex", () => {
  it("starts at the first question and ends at the last", () => {
    const heights = [400, 400, 400, 80, 80];
    expect(readingIndex(list(heights, 0), VIEW)).toBe(0);
    expect(readingIndex(list(heights, 2000), VIEW)).toBe(4);
  });

  it("never goes back while scrolling down, and skips no question", () => {
    const heights = [300, 90, 90, 500, 60, 60, 60];
    const seen: number[] = [];
    for (let y = 0; y <= 1000; y++) {
      const at = readingIndex(list(heights, y), VIEW);
      if (seen.at(-1) !== at) seen.push(at);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("stays on the first question when everything fits", () => {
    expect(readingIndex(list([100, 100], 0), VIEW)).toBe(0);
    expect(readingIndex([], VIEW)).toBe(0);
  });
});
