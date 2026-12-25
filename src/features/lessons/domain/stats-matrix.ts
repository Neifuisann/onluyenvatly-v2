/**
 * "Theo học sinh" (B-16): one row per student, one cell per question, one
 * mark per true/false statement, so the teacher sees who missed what. Pure,
 * and marked by the same rules as the per-question numbers (`stats.ts`).
 */
import { byGivenName } from "../../../lib/names.ts";
import {
  gradeItem,
  isBlank,
  OPTION_LETTERS,
  originalOption,
  type TfScoring,
} from "../../grading/domain/grade.ts";
import type { Question } from "../schema.ts";
import { type StatsAttempt, statementMark } from "./stats.ts";

/** Rows on the page; past this only the latest to submit are listed. */
export const MATRIX_ROW_CAP = 300;

export type Mark = "right" | "wrong" | "blank";

export type MatrixCell = {
  mark: Mark;
  /** The option in the teacher's order, or the typed answer; "" for tf. */
  answer: string;
  /** One per statement; empty for the other types. */
  statements: Mark[];
};

export type MatrixRow = {
  userId: string;
  name: string;
  score10: number | null;
  /** In version order; null when the student's paper lacked the question. */
  cells: (MatrixCell | null)[];
};

export type StudentMatrix = {
  rows: MatrixRow[];
  /** Students with a submitted attempt, listed or not. */
  students: number;
};

function cellOf(
  q: Question,
  item: StatsAttempt["items"][number],
  answer: unknown,
  tfScoring: TfScoring,
): MatrixCell {
  const statements =
    q.type === "tf"
      ? q.statements.map((s, i) => statementMark(s.answer, answer, i))
      : [];
  if (isBlank(answer)) return { mark: "blank", answer: "", statements };
  const right = gradeItem(q, { ...item, p: 1 }, answer, tfScoring).earned >= 1;
  let shown = "";
  if (q.type === "mcq") {
    const index = originalOption(answer, item, q.options.length);
    shown = index === null ? "?" : (OPTION_LETTERS[index] ?? "?");
  } else if (q.type === "short")
    shown = typeof answer === "string" ? answer.trim() : "?";
  return { mark: right ? "right" : "wrong", answer: shown, statements };
}

/**
 * @param attempts newest first: each student's row is their latest attempt.
 */
export function studentMatrix(
  questions: readonly Question[],
  attempts: readonly StatsAttempt[],
  tfScoring: TfScoring,
  cap = MATRIX_ROW_CAP,
): StudentMatrix {
  const latest = new Map<string, StatsAttempt>();
  for (const a of attempts) if (!latest.has(a.userId)) latest.set(a.userId, a);
  const rows = [...latest.values()].slice(0, cap).map((a): MatrixRow => {
    const at = new Map(a.items.map((item, i) => [item.q, i]));
    return {
      userId: a.userId,
      name: a.name,
      score10: a.score10,
      cells: questions.map((q) => {
        const i = at.get(q.id);
        const item = i === undefined ? undefined : a.items[i];
        return item ? cellOf(q, item, a.answers[i as number], tfScoring) : null;
      }),
    };
  });
  rows.sort((a, b) => byGivenName(a.name, b.name));
  return { rows, students: latest.size };
}
