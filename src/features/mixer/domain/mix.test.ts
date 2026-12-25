import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { McqQuestion, Question, TfQuestion } from "../../lessons/schema";
import {
  answerParts,
  answerText,
  buildExams,
  evenSections,
  examCodes,
  linkedCount,
  type MixOptions,
  moveEnd,
  optionPin,
  remapLetters,
  renumberStem,
  sectionsFit,
  shortSections,
  statementsPinned,
  toggleCut,
  unitsOf,
  usage,
} from "./mix";

const mcq = (i: number, extra: Partial<McqQuestion> = {}): McqQuestion => ({
  id: `q_${i}`,
  type: "mcq",
  stem: `Câu hỏi số ${i}`,
  options: ["w", "x", "y", "z"].map((t) => ({ text: `${t}${i}` })),
  answer: i % 4,
  ...extra,
});
const tf = (i: number, explanation?: string): TfQuestion => ({
  id: `q_${i}`,
  type: "tf",
  stem: `Đúng sai ${i}`,
  statements: [true, false, true, false].map((answer, j) => ({
    text: `mệnh đề số ${j} của ${i}`,
    answer,
  })),
  ...(explanation && { explanation }),
});
const short = (i: number): Question => ({
  id: `q_${i}`,
  type: "short",
  stem: `Ngắn ${i}`,
  answer: "1.5",
});
const options: MixOptions = {
  mode: "shuffle",
  count: 6,
  firstCode: "101",
  shuffleQuestions: true,
  shuffleOptions: true,
  shuffleStatements: true,
  sections: [],
  seed: 7,
};
const bank = (n: number) => Array.from({ length: n }, (_, i) => mcq(i));

describe("shuffle mode", () => {
  const questions = [...bank(18), tf(18), tf(19), short(20), short(21)];
  const exams = buildExams(questions, options);

  it("keeps every question once, grouped by part and numbered from 1", () => {
    expect(exams.map((e) => e.code)).toEqual([
      "101",
      "102",
      "103",
      "104",
      "105",
      "106",
    ]);
    for (const e of exams) {
      expect(e.items.map((i) => i.source).sort((a, b) => a - b)).toEqual(
        questions.map((_, i) => i),
      );
      expect(e.items.map((i) => i.question.type)).toEqual(
        questions.map((q) => q.type),
      );
      expect(e.items.map((i) => i.number)).toEqual([
        ...Array.from({ length: 18 }, (_, i) => i + 1),
        1,
        2,
        1,
        2,
      ]);
    }
  });

  it("gives different papers, the same ones for the same seed", () => {
    const orders = exams.map((e) => e.items.map((i) => i.source).join());
    expect(new Set(orders).size).toBe(6);
    expect(buildExams(questions, options)).toEqual(exams);
    expect(buildExams(questions, { ...options, seed: 8 })).not.toEqual(exams);
    // More exams keep the ones already printed.
    expect(buildExams(questions, { ...options, count: 9 }).slice(0, 6)).toEqual(
      exams,
    );
  });

  it("property: the key always follows its option and statement", () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        for (const e of buildExams(questions, { ...options, seed, count: 2 }))
          for (const { source, question: q } of e.items) {
            const before = questions[source] as Question;
            if (q.type === "mcq" && before.type === "mcq")
              expect(q.options[q.answer]).toEqual(
                before.options[before.answer],
              );
            if (q.type === "tf" && before.type === "tf")
              for (const s of q.statements)
                expect(before.statements).toContainEqual(s);
          }
      }),
      { numRuns: 50 },
    );
  });

  it("changes nothing when every switch is off", () => {
    const [only] = buildExams(questions, {
      ...options,
      count: 1,
      shuffleQuestions: false,
      shuffleOptions: false,
      shuffleStatements: false,
    });
    expect(only?.items.map((i) => i.question)).toEqual(questions);
  });
});

describe("draw mode: 85 questions, 10 sections, 15 exams", () => {
  const questions = bank(85);
  const sections = evenSections(85, 10);
  const exams = buildExams(questions, {
    ...options,
    mode: "draw",
    count: 15,
    sections,
    shuffleQuestions: false,
  });

  it("takes exactly one question from each section", () => {
    expect(sections).toHaveLength(10);
    expect(sectionsFit(sections, 85)).toBe(true);
    for (const e of exams)
      expect(
        e.items.map((i) =>
          sections.findIndex((s) => s.from <= i.source && i.source <= s.to),
        ),
      ).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("uses the bank evenly: nothing repeats before the section runs out", () => {
    const counts = usage(exams, 85);
    for (const s of sections) {
      const inSection = counts.slice(s.from, s.to + 1);
      expect(Math.max(...inSection) - Math.min(...inSection)).toBeLessThan(2);
    }
  });

  it("reports a section that cannot give what is asked", () => {
    const linked = [
      mcq(0, { stem: "Dùng dữ kiện sau để trả lời câu 1 và câu 2: …" }),
      mcq(1),
      mcq(2),
    ];
    const ask = (from: number, to: number, take: number) =>
      shortSections(linked, [{ from, to, take }]);
    expect(ask(0, 1, 1)).toEqual([0]);
    expect(ask(0, 1, 2)).toEqual([]);
    expect(ask(0, 2, 3)).toEqual([]);
    const [exam] = buildExams(linked, {
      ...options,
      mode: "draw",
      count: 1,
      sections: [{ from: 0, to: 2, take: 2 }],
    });
    expect(exam?.items.map((i) => i.source)).toEqual([0, 1]);
  });
});

describe("section editing", () => {
  it("cuts, joins and moves a boundary without gaps", () => {
    const one = evenSections(20, 1, 3);
    const two = toggleCut(one, 8);
    expect(two).toEqual([
      { from: 0, to: 7, take: 3 },
      { from: 8, to: 19, take: 3 },
    ]);
    expect(toggleCut(two, 8)).toEqual(one);
    expect(toggleCut(two, 0)).toEqual(two);
    const moved = moveEnd(two, 0, 1);
    expect(moved).toEqual([
      { from: 0, to: 1, take: 2 },
      { from: 2, to: 19, take: 3 },
    ]);
    // Never empties the next section.
    expect(moveEnd(two, 0, 99)[1]).toEqual({ from: 19, to: 19, take: 1 });
  });

  it("property: every edit still covers the bank", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 200 }),
        fc.integer({ min: 1, max: 60 }),
        fc.array(fc.tuple(fc.nat(199), fc.nat(199))),
        (total, parts, edits) => {
          let s = evenSections(total, parts);
          for (const [a, b] of edits) {
            s = toggleCut(s, a % total);
            s = moveEnd(s, b % s.length, a % total);
            expect(sectionsFit(s, total)).toBe(true);
          }
        },
      ),
    );
  });
});

describe("shared stems", () => {
  it("counts the questions a stem is for", () => {
    expect(linkedCount("Dùng thông tin sau để trả lời Câu 3 và Câu 4:")).toBe(
      2,
    );
    expect(linkedCount("Sử dụng dữ kiện cho các câu 5, 6 và 7.")).toBe(3);
    expect(linkedCount("Cho đồ thị (câu 10 đến câu 13)")).toBe(4);
    expect(linkedCount("Một vật dao động điều hòa")).toBe(1);
    expect(linkedCount("Kết quả câu 3")).toBe(1);
  });

  it("keeps them together, in order, with their new numbers", () => {
    const questions = [
      ...bank(6),
      mcq(6, { stem: "Dùng dữ kiện sau để trả lời câu 7 và câu 8: xe chạy." }),
      mcq(7),
      ...bank(3).map((q, i) => ({ ...q, id: `q_x${i}` })),
    ];
    expect(unitsOf(questions)).toHaveLength(10);
    for (const e of buildExams(questions, { ...options, count: 12 })) {
      const at = e.items.findIndex((i) => i.source === 6);
      expect(e.items[at + 1]?.source).toBe(7);
      const n = e.items[at]?.number as number;
      expect(e.items[at]?.question.stem).toBe(
        `Dùng dữ kiện sau để trả lời câu ${n} và câu ${n + 1}: xe chạy.`,
      );
    }
    expect(renumberStem("Cho câu 1 đến 3.", 5, 3)).toBe("Cho câu 5 đến câu 7.");
  });
});

describe("options and statements that point at each other", () => {
  const withOptions = (...texts: string[]) =>
    optionPin(mcq(0, { options: texts.map((text) => ({ text })) }));

  it("finds them, and nothing else", () => {
    expect(withOptions("1 m", "2 m", "Cả A và B")).toBe("all");
    expect(withOptions("1 m", "2 m", "A, B đều đúng")).toBe("all");
    expect(withOptions("1 m", "2 m", "Tất cả đều đúng")).toBe("last");
    expect(withOptions("1 m", "2 m", "Cả ba phương án trên")).toBe("last");
    expect(withOptions("Tất cả đều sai", "2 m", "3 m")).toBe("all");
    expect(withOptions("Không có lực nào tác dụng lên vật", "2 m")).toBe(
      "none",
    );
    expect(withOptions("biên độ $A$ và $B$", "vận tốc")).toBe("none");
  });

  it("keeps 'Tất cả đều đúng' last while the rest move", () => {
    const q = mcq(0, {
      options: ["a", "b", "c", "Tất cả đều đúng"].map((text) => ({ text })),
    });
    const papers = buildExams([q], { ...options, count: 20 }).map(
      (e) => e.items[0]?.question as McqQuestion,
    );
    expect(new Set(papers.map((p) => p.options[0]?.text)).size).toBe(3);
    for (const p of papers) expect(p.options[3]?.text).toBe("Tất cả đều đúng");
  });

  it("follows the letters of a solution", () => {
    // New order: B, A, D, C.
    const order = [1, 0, 3, 2];
    expect(remapLetters("Vậy chọn B.", order)).toBe("Vậy chọn A.");
    expect(remapLetters("Đáp án đúng là: **C**", order)).toBe(
      "Đáp án đúng là: **D**",
    );
    expect(remapLetters("A sai vì…\nB. Đúng", order)).toBe(
      "B sai vì…\nA. Đúng",
    );
    expect(remapLetters("Biên độ A = 5 cm, chọn chiều dương", order)).toBe(
      "Biên độ A = 5 cm, chọn chiều dương",
    );
  });

  it("moves a statement-by-statement solution with its statements", () => {
    const q = tf(1, "Ta có:\na) lý do 0\nb) lý do 1\nc) lý do 2\nd) lý do 3");
    expect(statementsPinned(q)).toBe(false);
    for (const e of buildExams([q], { ...options, count: 8 })) {
      const out = e.items[0]?.question as TfQuestion;
      const lines = (out.explanation ?? "").split("\n");
      expect(lines[0]).toBe("Ta có:");
      out.statements.forEach((s, i) => {
        const old = /số (\d)/.exec(s.text)?.[1];
        expect(lines[i + 1]).toBe(`${"abcd"[i]}) lý do ${old}`);
      });
    }
    expect(statementsPinned(tf(1, "Từ a) suy ra điều còn lại"))).toBe(true);
  });
});

describe("answer table", () => {
  it("writes each key the way a teacher reads it", () => {
    expect(answerText(mcq(2))).toBe("C");
    expect(answerText(tf(1))).toBe("ĐSĐS");
    expect(answerText(short(1))).toBe("1,5");
  });

  it("has a part per type, a row per number, a cell per exam", () => {
    const parts = answerParts(
      buildExams([mcq(0), mcq(1), short(2)], { ...options, count: 3 }),
    );
    expect(parts.map((p) => [p.type, p.rows.length])).toEqual([
      ["mcq", 2],
      ["short", 1],
    ]);
    expect(parts[1]?.rows).toEqual([
      { number: 1, answers: ["1,5", "1,5", "1,5"] },
    ]);
  });

  it("counts codes up and keeps leading zeros", () => {
    expect(examCodes("001", 3)).toEqual(["001", "002", "003"]);
    expect(examCodes("abc", 1)).toEqual(["101"]);
  });
});
