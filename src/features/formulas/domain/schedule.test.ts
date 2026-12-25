import { describe, expect, it } from "vitest";
import {
  answer,
  BOX_DAYS,
  dayOf,
  KNOWN_BOX,
  type Progress,
  practiceCards,
  readProgress,
  review,
  SESSION_SIZE,
  sessionCards,
  startSession,
  summarize,
  writeProgress,
} from "./schedule";

const TODAY = 20_000;

describe("dayOf", () => {
  it("turns at midnight in Vietnam", () => {
    const midnight = Date.parse("2026-12-25T17:00:00Z"); // 00:00 on the 26th
    expect(dayOf(midnight) - dayOf(midnight - 1)).toBe(1);
    expect(dayOf(midnight + 86_399_999)).toBe(dayOf(midnight));
  });
});

describe("review", () => {
  it("brings a remembered card back after 1, 3, 7, 16, 35, 35 days", () => {
    let progress: Progress = {};
    let day = TODAY;
    const waits: number[] = [];
    for (let i = 0; i < 6; i++) {
      progress = review(progress, "a", true, day);
      const due = progress.a?.due ?? 0;
      waits.push(due - day);
      day = due;
    }
    expect(waits).toEqual([...BOX_DAYS.slice(1), 35]);
  });

  it("starts a forgotten card again: today, then one day", () => {
    const old: Progress = { a: { box: 4, due: TODAY - 2 } };
    const forgot = review(old, "a", false, TODAY);
    expect(forgot.a).toEqual({ box: 0, due: TODAY });
    expect(review(forgot, "a", true, TODAY).a).toEqual({
      box: 1,
      due: TODAY + 1,
    });
    expect(old.a).toEqual({ box: 4, due: TODAY - 2 });
  });

  it("does not count remembering before the day, but does count forgetting", () => {
    const early: Progress = { a: { box: 2, due: TODAY + 3 } };
    expect(review(early, "a", true, TODAY)).toBe(early);
    expect(review(early, "a", false, TODAY).a?.box).toBe(0);
  });
});

describe("stored progress", () => {
  it("comes back as it was written", () => {
    const progress = review(review({}, "a", true, TODAY), "b", false, TODAY);
    expect(readProgress(writeProgress(progress), TODAY)).toEqual(progress);
  });

  it("drops what it cannot read", () => {
    for (const raw of [null, "", "{", "null", "3", '"a"'])
      expect(readProgress(raw, TODAY)).toEqual({});
    expect(
      readProgress('{"a":[1,2],"b":3,"c":["x",1],"d":[1],"e":[1.5,2]}', TODAY),
    ).toEqual({ a: { box: 1, due: 2 } });
  });

  it("limits a box or a day that cannot be", () => {
    const read = readProgress('{"a":[99,999999],"b":[-1,5]}', TODAY);
    expect(read.a).toEqual({ box: 5, due: TODAY + 35 });
    expect(read.b).toEqual({ box: 0, due: 5 });
  });
});

const some: Progress = {
  a: { box: KNOWN_BOX, due: TODAY + 9 },
  b: { box: 1, due: TODAY },
  c: { box: 2, due: TODAY - 4 },
  other: { box: 1, due: TODAY },
};

describe("summarize", () => {
  it("counts only the cards asked about", () => {
    expect(summarize(["a", "b", "c", "d"], some, TODAY)).toEqual({
      due: 2,
      fresh: 1,
      known: 1,
      total: 4,
      nextIn: null,
    });
  });

  it("says when to come back", () => {
    expect(summarize(["a"], some, TODAY).nextIn).toBe(9);
    expect(summarize(["d"], some, TODAY).nextIn).toBeNull();
  });
});

describe("sessions", () => {
  it("takes the longest overdue, then new cards in order", () => {
    expect(sessionCards(["d", "a", "b", "e", "c"], some, TODAY)).toEqual([
      "c",
      "b",
      "d",
      "e",
    ]);
    const many = Array.from({ length: 30 }, (_, i) => `n${i}`);
    expect(sessionCards(many, {}, TODAY)).toEqual(many.slice(0, SESSION_SIZE));
  });

  it("offers the soonest for extra practice", () => {
    expect(practiceCards(["a", "b", "c", "d"], some)).toEqual([
      "d",
      "c",
      "b",
      "a",
    ]);
  });

  it("returns a forgotten card three cards later until it is remembered", () => {
    let s = startSession(["a", "b", "c", "d", "e"]);
    s = answer(s, false);
    expect(s.queue).toEqual(["b", "c", "d", "a", "e"]);
    for (let i = 0; i < 3; i++) s = answer(s, true);
    s = answer(s, false);
    expect(s.queue).toEqual(["e", "a"]);
    expect(s.forgotten).toEqual(["a"]);
    s = answer(answer(s, true), true);
    expect(s.queue).toEqual([]);
    expect(s.size).toBe(5);
    expect(answer(s, true)).toBe(s);
  });
});
