/**
 * A Word file → lines for `tidyExam`, in the browser and without AI: text
 * with its marks, equations as LaTeX, automatic numbering ("Câu 1.", "A.")
 * written out, and pictures as `[Hình n]` for the caller to upload. The file
 * is only read: macros and links in it do nothing.
 */
import { parseXml, type XmlNode } from "../../../lib/xml.ts";
import { type Unzipped, unzip } from "../../../lib/zip.ts";
import { ommlToLatex } from "./omml-latex.ts";
import { fromSymbolFont, RichLines } from "./rich-line.ts";
import { MARK, type Rich } from "./tidy.ts";

export const DOCX_MAX_BYTES = 30 * 1024 * 1024;

export type DocxPicture = {
  /** `[Hình 3]`, where the picture stands in the lines. */
  token: string;
  type: "image/png" | "image/jpeg" | "image/gif" | "image/webp" | "image/bmp";
  read: () => Promise<Uint8Array | null>;
};

export type DocxContent = {
  lines: Rich[];
  pictures: DocxPicture[];
  /** Drawings the browser can't show (WMF, EMF, shapes): `[Hình]`. */
  lostPictures: number;
  /** MathType and old Equation Editor objects: `[Công thức]`. */
  lostFormulas: number;
};

const TYPES: Record<string, DocxPicture["type"]> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
};

const child = (n: XmlNode | undefined, tag: string) =>
  n?.children.find((c) => c.tag === tag);
const val = (n: XmlNode | undefined, tag: string) =>
  child(n, tag)?.attrs["w:val"];
/** `<w:b/>` is on, `<w:b w:val="0"/>` is off, absent says nothing. */
function toggle(n: XmlNode | undefined, tag: string): boolean | null {
  const c = child(n, tag);
  return c ? !/^(?:0|false|off|none)$/.test(c.attrs["w:val"] ?? "") : null;
}

/** Null when the file is not a readable .docx. */
export async function readDocx(file: Uint8Array): Promise<DocxContent | null> {
  const z = file.length <= DOCX_MAX_BYTES ? unzip(file) : null;
  if (!z) return null;
  const body = child(await xml(z, "word/document.xml"), "w:body");
  if (!body) return null;
  const targets = new Map<string, string>();
  const rels = await xml(z, "word/_rels/document.xml.rels");
  for (const r of rels?.children ?? [])
    if (r.attrs.Id && r.attrs.Target && r.attrs.TargetMode !== "External")
      targets.set(
        r.attrs.Id,
        r.attrs.Target.startsWith("/")
          ? r.attrs.Target.slice(1)
          : `word/${r.attrs.Target}`.replace(/[^/]+\/\.\.\//g, ""),
      );
  const numbering = readNumbering(
    await xml(z, "word/numbering.xml"),
    await xml(z, "word/styles.xml"),
  );
  return new Reader(z, targets, numbering).read(body);
}

async function xml(z: Unzipped, name: string): Promise<XmlNode | undefined> {
  const raw = await z.read(name);
  return raw
    ? (parseXml(new TextDecoder().decode(raw)) ?? undefined)
    : undefined;
}

type Level = { start: number; format: string; text: string; marks: number };
type Numbering = {
  /** The label of the next paragraph of this list, with its marks. */
  next: (p: XmlNode) => { text: string; marks: number } | null;
};

function readNumbering(
  root: XmlNode | undefined,
  styles: XmlNode | undefined,
): Numbering {
  const lists = new Map<string, Map<number, Level>>();
  const nums = new Map<string, { list: string; starts: Map<number, number> }>();
  for (const n of root?.children ?? []) {
    if (n.tag === "w:abstractNum") {
      const levels = new Map<number, Level>();
      for (const l of n.children.filter((c) => c.tag === "w:lvl"))
        levels.set(Number(l.attrs["w:ilvl"]), {
          start: Number(val(l, "w:start") ?? 1),
          format: val(l, "w:numFmt") ?? "decimal",
          text: val(l, "w:lvlText") ?? "",
          marks: runMarks(child(l, "w:rPr"), 0),
        });
      lists.set(n.attrs["w:abstractNumId"] ?? "", levels);
    } else if (n.tag === "w:num") {
      const starts = new Map<number, number>();
      for (const o of n.children.filter((c) => c.tag === "w:lvlOverride")) {
        const start = val(o, "w:startOverride");
        if (start) starts.set(Number(o.attrs["w:ilvl"]), Number(start));
      }
      nums.set(n.attrs["w:numId"] ?? "", {
        list: val(n, "w:abstractNumId") ?? "",
        starts,
      });
    }
  }
  const byStyle = new Map<string, XmlNode>();
  for (const s of styles?.children ?? [])
    if (s.attrs["w:styleId"]) byStyle.set(s.attrs["w:styleId"], s);
  const styleNum = (id: string | undefined, depth = 0): XmlNode | undefined => {
    const s = id ? byStyle.get(id) : undefined;
    if (!s || depth > 10) return undefined;
    return (
      child(child(s, "w:pPr"), "w:numPr") ??
      styleNum(val(s, "w:basedOn"), depth + 1)
    );
  };

  const counts = new Map<string, number[]>();
  const used = new Set<string>();
  return {
    next: (p) => {
      const pPr = child(p, "w:pPr");
      const numPr = child(pPr, "w:numPr") ?? styleNum(val(pPr, "w:pStyle"));
      const id = val(numPr, "w:numId");
      const num = id ? nums.get(id) : undefined;
      const levels = num && lists.get(num.list);
      const at = Number(val(numPr, "w:ilvl") ?? 0);
      const level = levels?.get(at);
      if (!id || !num || !level) return null;
      const count = counts.get(num.list) ?? [];
      counts.set(num.list, count);
      if (!used.has(id)) {
        used.add(id);
        for (const [l, start] of num.starts) count[l] = start - 1;
      }
      count[at] = (count[at] ?? level.start - 1) + 1;
      count.length = at + 1;
      if (level.format === "bullet" || level.format === "none") return null;
      return {
        text: level.text.replace(/%(\d)/g, (_, d) => {
          const l = Number(d) - 1;
          const f = levels?.get(l);
          return counted(count[l] ?? f?.start ?? 1, f?.format ?? "decimal");
        }),
        marks: level.marks,
      };
    },
  };
}

function counted(n: number, format: string): string {
  const letter = String.fromCharCode(97 + ((n - 1) % 26));
  switch (format) {
    case "upperLetter":
      return letter.toUpperCase();
    case "lowerLetter":
      return letter;
    case "upperRoman":
    case "lowerRoman": {
      let out = "";
      let left = Math.min(n, 100);
      for (const [v, s] of [
        [100, "C"],
        [90, "XC"],
        [50, "L"],
        [40, "XL"],
        [10, "X"],
        [9, "IX"],
        [5, "V"],
        [4, "IV"],
        [1, "I"],
      ] as const)
        while (left >= v) {
          out += s;
          left -= v;
        }
      return format === "upperRoman" ? out : out.toLowerCase();
    }
    default:
      return String(n);
  }
}

/** A run's own formatting on top of what it inherits. */
function runMarks(rPr: XmlNode | undefined, inherited: number): number {
  let marks = inherited;
  const set = (bit: number, on: boolean | null) => {
    if (on !== null) marks = on ? marks | bit : marks & ~bit;
  };
  set(MARK.underline, toggle(rPr, "w:u"));
  set(MARK.bold, toggle(rPr, "w:b"));
  const color = val(rPr, "w:color");
  if (color) set(MARK.color, !/^(?:auto|0{6})$/i.test(color));
  const fill = child(rPr, "w:shd")?.attrs["w:fill"];
  const highlight = toggle(rPr, "w:highlight");
  if (highlight !== null || fill)
    set(
      MARK.highlight,
      highlight || (!!fill && !/^(?:auto|f{6})$/i.test(fill)),
    );
  return marks;
}

class Reader {
  readonly #out = new RichLines();
  readonly #pictures = new Map<string, DocxPicture>();
  #lostPictures = 0;
  #lostFormulas = 0;
  /** In a table cell: paragraphs of a row stay on one line. */
  #inline = false;

  // Not parameter properties: scripts run these files in Node directly.
  readonly zip: Unzipped;
  readonly targets: Map<string, string>;
  readonly numbering: Numbering;

  constructor(
    zip: Unzipped,
    targets: Map<string, string>,
    numbering: Numbering,
  ) {
    this.zip = zip;
    this.targets = targets;
    this.numbering = numbering;
  }

  read(body: XmlNode): DocxContent {
    this.#blocks(body);
    return {
      lines: this.#out.done(),
      pictures: [...this.#pictures.values()],
      lostPictures: this.#lostPictures,
      lostFormulas: this.#lostFormulas,
    };
  }

  #blocks(n: XmlNode) {
    for (const c of n.children) {
      if (c.tag === "w:p") this.#paragraph(c);
      else if (c.tag === "w:tbl") this.#table(c);
      else if (/^w:(?:sdt|sdtContent|ins|customXml|smartTag)$/.test(c.tag))
        this.#blocks(c);
    }
  }

  #paragraph(p: XmlNode) {
    const label = this.numbering.next(p);
    if (label) {
      const marks = runMarks(child(child(p, "w:pPr"), "w:rPr"), label.marks);
      this.#out.text(fromSymbolFont(label.text), marks);
      this.#out.text(" ");
    }
    this.#inlineContent(p);
    if (this.#inline) this.#out.text(" ");
    else this.#out.break();
  }

  /**
   * A row is one line ("1 | B | 2 | A", or four options side by side); but
   * when a cell holds several paragraphs, as with a question next to its
   * picture, each paragraph is a line.
   */
  #table(t: XmlNode) {
    for (const row of t.children.filter((c) => c.tag === "w:tr")) {
      const cells = row.children.filter((c) => c.tag === "w:tc");
      const nested = this.#inline;
      const layout = cells.some(
        (c) =>
          c.children.filter((p) => p.tag === "w:p" && p.children.length > 1)
            .length > 1 || c.children.some((x) => x.tag === "w:tbl"),
      );
      this.#inline = nested || !layout;
      for (const c of cells) {
        this.#blocks(c);
        if (this.#inline) this.#out.text("   ");
      }
      this.#inline = nested;
      if (!nested) this.#out.breakIfAny();
    }
  }

  #inlineContent(n: XmlNode) {
    for (const c of n.children) {
      switch (c.tag) {
        case "w:r":
          this.#run(c);
          break;
        case "m:oMath":
          this.#out.math(ommlToLatex(c));
          break;
        case "w:del":
        case "w:moveFrom":
        case "w:pPr":
          break;
        default:
          this.#inlineContent(c);
      }
    }
  }

  #run(r: XmlNode) {
    const rPr = child(r, "w:rPr");
    if (toggle(rPr, "w:vanish")) return;
    const marks = runMarks(rPr, 0);
    const align = val(rPr, "w:vertAlign");
    const kind =
      align === "superscript" ? "^" : align === "subscript" ? "_" : null;
    const font = child(rPr, "w:rFonts")?.attrs["w:ascii"];
    for (const c of r.children) {
      switch (c.tag) {
        case "w:t": {
          const text = fromSymbolFont(c.text, font).normalize("NFC");
          if (kind) this.#out.script(kind, text, marks);
          else this.#out.text(text, marks);
          break;
        }
        case "w:sym": {
          const code = Number.parseInt(c.attrs["w:char"] ?? "", 16);
          if (code)
            this.#out.text(
              fromSymbolFont(String.fromCharCode(code), c.attrs["w:font"]),
              marks,
            );
          break;
        }
        case "w:tab":
          this.#out.text("\t");
          break;
        case "w:noBreakHyphen":
          this.#out.text("-", marks);
          break;
        case "w:br":
        case "w:cr":
          if (this.#inline) this.#out.text(" ");
          else this.#out.break();
          break;
        case "w:object":
          this.#object(c);
          break;
        case "w:drawing":
        case "w:pict":
          this.#drawing(c);
          break;
        case "mc:AlternateContent": {
          const drawing = child(child(c, "mc:Choice"), "w:drawing");
          if (drawing) this.#drawing(drawing);
          break;
        }
      }
    }
  }

  #object(n: XmlNode) {
    const program = find(n, "o:OLEObject")?.attrs.ProgID ?? "";
    if (/equation|mathtype/i.test(program)) {
      this.#lostFormulas += 1;
      this.#out.text(" [Công thức] ");
    } else this.#drawing(n);
  }

  #drawing(n: XmlNode) {
    // Words in a text box are part of the paper.
    const box = find(n, "w:txbxContent");
    if (box) {
      const nested = this.#inline;
      this.#inline = true;
      this.#blocks(box);
      this.#inline = nested;
    }
    const id =
      find(n, "a:blip")?.attrs["r:embed"] ??
      find(n, "v:imagedata")?.attrs["r:id"];
    const target = id ? this.targets.get(id) : undefined;
    const type = TYPES[target?.split(".").at(-1)?.toLowerCase() ?? ""];
    if (target && type && this.zip.has(target)) {
      let picture = this.#pictures.get(target);
      if (!picture) {
        picture = {
          token: `[Hình ${this.#pictures.size + 1}]`,
          type,
          read: () => this.zip.read(target),
        };
        this.#pictures.set(target, picture);
      }
      this.#out.text(` ${picture.token} `);
    } else if (!box) {
      this.#lostPictures += 1;
      this.#out.text(" [Hình] ");
    }
  }
}

function find(n: XmlNode, tag: string): XmlNode | undefined {
  for (const c of n.children) {
    if (c.tag === tag) return c;
    const inner = find(c, tag);
    if (inner) return inner;
  }
  return undefined;
}
