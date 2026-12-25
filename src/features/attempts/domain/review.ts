/**
 * What a result page may show (ADR-004, 06 §2) and the per-question review
 * built from the stored marks. Pure.
 */
import type { AttemptAnswer, AttemptItem } from "../../../db/schema.ts";
import {
  expectedAnswer,
  isBlank,
  type Outcome,
} from "../../grading/domain/grade.ts";
import { toCents } from "../../grading/domain/points.ts";
import type { LessonConfig, Question } from "../../lessons/schema.ts";

export type RevealPolicy = LessonConfig["revealAnswers"];

export type Reveal =
  | { kind: "shown" }
  /** after_deadline: shown once the shared exam window has closed. */
  | { kind: "later"; at: Date }
  | { kind: "never" };

/**
 * Answers, explanations and per-question marks are shown together or not at
 * all: right/wrong marks alone would give mcq answers away for a retake.
 * Hidden, the student still sees each question, their choice and the total.
 *
 * `after_deadline` opens at the lesson's `revealAt` (schedule.ts:
 * startsAt + time limit + 30 s); without one (not scheduled) it stays hidden.
 * Admins always see everything.
 */
export function revealFor(
  policy: RevealPolicy,
  lessonRevealAt: Date | null,
  now: Date,
  isAdmin: boolean,
): Reveal {
  if (isAdmin || policy === "after_submit") return { kind: "shown" };
  if (policy === "never" || !lessonRevealAt) return { kind: "never" };
  return now >= lessonRevealAt
    ? { kind: "shown" }
    : { kind: "later", at: lessonRevealAt };
}

/** Outcome from the stored mark (the grade at submit time is the truth). */
export function outcomeOf(
  earned: number,
  max: number,
  answer: unknown,
): Outcome {
  if (toCents(earned) >= toCents(max) && max > 0) return "correct";
  if (isBlank(answer)) return "blank";
  return toCents(earned) > 0 ? "partial" : "wrong";
}

export type ReviewEntry = {
  /** 0-based position in the test. */
  index: number;
  question: Question;
  item: AttemptItem;
  earned: number;
  outcome: Outcome;
  /** In display terms (the letter the student saw). */
  given: AttemptAnswer;
  expected: AttemptAnswer;
};

/**
 * One entry per item, in test order.
 * @param questions WITH answers; only call after `revealFor` said "shown".
 *   The version's questions by id, or (review attempts, whose items span
 *   lessons, S7-06) the questions aligned with `items`.
 */
export function buildReview(
  items: readonly AttemptItem[],
  answers: readonly AttemptAnswer[],
  earned: readonly number[] | null,
  questions: ReadonlyMap<string, Question> | readonly Question[],
): ReviewEntry[] {
  return items.map((item, index) => {
    const found =
      questions instanceof Map
        ? questions.get(item.q)
        : (questions as readonly Question[])[index];
    const question = found?.id === item.q ? found : undefined;
    if (!question) throw new Error(`Question ${item.q} missing from version`);
    const given = answers[index] ?? null;
    const mark = earned?.[index] ?? 0;
    return {
      index,
      question,
      item,
      earned: mark,
      outcome: outcomeOf(mark, item.p, given),
      given,
      expected: expectedAnswer(question, item),
    };
  });
}

export type ReviewPart = {
  type: Question["type"];
  items: { index: number; outcome: Outcome }[];
  right: number;
  earned: number;
  max: number;
};

/** The review by question type, in the order the types first appear. */
export function reviewParts(entries: readonly ReviewEntry[]): ReviewPart[] {
  const parts = new Map<Question["type"], ReviewPart>();
  for (const { question, index, outcome, earned, item } of entries) {
    const { type } = question;
    const part = parts.get(type) ?? {
      type,
      items: [],
      right: 0,
      earned: 0,
      max: 0,
    };
    part.items.push({ index, outcome });
    if (outcome === "correct") part.right++;
    // Cents: a sum of decimal marks would drift.
    part.earned = (toCents(part.earned) + toCents(earned)) / 100;
    part.max = (toCents(part.max) + toCents(item.p)) / 100;
    parts.set(type, part);
  }
  return [...parts.values()];
}

export type Losses = {
  total: number;
  /** The part that lost the most, when there is more than one part. */
  worst: { type: Question["type"]; lost: number } | null;
  /** Questions short of full marks, the most expensive first. */
  items: { index: number; lost: number }[];
};

/** Where the marks went: what to look at first after a test. */
export function lossesOf(entries: readonly ReviewEntry[]): Losses {
  const items = entries
    .map((e) => ({
      index: e.index,
      lost: (toCents(e.item.p) - toCents(e.earned)) / 100,
    }))
    .filter((i) => i.lost > 0)
    // The sort is stable: the same loss keeps the test's order.
    .sort((a, b) => b.lost - a.lost);
  const parts = reviewParts(entries).map((p) => ({
    type: p.type,
    lost: (toCents(p.max) - toCents(p.earned)) / 100,
  }));
  const [worst] = [...parts].sort((a, b) => b.lost - a.lost);
  return {
    total: items.reduce((sum, i) => sum + toCents(i.lost), 0) / 100,
    worst: worst && worst.lost > 0 && parts.length > 1 ? worst : null,
    items,
  };
}

/** Items with full marks; needs only the stored marks, never the answers. */
export function correctCount(
  items: readonly Pick<AttemptItem, "p">[],
  earned: readonly number[] | null,
): number {
  return items.filter(
    (item, i) => item.p > 0 && toCents(earned?.[i] ?? 0) >= toCents(item.p),
  ).length;
}
