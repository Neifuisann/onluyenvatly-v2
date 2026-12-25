/**
 * "Cần chú ý" (B-04): students a teacher may want to talk to, each with the
 * facts behind it. Pure and deliberately slow to speak: a wrong name on this
 * list costs more than a late one.
 *
 * What counts as work ("countable" lessons):
 *  - published, open, and given (or opened, if scheduled) 7+ days ago;
 *  - submitted by at least half the class (and by 2+ students), so a
 *    holiday, an optional lesson or one just given flags nobody;
 *  - for a student who joined later: only lessons given at most 14 days
 *    before they joined, once they have been in the class for 7 days.
 *    Lessons they did submit always count.
 *
 * Rules:
 *  - stopped: the newest 3+ countable lessons in a row not submitted, after
 *    submitting 3+ earlier ones, and no submission in 14 days;
 *  - missing: at least half of the last 8 countable lessons not submitted,
 *    with 4+ of them (not repeated for a student who stopped);
 *  - dropped: the last 3 scores average 2+ points below the ones before
 *    (4+ of those), and 1.5+ points more than the class moved on the same
 *    lessons, so a run of hard lessons flags nobody; latest score within 30
 *    days. Best score per lesson: a careless retry is not a drop.
 */
import { byGivenName } from "../../../lib/names.ts";
import { type ClassReportData, mean, type ReportStudent } from "./report.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Newest lessons read per class for these rules. */
export const ATTENTION_LESSONS = 12;
export const GRACE_DAYS = 7;
export const LATE_JOIN_DAYS = 14;
export const STOP_STREAK = 3;
export const STOP_MIN_BEFORE = 3;
export const STOP_QUIET_DAYS = 14;
export const MISS_WINDOW = 8;
export const MISS_MIN_LESSONS = 4;
export const DROP_RECENT = 3;
export const DROP_MIN_BEFORE = 4;
export const DROP_POINTS = 2;
export const DROP_VS_CLASS = 1.5;
export const DROP_MIN_SCORES = 3;
export const DROP_FRESH_DAYS = 30;

export type AttentionReason =
  | { kind: "stopped"; streak: number; submitted: number; of: number }
  | { kind: "missing"; missing: number; of: number }
  | { kind: "dropped"; recent: number; before: number };

export type AttentionStudent = {
  id: string;
  fullName: string;
  reasons: AttentionReason[];
};

export type ClassAttention = {
  students: AttentionStudent[];
  /** Enough countable lessons for "nobody" to mean something. */
  enoughData: boolean;
};

type Input = Pick<ClassReportData, "lessons" | "students">;
type Countable = { id: number; since: number };

/** Lessons most of the class has done, oldest first. */
function countableLessons(data: Input, now: number): Countable[] {
  const half = Math.max(2, data.students.length / 2);
  return data.lessons.flatMap((l) => {
    const since = Math.max(l.givenAt.getTime(), l.opensAt?.getTime() ?? 0);
    if (!l.open || since > now - GRACE_DAYS * DAY_MS) return [];
    const done = data.students.filter((s) => s.marks.has(l.id)).length;
    return done >= half ? [{ id: l.id, since }] : [];
  });
}

function workReason(
  s: ReportStudent,
  lessons: readonly Countable[],
  now: number,
): AttentionReason | null {
  const joined = s.joinedAt.getTime();
  const settled = joined <= now - GRACE_DAYS * DAY_MS;
  const mine = lessons.filter(
    (l) =>
      s.marks.has(l.id) ||
      (settled && l.since >= joined - LATE_JOIN_DAYS * DAY_MS),
  );
  const done = mine.map((l) => s.marks.has(l.id));
  const streak = done.length - 1 - done.lastIndexOf(true);
  const submitted = done.filter(Boolean).length;
  const last = Math.max(0, ...[...s.marks.values()].map((m) => m.at.getTime()));
  if (
    streak >= STOP_STREAK &&
    submitted >= STOP_MIN_BEFORE &&
    last <= now - STOP_QUIET_DAYS * DAY_MS
  )
    return { kind: "stopped", streak, submitted, of: done.length - streak };
  const window = done.slice(-MISS_WINDOW);
  const missing = window.filter((d) => !d).length;
  if (window.length >= MISS_MIN_LESSONS && missing * 2 >= window.length)
    return { kind: "missing", missing, of: window.length };
  return null;
}

/** Class average of each lesson's best scores, where enough students have one. */
function lessonMeans(data: Input): Map<number, number> {
  const means = new Map<number, number>();
  for (const l of data.lessons) {
    const scores = data.students.flatMap((s) => s.marks.get(l.id)?.best ?? []);
    const average = mean(scores);
    if (average !== null && scores.length >= DROP_MIN_SCORES)
      means.set(l.id, average);
  }
  return means;
}

function dropReason(
  s: ReportStudent,
  means: ReadonlyMap<number, number>,
  now: number,
): AttentionReason | null {
  const scored = [...s.marks]
    .flatMap(([id, m]) => {
      const classMean = means.get(id);
      return m.best === null || classMean === undefined
        ? []
        : [{ at: m.at.getTime(), best: m.best, gap: m.best - classMean }];
    })
    .sort((a, b) => a.at - b.at);
  const recent = scored.slice(-DROP_RECENT);
  const before = scored.slice(0, -DROP_RECENT);
  const newest = recent.at(-1);
  if (
    before.length < DROP_MIN_BEFORE ||
    !newest ||
    newest.at < now - DROP_FRESH_DAYS * DAY_MS
  )
    return null;
  const avg = (xs: typeof scored, key: "best" | "gap") =>
    xs.reduce((sum, x) => sum + x[key], 0) / xs.length;
  const fall = (key: "best" | "gap") => avg(before, key) - avg(recent, key);
  if (fall("best") < DROP_POINTS || fall("gap") < DROP_VS_CLASS) return null;
  return {
    kind: "dropped",
    recent: avg(recent, "best"),
    before: avg(before, "best"),
  };
}

const RANK = { stopped: 0, missing: 1, dropped: 2 } as const;
const weight = (r: AttentionReason) =>
  r.kind === "stopped"
    ? r.streak
    : r.kind === "missing"
      ? r.missing / r.of
      : r.before - r.recent;

/** Most worrying first: stopped, then much missing, then falling scores. */
export function compareAttention(
  a: AttentionStudent,
  b: AttentionStudent,
): number {
  const [x, y] = [a.reasons[0], b.reasons[0]];
  if (!x || !y) return 0;
  return (
    RANK[x.kind] - RANK[y.kind] ||
    weight(y) - weight(x) ||
    byGivenName(a.fullName, b.fullName)
  );
}

export function findAttention(data: Input, now: Date): ClassAttention {
  const at = now.getTime();
  const lessons = countableLessons(data, at);
  const means = lessonMeans(data);
  const students = data.students.flatMap((s): AttentionStudent[] => {
    const reasons = [
      workReason(s, lessons, at),
      dropReason(s, means, at),
    ].filter((r) => r !== null);
    return reasons.length ? [{ id: s.id, fullName: s.fullName, reasons }] : [];
  });
  return {
    students: students.sort(compareAttention),
    enoughData: lessons.length >= MISS_MIN_LESSONS,
  };
}

export type OverviewAttention = {
  classId: number;
  className: string;
  students: AttentionStudent[];
};

/**
 * The overview's short list over all classes: the `limit` most worrying
 * students, each once, and how many more there are per class.
 */
export function pickAttention(
  classes: readonly OverviewAttention[],
  limit: number,
): {
  shown: (AttentionStudent & { classId: number; className: string })[];
  more: number;
} {
  const seen = new Set<string>();
  const all = classes
    .flatMap((c) =>
      c.students.map((s) => ({
        ...s,
        classId: c.classId,
        className: c.className,
      })),
    )
    .sort(compareAttention)
    .filter((s) => !seen.has(s.id) && seen.add(s.id));
  return { shown: all.slice(0, limit), more: Math.max(0, all.length - limit) };
}
