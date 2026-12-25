/**
 * Which chapter of the theory catalog a lesson is about (B-07). Lessons are
 * named by hand, so this asks the same matching as the "Lý thuyết" links
 * (`materials/domain/related.ts`) with, in this order: the chapter the
 * teacher set, the title, and tags that all agree. Pure.
 */
import {
  foldVietnamese,
  type TopicRef,
} from "../../materials/domain/materials.ts";
import { relatedTopics } from "../../materials/domain/related.ts";
import type { MaterialCatalog } from "../../materials/domain/types.ts";

export type LessonRef = {
  title: string;
  chapter: string | null;
  grade: number | null;
  tags: readonly string[];
};

/** Teachers write both "lý" and "lí", "kỳ" and "kì": the catalog's names use i. Folded text. */
const spelling = (text: string) => text.replace(/\b([klt])y\b/g, "$1i");

/**
 * The subject's own name says nothing about the chapter ("Đề Vật lý 12"),
 * except in "Vật lí nhiệt". Folded text in, folded text out.
 */
const withoutSubject = (text: string) =>
  foldVietnamese(text)
    .replace(/\bvat l[iy]\b(?! nhiet)/g, ".")
    .trim();

export const chapterKey = (grade: number, slug: string) => `${grade}/${slug}`;

const keyOf = (r: TopicRef) => chapterKey(r.grade, r.chapter.slug);

/** The chapter with that name, looked for in the lesson's own grade first. */
function byName(
  catalog: MaterialCatalog,
  name: string,
  grade: number | null,
): TopicRef | null {
  const lesson = { title: "", chapter: name, grade };
  const own = catalog.filter((g) => g.grade === grade);
  return (
    relatedTopics(own, lesson, 1)[0] ??
    relatedTopics(catalog, lesson, 1)[0] ??
    null
  );
}

const byWords = (
  catalog: MaterialCatalog,
  title: string,
  grade: number | null,
) => relatedTopics(catalog, { title, chapter: null, grade }, 1)[0] ?? null;

function find(catalog: MaterialCatalog, lesson: LessonRef): TopicRef | null {
  const { title, chapter, grade } = lesson;
  const hit =
    (chapter ? byName(catalog, chapter, grade) : null) ??
    byWords(catalog, title, grade) ??
    (chapter ? byWords(catalog, chapter, grade) : null);
  if (hit) return hit;
  // A mixed test lists several chapters in its tags: then it has none.
  const tagged = lesson.tags.flatMap(
    (t) => byName(catalog, t, grade) ?? byWords(catalog, t, grade) ?? [],
  );
  const [first] = tagged;
  return first && tagged.every((r) => keyOf(r) === keyOf(first)) ? first : null;
}

export type LessonPlace = {
  /** `grade/chapter slug`. */
  chapter: string;
  /** The page inside that chapter the title points at, if it does. */
  topic: string | null;
};

/**
 * Matching reads every topic of the catalog, and the same few hundred lessons
 * come back on every visit: remembered per catalog, for the server's life.
 */
const memory = new WeakMap<MaterialCatalog, Map<string, LessonPlace | null>>();
const MAX_REMEMBERED = 2000;

export function lessonPlace(
  catalog: MaterialCatalog,
  lesson: LessonRef,
): LessonPlace | null {
  let known = memory.get(catalog);
  if (!known) {
    known = new Map();
    memory.set(catalog, known);
  }
  const key = JSON.stringify([
    lesson.title,
    lesson.chapter,
    lesson.grade,
    lesson.tags,
  ]);
  const before = known.get(key);
  if (before !== undefined) return before;

  const read = (fix: (text: string) => string) =>
    find(catalog, {
      title: fix(lesson.title),
      chapter: lesson.chapter && fix(lesson.chapter),
      grade: lesson.grade,
      tags: lesson.tags.map(fix),
    });
  // Some pages still say "chu kỳ" in their text: the second try finds those.
  const hit =
    read((t) => spelling(withoutSubject(t))) ??
    (/\b[klt]y\b/.test(foldVietnamese(key)) ? read(withoutSubject) : null);
  const place = hit && {
    chapter: keyOf(hit),
    topic:
      relatedTopics(
        catalog,
        {
          title: withoutSubject(lesson.title),
          chapter: null,
          grade: hit.grade,
        },
        3,
      ).find((r) => keyOf(r) === keyOf(hit))?.topic.slug ?? null,
  };
  if (known.size >= MAX_REMEMBERED) known.clear();
  known.set(key, place);
  return place;
}
