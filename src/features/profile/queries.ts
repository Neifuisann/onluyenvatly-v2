import "server-only";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { attempts, lessons, ratingEvents, users } from "@/db/schema";
import type { LessonConfig } from "@/features/lessons/schema";
import { lessonAllowsPractice } from "@/features/review/domain/practice";
import type { LessonMarks } from "./domain/mastery";
import { ACCURACY_WINDOW, HISTORY_PAGE_SIZE } from "./domain/profile";

/**
 * Per-user profile reads (S4-07, kind R, never shared-cached). All of them
 * start from a `(user_id, …)` index.
 */

/** Days with something handed in kept for the streak (it can't be longer). */
const STREAK_DAYS = 400;

export type ProfileSummary = {
  className: string | null;
  rating: number | null;
  peak: number | null;
  tests: number;
  /** Average score /10 of submitted tests, null before the first. */
  average: number | null;
  /**
   * `YYYY-MM-DD` (Vietnam time) with anything handed in, newest first: the
   * same days as the dashboard's weekly goal.
   */
  activeDays: string[];
};

export async function getProfileSummary(
  userId: string,
): Promise<ProfileSummary> {
  const submitted = sql`user_id = ${userId} and status = 'submitted' and mode = 'test'`;
  const [row] = await db
    .select({
      className: users.className,
      rating: sql<
        number | null
      >`(select rating from ratings where user_id = ${userId})`,
      peak: sql<
        number | null
      >`(select peak from ratings where user_id = ${userId})`,
      tests: sql<number>`(select count(*)::int from attempts where ${submitted})`,
      average: sql<
        string | number | null
      >`(select round(avg(score10), 2) from attempts where ${submitted})`,
      activeDays: sql<unknown>`array(
        select distinct to_char(submitted_at at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD') as d
        from attempts where user_id = ${userId} and status = 'submitted'
          and submitted_at is not null
        order by d desc limit ${STREAK_DAYS})`,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return {
    className: row?.className ?? null,
    rating: row?.rating ?? null,
    peak: row?.peak ?? null,
    tests: row?.tests ?? 0,
    average: row?.average == null ? null : Number(row.average),
    activeDays: textArray(row?.activeDays),
  };
}

/** Rating after each change, oldest first (the latest 500). */
export async function getRatingHistory(userId: string) {
  const rows = await db
    .select({ at: ratingEvents.createdAt, rating: ratingEvents.after })
    .from(ratingEvents)
    .where(eq(ratingEvents.userId, userId))
    .orderBy(desc(ratingEvents.createdAt), desc(ratingEvents.id))
    .limit(500);
  return rows.reverse();
}

export type LearningRecord = {
  rows: LessonMarks[];
  /** Lessons I handed in whose answers are not shown yet: left out of `rows`. */
  hiddenLessons: number;
};

/**
 * My marks per lesson and question type over my latest attempts, practice
 * included, counting each question once with its latest answer: correcting a
 * mistake shows. Items don't store their type, so it is looked up in the
 * lesson version inside the database: only the type string leaves it, never
 * a stem, option or answer (ADR-004).
 *
 * A breakdown by type can tell right from wrong for a single question, so a
 * lesson counts only once its result page would show the answers (07 §5.4).
 */
export async function getLearningRecord(
  userId: string,
  now = new Date(),
): Promise<LearningRecord> {
  const result = await db.execute(sql`
    with recent as (
      select id, submitted_at, lesson_id, lesson_version_id, items, earned
      from attempts
      where user_id = ${userId} and status = 'submitted'
        and mode in ('test', 'game', 'video', 'review') and earned is not null
      order by submitted_at desc
      limit ${ACCURACY_WINDOW}
    ), marks as (
      select r.id, r.submitted_at, r.lesson_id,
        coalesce((i.item->>'v')::bigint, r.lesson_version_id) as version_id,
        i.item->>'q' as question_id,
        (i.item->>'p')::numeric as points,
        coalesce(r.earned[i.ord], 0) as earned
      from recent r
      cross join lateral jsonb_array_elements(r.items) with ordinality as i(item, ord)
    ), latest as (
      -- A practice set spans lessons: each item's version says which.
      select distinct on (coalesce(m.lesson_id, v.lesson_id), m.question_id)
        coalesce(m.lesson_id, v.lesson_id) as lesson_id, m.version_id, m.question_id, m.points, m.earned
      from marks m
      left join lesson_versions v on v.id = m.version_id
      order by 1, m.question_id, m.submitted_at desc, m.id
    ), types as (
      select v.id, jsonb_object_agg(q->>'id', q->>'type') as by_id
      from lesson_versions v
      cross join lateral jsonb_array_elements(v.questions) as q
      where v.id in (select distinct version_id from latest)
      group by v.id
    ), sums as (
      select m.lesson_id, t.by_id->>m.question_id as type,
        count(*)::int as questions,
        sum(m.earned)::float8 as earned,
        sum(m.points)::float8 as points
      from latest m
      left join types t on t.id = m.version_id
      group by 1, 2
    )
    select s.*, l.title, l.chapter, l.grade, to_json(l.tags) as tags,
      coalesce(l.config->>'revealAnswers', 'after_submit') as reveal,
      l.config->>'startsAt' as starts_at,
      (l.config->>'timeLimitSec')::int as time_limit,
      (select count(*)::int from mistakes x where x.user_id = ${userId}
        and x.lesson_id = s.lesson_id and x.status = 'open') as mistakes
    from sums s
    join lessons l on l.id = s.lesson_id
  `);
  // postgres.js returns an array, PGlite returns { rows }.
  const all = (
    Array.isArray(result) ? result : (result as { rows: unknown[] }).rows
  ) as Record<string, unknown>[];
  const hidden = new Set<number>();
  const rows = all.flatMap((r): LessonMarks[] => {
    const lessonId = Number(r.lesson_id);
    const shown = lessonAllowsPractice(
      {
        revealAnswers: r.reveal as LessonConfig["revealAnswers"],
        startsAt: r.starts_at as string | null,
        timeLimitSec: r.time_limit as number | null,
      },
      now,
    );
    if (!shown) {
      hidden.add(lessonId);
      return [];
    }
    return [
      {
        lessonId,
        title: String(r.title),
        chapter: (r.chapter as string | null) ?? null,
        grade: r.grade == null ? null : Number(r.grade),
        tags: (typeof r.tags === "string"
          ? JSON.parse(r.tags)
          : r.tags) as string[],
        type: (r.type as string | null) ?? null,
        questions: Number(r.questions),
        earned: Number(r.earned),
        points: Number(r.points),
        mistakes: Number(r.mistakes),
      },
    ];
  });
  return { rows, hiddenLessons: hidden.size };
}

/**
 * My submitted tests, newest first, with the rating change each made. One
 * row more than asked tells whether "Xem thêm" is needed.
 */
export async function getMyHistory(userId: string, page: number) {
  const limit = page * HISTORY_PAGE_SIZE;
  const rows = await db
    .select({
      id: attempts.id,
      lessonTitle: lessons.title,
      submittedAt: attempts.submittedAt,
      score10: attempts.score10,
      timeTakenSec: attempts.timeTakenSec,
      delta: ratingEvents.delta,
    })
    .from(attempts)
    .innerJoin(lessons, eq(lessons.id, attempts.lessonId))
    .leftJoin(ratingEvents, eq(ratingEvents.attemptId, attempts.id))
    .where(
      and(
        eq(attempts.userId, userId),
        eq(attempts.status, "submitted"),
        // A game (B-11) or a video lesson is a test taken another way.
        inArray(attempts.mode, ["test", "game", "video"]),
      ),
    )
    .orderBy(desc(attempts.submittedAt), desc(attempts.id))
    .limit(limit + 1);
  return { items: rows.slice(0, limit), hasMore: rows.length > limit };
}

export type HistoryItem = Awaited<
  ReturnType<typeof getMyHistory>
>["items"][number];

// Raw `sql` columns skip Drizzle's mapping: a driver may return text[] as
// `{a,b}`.
function textArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v !== "string" || v.length < 3) return [];
  return v.slice(1, -1).split(",");
}
