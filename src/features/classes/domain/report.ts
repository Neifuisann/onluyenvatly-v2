/**
 * The class report (B-04): students × lessons with each student's score.
 * Pure: the rows come from one grouped read, these arrange and sum them.
 * Averages are over submitted work only; missing work is counted apart and
 * never becomes a zero.
 */
import { z } from "zod";
import { byGivenName } from "../../../lib/names.ts";
import {
  isCalendarDay,
  submittedRange,
} from "../../attempts/domain/results.ts";

/** Lessons shown at most: what still reads on one landscape A4 page. */
export const REPORT_LESSON_CAP = 40;
/** Far above a real class; bounds the read. */
export const REPORT_STUDENT_CAP = 500;
/** Lessons listed on a student's slip, so it stays one page. */
export const SLIP_LESSONS = 20;
/**
 * A lesson's class average goes on a slip only from this many scores: with
 * fewer, a parent could work out another child's score.
 */
export const SLIP_MEAN_MIN = 5;

export type ReportLesson = {
  id: number;
  title: string;
  /** When it was given to the class. */
  givenAt: Date;
  /** A scheduled test's start; nobody can submit before it. */
  opensAt: Date | null;
  /** Students can still open it (published, not archived). */
  open: boolean;
};

export type ReportMark = {
  /** Out of 10; null when the paper carries no points. */
  latest: number | null;
  best: number | null;
  tries: number;
  /** The last submission. */
  at: Date;
};

export type ReportStudent = {
  id: string;
  fullName: string;
  /** Their class at school, to tell two students of one name apart. */
  schoolClass: string | null;
  joinedAt: Date;
  /** By lesson id; a lesson not submitted has no entry. */
  marks: ReadonlyMap<number, ReportMark>;
};

export type ClassReportData = {
  id: number;
  name: string;
  subject: string;
  grade: number | null;
  archived: boolean;
  teacherName: string;
  /** Oldest first. */
  lessons: ReportLesson[];
  /** Lessons in the range, before the cap. */
  lessonsInRange: number;
  students: ReportStudent[];
};

// ── URL ──────────────────────────────────────────────────────────────────

export const REPORT_RANGES = ["10", "20", "all"] as const;
export type ReportRange = (typeof REPORT_RANGES)[number];
export const REPORT_SCORES = ["latest", "best"] as const;
export type ReportScore = (typeof REPORT_SCORES)[number];
export const REPORT_SORTS = ["name", "average", "missing"] as const;
export type ReportSort = (typeof REPORT_SORTS)[number];

export type ReportParams = {
  /** The newest n lessons; ignored when a date is set. */
  range: ReportRange;
  /** Vietnam days the lesson was given on, both inclusive. */
  from: string | null;
  to: string | null;
  score: ReportScore;
  sort: ReportSort;
};

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

const day = z.string().refine(isCalendarDay).nullable().catch(null);
const ParamsSchema = z.object({
  range: z.enum(REPORT_RANGES).catch("20"),
  from: day,
  to: day,
  score: z.enum(REPORT_SCORES).catch("latest"),
  sort: z.enum(REPORT_SORTS).catch("name"),
});

/** Never throws; a reversed date range is swapped. */
export function parseReportParams(raw: RawParams): ReportParams {
  const p = ParamsSchema.parse({
    range: first(raw.range),
    from: first(raw.from),
    to: first(raw.to),
    score: first(raw.score),
    sort: first(raw.sort),
  });
  if (p.from && p.to && p.from > p.to) [p.from, p.to] = [p.to, p.from];
  return p;
}

const StudentIdSchema = z.uuid().nullable().catch(null);
/** `?student=` of the slips page; null = the whole class. */
export const parseSlipStudent = (raw: RawParams): string | null =>
  StudentIdSchema.parse(first(raw.student) ?? null);

export const hasDates = (p: ReportParams) => Boolean(p.from || p.to);

function query(p: ReportParams, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams();
  if (p.from) q.set("from", p.from);
  if (p.to) q.set("to", p.to);
  if (!hasDates(p) && p.range !== "20") q.set("range", p.range);
  if (p.score !== "latest") q.set("score", p.score);
  if (p.sort !== "name") q.set("sort", p.sort);
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** The report with some choices changed; picking a range clears the dates. */
export function reportHref(
  classId: number,
  p: ReportParams,
  patch: Partial<ReportParams> = {},
): string {
  const next = { ...p, ...patch };
  if (patch.range) next.from = next.to = null;
  return `/admin/classes/${classId}/report${query(next)}`;
}

/** The slips of the same lessons and scores: one student, or the class. */
export function slipsHref(
  classId: number,
  p: ReportParams,
  studentId?: string,
): string {
  return `/admin/classes/${classId}/report/slips${query(
    { ...p, sort: "name" },
    studentId ? { student: studentId } : {},
  )}`;
}

/** What the read needs: how many lessons, given between which instants. */
export function reportWindow(p: ReportParams): {
  limit: number;
  since: Date | null;
  before: Date | null;
} {
  const limit =
    hasDates(p) || p.range === "all" ? REPORT_LESSON_CAP : Number(p.range);
  return { limit, ...submittedRange(p) };
}

// ── The grid ─────────────────────────────────────────────────────────────

export type Band = "high" | "mid" | "low";

/** The result screen's bands: from 8, from 5, below. */
export function scoreBand(score: number): Band {
  return score >= 8 ? "high" : score >= 5 ? "mid" : "low";
}

export type ReportCell =
  | { kind: "score"; score: number; tries: number; at: Date }
  /** Submitted, but the paper carries no points. */
  | { kind: "done"; tries: number; at: Date }
  | { kind: "missing" }
  /** A scheduled test that hasn't started. */
  | { kind: "upcoming" };

export type ReportRow = {
  id: string;
  fullName: string;
  schoolClass: string | null;
  /** Aligned with the report's lessons. */
  cells: ReportCell[];
  average: number | null;
  submitted: number;
  missing: number;
};

export type ReportColumn = ReportLesson & {
  upcoming: boolean;
  average: number | null;
  /** Students with a score, i.e. what the average is over. */
  scored: number;
  submitted: number;
  missing: number;
};

export type ClassReport = {
  columns: ReportColumn[];
  rows: ReportRow[];
  /** Mean of the students' averages, so each student weighs the same. */
  average: number | null;
  submitted: number;
  missing: number;
  /** Students with nothing missing, when there was something to submit. */
  complete: number;
};

/** Mean to 2 decimals; null for nothing. */
export function mean(xs: readonly number[]): number | null {
  if (!xs.length) return null;
  return Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 100) / 100;
}

function cellOf(
  lesson: ReportLesson,
  mark: ReportMark | undefined,
  score: ReportScore,
  now: Date,
): ReportCell {
  if (!mark)
    return {
      kind: lesson.opensAt && lesson.opensAt > now ? "upcoming" : "missing",
    };
  const value = mark[score];
  const { tries, at } = mark;
  return value === null
    ? { kind: "done", tries, at }
    : { kind: "score", score: value, tries, at };
}

const scoresOf = (cells: readonly (ReportCell | undefined)[]) =>
  cells.flatMap((c) => (c?.kind === "score" ? [c.score] : []));
const count = (
  cells: readonly (ReportCell | undefined)[],
  ...kinds: ReportCell["kind"][]
) => cells.filter((c) => c && kinds.includes(c.kind)).length;

const byName = (a: ReportRow, b: ReportRow) =>
  byGivenName(a.fullName, b.fullName) || (a.id < b.id ? -1 : 1);

/** Lowest average first (no score at all last), or most missing first. */
const ORDER: Record<ReportSort, (a: ReportRow, b: ReportRow) => number> = {
  name: byName,
  average: (a, b) =>
    (a.average ?? Number.MAX_VALUE) - (b.average ?? Number.MAX_VALUE) ||
    byName(a, b),
  missing: (a, b) => b.missing - a.missing || byName(a, b),
};

export function buildReport(
  data: Pick<ClassReportData, "lessons" | "students">,
  options: { score: ReportScore; sort: ReportSort; now: Date },
): ClassReport {
  const { score, sort, now } = options;
  const rows = data.students.map((s): ReportRow => {
    const cells = data.lessons.map((l) =>
      cellOf(l, s.marks.get(l.id), score, now),
    );
    return {
      id: s.id,
      fullName: s.fullName,
      schoolClass: s.schoolClass,
      cells,
      average: mean(scoresOf(cells)),
      submitted: count(cells, "score", "done"),
      missing: count(cells, "missing"),
    };
  });
  const columns = data.lessons.map((l, i): ReportColumn => {
    const cells = rows.map((r) => r.cells[i]);
    const scores = scoresOf(cells);
    return {
      ...l,
      upcoming: Boolean(l.opensAt && l.opensAt > now),
      average: mean(scores),
      scored: scores.length,
      submitted: count(cells, "score", "done"),
      missing: count(cells, "missing"),
    };
  });
  return {
    columns,
    rows: rows.sort(ORDER[sort]),
    average: mean(rows.flatMap((r) => (r.average === null ? [] : [r.average]))),
    submitted: rows.reduce((n, r) => n + r.submitted, 0),
    missing: rows.reduce((n, r) => n + r.missing, 0),
    complete: rows.filter((r) => r.missing === 0 && r.submitted > 0).length,
  };
}

/** Share of the expected papers that came in, 0–100; null without any. */
export function submitRate(
  r: Pick<ClassReport, "submitted" | "missing">,
): number | null {
  const all = r.submitted + r.missing;
  return all ? Math.round((r.submitted / all) * 100) : null;
}

// ── "Phiếu kết quả" ──────────────────────────────────────────────────────

export type SlipLine = {
  lessonId: number;
  title: string;
  cell: ReportCell;
  /** Null when too few scores to show without pointing at someone. */
  classAverage: number | null;
};

export type Slip = {
  id: string;
  fullName: string;
  schoolClass: string | null;
  /** Over every lesson of the report, also those not listed. */
  average: number | null;
  submitted: number;
  /** Lessons that have opened. */
  expected: number;
  /** Newest `SLIP_LESSONS`, oldest first. */
  lines: SlipLine[];
  /** Older lessons left out to keep it to one page. */
  omitted: number;
};

/** One student's page for their parents. */
export function buildSlip(
  row: ReportRow,
  columns: readonly ReportColumn[],
): Slip {
  const lines = columns.flatMap((c, i): SlipLine[] => {
    const cell = row.cells[i];
    return cell && cell.kind !== "upcoming"
      ? [
          {
            lessonId: c.id,
            title: c.title,
            cell,
            classAverage: c.scored >= SLIP_MEAN_MIN ? c.average : null,
          },
        ]
      : [];
  });
  return {
    id: row.id,
    fullName: row.fullName,
    schoolClass: row.schoolClass,
    average: row.average,
    submitted: row.submitted,
    expected: row.submitted + row.missing,
    lines: lines.slice(-SLIP_LESSONS),
    omitted: Math.max(0, lines.length - SLIP_LESSONS),
  };
}
