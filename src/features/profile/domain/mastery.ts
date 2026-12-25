/**
 * "Bản đồ kiến thức" (B-07): my marks per lesson laid over the chapters of
 * the theory catalog. Pure. The rows never include a lesson whose answers are
 * still hidden (`getLearningRecord` leaves them out).
 */
import { type LabId, labFor } from "../../labs/domain/topics.ts";
import { topicHref } from "../../materials/domain/materials.ts";
import type {
  MaterialCatalog,
  MaterialChapter,
} from "../../materials/domain/types.ts";
import { reviewHref } from "../../review/domain/practice.ts";
import { chapterKey, type LessonRef, lessonPlace } from "./chapters.ts";
import type { AccuracyRow } from "./profile.ts";

/** My marks on one lesson and question type, each question's latest answer. */
export type LessonMarks = AccuracyRow &
  LessonRef & {
    lessonId: number;
    /** Open mistakes of the whole lesson (repeated on each of its rows). */
    mistakes: number;
  };

/** Fewer different questions than this say nothing about a chapter yet. */
export const MIN_QUESTIONS = 8;
export const STRONG = 0.8;
export const GROWING = 0.5;

/** Electives and further reading: on the map only once I've worked on them. */
const EXTRA_CHAPTERS = ["chuyen-de", "doc-them"];

export type ChapterState =
  | "strong"
  | "growing"
  | "weak"
  /** Some answers, too few to judge. */
  | "measuring"
  | "untouched";

export type MapChapter = {
  key: string;
  grade: number;
  /** Position in its grade, from 1. */
  number: number;
  title: string;
  state: ChapterState;
  questions: number;
  /** 0..1, null while there are too few answers. */
  accuracy: number | null;
  theory: { title: string; href: string } | null;
  lab: LabId | null;
  /** Its mistakes on `/review`, null without any. */
  practice: { href: string; count: number } | null;
};

export type KnowledgeMap = {
  /** Every chapter of my grade. */
  own: { grade: number; chapters: MapChapter[] };
  /** Chapters of other grades I have worked on, by grade. */
  others: { grade: number; chapters: MapChapter[] }[];
  /** Rows that belong to no chapter: mixed tests, other subjects. */
  unplaced: LessonMarks[];
  /** The chapter to work on first, null when nothing stands out. */
  next: MapChapter | null;
};

export function chapterState(
  questions: number,
  accuracy: number,
): ChapterState {
  if (questions <= 0) return "untouched";
  if (questions < MIN_QUESTIONS) return "measuring";
  if (accuracy >= STRONG) return "strong";
  return accuracy >= GROWING ? "growing" : "weak";
}

type Sum = { questions: number; earned: number; points: number };
const share = (s: Sum) =>
  s.points > 0 ? Math.min(1, Math.max(0, s.earned / s.points)) : 0;

const sumOf = (rows: readonly Sum[]): Sum =>
  rows.reduce(
    (t, r) => ({
      questions: t.questions + r.questions,
      earned: t.earned + r.earned,
      points: t.points + r.points,
    }),
    { questions: 0, earned: 0, points: 0 },
  );

function groupBy<T, K>(items: readonly T[], keyOf: (x: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const x of items) {
    const list = out.get(keyOf(x));
    if (list) list.push(x);
    else out.set(keyOf(x), [x]);
  }
  return out;
}

type Placed = LessonMarks & { topic: string | null };

/** The page to read: the topic I did worst on, else the chapter's first. */
function readFirst(chapter: MaterialChapter, rows: Placed[]) {
  const worst = [...groupBy(rows, (r) => r.topic)]
    .flatMap(([slug, marks]) => {
      const topic = chapter.topics.find((t) => t.slug === slug);
      const accuracy = share(sumOf(marks));
      return topic && accuracy < STRONG ? [{ topic, accuracy }] : [];
    })
    .sort((a, b) => a.accuracy - b.accuracy)[0];
  return worst?.topic ?? chapter.topics[0] ?? null;
}

/**
 * `/review` filters by the name the teacher gave the chapter, and several
 * names may land on one chapter here: the one with most mistakes, with its
 * own count, so the number is the one `/review` will show.
 */
function practiceOf(rows: readonly Placed[]): MapChapter["practice"] {
  const lessons = new Map(rows.map((r) => [r.lessonId, r]));
  const [top] = [...groupBy([...lessons.values()], (r) => r.chapter)]
    .flatMap(([name, list]) => {
      const count = list.reduce((n, r) => n + r.mistakes, 0);
      return name && count > 0 ? [{ name, count }] : [];
    })
    .sort((a, b) => b.count - a.count);
  return (
    (top && {
      count: top.count,
      href: reviewHref(
        { chapter: null, type: null, page: 1 },
        { chapter: top.name },
      ),
    }) ??
    null
  );
}

function mapChapter(
  grade: number,
  number: number,
  chapter: MaterialChapter,
  rows: Placed[],
): MapChapter {
  const sum = sumOf(rows);
  const accuracy = share(sum);
  const state = chapterState(sum.questions, accuracy);
  const topic = readFirst(chapter, rows);
  const labs = [topic, ...chapter.topics].flatMap(
    (t) => (t && labFor(grade, t.slug)) ?? [],
  );
  return {
    key: chapterKey(grade, chapter.slug),
    grade,
    number,
    title: chapter.title,
    state,
    questions: sum.questions,
    accuracy: state === "untouched" || state === "measuring" ? null : accuracy,
    theory: topic && {
      title: topic.title,
      href: topicHref(grade, chapter.slug, topic.slug),
    },
    lab: labs[0] ?? null,
    practice: practiceOf(rows),
  };
}

/** Weak first, then growing, then the ones with too few answers. */
const URGENCY: readonly ChapterState[] = ["weak", "growing", "measuring"];

/**
 * @param grade My grade. Without one, the grade I have answered most
 *   questions of, else the last (the exam's).
 */
export function knowledgeMap(
  catalog: MaterialCatalog,
  rows: readonly LessonMarks[],
  grade: number | null,
): KnowledgeMap {
  const placed = new Map<string, Placed[]>();
  const unplaced: LessonMarks[] = [];
  for (const row of rows) {
    const place = lessonPlace(catalog, row);
    if (!place) {
      unplaced.push(row);
      continue;
    }
    const list = placed.get(place.chapter) ?? [];
    list.push({ ...row, topic: place.topic });
    placed.set(place.chapter, list);
  }
  const grades = catalog.map((g) => ({
    grade: g.grade as number,
    chapters: g.chapters.flatMap((c, i) => {
      const mine = placed.get(chapterKey(g.grade, c.slug)) ?? [];
      return EXTRA_CHAPTERS.includes(c.slug) && !mine.length
        ? []
        : [mapChapter(g.grade, i + 1, c, mine)];
    }),
  }));
  const answered = (g: { chapters: MapChapter[] }) =>
    g.chapters.reduce((n, c) => n + c.questions, 0);
  const own = grades.find((g) => g.grade === grade) ??
    // `reduceRight`: the last grade wins a tie.
    grades.reduceRight<(typeof grades)[number] | null>(
      (best, g) => (best && answered(best) >= answered(g) ? best : g),
      null,
    ) ?? { grade: grade ?? 12, chapters: [] };
  const others = grades.flatMap((g) => {
    const chapters = g.chapters.filter((c) => c.state !== "untouched");
    return g === own || !chapters.length ? [] : [{ ...g, chapters }];
  });
  const next =
    [...own.chapters, ...others.flatMap((g) => g.chapters)]
      .filter((c) => URGENCY.includes(c.state))
      .sort(
        (a, b) =>
          URGENCY.indexOf(a.state) - URGENCY.indexOf(b.state) ||
          (a.accuracy ?? 0) - (b.accuracy ?? 0) ||
          b.questions - a.questions,
      )[0] ?? null;
  return { own, others, unplaced, next };
}

/**
 * How far the switch of an open branch has come down, 0 to 1: it closes when
 * there are enough answers to measure (the drawing's only use of the count).
 */
export const switchClosed = (c: Pick<MapChapter, "questions">) =>
  Math.min(1, Math.max(0, c.questions / MIN_QUESTIONS));

export type ChapterCoverage = { grade: number; done: number; total: number };

/**
 * The dashboard's teaser: how many chapters of my grade have a test I handed
 * in, from what that page already reads. It says nothing about marks.
 */
export function chapterCoverage(
  catalog: MaterialCatalog,
  lessons: readonly LessonRef[],
  grade: number | null,
): (ChapterCoverage & { chapters: { title: string; done: boolean }[] }) | null {
  const own = catalog.find((g) => g.grade === grade);
  if (!own) return null;
  const seen = new Set(lessons.map((l) => lessonPlace(catalog, l)?.chapter));
  const chapters = own.chapters
    .filter((c) => !EXTRA_CHAPTERS.includes(c.slug))
    .map((c) => ({
      title: c.title,
      done: seen.has(chapterKey(own.grade, c.slug)),
    }));
  return {
    grade: own.grade,
    done: chapters.filter((c) => c.done).length,
    total: chapters.length,
    chapters,
  };
}
