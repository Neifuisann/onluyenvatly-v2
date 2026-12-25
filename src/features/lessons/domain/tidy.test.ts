import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseLessonText } from "./parser";
import { serializeLesson } from "./serializer";
import { MARK, plainLines, type Rich, tidyExam, tidyPaste } from "./tidy";

const parse = (text: string) => {
  const { questions, issues } = parseLessonText(text);
  expect(issues.filter((i) => i.severity === "error")).toEqual([]);
  return questions;
};
const read = (text: string) => {
  const tidied = tidyPaste(plainLines(text));
  if (!tidied) throw new Error("left as it was");
  return parse(tidied.text);
};
const texts = (q: ReturnType<typeof read>[number] | undefined) =>
  q?.type === "mcq"
    ? q.options.map((o) => o.text)
    : q?.type === "tf"
      ? q.statements.map((s) => s.text)
      : [];

const EXAM = `SỞ GD&ĐT
ĐỀ KIỂM TRA HỌC KÌ I

PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn. Thí sinh trả lời từ câu 1 đến câu 3.
Câu 1. Biên độ của x = 5cos(2πt) cm là
A. 2 cm.\tB. 5 cm.\tC. 10 cm.\tD. 2π cm.
Câu 2: Đơn vị của cường độ dòng điện là
A. vôn (V).\tB. ampe (A).
C. ôm (Ω).\tD. oát (W).
Câu 3 (NB). Hai điểm A và B trên phương truyền sóng dao động
A. cùng pha. B. ngược pha. C. vuông pha. D. bất kì.
PHẦN II. Câu trắc nghiệm đúng sai.
Thí sinh trả lời câu 1. Trong mỗi ý a), b), c), d), thí sinh chọn đúng hoặc sai.
Câu 1. Xét con lắc lò xo.
a) Chu kì phụ thuộc khối lượng.
b) Chu kì phụ thuộc biên độ.
c) Cơ năng bảo toàn.
d) Lực kéo về hướng ra biên.
PHẦN III. Câu trắc nghiệm trả lời ngắn.
Câu 1. Tính chu kì theo giây.
----------- HẾT -----------
Cán bộ coi thi không giải thích gì thêm.
BẢNG ĐÁP ÁN
PHẦN I
1.B\t2.B\t3.D
PHẦN II
Câu 1: a) Đ b) S c) Đ d) S
PHẦN III
Câu 1: 0,63 s`;

describe("tidyPaste", () => {
  it("reads a whole exam and its answer table", () => {
    const qs = read(EXAM);
    expect(qs.map((q) => q.type)).toEqual(["mcq", "mcq", "mcq", "tf", "short"]);
    expect(texts(qs[0])).toEqual(["2 cm.", "5 cm.", "10 cm.", "2π cm."]);
    expect(qs[2]?.stem).toBe(
      "Hai điểm A và B trên phương truyền sóng dao động",
    );
    expect(qs.map((q) => ("answer" in q ? q.answer : null))).toEqual([
      1,
      1,
      3,
      null,
      "0.63",
    ]);
    expect(
      qs[3]?.type === "tf" && qs[3].statements.map((s) => s.answer),
    ).toEqual([true, false, true, false]);
  });

  it("leaves text that already follows the format alone", () => {
    const text = serializeLesson(read(EXAM));
    expect(tidyPaste(plainLines(text))).toBeNull();
    expect(tidyPaste(plainLines("Chỉ là một ghi chú."))).toBeNull();
  });

  it("is not fooled by units that look like labels", () => {
    const [q] = read(
      "Câu 1: Điện tích là\nA. 2 C. \tB. 4 C. \tC. 6 C. \tD. 8 C.\nĐáp án: C",
    );
    expect(texts(q)).toEqual(["2 C.", "4 C.", "6 C.", "8 C."]);
    expect(q).toMatchObject({ answer: 2 });
  });

  it("keeps a letter that ends an option", () => {
    const [q] = read(
      "Câu 1: Đẳng áp là\nA. từ A đến B.\tB. từ B đến C.\nC. từ C đến A.\tD. không có.\nĐáp án: A",
    );
    expect(texts(q)).toEqual([
      "từ A đến B.",
      "từ B đến C.",
      "từ C đến A.",
      "không có.",
    ]);
  });

  it("does not look for labels inside formulas", () => {
    const [q] = read("Câu 1: Tính\nA. $U_{B}. B. x$\tB. $2$\nĐáp án: B");
    expect(texts(q)).toEqual(["$U_{B}. B. x$", "$2$"]);
  });

  it("takes the answer from a solution, and keeps the solution", () => {
    const qs = read(
      `Câu 1. Điện tích là
A. 1.\tB. 2.
Hướng dẫn giải
Ta có q = 2.
Chọn B.
Câu 2. Lực là
A. N.\tB. J.
Đáp án: A. Vì F = ma.`,
    );
    expect(qs).toMatchObject([
      { answer: 1, explanation: "Ta có q = 2.\nChọn B." },
      { answer: 0, explanation: "Vì F = ma." },
    ]);
  });

  it("reads a table of rows and the solutions after it, losing no line", () => {
    const qs = read(
      `Câu 1. Sóng ngang
A. a1.\tB. b1.
Câu 2. Bước sóng
A. a2.\tB. b2.
ĐÁP ÁN
Câu\t1\t2
Đáp án\tB\tA
HƯỚNG DẪN GIẢI CHI TIẾT
Câu 1: Chọn B. Vuông góc.
Câu 2: Ta có λ = vT.
Vậy chọn A.`,
    );
    expect(qs).toMatchObject([
      { answer: 1, explanation: "Chọn B. Vuông góc." },
      { answer: 0, explanation: "Ta có λ = vT.\nVậy chọn A." },
    ]);
  });

  it("copies shared data into each question that uses it", () => {
    const qs = read(
      `Câu 1. Trước
A. 1.\tB. 2.
Đáp án: A
Sử dụng các thông tin sau cho Câu 2 và Câu 3: Bình kín ở 27 °C.
Áp suất 1 atm.
Câu 2 (0,5 điểm). Nhiệt độ tuyệt đối?
Đáp số: T = 300 K.
Câu 3. Xét:
a. Áp suất 1 atm. (Đ)
b. Nhiệt độ 27 K. (S)`,
    );
    expect(texts(qs[0])).toEqual(["1.", "2."]);
    expect(qs[1]).toMatchObject({
      stem: "Bình kín ở 27 °C.\nÁp suất 1 atm.\nNhiệt độ tuyệt đối?",
      answer: "300",
      points: 0.5,
    });
    expect(qs[2]).toMatchObject({
      stem: "Bình kín ở 27 °C.\nÁp suất 1 atm.\nXét:",
      statements: [
        { text: "Áp suất 1 atm.", answer: true },
        { text: "Nhiệt độ 27 K.", answer: false },
      ],
    });
  });

  it("keeps steps a), b) in the stem when options follow", () => {
    const [q] = read(
      "Câu 1. Sắp xếp:\na) Đo.\nb) Ghi.\nA. a, b.\tB. b, a.\nĐáp án: A",
    );
    expect(q).toMatchObject({
      type: "mcq",
      stem: "Sắp xếp:\na) Đo.\nb) Ghi.",
    });
  });

  it("finds the key from the one option the teacher marked", () => {
    const line = (text: string, from = 0, to = 0, bit = 0): Rich => ({
      text,
      marks: [...text].map((_, i) => (i >= from && i < to ? bit : 0)),
    });
    const all = MARK.bold;
    const tidied = tidyPaste([
      line("Câu 1. Chọn", 0, 11, all),
      { text: "A. 1.  B. 2.", marks: [8, 8, 0, 0, 0, 0, 0, 9, 8, 0, 0, 0] },
      line("Câu 2. Chọn"),
      line("A. sai"),
      line("B. đúng", 0, 7, MARK.color),
      // Every label bold says nothing.
      line("Câu 3. Chọn"),
      line("A. 1", 0, 2, all),
      line("B. 2", 0, 2, all),
    ]);
    expect(tidied).toMatchObject({ questions: 3, answered: 2 });
    expect(tidied?.text.match(/^\*.*/gm)).toEqual(["*B. 2.", "*B. đúng"]);
  });

  it("numbers on from the questions already there", () => {
    const text = "Câu 1. X\nA. 1.\tB. 2.\nĐáp án: A";
    expect(tidyPaste(plainLines(text), { start: 5 })?.text).toMatch(
      /^Câu 5: X/,
    );
  });

  it("never throws, and never makes a paste worse", () => {
    const piece = fc.constantFrom(
      "Câu 1. ",
      "Câu 2: ",
      "A. ",
      "B. ",
      "C) ",
      "a) ",
      "b. ",
      "\n",
      "\t",
      "Đ",
      "S ",
      "PHẦN I. ",
      "ĐÁP ÁN\n",
      "HẾT\n",
      "Lời giải: ",
      "Chọn B. ",
      "Sử dụng thông tin sau cho câu 1 và 2: ",
      "x = 5 ",
      "1.A 2.B ",
      "*",
    );
    fc.assert(
      fc.property(fc.array(piece, { maxLength: 60 }), (parts) => {
        const lines = plainLines(parts.join(""));
        tidyExam(lines);
        const tidied = tidyPaste(lines);
        if (!tidied) return;
        const errors = (t: string) =>
          parseLessonText(t).issues.filter((i) => i.severity === "error")
            .length;
        expect(errors(tidied.text)).toBeLessThan(
          errors(lines.map((l) => l.text).join("\n")),
        );
      }),
    );
  });

  it("stays fast on a hostile paste", () => {
    const started = performance.now();
    for (const s of ["A. ", "Câu 1 ", "sử dụng cho câu ", "a) ", " ", "Đ S "])
      tidyExam(
        plainLines(
          `Câu 1. x\n${s.repeat(20_000)}\nĐÁP ÁN\n${s.repeat(20_000)}`,
        ),
      );
    expect(performance.now() - started).toBeLessThan(3000);
  });
});

describe("a pasted hint", () => {
  it("stays a hint, apart from the last option", () => {
    const out = tidyPaste(
      plainLines(
        "Câu 1. Đơn vị của lực là\nA. J B. N C. W D. Pa\nGợi ý: Tên nhà bác học\nngười Anh\nĐáp án: B",
      ),
    );
    expect(parseLessonText(out?.text ?? "").questions[0]).toMatchObject({
      options: [{ text: "J" }, { text: "N" }, { text: "W" }, { text: "Pa" }],
      hint: "Tên nhà bác học\nngười Anh",
      answer: 1,
    });
  });
});
