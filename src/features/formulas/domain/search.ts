import { foldVietnamese } from "@/features/materials/domain/materials";
import type { Formula, FormulaGrade } from "./types";

/** What the browser needs to find a formula; made on the server. */
export type SearchItem = {
  id: string;
  grade: FormulaGrade;
  name: string;
  chapter: string;
  /** Folded text: name, chapter and what the symbols mean. */
  words: string;
  /** The formula as one would type it: "f=ma", "pv=nrt". */
  typed: string;
};

/** `\vec{F}=m\vec{a}` → "f=ma"; `\frac{m}{V}` → "m/v". */
export const typedTex = (tex: string) =>
  tex
    .replace(/\\(left|right|vec|overline|text|mathcal|cdot|,)/g, "")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
    .replace(/[\\{}_^\s]/g, "")
    .toLowerCase();

const typedQuery = (query: string) =>
  query
    .replace(/²/g, "2")
    .replace(/[_^\s·*.]/g, "")
    .toLowerCase();

export function searchItem(f: Formula, chapter: string): SearchItem {
  return {
    id: f.id,
    grade: f.grade,
    name: f.name,
    chapter,
    words: foldVietnamese(
      [f.name, chapter, ...f.symbols.map((s) => s.meaning)].join(" "),
    ),
    typed: f.lines.map((l) => typedTex(l.tex)).join(" "),
  };
}

/**
 * Formulas whose name, chapter or symbols contain every word of the query,
 * accents ignored, those named so first. A query with "=" is looked up in the
 * formulas themselves.
 */
export function searchFormulas(
  items: readonly SearchItem[],
  query: string,
): SearchItem[] {
  if (query.includes("=")) {
    const typed = typedQuery(query);
    return typed.length < 2 ? [] : items.filter((i) => i.typed.includes(typed));
  }
  const phrase = foldVietnamese(query);
  const words = phrase.split(" ").filter(Boolean);
  if (!words.length) return [];
  const named = (i: SearchItem) =>
    foldVietnamese(i.name).includes(phrase) ? 0 : 1;
  return items
    .filter((i) => words.every((w) => i.words.includes(w)))
    .sort((a, b) => named(a) - named(b));
}
