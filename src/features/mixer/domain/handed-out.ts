/**
 * What was downloaded last, so the teacher is told when the exams on screen
 * are no longer those papers: the same code with another order means the
 * answer table shown would mark the printed papers wrongly.
 */
import { z } from "zod";
import type { Question } from "../../lessons/schema.ts";
import type { Exam } from "./mix.ts";
import { StateSchema } from "./state.ts";

const HandedOutSchema = z.object({
  at: z.iso.datetime(),
  /** Exam code → its layout. */
  papers: z.record(z.string(), z.string()),
  state: StateSchema,
});
export type HandedOut = z.infer<typeof HandedOutSchema>;

/**
 * Each exam's layout: which question stands where and how its options and
 * statements are ordered. Wording and keys are left out, so correcting a
 * typo or a key does not raise the alarm: the new table is then the right one.
 */
export function layouts(
  exams: readonly Exam[],
  questions: readonly Question[],
): Record<string, string> {
  return Object.fromEntries(
    exams.map((exam) => [
      exam.code,
      exam.items
        .map(({ source, question: q }) => {
          const from = questions[source];
          const order =
            q.type === "mcq" && from?.type === "mcq"
              ? q.options.map((o) => from.options.indexOf(o))
              : q.type === "tf" && from?.type === "tf"
                ? q.statements.map((s) => from.statements.indexOf(s))
                : [];
          return `${q.id}:${order.join("")}`;
        })
        .join(" "),
    ]),
  );
}

/** Codes on both sides whose paper is not the same one. */
export function changedCodes(
  papers: Readonly<Record<string, string>>,
  now: Readonly<Record<string, string>>,
): string[] {
  return Object.keys(papers).filter(
    (code) => now[code] !== undefined && now[code] !== papers[code],
  );
}

export function restoreHandedOut(stored: string | null): HandedOut | null {
  if (!stored) return null;
  try {
    return HandedOutSchema.safeParse(JSON.parse(stored)).data ?? null;
  } catch {
    return null;
  }
}
