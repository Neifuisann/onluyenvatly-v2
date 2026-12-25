/**
 * "Chưa nộp" on `/admin/lessons/[id]/results` (B-16): who in the classes that
 * have the lesson hasn't submitted it.
 */
import { byGivenName } from "../../../lib/names.ts";

/** One active student of one class that has the lesson. */
export type AssignedStudent = {
  classId: number;
  className: string;
  userId: string;
  fullName: string;
  submitted: boolean;
  /** Has it open right now. */
  started: boolean;
};

export type ClassMissing = {
  classId: number;
  className: string;
  /** Active students of the class. */
  total: number;
  missing: Pick<AssignedStudent, "userId" | "fullName" | "started">[];
};

/** Per class, in the order given; the missing in class-register order. */
export function missingByClass(
  rows: readonly AssignedStudent[],
): ClassMissing[] {
  const classes = new Map<number, ClassMissing>();
  for (const r of rows) {
    let c = classes.get(r.classId);
    if (!c) {
      c = {
        classId: r.classId,
        className: r.className,
        total: 0,
        missing: [],
      };
      classes.set(r.classId, c);
    }
    c.total += 1;
    if (!r.submitted)
      c.missing.push({
        userId: r.userId,
        fullName: r.fullName,
        started: r.started,
      });
  }
  for (const c of classes.values())
    c.missing.sort((a, b) => byGivenName(a.fullName, b.fullName));
  return [...classes.values()];
}

/** The message a teacher pastes into the class chat. */
export function reminderText(
  copy: { lesson: string; className: string; heading: string },
  names: readonly string[],
  url: string,
): string {
  return [
    copy.lesson,
    copy.className,
    copy.heading,
    ...names.map((n, i) => `${i + 1}. ${n}`),
    url,
  ].join("\n");
}
