import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import { allTopics } from "@/features/materials/domain/materials";
import { formulas } from "../data";
import { searchFormulas, typedTex } from "./search";
import {
  FORMULA_PATHS,
  formulaTopic,
  GRADES,
  parseGrade,
  searchIndex,
  sheetChapters,
  topicFormulas,
} from "./sheet";

const index = searchIndex();
const find = (q: string) => searchFormulas(index, q).map((i) => i.id);

describe("sheets", () => {
  it("puts every formula in one chapter of its grade", () => {
    const shown = GRADES.flatMap((g) =>
      sheetChapters(g).flatMap((c) => c.formulas),
    );
    expect(shown).toEqual(formulas);
    expect(sheetChapters(10).map((c) => c.title)).toEqual([
      "Mở đầu",
      "Động học",
      "Động lực học",
      "Công, năng lượng, công suất",
      "Động lượng",
      "Chuyển động tròn",
      "Biến dạng của vật rắn",
    ]);
  });

  it("has addresses no theory topic uses", () => {
    expect(FORMULA_PATHS).toContain("/ly-thuyet/cong-thuc/12");
    const topics = new Set(allTopics(catalog).map((r) => r.href));
    for (const path of FORMULA_PATHS) expect(topics.has(path)).toBe(false);
    expect(parseGrade("11")).toBe(11);
    for (const bad of ["9", "", "12a", "011"])
      expect(parseGrade(bad)).toBeNull();
  });

  it("links a formula and its theory page both ways", () => {
    const hrefs = new Set(allTopics(catalog).map((r) => r.href));
    for (const f of formulas)
      expect(hrefs.has(formulaTopic(f).href)).toBe(true);
    expect(
      topicFormulas(12, "khi-li-tuong", "phuong-trinh-trang-thai").map(
        (f) => f.id,
      ),
    ).toEqual(["phuong-trinh-trang-thai", "phuong-trinh-clapeyron"]);
    expect(topicFormulas(12, "doc-them", "quang-pho")).toEqual([]);
  });
});

describe("searchFormulas", () => {
  it("ignores accents and case, names first", () => {
    expect(find("dinh luat ohm")[0]).toBe("dinh-luat-ohm");
    expect(find("CON LẮC ĐƠN")).toContain("con-lac-don");
    expect(find("con lac don")[0]).toBe("con-lac-don");
    expect(find("đẳng nhiệt")[0]).toBe("dinh-luat-boyle");
    expect(find("boltzmann")).toEqual(["dong-nang-phan-tu"]);
    expect(find("con lac xyz")).toEqual([]);
    expect(find("  ")).toEqual([]);
  });

  it("finds a formula typed with an equals sign", () => {
    expect(typedTex("\\vec{F}=m\\vec{a}")).toBe("f=ma");
    expect(typedTex("\\rho=\\frac{m}{V}")).toBe("rho=m/v");
    expect(find("F = ma")).toEqual(["dinh-luat-2-newton"]);
    expect(find("pV=nRT")).toEqual(["phuong-trinh-clapeyron"]);
    expect(find("E = mc²")).toEqual(["he-thuc-einstein"]);
    expect(find("=")).toEqual([]);
  });
});
