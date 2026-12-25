import "server-only";
import { and, asc, count, desc, eq, type SQL, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db/client";
import { classLessons, lessons, lessonVersions } from "@/db/schema";
import { tags } from "@/lib/cache-tags";
import { measureOperation } from "@/lib/performance.server";
import { type CatalogFilters, PAGE_SIZE, searchTerms } from "./domain/catalog";
import {
  type PublicQuestion,
  toPublicQuestion,
} from "./domain/public-question";
import { previewQuestions, sharesQuestions } from "./domain/share";
import { liveQuestions, type TypeCounts } from "./domain/summary";
import type { GameConfig, LessonConfig, Question, VideoConfig } from "./schema";

/** What a lesson card needs, and nothing else (no questions, no config). */
export type CatalogItem = {
  id: number;
  title: string;
  grade: number | null;
  chapter: string | null;
  tags: string[];
  coverPath: string | null;
  questionCount: number;
  typeCounts: Partial<TypeCounts>;
  timeLimitSec: number | null;
};

export type Catalog = { items: CatalogItem[]; total: number };

/** Shared start metadata, invalidated by every status/config/publish mutation. */
export async function getLessonForStarting(id: number) {
  "use cache";
  cacheTag(tags.lesson(id));
  cacheLife("minutes");
  return getFreshLessonForStarting(id);
}

/** Only the rare publish/insert FK race bypasses the shared metadata cache. */
export async function getFreshLessonForStarting(id: number) {
  return measureOperation("lesson.metadata.miss", async () => {
    const [lesson] = await db
      .select({
        status: lessons.status,
        versionId: lessons.currentVersionId,
        config: lessons.config,
        ownerId: lessons.ownerId,
      })
      .from(lessons)
      .where(eq(lessons.id, id))
      .limit(1);
    return lesson ?? null;
  });
}

const cardColumns = {
  id: lessons.id,
  title: lessons.title,
  grade: lessons.grade,
  chapter: lessons.chapter,
  tags: lessons.tags,
  coverPath: lessons.coverPath,
  questionCount: lessons.questionCount,
  typeCounts: lessons.typeCounts,
  timeLimitSec: sql<number | null>`(${lessons.config}->>'timeLimitSec')::int`,
};

/** Published lessons given to the class (B-03). */
const inClass = (classId: number) =>
  and(
    eq(lessons.status, "published"),
    sql`exists (select 1 from ${classLessons} where ${classLessons.classId} = ${classId} and ${classLessons.lessonId} = ${lessons.id})`,
  );

function catalogWhere(classId: number, f: CatalogFilters): SQL | undefined {
  return and(
    inClass(classId),
    // Accent-insensitive, every word must match; served by the trigram index (S2-01).
    ...searchTerms(f.q).map(
      (w) =>
        sql`${lessons.searchText} ilike '%' || lower(immutable_unaccent(${w})) || '%'`,
    ),
    f.grade ? eq(lessons.grade, f.grade) : undefined,
    f.chapter ? eq(lessons.chapter, f.chapter) : undefined,
    f.tag ? sql`${lessons.tags} @> array[${f.tag}]::text[]` : undefined,
  );
}

const ORDER = {
  order: [asc(lessons.sortOrder), asc(lessons.id)],
  newest: [sql`${lessons.publishedAt} desc nulls last`, desc(lessons.id)],
  popular: [
    desc(lessons.attemptCount),
    asc(lessons.sortOrder),
    asc(lessons.id),
  ],
  // Accent-free key: Vietnamese-friendly order on any DB collation ("Điện" near "Dao").
  title: [sql`lower(immutable_unaccent(${lessons.title}))`, asc(lessons.id)],
} satisfies Record<CatalogFilters["sort"], SQL[]>;

/**
 * A class's published lessons for `/classes/[id]` (B-03), shared by every
 * student of the class (tags `lessons` and `class:{id}:lessons`, 05 §4). The
 * page checks membership first. "Xem thêm" is cumulative: page n returns the
 * first n × 24 cards.
 */
export async function getCatalog(
  classId: number,
  f: CatalogFilters,
): Promise<Catalog> {
  "use cache";
  cacheTag(tags.lessons, tags.classLessons(classId));
  cacheLife("hours");
  const where = catalogWhere(classId, f);
  const [items, [total]] = await Promise.all([
    db
      .select(cardColumns)
      .from(lessons)
      .where(where)
      .orderBy(...ORDER[f.sort])
      .limit(f.page * PAGE_SIZE),
    db.select({ n: count() }).from(lessons).where(where),
  ]);
  return { items, total: total?.n ?? 0 };
}

export type CatalogFacets = { chapters: string[]; tags: string[] };

/** Chapter and tag choices for a class's filter sheet (published lessons only). */
export async function getCatalogFacets(
  classId: number,
): Promise<CatalogFacets> {
  "use cache";
  cacheTag(tags.lessons, tags.classLessons(classId));
  cacheLife("hours");
  const published = inClass(classId);
  const [chapters, tagRows] = await Promise.all([
    db
      .selectDistinct({ chapter: lessons.chapter })
      .from(lessons)
      .where(and(published, sql`${lessons.chapter} is not null`)),
    db
      .selectDistinct({ tag: sql<string>`unnest(${lessons.tags})` })
      .from(lessons)
      .where(published),
  ]);
  // Vietnamese order regardless of the database collation ("Điện" near "Dao").
  const vi = new Intl.Collator("vi").compare;
  return {
    chapters: chapters.flatMap((c) => (c.chapter ? [c.chapter] : [])).sort(vi),
    tags: tagRows.map((t) => t.tag).sort(vi),
  };
}

/** Overview projection: never read version content, source text or full config. */
export async function getLessonOverview(
  id: number,
  includeUnpublished = false,
) {
  "use cache";
  cacheTag(tags.lesson(id));
  cacheLife("hours");
  const [lesson] = await db
    .select({
      ...cardColumns,
      description: lessons.description,
      status: lessons.status,
      maxAttempts: sql<number | null>`(${lessons.config}->>'maxAttempts')::int`,
      examGuard: sql<boolean>`coalesce((${lessons.config}->>'examGuard')::boolean, false)`,
      hints: sql<boolean>`coalesce((${lessons.config}->>'hints')::boolean, false)`,
      countsForRating: sql<boolean>`coalesce((${lessons.config}->>'countsForRating')::boolean, false)`,
      revealAnswers: sql<
        LessonConfig["revealAnswers"]
      >`coalesce(${lessons.config}->>'revealAnswers', 'after_submit')`,
      startsAt: sql<string | null>`${lessons.config}->>'startsAt'`,
      // JSON null and a missing key both read as SQL null.
      game: sql<GameConfig | null>`nullif(${lessons.config}->'game', 'null'::jsonb)`,
      video: sql<VideoConfig | null>`nullif(${lessons.config}->'video', 'null'::jsonb)`,
    })
    .from(lessons)
    .where(
      and(
        eq(lessons.id, id),
        includeUnpublished ? undefined : eq(lessons.status, "published"),
      ),
    )
    .limit(1);
  return lesson ?? null;
}

export type LessonOverview = NonNullable<
  Awaited<ReturnType<typeof getLessonOverview>>
>;

/**
 * A version's questions WITH ANSWERS (05 §4). Server-only: grading and item
 * building. Never pass the result to a client component; the runner gets
 * `toPublicQuestion` output only.
 */
export async function getLessonWithAnswers(
  lessonId: number,
  versionId: number,
): Promise<Question[] | null> {
  "use cache";
  cacheTag(tags.lessonAnswers(lessonId));
  cacheLife("hours");
  const [row] = await db
    .select({ questions: lessonVersions.questions })
    .from(lessonVersions)
    .where(
      and(
        eq(lessonVersions.id, versionId),
        eq(lessonVersions.lessonId, lessonId),
      ),
    )
    .limit(1);
  // Validated with `QuestionsSchema` when written (editor, migration).
  return row ? (row.questions as Question[]) : null;
}

/**
 * The answer-free taking view of a version (05 §4), in teacher order with
 * options unshuffled; the runner applies each attempt's option order.
 */
export async function getLessonForTaking(
  lessonId: number,
  versionId: number,
): Promise<PublicQuestion[] | null> {
  "use cache";
  cacheTag(tags.lessonPublic(lessonId));
  cacheLife("hours");
  const [row] = await db
    .select({ questions: lessonVersions.questions })
    .from(lessonVersions)
    .where(
      and(
        eq(lessonVersions.id, versionId),
        eq(lessonVersions.lessonId, lessonId),
      ),
    )
    .limit(1);
  return row
    ? (row.questions as Question[]).map((q) => toPublicQuestion(q))
    : null;
}

/** Both hits and misses invalidate when lessons are published or imported. */
export async function getLessonIdByLegacyId(
  legacyId: string,
  includeUnpublished = false,
) {
  "use cache";
  cacheTag(tags.lessons);
  cacheLife("hours");
  const [lesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(
      and(
        eq(lessons.legacyId, legacyId),
        includeUnpublished ? undefined : eq(lessons.status, "published"),
      ),
    )
    .limit(1);
  return lesson?.id ?? null;
}

/**
 * Public share page (S8-03): a published lesson's details and, unless it is
 * an exam, its first questions without answers (`toPublicQuestion`). Shared
 * by every visitor; publishing or unpublishing invalidates `lesson:{id}`.
 */
export async function getSharePreview(id: number) {
  "use cache";
  cacheTag(tags.lesson(id), tags.lessonPublic(id));
  cacheLife("hours");
  const [lesson] = await db
    .select({
      ...cardColumns,
      description: lessons.description,
      versionId: lessons.currentVersionId,
      examGuard: sql<boolean>`coalesce((${lessons.config}->>'examGuard')::boolean, false)`,
      startsAt: sql<string | null>`${lessons.config}->>'startsAt'`,
    })
    .from(lessons)
    .where(and(eq(lessons.id, id), eq(lessons.status, "published")))
    .limit(1);
  if (!lesson) return null;
  const { versionId, ...meta } = lesson;
  let questions: PublicQuestion[] = [];
  if (versionId !== null && sharesQuestions(meta)) {
    const [row] = await db
      .select({ questions: lessonVersions.questions })
      .from(lessonVersions)
      .where(
        and(eq(lessonVersions.id, versionId), eq(lessonVersions.lessonId, id)),
      )
      .limit(1);
    questions = previewQuestions(
      liveQuestions((row?.questions ?? []) as Question[]),
    ).map((q) => toPublicQuestion(q));
  }
  return { ...meta, questions };
}

export type SharePreview = NonNullable<
  Awaited<ReturnType<typeof getSharePreview>>
>;
