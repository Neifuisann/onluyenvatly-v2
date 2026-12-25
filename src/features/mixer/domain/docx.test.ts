import { inflateRawSync } from "node:zlib";
import katex from "katex";
import { describe, expect, it } from "vitest";
import { parseXml } from "../../../lib/xml.ts";
import { crc32, zip } from "../../../lib/zip.ts";
import type { Question } from "../../lessons/schema";
import {
  answersDocx,
  examDocx,
  fileSlug,
  optionColumns,
  type PaperAssets,
  printedLength,
} from "./docx";
import { answerParts, buildExams } from "./mix";
import { mathmlOf, mathmlToOmml } from "./omml";

const PNG = Uint8Array.from(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  ),
);
const assets: PaperAssets = {
  math: (tex, display) => {
    const m = mathmlOf(
      katex.renderToString(tex, { displayMode: display, throwOnError: false }),
    );
    return m && mathmlToOmml(m);
  },
  images: new Map([
    ["2026/a.webp", { data: PNG, ext: "png", width: 800, height: 400 }],
  ]),
};
const header = {
  school: "THPT Nguyễn Huệ",
  title: "Kiểm tra <giữa kì>",
  subject: "Vật lí",
  minutes: 45,
};
const questions: Question[] = [
  {
    id: "q_1",
    type: "mcq",
    stem: "Chu kì của con lắc:\n\n$$T = 2\\pi\\sqrt{\\frac{m}{k}}$$\n\nlà bao nhiêu?",
    image: { path: "2026/a.webp", w: 800, h: 400, alt: "Hình 1" },
    options: ["$0{,}1\\pi$ s", "$0{,}2\\pi$ s", "2 s", "3 s"].map((text) => ({
      text,
    })),
    answer: 1,
    explanation: "Thay số. Chọn B.",
  },
  {
    id: "q_2",
    type: "tf",
    stem: "Xét **vật** rơi tự do & không khí:",
    statements: [
      { text: "Gia tốc $g$.", answer: true },
      { text: "Vận tốc không đổi.", answer: false },
    ],
  },
  { id: "q_3", type: "short", stem: "Tính $v$ (m/s).", answer: "1.5" },
  {
    id: "q_4",
    type: "short",
    stem: "Hình thiếu ![đồ thị](media:2026/b.webp)",
    answer: "2",
  },
];
const [exam] = buildExams(questions, {
  mode: "shuffle",
  count: 1,
  firstCode: "101",
  shuffleQuestions: false,
  shuffleOptions: false,
  shuffleStatements: false,
  sections: [],
  seed: 1,
});
if (!exam) throw new Error("no exam");

/** Reads our own archives back through the central directory. */
function unzip(data: Uint8Array): Map<string, Uint8Array> {
  const v = new DataView(data.buffer, data.byteOffset, data.length);
  const end = data.length - 22;
  expect(v.getUint32(end, true)).toBe(0x06054b50);
  const out = new Map<string, Uint8Array>();
  let at = v.getUint32(end + 16, true);
  for (let i = 0; i < v.getUint16(end + 10, true); i++) {
    expect(v.getUint32(at, true)).toBe(0x02014b50);
    const method = v.getUint16(at + 10, true);
    const packed = v.getUint32(at + 20, true);
    const nameLength = v.getUint16(at + 28, true);
    const local = v.getUint32(at + 42, true);
    const name = new TextDecoder().decode(
      data.subarray(at + 46, at + 46 + nameLength),
    );
    const from = local + 30 + nameLength;
    const raw = data.subarray(from, from + packed);
    const content = method === 8 ? new Uint8Array(inflateRawSync(raw)) : raw;
    expect(crc32(content)).toBe(v.getUint32(at + 16, true));
    out.set(name, content);
    at += 46 + nameLength;
  }
  return out;
}
const textIn = (files: Map<string, Uint8Array>, name: string) =>
  new TextDecoder().decode(files.get(name));

describe("examDocx", () => {
  it("writes a complete package with its image and native equations", async () => {
    const files = unzip(await examDocx(exam, header, assets));
    expect([...files.keys()]).toEqual([
      "[Content_Types].xml",
      "_rels/.rels",
      "word/document.xml",
      "word/_rels/document.xml.rels",
      "word/styles.xml",
      "word/footer1.xml",
      "word/media/hinh1.png",
    ]);
    const doc = textIn(files, "word/document.xml");
    expect(parseXml(doc.replace(/^<\?.*?\?>\s*/, ""))?.tag).toBe("w:document");
    expect(doc).toContain("KIỂM TRA &lt;GIỮA KÌ&gt;");
    expect(doc).toContain("vật");
    expect(doc).toContain("<m:oMathPara><m:oMath>");
    expect(doc).toContain('r:embed="rImg1"');
    expect(doc).toContain("PHẦN III.");
    expect(doc).toContain("[Hình: đồ thị]");
    expect(textIn(files, "word/footer1.xml")).toContain("Mã đề 101");
  });

  it("never prints a key or a solution on the student's paper", async () => {
    const plain = textIn(
      unzip(await examDocx(exam, header, assets)),
      "word/document.xml",
    );
    const solved = textIn(
      unzip(await examDocx(exam, header, assets, true)),
      "word/document.xml",
    );
    for (const secret of ["Chọn B", "Đáp án: 1,5", "(Đúng)", "0B7A4B"]) {
      expect(plain).not.toContain(secret);
      expect(solved).toContain(secret);
    }
  });
});

describe("answersDocx", () => {
  it("has one table per part and turns sideways for many codes", async () => {
    const make = async (n: number) => {
      const exams = Array.from({ length: n }, (_, i) => ({
        ...exam,
        code: String(101 + i),
      }));
      return textIn(
        unzip(await answersDocx(exams, header, answerParts(exams))),
        "word/document.xml",
      );
    };
    const few = await make(6);
    expect(few.match(/<w:tbl>/g)).toHaveLength(3);
    expect(few).toContain(">106<");
    expect(few).toContain(">ĐS<");
    expect(few).not.toContain("landscape");
    expect(await make(15)).toContain("landscape");
  });
});

describe("layout", () => {
  const of = (...texts: string[]) =>
    optionColumns(texts.map((text) => ({ text })));
  it("puts options on 4, 2 or 1 columns by their printed length", () => {
    expect(of("1 m", "2 m", "3 m", "4 m")).toBe(4);
    expect(of("$\\frac{\\pi}{2}$ rad/s", "1", "2", "3")).toBe(4);
    expect(of("chuyển động thẳng nhanh dần", "b", "c", "d")).toBe(2);
    expect(of("a".repeat(80), "b", "c", "d")).toBe(1);
    expect(of("1", "2", "3", "4", "5")).toBe(2);
  });
  it("measures formulas by what they show, not by their source", () => {
    expect(printedLength("$\\frac{a+b}{c}$")).toBe(3);
    expect(printedLength("**ab** $\\alpha$")).toBe(4);
  });
  it("names files without accents", () => {
    expect(fileSlug("Đề cuối kì I – Lớp 12")).toBe("De-cuoi-ki-I-Lop-12");
    expect(fileSlug("…")).toBe("De");
  });
});

describe("zip", () => {
  it("round-trips names with accents", async () => {
    const files = unzip(
      await zip([{ name: "Đề/đáp án.txt", data: "xin chào" }]),
    );
    expect(textIn(files, "Đề/đáp án.txt")).toBe("xin chào");
  });
});
