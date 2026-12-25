/**
 * Which chapter of the theory catalog a lesson is about (B-07). Lessons are
 * named by hand, so this asks the same matching as the "Lý thuyết" links
 * (`materials/domain/related.ts`) with, in this order: the chapter the
 * teacher set, the title, and tags that all agree. Pure.
 */
import {
  allTopics,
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

/** Electives and further reading: no chapter of the textbook. */
export const EXTRA_CHAPTERS: readonly string[] = ["chuyen-de", "doc-them"];

/**
 * Chapters of the programme before 2018, and everyday names, whose words point
 * at the wrong page ("Lượng tử ánh sáng" is not about "điện"). Folded, with i.
 */
const OLD_NAMES: readonly (readonly [RegExp, string])[] = [
  [/\bluong tu anh sang\b/, "12/chuyen-de"],
  [/\b(tinh chat )?song (cua )?anh sang\b/, "11/song"],
  [/\bdao dong (va song )?dien tu\b/, "12/doc-them"],
  [/\bdao dong co\b/, "11/dao-dong"],
  [/\bnhiet hoc\b/, "12/vat-li-nhiet"],
  [/\bdong luc hoc chat diem\b/, "10/luc-va-dong-luc-hoc"],
  [/\bdong hoc chat diem\b/, "10/chuyen-dong"],
  [/\b(tinh hoc|can bang (cua )?vat ran)\b/, "10/luc-va-dong-luc-hoc"],
  [/\bcac dinh luat bao toan\b/, "10/nang-luong"],
];

const firstOf = (catalog: MaterialCatalog, key: string): TopicRef | null =>
  allTopics(catalog).find((r) => keyOf(r) === key) ?? null;

function byOldName(catalog: MaterialCatalog, name: string): TopicRef | null {
  const text = spelling(foldVietnamese(name));
  const key = OLD_NAMES.find(([words]) => words.test(text))?.[1];
  return key ? firstOf(catalog, key) : null;
}

/**
 * The tag `chuong2` is the second chapter of the lesson's grade: the catalog
 * keeps the textbook's order. Several (or `chuong34`) make a mixed test.
 */
function byNumber(
  catalog: MaterialCatalog,
  { tags, grade }: LessonRef,
): TopicRef | null {
  const chapterTags = tags
    .map((t) => /^chuong ?(\d+)$/.exec(foldVietnamese(t).trim())?.[1])
    .filter((n) => n !== undefined);
  const [n] = chapterTags;
  if (!n || new Set(chapterTags).size > 1) return null;
  const own = catalog.find((g) => g.grade === grade)?.chapters[Number(n) - 1];
  return grade && own && !EXTRA_CHAPTERS.includes(own.slug)
    ? firstOf(catalog, chapterKey(grade, own.slug))
    : null;
}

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
    (chapter
      ? (byOldName(catalog, chapter) ?? byName(catalog, chapter, grade))
      : null) ??
    byOldName(catalog, title) ??
    byWords(catalog, title, grade) ??
    (chapter ? byWords(catalog, chapter, grade) : null) ??
    byNumber(catalog, lesson);
  if (hit) return hit;
  // A mixed test lists several chapters in its tags: then it has none.
  const tagged = lesson.tags.flatMap(
    (t) =>
      byOldName(catalog, t) ??
      byName(catalog, t, grade) ??
      byWords(catalog, t, grade) ??
      [],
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
