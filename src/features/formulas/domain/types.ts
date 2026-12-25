/**
 * "Thẻ công thức": the formulas of the theory pages as typed data. Every
 * entry is checked by `data/data.test.ts`: it compiles in KaTeX, lists every
 * letter it uses, and both sides of each `=` have the same dimension.
 */
export type FormulaGrade = 10 | 11 | 12;

export type FormulaSymbol = {
  /** The symbol in KaTeX. Several that share a meaning: `m_1, m_2`. */
  tex: string;
  meaning: string;
  /** SI unit as printed ("J/(kg·K)"), or `NO_UNIT`. */
  unit: string;
};

export type FormulaLine = {
  tex: string;
  /** What this line is for when an entry has several. */
  label?: string;
};

export type Formula = {
  /** Unique over all grades: the anchor on the sheet and the storage key. */
  id: string;
  grade: FormulaGrade;
  /** The theory page it comes from: `chapter/topic`, in the same grade. */
  topic: string;
  /** The chapter it is taught in, when that is not the page's own. */
  chapter?: string;
  name: string;
  lines: FormulaLine[];
  symbols: FormulaSymbol[];
  /** When it holds. Markdown-lite with `$…$`. */
  condition: string;
};

export const NO_UNIT = "không đơn vị";
