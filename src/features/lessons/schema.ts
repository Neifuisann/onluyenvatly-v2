/**
 * JSON contracts for lesson content (04 §3). `lesson_versions.questions` and
 * `lessons.config` are validated with these before they are written.
 *
 * Pure (Zod only) and imported by relative path from scripts run with Node's
 * type stripping, so no path aliases here.
 */
import { z } from "zod";
import type { QUESTION_TYPES } from "./domain/question-types.ts";
import { MAX_VIDEO_SECONDS } from "./domain/video.ts";

export { QUESTION_TYPES } from "./domain/question-types.ts";

export type QuestionType = (typeof QUESTION_TYPES)[number];

/** "q_" + a short id, stable across edits of the same question (v1 ids like `q_1` are kept). */
export const QuestionIdSchema = z
  .string()
  .regex(/^q_[A-Za-z0-9_-]{1,32}$/, "Mã câu hỏi không hợp lệ.");

export { MAX_VIDEO_SECONDS };

const nonBlank = (max: number, message: string) =>
  z
    .string()
    .max(max)
    .refine((s) => s.trim().length > 0, message);

/** An object path inside the `media` bucket: no scheme, no `..`. */
export const MediaPathSchema = z
  .string()
  .max(300)
  .regex(
    /^(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9/_.-]*$/,
    "Đường dẫn ảnh không hợp lệ.",
  );

/**
 * Text format: `![alt](media:path =WxH)` (04 §3.3), so `alt` has no `]` or
 * line break and the size is given as a pair or not at all.
 */
export const MediaSchema = z
  .strictObject({
    path: MediaPathSchema,
    /** Pixel size when known (uploads); lets the page reserve space. */
    w: z.number().int().positive().max(20_000).optional(),
    h: z.number().int().positive().max(20_000).optional(),
    alt: z
      .string()
      .max(300)
      .regex(/^[^\]\n]*$/)
      .optional(),
  })
  .refine((m) => (m.w === undefined) === (m.h === undefined), {
    message: "Ảnh cần cả chiều rộng và chiều cao.",
  });
export type Media = z.infer<typeof MediaSchema>;

/** Characters of a worked solution. */
export const MAX_EXPLANATION = 20_000;

/** Characters of a hint. */
export const MAX_HINT = 5_000;

const base = {
  id: QuestionIdSchema,
  /** Markdown-lite + LaTeX (`$…$`, `$$…$$`). May be blank when `image` is set. */
  stem: z.string().max(10_000),
  image: MediaSchema.optional(),
  /** Explicit points override (`[2 pts]` in the text format). */
  points: z.number().min(0).max(100).optional(),
  /** Teacher-written, shown only after submit. */
  explanation: z.string().max(MAX_EXPLANATION).optional(),
  /**
   * Teacher-written (`Gợi ý:`). With the lesson's `hints` on, a student may
   * open it during the test: sent on request only, and recorded.
   */
  hint: nonBlank(MAX_HINT, "Gợi ý chưa có nội dung.").optional(),
  /** Everyone gets the question's points, whatever they answered (`[Tặng điểm]`). */
  free: z.literal(true).optional(),
  /**
   * Removed from a published version that attempts use (B-10): kept so those
   * attempts still find it (worth 0 there), but never in a new attempt, the
   * counts or the editor text.
   */
  removed: z.literal(true).optional(),
  /**
   * Video lessons: the second of the video where the question is asked
   * (`[Video 1:23]`). Questions with the same second are asked together;
   * without one, the question is asked when the video ends.
   */
  at: z.number().int().min(0).max(MAX_VIDEO_SECONDS).optional(),
};

/** A question needs stem text, an image, or both (like an MCQ option). */
const hasStem = (q: { stem: string; image?: Media | undefined }) =>
  q.stem.trim().length > 0 || q.image !== undefined;
const STEM_REQUIRED = {
  message: "Câu hỏi chưa có nội dung.",
  path: ["stem"],
};

export const McqOptionSchema = z
  .strictObject({
    text: z.string().max(5_000),
    image: MediaSchema.optional(),
  })
  .refine((o) => o.text.trim().length > 0 || o.image, {
    message: "Phương án chưa có nội dung.",
  });

export const McqQuestionSchema = z
  .strictObject({
    ...base,
    type: z.literal("mcq"),
    options: z.array(McqOptionSchema).min(2).max(6),
    /** Index into `options`. */
    answer: z.number().int().min(0),
  })
  .refine(hasStem, STEM_REQUIRED)
  .refine((q) => q.answer < q.options.length, {
    message: "Đáp án đúng không nằm trong các phương án.",
    path: ["answer"],
  });

export const TfStatementSchema = z.strictObject({
  text: nonBlank(5_000, "Mệnh đề chưa có nội dung."),
  answer: z.boolean(),
});

export const TfQuestionSchema = z
  .strictObject({
    ...base,
    type: z.literal("tf"),
    /** Usually 4 (a–d), kept in order. */
    statements: z.array(TfStatementSchema).min(2).max(8),
  })
  .refine(hasStem, STEM_REQUIRED);

export const ShortQuestionSchema = z
  .strictObject({
    ...base,
    type: z.literal("short"),
    /** Canonical, `.` decimal separator, e.g. "1.5". */
    answer: nonBlank(100, "Câu trả lời ngắn chưa có đáp án."),
    /** Absolute tolerance, default 0. */
    tolerance: z.number().min(0).max(1e9).optional(),
  })
  .refine(hasStem, STEM_REQUIRED);

export const QuestionSchema = z.discriminatedUnion("type", [
  McqQuestionSchema,
  TfQuestionSchema,
  ShortQuestionSchema,
]);

export type McqQuestion = z.infer<typeof McqQuestionSchema>;
export type TfQuestion = z.infer<typeof TfQuestionSchema>;
export type ShortQuestion = z.infer<typeof ShortQuestionSchema>;
export type Question = z.infer<typeof QuestionSchema>;

export const MAX_QUESTIONS = 200;

/** A lesson version's `questions`: 1–200 questions with unique ids. */
export const QuestionsSchema = z
  .array(QuestionSchema)
  .min(1, "Bài chưa có câu hỏi nào.")
  .max(MAX_QUESTIONS)
  .superRefine((qs, ctx) => {
    const seen = new Set<string>();
    qs.forEach((q, i) => {
      if (seen.has(q.id))
        ctx.addIssue({
          code: "custom",
          message: `Mã câu hỏi bị trùng: ${q.id}.`,
          path: [i, "id"],
        });
      seen.add(q.id);
    });
  });

const typeCount = z.number().int().min(0).max(MAX_QUESTIONS);

/** Seconds a game gives each question; null = no clock. */
export const GAME_SECONDS = [10, 15, 20, 30, 45, 60, 90, 120] as const;

/** B-11 "Bắn zombie": 1 life (the first miss ends it) or 3. */
export const GameConfigSchema = z.strictObject({
  kind: z.literal("zombie"),
  lives: z.union([z.literal(1), z.literal(3)]),
  secondsPerQuestion: z
    .number()
    .int()
    .refine((n) => (GAME_SECONDS as readonly number[]).includes(n))
    .nullable(),
});
export type GameConfig = z.infer<typeof GameConfigSchema>;

/** A YouTube video id: 11 characters of base64url. */
export const YoutubeIdSchema = z.string().regex(/^[A-Za-z0-9_-]{11}$/);

/**
 * When a student may seek in a video lesson: `after_first` once they have
 * finished it once (the default), `never`, or `always`. Rewinding to a part
 * already watched is always allowed; skipping ahead is what this limits.
 */
export const VIDEO_SEEK = ["after_first", "never", "always"] as const;
export type VideoSeek = (typeof VIDEO_SEEK)[number];

/**
 * "Học qua video": a YouTube video with the lesson's questions asked along
 * it (`Question.at`). The video plays at normal speed only.
 */
export const VideoConfigSchema = z.strictObject({
  youtubeId: YoutubeIdSchema,
  seek: z.enum(VIDEO_SEEK),
  /**
   * Length in seconds, read from the player in the editor; null until known.
   * Questions set after it are asked when the video ends.
   */
  durationSec: z.number().int().positive().max(MAX_VIDEO_SECONDS).nullable(),
});
export type VideoConfig = z.infer<typeof VideoConfigSchema>;

const typePoints = z.number().min(0).max(100);

export const LessonConfigSchema = z
  .strictObject({
    /** null = no limit. */
    timeLimitSec: z
      .number()
      .int()
      .min(60)
      .max(6 * 3600)
      .nullable(),
    shuffleQuestions: z.boolean(),
    /** mcq options only; tf statements keep a–d order. */
    shuffleOptions: z.boolean(),
    pool: z.strictObject({
      enabled: z.boolean(),
      size: z.number().int().positive().max(MAX_QUESTIONS).optional(),
      byType: z
        .strictObject({
          mcq: typeCount.optional(),
          tf: typeCount.optional(),
          short: typeCount.optional(),
        })
        .optional(),
    }),
    points: z.discriminatedUnion("mode", [
      z.strictObject({ mode: z.literal("per-question") }),
      z.strictObject({
        mode: z.literal("per-type-total"),
        mcq: typePoints.optional(),
        tf: typePoints.optional(),
        short: typePoints.optional(),
      }),
    ]),
    maxAttempts: z.number().int().positive().max(100).nullable(),
    /**
     * Scheduled test (ISO with offset): nobody starts before it. Required by
     * `after_deadline`, which opens the answers at startsAt + time limit + 30 s.
     */
    startsAt: z.iso.datetime({ offset: true }).nullable().default(null),
    revealAnswers: z.enum(["after_submit", "after_deadline", "never"]),
    countsForRating: z.boolean(),
    /** Copy-block + blur tracking during the test. */
    examGuard: z.boolean(),
    /** Students may open a question's hint during a test (never in a game or video). */
    hints: z.boolean().default(false),
    tfScoring: z.enum(["thpt2025", "proportional"]),
    /**
     * Played as a game instead of a test (B-11). Every shot is graded on the
     * server and shows its key, so a game needs `after_submit` answers, no
     * schedule, no overall time limit and no exam guard.
     */
    game: GameConfigSchema.nullable().default(null),
    /**
     * Learned along a video instead of a test. The questions are asked in
     * video order, so a video lesson has no shuffle, pool, time limit, exam
     * guard or game.
     */
    video: VideoConfigSchema.nullable().default(null),
  })
  .refine(
    (c) =>
      !c.pool.enabled ||
      c.pool.size !== undefined ||
      Object.values(c.pool.byType ?? {}).some((n) => (n ?? 0) > 0),
    {
      message:
        "Bật bộ câu hỏi ngẫu nhiên thì cần số câu hoặc số câu theo loại.",
      path: ["pool"],
    },
  )
  .refine(
    (c) =>
      c.revealAnswers !== "after_deadline" ||
      (c.startsAt !== null && c.timeLimitSec !== null),
    {
      message:
        "Công bố đáp án sau giờ làm bài cần có giờ bắt đầu và thời gian làm bài.",
      path: ["revealAnswers"],
    },
  )
  .refine(
    (c) =>
      c.game === null ||
      (c.revealAnswers === "after_submit" &&
        c.startsAt === null &&
        c.timeLimitSec === null &&
        !c.examGuard),
    {
      message:
        "Trò chơi cần công bố đáp án sau khi nộp, không hẹn giờ, không giới hạn thời gian và không giám sát.",
      path: ["game"],
    },
  )
  .refine(
    (c) =>
      c.video === null ||
      (c.game === null &&
        c.timeLimitSec === null &&
        !c.shuffleQuestions &&
        !c.pool.enabled &&
        !c.examGuard),
    {
      message:
        "Bài học qua video không xáo trộn câu hỏi, không chọn ngẫu nhiên, không giới hạn thời gian và không giám sát.",
      path: ["video"],
    },
  );
export type LessonConfig = z.infer<typeof LessonConfigSchema>;

/** Defaults match v1 behaviour (04 §3.2). */
export const DEFAULT_LESSON_CONFIG: LessonConfig = {
  timeLimitSec: null,
  shuffleQuestions: false,
  shuffleOptions: false,
  pool: { enabled: false },
  points: { mode: "per-question" },
  maxAttempts: null,
  startsAt: null,
  revealAnswers: "after_submit",
  countsForRating: true,
  examGuard: false,
  hints: false,
  tfScoring: "thpt2025",
  game: null,
  video: null,
};
