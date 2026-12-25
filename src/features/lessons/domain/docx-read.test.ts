import { describe, expect, it } from "vitest";
import { zip } from "../../../lib/zip.ts";
import { readDocx } from "./docx-read";
import { parseLessonText } from "./parser";
import { tidyExam } from "./tidy";

const run = (text: string, rPr = "") =>
  `<w:r>${rPr && `<w:rPr>${rPr}</w:rPr>`}<w:t xml:space="preserve">${text}</w:t></w:r>`;
const p = (inner: string, pPr = "") =>
  `<w:p>${pPr && `<w:pPr>${pPr}</w:pPr>`}${inner}</w:p>`;
const num = (id: number, level = 0) =>
  `<w:numPr><w:ilvl w:val="${level}"/><w:numId w:val="${id}"/></w:numPr>`;
const U = '<w:u w:val="single"/>';

const level = (format: string, text: string) =>
  `<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${text}"/></w:lvl>`;
const NUMBERING = `<w:numbering>
<w:abstractNum w:abstractNumId="0">${level("decimal", "Câu %1.")}</w:abstractNum>
<w:abstractNum w:abstractNumId="1">${level("upperLetter", "%1.")}</w:abstractNum>
<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
<w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>
<w:num w:numId="3"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>
</w:numbering>`;

async function open(body: string, more: { name: string; data: string }[] = []) {
  const doc = await readDocx(
    await zip([
      {
        name: "word/document.xml",
        data: `<?xml version="1.0"?>\n<w:document><w:body>${body}<w:sectPr/></w:body></w:document>`,
      },
      { name: "word/numbering.xml", data: NUMBERING },
      ...more,
    ]),
  );
  if (!doc) throw new Error("not read");
  return doc;
}
const lines = async (body: string) =>
  (await open(body)).lines.map((l) => l.text.trim()).filter(Boolean);

describe("readDocx", () => {
  it("writes automatic numbers out and finds the underlined key", async () => {
    const mark = `<w:rPr>${U}</w:rPr>`;
    const doc = await open(
      p(run("Chu kì là"), num(1)) +
        p(run("1 s"), num(2)) +
        p(run("2 s"), num(2) + mark) +
        p(run("Tần số là"), num(1)) +
        p(run("3 Hz", U), num(3)) +
        p(run("4 Hz"), num(3)),
    );
    const tidied = tidyExam(doc.lines);
    expect(tidied?.text).toBe(
      "Câu 1: Chu kì là\nA. 1 s\n*B. 2 s\n\nCâu 2: Tần số là\n*A. 3 Hz\nB. 4 Hz",
    );
    expect(parseLessonText(tidied?.text ?? "").issues).toEqual([]);
  });

  it("joins the runs Word splits a formula into", async () => {
    const sup = '<w:vertAlign w:val="superscript"/>';
    const sub = '<w:vertAlign w:val="subscript"/>';
    expect(
      await lines(
        p(
          run("v") +
            run("0", sub) +
            run("2", sup) +
            run(" = 10") +
            run("–", sup) +
            run("3", sup) +
            run(" m/s") +
            run("2", sup) +
            run(", 30") +
            run("o", sup) +
            run("C") +
            "<m:oMath><m:r><m:t>+π</m:t></m:r></m:oMath><m:oMath><m:r><m:t>r</m:t></m:r></m:oMath>",
        ),
      ),
    ).toEqual(["$v_{0}^{2}$ = 10$^{-3}$ m/s$^{2}$, 30°C$+\\pi r$"]);
  });

  it("reads the Symbol font, and skips what was deleted or hidden", async () => {
    expect(
      await lines(
        p(
          '<w:r><w:sym w:font="Symbol" w:char="F077"/></w:r>' +
            run(" = 2") +
            run("p", '<w:rFonts w:ascii="Symbol"/>') +
            run("f") +
            `<w:del>${run("cũ")}</w:del><w:ins>${run("!")}</w:ins>` +
            run("ẩn", "<w:vanish/>"),
        ),
      ),
    ).toEqual(["ω = 2πf!"]);
  });

  it("keeps a table row on one line, but not a layout table", async () => {
    const cell = (inner: string) => `<w:tc>${inner}</w:tc>`;
    const row = (...cells: string[]) =>
      `<w:tbl><w:tr>${cells.map(cell).join("")}</w:tr></w:tbl>`;
    expect(await lines(row(p(run("A. 1")), p(run("B. 2"))))).toEqual([
      "A. 1    B. 2",
    ]);
    expect(
      await lines(row(p(run("Câu 1. X"), num(9)) + p(run("A. 1"), num(9)))),
    ).toEqual(["Câu 1. X", "A. 1"]);
  });

  it("offers each picture once, and counts what a browser can't show", async () => {
    const drawing = (id: string) =>
      `<w:r><w:drawing><a:blip r:embed="${id}"/></w:drawing></w:r>`;
    const doc = await open(
      p(run("Đồ thị") + drawing("r1") + drawing("r2") + drawing("r1")) +
        p(
          '<w:r><w:object><v:imagedata r:id="r2"/><o:OLEObject ProgID="Equation.DSMT4"/></w:object></w:r>',
        ),
      [
        {
          name: "word/_rels/document.xml.rels",
          data: '<Relationships><Relationship Id="r1" Target="media/a.png"/><Relationship Id="r2" Target="media/b.wmf"/></Relationships>',
        },
        { name: "word/media/a.png", data: "png" },
        { name: "word/media/b.wmf", data: "wmf" },
      ],
    );
    expect(doc).toMatchObject({ lostPictures: 1, lostFormulas: 1 });
    expect(doc.pictures).toMatchObject([
      { token: "[Hình 1]", type: "image/png" },
    ]);
    expect(await doc.pictures[0]?.read()).toEqual(
      new TextEncoder().encode("png"),
    );
    expect(doc.lines[0]?.text.replace(/\s+/g, " ")).toBe(
      "Đồ thị [Hình 1] [Hình] [Hình 1] ",
    );
  });

  it("returns null for anything else", async () => {
    expect(await readDocx(new TextEncoder().encode("Câu 1"))).toBeNull();
    expect(await readDocx(await zip([{ name: "a", data: "b" }]))).toBeNull();
  });
});
