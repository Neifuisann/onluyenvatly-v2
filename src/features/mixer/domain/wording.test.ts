import { describe, expect, it } from "vitest";
import { esc } from "../../../lib/xml.ts";
import type { Question } from "../../lessons/schema.ts";
import { buildExams, optionPin, remapLetters, unitsOf } from "./mix.ts";

/** How teachers really write options, stems and solutions. */
const short = (id: string, stem: string): Question => ({
  id,
  type: "short",
  stem,
  answer: "1",
});

describe("letters in a solution", () => {
  // The old C is now A, A is B, D is C, B is D.
  const order = [2, 0, 3, 1];
  it.each([
    ["Chọn B.", "Chọn D."],
    ["Loại A, C vì sai đơn vị. Chọn B.", "Loại B, A vì sai đơn vị. Chọn D."],
    ["Phương án A, C sai.", "Phương án B, A sai."],
    ["Đáp án A và D sai", "Đáp án B và C sai"],
    ["A. Sai vì x", "B. Sai vì x"],
    ["A: Sai vì x", "B: Sai vì x"],
  ])("%s → %s", (text, expected) => {
    expect(remapLetters(text, order)).toBe(expected);
  });

  it.each([
    "A: biên độ dao động (cm)",
    "D: khoảng cách từ hai khe tới màn",
    "chọn a = 2",
    "Vật đi từ A đến B",
  ])("leaves a quantity or a point alone: %s", (text) => {
    expect(remapLetters(text, order)).toBe(text);
  });
});

describe("last options", () => {
  const pin = (last: string) =>
    optionPin({
      id: "q",
      type: "mcq",
      stem: "",
      answer: 0,
      options: ["1 s", "2 s", "3 s", last].map((text) => ({ text })),
    });
  it.each([
    "Đáp án khác",
    "Kết quả khác.",
    "Một giá trị khác",
    "Cả ba phương án",
    "Tất cả đều đúng",
  ])("%s stays last", (text) => {
    expect(pin(text)).toBe("last");
  });
  it.each(["4 s", "chuyển sang quỹ đạo khác nhau"])("%s moves", (text) => {
    expect(pin(text)).toBe("none");
  });
});

describe("a question that leans on the one before", () => {
  const bank = [
    short("a", "Con lắc có k = 100 N/m. Tính chu kì."),
    short("b", "Với con lắc ở câu trên, tính tần số."),
    short("c", "Dùng kết quả câu 2, tính cơ năng."),
    short("d", "Một câu khác."),
    short("e", "Xét câu 9 trong sách, tính tốc độ."),
  ];

  it("stays right after it", () => {
    expect(unitsOf(bank).map((u) => u.members)).toEqual([[0, 1, 2], [3], [4]]);
  });

  it("names its new number", () => {
    const exams = buildExams(bank, {
      mode: "shuffle",
      count: 12,
      firstCode: "101",
      shuffleQuestions: true,
      shuffleOptions: true,
      shuffleStatements: true,
      sections: [],
      seed: 1,
    });
    for (const { items } of exams) {
      const at = (source: number) =>
        items.find((i) => i.source === source) as (typeof items)[number];
      expect(at(2).number).toBe(at(1).number + 1);
      expect(at(2).question.stem).toBe(
        `Dùng kết quả câu ${at(1).number}, tính cơ năng.`,
      );
      expect(at(4).question.stem).toContain("câu 9");
    }
  });
});

it("drops half characters Word refuses, keeps whole ones", () => {
  expect(esc("a\ud835b 𝑥 😀")).toBe("ab 𝑥 😀");
});
