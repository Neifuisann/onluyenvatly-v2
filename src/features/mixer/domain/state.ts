/**
 * What the teacher set on the mixer, kept in this browser per lesson so a
 * later visit rebuilds the very same exams (same seed). Pure; anything stored
 * that no longer fits the lesson falls back to the defaults.
 */
import { z } from "zod";
import {
  evenSections,
  MAX_EXAMS,
  MAX_SECTIONS,
  type MixOptions,
  sectionsFit,
} from "./mix.ts";

const HeaderSchema = z.object({
  school: z.string().max(120).catch(""),
  title: z.string().max(200),
  subject: z.string().max(80),
  minutes: z.number().int().min(1).max(600).nullable(),
});

export const StateSchema = z.object({
  mode: z.enum(["shuffle", "draw"]),
  count: z.number().int().min(1).max(MAX_EXAMS),
  firstCode: z.string().regex(/^\d{1,6}$/),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  shuffleStatements: z.boolean(),
  sections: z
    .array(
      z.object({
        from: z.number().int().min(0),
        to: z.number().int().min(0),
        take: z.number().int().min(0),
      }),
    )
    .max(MAX_SECTIONS),
  seed: z.number().int(),
  solutions: z.boolean(),
  header: HeaderSchema,
});

export type MixState = MixOptions & z.infer<typeof StateSchema>;

export function defaultMixState(
  total: number,
  header: MixState["header"],
  seed: number,
): MixState {
  return {
    mode: "shuffle",
    count: 4,
    firstCode: "101",
    shuffleQuestions: true,
    shuffleOptions: true,
    shuffleStatements: false,
    sections: evenSections(total, Math.min(10, Math.max(1, total))),
    seed,
    solutions: false,
    header,
  };
}

export function restoreMixState(
  stored: string | null,
  fallback: MixState,
  total: number,
): MixState {
  if (!stored) return fallback;
  let raw: unknown;
  try {
    raw = JSON.parse(stored);
  } catch {
    return fallback;
  }
  const parsed = StateSchema.safeParse(raw);
  if (!parsed.success) return fallback;
  // Questions were added or removed since: the cuts mean something else now.
  return sectionsFit(parsed.data.sections, total)
    ? parsed.data
    : { ...parsed.data, sections: fallback.sections };
}
