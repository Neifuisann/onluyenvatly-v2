import katex from "katex";
import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import { splitMath } from "@/lib/markdown-lite";
import { checkDimensions, symbolNames } from "../domain/dimensions";
import { formulas } from ".";

const compile = (tex: string) =>
  katex.renderToString(tex, {
    throwOnError: true,
    trust: false,
    strict: "ignore",
  });

const chaptersOf = (grade: number) =>
  catalog.find((g) => g.grade === grade)?.chapters ?? [];

/** Lines whose sides differ on purpose. */
const NUMBERS_ONLY = new Map([
  ["nhiet-do-kelvin", "links the numbers of two scales, not two quantities"],
]);

describe("formula data", () => {
  it("has unique ids that can be an address, and unique names per grade", () => {
    const ids = formulas.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    const names = formulas.map((f) => `${f.grade} ${f.name}`);
    expect(new Set(names).size).toBe(names.length);
    for (const grade of [10, 11, 12])
      expect(
        formulas.filter((f) => f.grade === grade).length,
      ).toBeGreaterThanOrEqual(20);
  });

  it("follows the catalog: real pages, in the order of the programme", () => {
    const order = formulas.map((f) => {
      const chapters = chaptersOf(f.grade);
      const [chapter, slug] = f.topic.split("/");
      const page = chapters.find((c) => c.slug === chapter);
      const topic = page?.topics.findIndex((t) => t.slug === slug) ?? -1;
      expect(topic, f.id).toBeGreaterThanOrEqual(0);
      const taught = chapters.findIndex(
        (c) => c.slug === (f.chapter ?? chapter),
      );
      expect(taught, f.id).toBeGreaterThanOrEqual(0);
      // One moved to another chapter goes at that chapter's end.
      return f.grade * 1e4 + taught * 100 + (f.chapter ? 99 : topic);
    });
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it.each(
    formulas.map((f) => [f.id, f] as const),
  )("%s: compiles, names every symbol and unit, and balances", (id, f) => {
    for (const { tex } of f.lines) compile(tex);
    const names = f.symbols.flatMap((s) => symbolNames(s.tex));
    expect(new Set(names).size).toBe(names.length);
    for (const s of f.symbols) {
      compile(s.tex);
      expect(s.meaning.length).toBeGreaterThan(1);
      expect(s.unit.length).toBeGreaterThan(0);
      // Nothing explained that the formula does not use.
      for (const name of symbolNames(s.tex))
        expect(f.lines.map((l) => l.tex).join(" ")).toContain(name);
    }
    expect(f.condition).toMatch(/\.$/);
    for (const part of splitMath(f.condition))
      if (part.math) compile(part.tex);
      else expect(part.v).not.toMatch(/[$\\]/);
    if (NUMBERS_ONLY.has(id)) expect(() => checkDimensions(f)).toThrow();
    else checkDimensions(f);
  });
});
