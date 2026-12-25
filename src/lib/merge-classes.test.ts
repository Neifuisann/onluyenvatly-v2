import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import fc from "fast-check";
import { twMerge } from "tailwind-merge";
import { expect, it } from "vitest";
import { mergeClasses } from "./merge-classes";

/** Every string in `src/` that could be a class, with its variants. */
function vocabulary(): string[] {
  const names = new Set<string>();
  for (const file of readdirSync("src", {
    recursive: true,
    encoding: "utf8",
  })) {
    if (!/\.tsx?$/.test(file) || /\.test\.|merge-classes|omml-latex/.test(file))
      continue;
    const source = readFileSync(join("src", file), "utf8");
    for (const [, quoted, template] of source.matchAll(
      /"([^"\n]*)"|`([^`]*)`/g,
    ))
      for (const word of (quoted ?? template ?? "").split(/\s+/))
        if (/^[!a-z@*[-][^\s${}<>=;,"'?]*$/.test(word)) names.add(word);
  }
  return [...names];
}

/** What the library recognises: it drops the repeat. */
const classes = vocabulary().filter((c) => twMerge(`${c} ${c}`) === c);
const bases = [
  ...new Set(classes.map((c) => c.replace(/^(?:[a-z0-9-]+:)+/, ""))),
].filter((c) => twMerge(`${c} ${c}`) === c);

it("agrees with tailwind-merge on every pair of classes we use", () => {
  expect(bases.length).toBeGreaterThan(700);
  const wrong: string[] = [];
  // A repeat of one unknown class is kept: it changes nothing.
  for (const a of bases)
    for (const b of bases)
      if (a !== b && mergeClasses(`${a} ${b}`) !== twMerge(`${a} ${b}`))
        wrong.push(`${a} ${b}`);
  expect(wrong).toEqual([]);
}, 60_000);

it("agrees on long lists with variants", () => {
  fc.assert(
    fc.property(
      fc.uniqueArray(fc.constantFrom(...classes), {
        minLength: 2,
        maxLength: 40,
      }),
      (list) => {
        const text = list.join(" ");
        expect(mergeClasses(text)).toBe(twMerge(text));
      },
    ),
    { numRuns: 3000 },
  );
});

it("keeps variants apart, `!` too, and unknown classes always", () => {
  expect(mergeClasses("p-2 sm:p-4 p-3")).toBe("sm:p-4 p-3");
  expect(mergeClasses("dark:hover:p-2 hover:dark:p-3")).toBe("hover:dark:p-3");
  expect(mergeClasses("p-2! p-3")).toBe("p-2! p-3");
  expect(mergeClasses("heading-page num heading-page")).toBe(
    "heading-page num heading-page",
  );
});
