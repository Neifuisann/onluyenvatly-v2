import { describe, expect, it } from "vitest";
import {
  addPoint,
  decodeSheets,
  EMPTY_SHEET,
  edit,
  encodeSheets,
  eraseAlong,
  fitScale,
  isStale,
  MAX_STORED_CHARS,
  type Stroke,
  strokePath,
  undo,
} from "./scratch";

const line: Stroke = [10, 10, 50, 10];
const dot: Stroke = [100, 100];

describe("drawing", () => {
  it("snaps to half pixels and skips points that add nothing", () => {
    const s: number[] = [];
    addPoint(s, 10.2, 20.3);
    addPoint(s, 10.9, 20.4);
    addPoint(s, 14.1, 20.3);
    expect(s).toEqual([10, 20.5, 14, 20.5]);
  });

  it("goes smoothly from the first point to the last", () => {
    expect(strokePath([])).toBe("");
    expect(strokePath([1, 2])).toBe("M1 2h.01");
    expect(strokePath([0, 0, 4, 0])).toBe("M0 0L4 0");
    expect(strokePath([0, 0, 4, 0, 8, 4])).toBe("M0 0Q4 0 6 2L8 4");
  });
});

describe("eraseAlong", () => {
  it("takes the strokes it touches, between their points too", () => {
    const strokes = [line, dot];
    const at = (x: number, y: number) =>
      eraseAlong(strokes, { x, y }, { x, y }, 8);
    expect(at(30, 16)).toEqual([dot]);
    expect(at(100, 95)).toEqual([line]);
    expect(at(30, 40)).toBe(strokes);
  });

  it("does not jump over a stroke in a fast move", () => {
    expect(
      eraseAlong([line, dot], { x: 30, y: -200 }, { x: 30, y: 200 }, 8),
    ).toEqual([dot]);
  });
});

describe("undo", () => {
  it("takes back one change at a time", () => {
    const one = edit(EMPTY_SHEET, [line]);
    const two = edit(one, [line, dot]);
    const cleared = edit(two, []);
    expect(undo(cleared).strokes).toEqual([line, dot]);
    expect(undo(undo(undo(cleared)))).toEqual(EMPTY_SHEET);
    expect(undo(EMPTY_SHEET)).toBe(EMPTY_SHEET);
  });

  it("has no step for no change, and forgets the oldest", () => {
    const one = edit(EMPTY_SHEET, [line]);
    expect(edit(one, one.strokes)).toBe(one);
    let sheet = EMPTY_SHEET;
    for (let i = 0; i < 60; i++) sheet = edit(sheet, [[i, i]]);
    expect(sheet.past).toHaveLength(50);
    expect(sheet.past[0]).toEqual([[9, 9]]);
  });
});

describe("fitScale", () => {
  it("shrinks a drawing that would be cut off, never enlarges", () => {
    expect(fitScale([], 300, 200)).toBe(1);
    expect(fitScale([line], 300, 200)).toBe(1);
    expect(fitScale([[596, 10]], 300, 200)).toBe(0.5);
    expect(fitScale([[10, 796]], 300, 200)).toBe(0.25);
    expect(fitScale([line], 0, 0)).toBe(1);
  });
});

describe("the stored copy", () => {
  const sheets = {
    0: { strokes: [line, dot], past: [[]] },
    2: { strokes: [[0.5, 1, 3, 4.5, -2, 4]], past: [] },
    3: EMPTY_SHEET,
  };

  it("comes back as it was, without the undo steps", () => {
    const raw = encodeSheets(sheets, 1000) as string;
    expect(decodeSheets(raw, 4)).toEqual({
      0: { strokes: [line, dot], past: [] },
      2: { strokes: sheets[2].strokes, past: [] },
    });
  });

  it("is refused when it would crowd out the answers", () => {
    const long = Array.from({ length: MAX_STORED_CHARS / 2 }, (_, i) => i);
    expect(encodeSheets({ 0: { strokes: [long], past: [] } }, 0)).toBeNull();
  });

  it("leaves out what is damaged or belongs to no question", () => {
    expect(decodeSheets(null, 4)).toEqual({});
    expect(decodeSheets("{", 4)).toEqual({});
    expect(decodeSheets("1", 4)).toEqual({});
    expect(decodeSheets('{"sheets":1}', 4)).toEqual({});
    const raw = JSON.stringify({
      sheets: { 0: [[2, 2], [1], "x", [1, "2"], []], 1: 5, 9: [[2, 2]], a: [] },
    });
    expect(decodeSheets(raw, 4)).toEqual({
      0: { strokes: [[1, 1]], past: [] },
    });
  });

  it("is stale after two weeks, or without a date", () => {
    const day = 24 * 3600 * 1000;
    const raw = encodeSheets(sheets, 0) as string;
    expect(isStale(raw, 13 * day)).toBe(false);
    expect(isStale(raw, 15 * day)).toBe(true);
    expect(isStale("{}", 0)).toBe(true);
    expect(isStale("no", 0)).toBe(true);
  });
});
