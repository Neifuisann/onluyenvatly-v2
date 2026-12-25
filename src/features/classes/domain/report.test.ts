import { describe, expect, it } from "vitest";
import {
  buildReport,
  buildSlip,
  mean,
  parseReportParams,
  parseSlipStudent,
  type ReportLesson,
  type ReportMark,
  type ReportStudent,
  reportHref,
  reportWindow,
  SLIP_LESSONS,
  scoreBand,
  slipsHref,
  submitRate,
} from "./report";

const NOW = new Date("2026-12-20T03:00:00Z");
const lesson = (
  id: number,
  over: Partial<ReportLesson> = {},
): ReportLesson => ({
  id,
  title: `Bài ${id}`,
  givenAt: new Date("2026-11-01T00:00:00Z"),
  opensAt: null,
  open: true,
  ...over,
});
const mark = (
  latest: number | null,
  best: number | null = latest,
  tries = 1,
): ReportMark => ({ latest, best, tries, at: NOW });
const student = (
  id: string,
  fullName: string,
  marks: Record<number, ReportMark>,
): ReportStudent => ({
  id,
  fullName,
  schoolClass: null,
  joinedAt: new Date("2026-09-01T00:00:00Z"),
  marks: new Map(Object.entries(marks).map(([k, v]) => [Number(k), v])),
});
const options = { score: "latest", sort: "name", now: NOW } as const;

describe("parseReportParams", () => {
  it("falls back to the newest 20, last scores, by name", () => {
    const defaults = {
      range: "20",
      from: null,
      to: null,
      score: "latest",
      sort: "name",
    };
    expect(parseReportParams({})).toEqual(defaults);
    expect(
      parseReportParams({
        range: "7",
        from: "2026-02-30",
        to: "x",
        score: "?",
        sort: ["bad", "name"],
      }),
    ).toEqual(defaults);
  });

  it("reads every choice and swaps a reversed date range", () => {
    expect(
      parseReportParams({
        range: "all",
        from: "2026-12-01",
        to: "2026-09-05",
        score: "best",
        sort: "missing",
      }),
    ).toEqual({
      range: "all",
      from: "2026-09-05",
      to: "2026-12-01",
      score: "best",
      sort: "missing",
    });
  });

  it("takes only a uuid as the slip's student", () => {
    const id = "00000000-0000-4000-8000-000000000001";
    expect(parseSlipStudent({ student: id })).toBe(id);
    expect(parseSlipStudent({ student: "1 or 1=1" })).toBeNull();
    expect(parseSlipStudent({})).toBeNull();
  });
});

describe("links", () => {
  const p = parseReportParams({});
  it("leave defaults out", () => {
    expect(reportHref(7, p)).toBe("/admin/classes/7/report");
    expect(reportHref(7, p, { sort: "missing", range: "all" })).toBe(
      "/admin/classes/7/report?range=all&sort=missing",
    );
    expect(slipsHref(7, p)).toBe("/admin/classes/7/report/slips");
  });

  it("keep the dates until a range is picked, and never sort slips", () => {
    const dated = parseReportParams({
      from: "2026-09-05",
      to: "2026-10-05",
      sort: "average",
    });
    expect(reportHref(7, dated, { score: "best" })).toBe(
      "/admin/classes/7/report?from=2026-09-05&to=2026-10-05&score=best&sort=average",
    );
    expect(reportHref(7, dated, { range: "10" })).toBe(
      "/admin/classes/7/report?range=10&sort=average",
    );
    expect(slipsHref(7, dated, "abc")).toBe(
      "/admin/classes/7/report/slips?from=2026-09-05&to=2026-10-05&student=abc",
    );
  });
});

describe("reportWindow", () => {
  it("limits by count, or by Vietnam days up to the cap", () => {
    expect(reportWindow(parseReportParams({ range: "10" }))).toEqual({
      limit: 10,
      since: null,
      before: null,
    });
    expect(reportWindow(parseReportParams({ range: "all" })).limit).toBe(40);
    expect(
      reportWindow(
        parseReportParams({
          range: "10",
          from: "2026-09-05",
          to: "2026-09-05",
        }),
      ),
    ).toEqual({
      limit: 40,
      since: new Date("2026-09-04T17:00:00Z"),
      before: new Date("2026-09-05T17:00:00Z"),
    });
  });
});

describe("scores", () => {
  it("bands and means", () => {
    expect([10, 8, 7.99, 5, 4.99, 0].map(scoreBand)).toEqual([
      "high",
      "high",
      "mid",
      "mid",
      "low",
      "low",
    ]);
    expect(mean([])).toBeNull();
    expect(mean([7, 8, 8])).toBe(7.67);
  });
});

describe("buildReport", () => {
  const data = {
    lessons: [
      lesson(1),
      lesson(2),
      lesson(3, { opensAt: new Date("2026-12-21T00:00:00Z") }),
    ],
    students: [
      student("c", "Lê Chi", { 1: mark(4, 9, 3), 2: mark(6) }),
      student("a", "Bùi An", { 1: mark(10) }),
      student("d", "Vũ Dũng", {}),
      student("b", "Trần Bình", { 1: mark(null), 2: mark(5) }),
    ],
  };

  it("averages submitted work only and counts the missing apart", () => {
    const r = buildReport(data, options);
    expect(r.rows.map((x) => x.fullName)).toEqual([
      "Bùi An",
      "Trần Bình",
      "Lê Chi",
      "Vũ Dũng",
    ]);
    expect(r.rows.map((x) => [x.average, x.submitted, x.missing])).toEqual([
      [10, 1, 1],
      [5, 2, 0],
      [5, 2, 0],
      [null, 0, 2],
    ]);
    expect(r.rows[1]?.cells.map((c) => c.kind)).toEqual([
      "done",
      "score",
      "upcoming",
    ]);
    expect(
      r.columns.map((c) => [c.average, c.scored, c.submitted, c.missing]),
    ).toEqual([
      [7, 2, 3, 1],
      [5.5, 2, 2, 2],
      [null, 0, 0, 0],
    ]);
    // (10 + 5 + 5) / 3: a student with no score doesn't pull it down.
    expect(r.average).toBe(6.67);
    expect([r.submitted, r.missing, r.complete]).toEqual([5, 3, 2]);
    expect(submitRate(r)).toBe(63);
  });

  it("uses the best score when asked", () => {
    const r = buildReport(data, { ...options, score: "best" });
    expect(r.rows.find((x) => x.id === "c")?.average).toBe(7.5);
  });

  it("sorts the lowest average or the most missing first", () => {
    const ids = (sort: "average" | "missing") =>
      buildReport(data, { ...options, sort }).rows.map((r) => r.id);
    expect(ids("average")).toEqual(["b", "c", "a", "d"]);
    expect(ids("missing")).toEqual(["d", "a", "b", "c"]);
  });

  it("keeps a stable order for two students of one name", () => {
    const twins = [student("y", "Lê An", {}), student("x", "Lê An", {})];
    const ids = (students: ReportStudent[]) =>
      buildReport({ lessons: [], students }, options).rows.map((r) => r.id);
    expect(ids(twins)).toEqual(["x", "y"]);
    expect(ids([...twins].reverse())).toEqual(["x", "y"]);
  });

  it("is empty without students or lessons", () => {
    const r = buildReport({ lessons: [], students: [] }, options);
    expect(r).toMatchObject({ rows: [], columns: [], average: null });
    expect(submitRate(r)).toBeNull();
  });
});

describe("buildSlip", () => {
  const klass = (n: number) =>
    Array.from({ length: n }, (_, i) =>
      student(`s${i}`, `Em ${i}`, { 1: mark(5 + i), 2: mark(4) }),
    );
  const slipOf = (students: ReportStudent[], lessons: ReportLesson[]) => {
    const r = buildReport({ lessons, students }, options);
    const row = r.rows.find((x) => x.id === "s0");
    if (!row) throw new Error("row");
    return buildSlip(row, r.columns);
  };

  it("shows a class average only from five scores", () => {
    const lessons = [lesson(1), lesson(2)];
    expect(slipOf(klass(4), lessons).lines.map((l) => l.classAverage)).toEqual([
      null,
      null,
    ]);
    expect(slipOf(klass(5), lessons).lines.map((l) => l.classAverage)).toEqual([
      7, 4,
    ]);
  });

  it("leaves out tests that haven't started and what doesn't fit a page", () => {
    const lessons = [
      ...Array.from({ length: SLIP_LESSONS + 3 }, (_, i) => lesson(i + 1)),
      lesson(99, { opensAt: new Date("2027-01-01T00:00:00Z") }),
    ];
    const slip = slipOf(klass(1), lessons);
    expect(slip.lines).toHaveLength(SLIP_LESSONS);
    expect(slip.lines.at(-1)?.lessonId).toBe(SLIP_LESSONS + 3);
    expect(slip.omitted).toBe(3);
    // The totals still cover every lesson.
    expect([slip.submitted, slip.expected, slip.average]).toEqual([
      2,
      SLIP_LESSONS + 3,
      4.5,
    ]);
  });
});
