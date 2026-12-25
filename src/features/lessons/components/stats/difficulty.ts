import type { QuestionStats } from "../../domain/stats";
import { questionTypeLabels } from "../../messages";
import type { DifficultyColumn } from "./difficulty-chart";

/** The id of a question's card, which its column links to. */
export const cardId = (questionId: string) => `cau-${questionId}`;

/**
 * The chart's columns, in the order given. The hardest are picked out: at
 * most three, and at most a quarter of the paper, never one everybody got.
 */
export function difficultyColumns(
  questions: readonly QuestionStats[],
  hrefOf: (id: string) => string,
): DifficultyColumn[] {
  const seen = questions.filter((q) => q.seen > 0 && q.fullMarksRate !== null);
  const hardest = new Set(
    seen
      .filter((q) => (q.fullMarksRate ?? 1) < 1)
      .sort(
        (a, b) =>
          (a.fullMarksRate ?? 0) - (b.fullMarksRate ?? 0) ||
          (a.averageShare ?? 0) - (b.averageShare ?? 0) ||
          a.position - b.position,
      )
      .slice(0, Math.min(3, Math.ceil(seen.length / 4)))
      .map((q) => q.id),
  );
  return seen.map((q) => ({
    id: q.id,
    position: q.position,
    type: questionTypeLabels[q.type],
    href: hrefOf(q.id),
    rate: q.fullMarksRate ?? 0,
    average: q.averageShare ?? 0,
    fullMarks: q.fullMarks,
    seen: q.seen,
    blank: q.seen - q.answered,
    hardest: hardest.has(q.id),
  }));
}
