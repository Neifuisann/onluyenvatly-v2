import { describe, expect, it } from "vitest";
import { MAX_PLAYERS } from "./rules";
import { lanePosition, minStageHeight, stageLayout } from "./stage-layout";

/** The track's own box on common projectors, below the bar and heading. */
const SCREENS = [
  [1856, 930],
  [1302, 620],
  [960, 620],
] as const;

describe("stageLayout", () => {
  it.each(SCREENS)("shows a full class at once on %i x %i", (w, h) => {
    for (let n = 1; n <= MAX_PLAYERS; n++) {
      const layout = stageLayout(n, w, h);
      expect(layout.height, `${n} players`).toBeLessThanOrEqual(h);
      expect(layout.columns * layout.rows).toBeGreaterThanOrEqual(n);
      const last = lanePosition(n - 1, layout);
      expect(last.left + layout.columnWidth).toBeLessThanOrEqual(w);
      expect(last.top + layout.laneHeight).toBeLessThanOrEqual(h);
    }
  });

  it("gives few players tall lanes in one column", () => {
    const layout = stageLayout(2, 1856, 930);
    expect(layout.columns).toBe(1);
    expect(layout.laneHeight).toBe(104);
    expect(layout.fontSize).toBe(32);
  });

  it("adds columns before lanes get thin", () => {
    expect(stageLayout(40, 1856, 930).columns).toBeGreaterThan(1);
    expect(stageLayout(40, 1856, 930).laneHeight).toBeGreaterThanOrEqual(48);
  });

  it("stays in one column on a phone and lets the page scroll", () => {
    const layout = stageLayout(40, 358, 600);
    expect(layout.columns).toBe(1);
    expect(minStageHeight(40, 358)).toBeGreaterThan(600);
  });

  it("lists the final board in columns of about ten", () => {
    expect(stageLayout(8, 1200, null).columns).toBe(1);
    expect(stageLayout(20, 1200, null)).toMatchObject({ columns: 2, rows: 10 });
  });

  it("copes with an empty room", () => {
    expect(stageLayout(0, 1200, 600).height).toBeGreaterThan(0);
  });
});

describe("lanePosition", () => {
  it("fills a column, then starts the next at the top", () => {
    const layout = stageLayout(40, 1856, 930);
    expect(lanePosition(0, layout)).toEqual({ top: 0, left: 0 });
    const next = lanePosition(layout.rows, layout);
    expect(next.top).toBe(0);
    expect(next.left).toBeGreaterThan(layout.columnWidth);
  });
});
