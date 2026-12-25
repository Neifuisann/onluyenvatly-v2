/**
 * Filters over the reviewed questions and the way from one lost question to
 * the next. Pure, and free of the grading code: the browser loads this.
 */
import type { Outcome } from "../../grading/domain/grade.ts";

export const REVIEW_FILTERS = [
  "all",
  "wrong",
  "blank",
  "right",
  "hint",
] as const;
export type ReviewFilter = (typeof REVIEW_FILTERS)[number];

export type Reviewed = {
  outcome: Outcome;
  /** The student opened its hint during the test. */
  hinted: boolean;
};

/** "Sai" is an answer short of full marks; no answer at all is "Bỏ trống". */
export function matchesFilter(q: Reviewed, filter: ReviewFilter): boolean {
  switch (filter) {
    case "all":
      return true;
    case "wrong":
      return q.outcome === "wrong" || q.outcome === "partial";
    case "blank":
      return q.outcome === "blank";
    case "right":
      return q.outcome === "correct";
    case "hint":
      return q.hinted;
  }
}

/**
 * The filters worth offering, with their counts: right and wrong always, the
 * rest only when some question matches.
 */
export function filterCounts(
  questions: readonly Reviewed[],
): { id: ReviewFilter; count: number }[] {
  return REVIEW_FILTERS.map((id) => ({
    id,
    count: questions.filter((q) => matchesFilter(q, id)).length,
  })).filter(({ id, count }) => count > 0 || (id !== "blank" && id !== "hint"));
}

/**
 * Where "next" (+1) and "previous" (-1) lead among the questions that lost
 * marks, round and round.
 * @param tops their distances below the line where a question starts being
 *   read; the one at the line is the one on screen.
 * @param held the one the last move led to, while the page has not scrolled:
 *   at the end of the page a question can't come up to the line.
 */
export function nextMissed(
  tops: readonly number[],
  step: 1 | -1,
  held: number | null = null,
): number {
  const n = tops.length;
  if (held !== null) return (held + step + n) % n;
  const near = 24;
  if (step === 1) {
    const below = tops.findIndex((top) => top > near);
    return below === -1 ? 0 : below;
  }
  const above = tops.findLastIndex((top) => top < -near);
  return above === -1 ? n - 1 : above;
}
