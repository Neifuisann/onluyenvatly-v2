/**
 * The printed papers as Word files (B-16), laid out like the Ministry's
 * sample exam: school and exam title side by side, the code in a box, the
 * three parts with their instructions, options on one, two or four columns
 * depending on their length, and "Mã đề … Trang x/y" in the footer.
 *
 * Pure: questions, OMML and image bytes in, WordprocessingML out.
 */
import { type Inline, parseMarkdownLite } from "../../../lib/markdown-lite.ts";
import { esc } from "../../../lib/xml.ts";
import { type ZipEntry, zip } from "../../../lib/zip.ts";
import { OPTION_LETTERS } from "../../grading/domain/grade.ts";
import type { Media, Question, QuestionType } from "../../lessons/schema.ts";
import { paperCopy as t } from "../messages.ts";
import { type AnswerPart, answerText, type Exam } from "./mix.ts";

export type PaperHeader = {
  school: string;
  title: string;
  subject: string;
  /** null = no time line. */
  minutes: number | null;
};

export type PaperImage = {
  data: Uint8Array;
  ext: "png" | "jpeg";
  width: number;
  height: number;
};

export type PaperAssets = {
  /** OMML of a formula, or null when it could not be converted. */
  math: (tex: string, display: boolean) => string | null;
  /** By media path; a missing image prints its description. */
  images: ReadonlyMap<string, PaperImage>;
};

// ───────────── Measures (twips: 1/1440 inch; A4) ─────────────

const PAGE = { width: 11906, height: 16838, margin: 850 } as const;
const TEXT_WIDTH = PAGE.width - 2 * PAGE.margin;
const LANDSCAPE_WIDTH = PAGE.height - 2 * PAGE.margin;
const INDENT = 284;
/** Average width of a 12 pt Times New Roman character. */
const CHAR = 115;
const EMU_PER_PX = 9525;
const EMU_PER_TWIP = 635;

// ───────────── Small builders ─────────────

type RunStyle = {
  bold?: boolean;
  italic?: boolean;
  size?: number;
  color?: string;
};

function run(text: string, s: RunStyle = {}): string {
  if (!text) return "";
  const props =
    (s.bold ? "<w:b/>" : "") +
    (s.italic ? "<w:i/>" : "") +
    (s.color ? `<w:color w:val="${s.color}"/>` : "") +
    (s.size ? `<w:sz w:val="${s.size}"/><w:szCs w:val="${s.size}"/>` : "");
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

const TAB = "<w:r><w:tab/></w:r>";
const BREAK = "<w:r><w:br/></w:r>";

type ParagraphStyle = {
  align?: "center" | "both" | "right";
  before?: number;
  after?: number;
  indent?: number;
  tabs?: readonly number[];
  keepNext?: boolean;
  shade?: string;
};

/** Children of `w:pPr` in the order the schema wants. */
function paragraph(content: string, s: ParagraphStyle = {}): string {
  const props =
    (s.keepNext ? "<w:keepNext/>" : "") +
    "<w:keepLines/>" +
    (s.shade
      ? `<w:shd w:val="clear" w:color="auto" w:fill="${s.shade}"/>`
      : "") +
    (s.tabs?.length
      ? `<w:tabs>${s.tabs.map((p) => `<w:tab w:val="left" w:pos="${p}"/>`).join("")}</w:tabs>`
      : "") +
    `<w:spacing w:before="${s.before ?? 0}" w:after="${s.after ?? 40}"/>` +
    (s.indent ? `<w:ind w:left="${s.indent}"/>` : "") +
    (s.align ? `<w:jc w:val="${s.align}"/>` : "");
  return `<w:p><w:pPr>${props}</w:pPr>${content}</w:p>`;
}

function cell(
  content: string,
  width: number,
  o: { fill?: string; valign?: "center" } = {},
): string {
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${
    o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ""
  }${o.valign ? `<w:vAlign w:val="${o.valign}"/>` : ""}</w:tcPr>${content}</w:tc>`;
}

function table(
  rows: readonly string[],
  widths: readonly number[],
  o: { borders: boolean; align?: "center" | "right" },
): string {
  const total = widths.reduce((a, b) => a + b, 0);
  const line = (side: string) =>
    `<w:${side} w:val="${o.borders ? "single" : "nil"}" w:sz="4" w:space="0" w:color="auto"/>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/>${
    o.align ? `<w:jc w:val="${o.align}"/>` : ""
  }<w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(line).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${widths
    .map((w) => `<w:gridCol w:w="${w}"/>`)
    .join("")}</w:tblGrid>${rows.join("")}</w:tbl>`;
}

const row = (cells: string, header = false) =>
  `<w:tr><w:trPr><w:cantSplit/>${header ? "<w:tblHeader/>" : ""}</w:trPr>${cells}</w:tr>`;

// ───────────── Text, formulas, images ─────────────

/** Collects the images a document uses, in order of first use. */
class Drawings {
  readonly used: string[] = [];
  private id = 0;
  private readonly assets: PaperAssets;
  constructor(assets: PaperAssets) {
    this.assets = assets;
  }

  draw(
    media: { path: string; alt?: string | undefined },
    maxWidth: number,
  ): string {
    const image = this.assets.images.get(media.path);
    if (!image)
      return run(t.missingImage(media.alt || media.path), { italic: true });
    let index = this.used.indexOf(media.path);
    if (index < 0) index = this.used.push(media.path) - 1;
    const max = maxWidth * EMU_PER_TWIP;
    // At 96 dpi, never wider than the column nor taller than a third of a page.
    const scale = Math.min(
      1,
      max / (image.width * EMU_PER_PX),
      (PAGE.height * EMU_PER_TWIP) / 3 / (image.height * EMU_PER_PX),
    );
    const cx = Math.max(1, Math.round(image.width * EMU_PER_PX * scale));
    const cy = Math.max(1, Math.round(image.height * EMU_PER_PX * scale));
    this.id += 1;
    const alt = esc(media.alt ?? "");
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${this.id}" name="Hinh ${this.id}" descr="${alt}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${this.id}" name="Hinh ${this.id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${index + 1}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
}

type Writer = { assets: PaperAssets; drawings: Drawings };

function inline(
  nodes: readonly Inline[],
  w: Writer,
  s: RunStyle = {},
  maxWidth: number = TEXT_WIDTH,
): string {
  return nodes
    .map((n) => {
      switch (n.t) {
        case "text":
          return run(n.v, s);
        case "br":
          return BREAK;
        case "strong":
          return inline(n.c, w, { ...s, bold: true }, maxWidth);
        case "em":
          return inline(n.c, w, { ...s, italic: true }, maxWidth);
        case "math":
          return w.assets.math(n.tex, n.display) ?? run(n.tex, s);
        case "image":
          return w.drawings.draw(n, maxWidth);
        default:
          return "";
      }
    })
    .join("");
}

/** A formula or picture that stands on a line of its own. */
const isBlock = (n: Inline) => n.t === "image" || (n.t === "math" && n.display);

const blank = (nodes: readonly Inline[]) =>
  nodes.every((n) => n.t === "br" || (n.t === "text" && !n.v.trim()));

/**
 * Markdown-lite → paragraphs. Display formulas and pictures get their own
 * centered paragraph; `lead` ("Câu 1. ") opens the first text paragraph.
 */
function blocks(
  text: string,
  w: Writer,
  s: ParagraphStyle,
  lead = "",
): string[] {
  const out: string[] = [];
  let open = lead;
  for (const nodes of parseMarkdownLite(text)) {
    let line: Inline[] = [];
    const flush = () => {
      if (open || !blank(line)) {
        out.push(paragraph(open + inline(line, w), s));
        open = "";
      }
      line = [];
    };
    for (const n of nodes) {
      if (!isBlock(n)) {
        line.push(n);
        continue;
      }
      flush();
      const omml = n.t === "math" ? w.assets.math(n.tex, true) : null;
      out.push(
        omml
          ? paragraph(`<m:oMathPara>${omml}</m:oMathPara>`, s)
          : paragraph(inline([n], w), { ...s, align: "center" }),
      );
    }
    flush();
  }
  if (open) out.unshift(paragraph(open, s));
  return out;
}

// ───────────── Questions ─────────────

/** Rough printed length in characters; commands count as one symbol. */
export function printedLength(text: string): number {
  return parseMarkdownLite(text)
    .flat()
    .reduce(function add(sum: number, n: Inline): number {
      switch (n.t) {
        case "text":
          return sum + n.v.length;
        case "strong":
        case "em":
          return n.c.reduce(add, sum);
        case "math": {
          // A fraction is as wide as its longer half.
          const flat = n.tex.replace(
            /\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,
            (_, a: string, b: string) => (a.length > b.length ? a : b),
          );
          const symbols = flat
            .replace(/\\(?:text|mathrm|left|right|vec|overline)\b/g, "")
            .replace(/\\[a-zA-Z]+/g, "x")
            .replace(/[{}^_\\\s$]/g, "");
          return sum + symbols.length;
        }
        case "image":
          return sum + 1000;
        default:
          return sum;
      }
    }, 0);
}

/** How many options fit on a line: 4, 2 or 1. */
export function optionColumns(
  options: readonly { text: string; image?: Media | undefined }[],
): 1 | 2 | 4 {
  const room = (columns: number) =>
    Math.floor((TEXT_WIDTH - INDENT) / columns / CHAR) - 4;
  if (options.some((o) => o.image))
    return options.every((o) => printedLength(o.text) <= room(2)) ? 2 : 1;
  const longest = Math.max(...options.map((o) => printedLength(o.text)));
  if (longest <= room(4) && options.length <= 4) return 4;
  return longest <= room(2) ? 2 : 1;
}

const KEY_COLOR = "0B7A4B";

function optionLines(
  q: Extract<Question, { type: "mcq" }>,
  w: Writer,
  solved: boolean,
): string[] {
  const columns = optionColumns(q.options);
  const width = Math.floor((TEXT_WIDTH - INDENT) / columns);
  const lines: string[] = [];
  for (let i = 0; i < q.options.length; i += columns) {
    const cells = q.options.slice(i, i + columns).map((o, j) => {
      const key = solved && i + j === q.answer;
      const style = key ? { bold: true, color: KEY_COLOR } : {};
      const body = parseMarkdownLite(o.text)
        .map((p) => inline(p, w, style, width - 500))
        .join(BREAK);
      return (
        run(`${OPTION_LETTERS[i + j]}. `, {
          bold: true,
          ...(key && { color: KEY_COLOR }),
        }) +
        body +
        (o.image ? BREAK + w.drawings.draw(o.image, width - 500) : "")
      );
    });
    lines.push(
      paragraph(cells.join(TAB), {
        indent: INDENT,
        tabs: Array.from(
          { length: columns - 1 },
          (_, c) => INDENT + width * (c + 1),
        ),
        keepNext: i + columns < q.options.length,
      }),
    );
  }
  return lines;
}

/** One question; with `solved`, its key and worked solution too. */
function questionBlock(
  q: Question,
  number: number,
  w: Writer,
  solved: boolean,
): string {
  // The stem never sits alone at the bottom of a page.
  const stem: ParagraphStyle = { align: "both", keepNext: true };
  const out = blocks(q.stem, w, stem, run(t.question(number), { bold: true }));
  if (q.image)
    out.push(
      paragraph(w.drawings.draw(q.image, TEXT_WIDTH * 0.6), {
        ...stem,
        align: "center",
      }),
    );
  if (q.type === "mcq") out.push(...optionLines(q, w, solved));
  if (q.type === "tf")
    q.statements.forEach((s, i) => {
      const mark = solved
        ? run(` ${s.answer ? t.statementTrue : t.statementFalse}`, {
            bold: true,
            color: KEY_COLOR,
          })
        : "";
      out.push(
        paragraph(
          run(`${String.fromCharCode(97 + i)}) `, { bold: true }) +
            parseMarkdownLite(s.text)
              .map((p) => inline(p, w))
              .join(BREAK) +
            mark,
          {
            align: "both",
            indent: INDENT,
            keepNext: i < q.statements.length - 1,
          },
        ),
      );
    });
  if (solved) {
    if (q.type === "short")
      out.push(
        paragraph(
          run(t.answerIs(answerText(q)), { bold: true, color: KEY_COLOR }),
          { indent: INDENT },
        ),
      );
    out.push(
      ...(q.explanation?.trim()
        ? blocks(
            q.explanation,
            w,
            { indent: INDENT, shade: "F1F6F6", align: "both" },
            run(`${t.solution} `, { bold: true, italic: true }),
          )
        : [
            paragraph(run(t.noSolution, { italic: true, color: "777777" }), {
              indent: INDENT,
            }),
          ]),
    );
  }
  // The gap between questions belongs to the first paragraph.
  return out.join("").replace('w:before="0"', 'w:before="100"');
}

function partHeading(type: QuestionType, index: number, count: number) {
  const [title, how] = t.part(type, count);
  return paragraph(
    run(`${t.partNumber(index)} ${title} `, { bold: true }) + run(how),
    { before: 160, after: 60, align: "both", keepNext: true },
  );
}

function headerTable(h: PaperHeader): string {
  // The time line is the longest: at 58 % it fits on one line.
  const schoolWidth = Math.floor(TEXT_WIDTH * 0.42);
  const titleWidth = TEXT_WIDTH - schoolWidth;
  const center = (text: string, s: RunStyle = {}) =>
    paragraph(run(text, s), { align: "center", after: 0 });
  const left =
    center(h.school || t.schoolBlank, { bold: true }) +
    center("—————", { size: 16 });
  const right =
    center(h.title.toLocaleUpperCase("vi"), { bold: true }) +
    (h.subject ? center(t.subject(h.subject), { bold: true }) : "") +
    (h.minutes ? center(t.minutes(h.minutes), { italic: true }) : "");
  return table(
    [row(cell(left, schoolWidth) + cell(right, titleWidth))],
    [schoolWidth, titleWidth],
    { borders: false },
  );
}

function candidateLine(code: string): string {
  const box = 1900;
  const rest = TEXT_WIDTH - box;
  // A one-cell table is the box around the code.
  return (
    paragraph("", { after: 0 }) +
    table(
      [
        row(
          cell(paragraph(run(t.candidate), { before: 40 }), rest) +
            `<w:tc><w:tcPr><w:tcW w:w="${box}" w:type="dxa"/><w:tcBorders>${[
              "top",
              "left",
              "bottom",
              "right",
            ]
              .map(
                (s) =>
                  `<w:${s} w:val="single" w:sz="8" w:space="0" w:color="auto"/>`,
              )
              .join(
                "",
              )}</w:tcBorders><w:vAlign w:val="center"/></w:tcPr>${paragraph(
              run(t.code(code), { bold: true }),
              { align: "center", before: 40 },
            )}</w:tc>`,
        ),
      ],
      [rest, box],
      { borders: false },
    )
  );
}

export function examBody(
  exam: Exam,
  header: PaperHeader,
  w: Writer,
  solved: boolean,
): string {
  const types = [...new Set(exam.items.map((i) => i.question.type))];
  const parts = types.map((type, index) => {
    const items = exam.items.filter((i) => i.question.type === type);
    return (
      (types.length > 1 ? partHeading(type, index, items.length) : "") +
      items.map((i) => questionBlock(i.question, i.number, w, solved)).join("")
    );
  });
  return (
    headerTable(
      solved ? { ...header, title: t.solutionsTitle(header.title) } : header,
    ) +
    candidateLine(exam.code) +
    parts.join("") +
    paragraph(run(t.end, { bold: true }), { align: "center", before: 200 })
  );
}

/** "Bảng đáp án": a row per question, a column per code, each part apart. */
export function answersBody(
  header: PaperHeader,
  codes: readonly string[],
  parts: readonly AnswerPart[],
  width: number,
): string {
  const label = 700;
  const column = Math.min(
    1500,
    Math.floor((width - label) / Math.max(1, codes.length)),
  );
  const widths = [label, ...codes.map(() => column)];
  const size = codes.length > 14 ? 18 : 22;
  const text = (v: string, bold = false) =>
    paragraph(run(v, { size, bold }), {
      align: "center",
      before: 20,
      after: 20,
    });
  return (
    paragraph(run(t.answersTitle, { bold: true, size: 28 }), {
      align: "center",
      after: 0,
    }) +
    paragraph(run(header.title, { bold: true }), {
      align: "center",
      after: 80,
    }) +
    parts
      .map(
        (p, i) =>
          paragraph(
            run(
              `${parts.length > 1 ? `${t.partNumber(i)} ` : ""}${t.part(p.type, p.rows.length)[0]}`,
              { bold: true },
            ),
            { before: 200, after: 80, keepNext: true },
          ) +
          table(
            [
              row(
                [t.numberColumn, ...codes]
                  .map((c, j) =>
                    cell(text(c, true), widths[j] as number, {
                      fill: "DDEDEE",
                      valign: "center",
                    }),
                  )
                  .join(""),
                true,
              ),
              ...p.rows.map((r) =>
                row(
                  cell(text(String(r.number), true), label, {
                    fill: "F3F6F8",
                    valign: "center",
                  }) +
                    r.answers
                      .map((a) => cell(text(a), column, { valign: "center" }))
                      .join(""),
                ),
              ),
            ],
            widths,
            { borders: true, align: "center" },
          ),
      )
      .join("") +
    (parts.some((p) => p.type === "tf")
      ? paragraph(run(t.tfLegend, { italic: true, size: 20 }), { before: 160 })
      : "")
  );
}

// ───────────── The package ─────────────

const NAMESPACES =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const REL =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml";

const STYLES = `${XML}<w:styles ${NAMESPACES}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:eastAsia="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;

const field = (code: string) =>
  `<w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:instrText xml:space="preserve"> ${code} </w:instrText></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>`;

async function pack(
  body: string,
  footer: string,
  landscape: boolean,
  drawings: Drawings | null,
  assets: PaperAssets | null,
): Promise<Uint8Array> {
  const size = landscape
    ? `w:w="${PAGE.height}" w:h="${PAGE.width}" w:orient="landscape"`
    : `w:w="${PAGE.width}" w:h="${PAGE.height}"`;
  const m = PAGE.margin;
  const width = landscape ? LANDSCAPE_WIDTH : TEXT_WIDTH;
  const images = (drawings?.used ?? []).map((path, i) => ({
    id: `rImg${i + 1}`,
    image: assets?.images.get(path) as PaperImage,
    name: `media/hinh${i + 1}.${assets?.images.get(path)?.ext}`,
  }));
  const entries: ZipEntry[] = [
    {
      name: "[Content_Types].xml",
      data: `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${MIME}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${MIME}.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="${MIME}.footer+xml"/></Types>`,
    },
    {
      name: "_rels/.rels",
      data: `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`,
    },
    {
      name: "word/document.xml",
      data: `${XML}<w:document ${NAMESPACES}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz ${size}/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="450" w:footer="450" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    },
    {
      name: "word/_rels/document.xml.rels",
      data: `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${REL}/footer" Target="footer1.xml"/>${images
        .map(
          (i) =>
            `<Relationship Id="${i.id}" Type="${REL}/image" Target="${i.name}"/>`,
        )
        .join("")}</Relationships>`,
    },
    { name: "word/styles.xml", data: STYLES },
    {
      name: "word/footer1.xml",
      data: `${XML}<w:ftr ${NAMESPACES}><w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="auto"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="${width}"/></w:tabs></w:pPr>${run(footer, { size: 20, bold: true })}${TAB}${run(`${t.page} `, { size: 20 })}${field("PAGE")}${run("/", { size: 20 })}${field("NUMPAGES")}</w:p></w:ftr>`,
    },
    ...images.map((i) => ({ name: `word/${i.name}`, data: i.image.data })),
  ];
  return zip(entries);
}

/** One exam paper; `solved` marks the keys and prints the solutions. */
export function examDocx(
  exam: Exam,
  header: PaperHeader,
  assets: PaperAssets,
  solved = false,
): Promise<Uint8Array> {
  const drawings = new Drawings(assets);
  const body = examBody(exam, header, { assets, drawings }, solved);
  return pack(body, t.code(exam.code), false, drawings, assets);
}

/** The answer table of all exams; landscape from the 11th code on. */
export function answersDocx(
  exams: readonly Exam[],
  header: PaperHeader,
  parts: readonly AnswerPart[],
): Promise<Uint8Array> {
  const landscape = exams.length > 10;
  const body = answersBody(
    header,
    exams.map((e) => e.code),
    parts,
    landscape ? LANDSCAPE_WIDTH : TEXT_WIDTH,
  );
  return pack(body, t.answersTitle, landscape, null, null);
}

/** "Đề cuối kì I – Lớp 12" → "De-cuoi-ki-I-Lop-12". */
export function fileSlug(title: string): string {
  return (
    title
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/, "") || "De"
  );
}
