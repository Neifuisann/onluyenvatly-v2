import { describe, expect, it } from "vitest";
import { vnDateKey } from "../../../lib/dates.ts";
import {
  activitySince,
  addDays,
  DEFAULT_GOAL,
  goalView,
  mondayOf,
  parseGoal,
  weekday,
  weekOf,
  weeksInARow,
} from "./week.ts";

const on = (...days: string[]) => days.map((day) => ({ day, count: 1 }));

describe("calendar", () => {
  it("starts weeks on Monday", () => {
    // 2026-12-21 is a Monday, 2026-12-27 the Sunday of the same week.
    expect(weekday("2026-12-21")).toBe(0);
    expect(weekday("2026-12-27")).toBe(6);
    expect(mondayOf("2026-12-21")).toBe("2026-12-21");
    expect(mondayOf("2026-12-27")).toBe("2026-12-21");
    expect(mondayOf("2026-12-28")).toBe("2026-12-28");
  });

  it("crosses months, years and leap days", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(mondayOf("2027-01-01")).toBe("2026-12-28");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });

  it("changes week at midnight in Vietnam, not in UTC", () => {
    const monday = (iso: string) => mondayOf(vnDateKey(new Date(iso)));
    // Sunday 23:59:59 and Monday 00:00 in Vietnam: both Sunday in UTC.
    expect(monday("2026-12-27T16:59:59Z")).toBe("2026-12-21");
    expect(monday("2026-12-27T17:00:00Z")).toBe("2026-12-28");
  });

  it("reads twelve weeks from a Monday midnight in Vietnam", () => {
    const since = activitySince("2026-12-27");
    expect(since.toISOString()).toBe("2026-10-04T17:00:00.000Z");
    expect(vnDateKey(since)).toBe("2026-10-05");
    expect(activitySince("2026-12-21")).toEqual(since);
  });
});

describe("parseGoal", () => {
  it("takes an offered goal, else the default", () => {
    expect(parseGoal("5")).toBe(5);
    expect(parseGoal(2)).toBe(2);
    for (const v of [null, "", "1", "7", "3.5", "x", {}])
      expect(parseGoal(v)).toBe(DEFAULT_GOAL);
  });
});

describe("weekOf", () => {
  it("lays this week's days on Monday to Sunday", () => {
    const week = weekOf(
      [
        { day: "2026-12-20", count: 4 },
        { day: "2026-12-21", count: 2 },
        { day: "2026-12-25", count: 1 },
        { day: "2026-12-24", count: 0 },
      ],
      "2026-12-25",
    );
    expect(week.active).toEqual([
      true,
      false,
      false,
      false,
      true,
      false,
      false,
    ]);
    expect(week.today).toBe(4);
    expect(week.submitted).toBe(3);
    expect(week.away).toBe(false);
  });

  it("ignores days after today (a clock ahead of ours)", () => {
    const week = weekOf(on("2026-12-26"), "2026-12-25");
    expect(week.active).not.toContain(true);
    expect(week.submitted).toBe(0);
  });

  it("knows a return after a full week without practice", () => {
    const today = "2026-12-23";
    expect(weekOf([], today).away).toBe(false);
    expect(weekOf(on("2026-12-13"), today).away).toBe(true);
    // The Monday of last week is recent enough.
    expect(weekOf(on("2026-12-14"), today).away).toBe(false);
  });

  it("gives the run of weeks for every goal", () => {
    const days = on(
      ...["2026-12-07", "2026-12-08", "2026-12-09"],
      ...["2026-12-14", "2026-12-15"],
    );
    expect(weekOf(days, "2026-12-22").streaks).toEqual({
      2: 2,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
    });
  });
});

describe("weeksInARow", () => {
  const two = (monday: string) => on(monday, addDays(monday, 6));

  it("counts this week only once it has met the goal", () => {
    const before = [...two("2026-12-07"), ...two("2026-12-14")];
    expect(weeksInARow(before, "2026-12-21", 2)).toBe(2);
    expect(weeksInARow([...before, ...on("2026-12-21")], "2026-12-27", 2)).toBe(
      2,
    );
    expect(
      weeksInARow([...before, ...two("2026-12-21")], "2026-12-27", 2),
    ).toBe(3);
  });

  it("drops a missed week when that week is over, not before", () => {
    const days = two("2026-12-14");
    expect(weeksInARow(days, "2026-12-27", 2)).toBe(1);
    expect(weeksInARow(days, "2026-12-28", 2)).toBe(0);
  });

  it("stops at a gap and is zero without activity", () => {
    expect(
      weeksInARow(
        [...two("2026-11-30"), ...two("2026-12-14")],
        "2026-12-21",
        2,
      ),
    ).toBe(1);
    expect(weeksInARow([], "2026-12-21", 2)).toBe(0);
  });
});

describe("goalView", () => {
  const view = (active: number[], today: number, goal: number, away = false) =>
    goalView(
      {
        active: Array.from({ length: 7 }, (_, i) => active.includes(i)),
        today,
        away,
      },
      goal,
    );

  it("starts fresh, or welcomes back after a break", () => {
    expect(view([], 0, 3)).toEqual({
      done: 0,
      left: 3,
      daysLeft: 7,
      mood: "fresh",
    });
    expect(view([], 0, 3, true).mood).toBe("back");
    // Still a welcome when the week is too short for the goal.
    expect(view([], 6, 3, true).mood).toBe("back");
    expect(view([0], 0, 3, true).mood).toBe("rest");
  });

  it("counts today only while it can still count", () => {
    expect(view([0], 1, 3)).toMatchObject({ daysLeft: 6, mood: "going" });
    expect(view([0, 1], 1, 3)).toMatchObject({ daysLeft: 5, mood: "rest" });
  });

  it("says so when the days left can't reach the goal", () => {
    // Saturday, one day done: two days left are just enough for 3.
    expect(view([0], 5, 3)).toMatchObject({ daysLeft: 2, mood: "going" });
    expect(view([0], 6, 3)).toMatchObject({ daysLeft: 1, mood: "short" });
    expect(view([6], 6, 3)).toMatchObject({ daysLeft: 0, mood: "short" });
  });

  it("is met at the goal and stays met beyond it", () => {
    expect(view([0, 1, 2], 2, 3)).toMatchObject({ left: 0, mood: "met" });
    expect(view([0, 1, 2, 3], 6, 3)).toMatchObject({
      done: 4,
      left: 0,
      mood: "met",
    });
  });
});
