import { catalog } from "@/content/ly-thuyet/catalog";
import { topicHref } from "@/features/materials/domain/materials";
import { formulas } from "../data";
import { type SearchItem, searchItem } from "./search";
import type { Formula, FormulaGrade } from "./types";

/** The formulas arranged for the pages. Server only: it holds all the data. */
export const FORMULAS_PATH = "/ly-thuyet/cong-thuc";
export const GRADES: readonly FormulaGrade[] = [10, 11, 12];

export const sheetHref = (grade: number) => `${FORMULAS_PATH}/${grade}`;
export const FORMULA_PATHS: readonly string[] = [
  FORMULAS_PATH,
  ...GRADES.map(sheetHref),
];

export const parseGrade = (value: string): FormulaGrade | null =>
  GRADES.find((g) => String(g) === value) ?? null;

export type SheetChapter = {
  slug: string;
  title: string;
  formulas: Formula[];
};

const chapterOf = (f: Formula) => f.chapter ?? f.topic.split("/")[0];

/** A grade's chapters that have formulas, in the order of the catalog. */
export function sheetChapters(grade: FormulaGrade): SheetChapter[] {
  const chapters = catalog.find((g) => g.grade === grade)?.chapters ?? [];
  return chapters
    .map(({ slug, title }) => ({
      slug,
      title,
      formulas: formulas.filter(
        (f) => f.grade === grade && chapterOf(f) === slug,
      ),
    }))
    .filter((c) => c.formulas.length > 0);
}

/** The theory page behind a formula. */
export function formulaTopic(f: Formula): { title: string; href: string } {
  const [chapter = "", slug = ""] = f.topic.split("/");
  const topic = catalog
    .find((g) => g.grade === f.grade)
    ?.chapters.find((c) => c.slug === chapter)
    ?.topics.find((t) => t.slug === slug);
  return { title: topic?.title ?? "", href: topicHref(f.grade, chapter, slug) };
}

export const topicFormulas = (grade: number, chapter: string, slug: string) =>
  formulas.filter((f) => f.grade === grade && f.topic === `${chapter}/${slug}`);

export const searchIndex = (
  grades: readonly FormulaGrade[] = GRADES,
): SearchItem[] =>
  grades.flatMap((grade) =>
    sheetChapters(grade).flatMap((c) =>
      c.formulas.map((f) => searchItem(f, c.title)),
    ),
  );
