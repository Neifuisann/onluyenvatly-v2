import { parseXml, type XmlNode } from "@/lib/xml";
import { ommlToLatex } from "../../domain/omml-latex";
import { RichLines } from "../../domain/rich-line";
import { MARK, type Rich } from "../../domain/tidy";

/**
 * Lines from the HTML that Word and Google Docs put on the clipboard, with
 * what plain text loses: which letters were underlined, highlighted,
 * coloured or bold (how papers mark the key), superscripts and subscripts
 * ("m/s²" would paste as "m/s2"), and Word's equations, which it hides in
 * comments. Pictures can't come along; each leaves a `[Hình]` and is counted.
 */
export function linesFromHtml(html: string): {
  lines: Rich[];
  pictures: number;
} {
  // Inert: scripts don't run and images don't load in a parsed document.
  const doc = new DOMParser().parseFromString(html, "text/html");
  const out = new RichLines();
  let pictures = 0;
  // Word follows an equation with a picture of it for other programs.
  let equationPicture = false;

  const walk = (node: Node, marks: number, inCell: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").normalize("NFC");
      out.text(text.replace(/\s+/g, " "), marks);
      return;
    }
    if (node.nodeType === Node.COMMENT_NODE) {
      const text = node.textContent ?? "";
      if (/^\[if gte msEquation/.test(text)) {
        const math = parseXml(`<m:oMath>${text}</m:oMath>`);
        const latex = math && ommlToLatex(withoutTags(math));
        if (latex) {
          out.math(latex, marks);
          equationPicture = true;
        }
      } else if (/endif\]/.test(text)) equationPicture = false;
      return;
    }
    if (!(node instanceof HTMLElement)) {
      if (node instanceof Element && node.localName === "svg") return;
      for (const c of node.childNodes) walk(c, marks, inCell);
      return;
    }
    const tag = node.localName;
    if (/^(?:style|script|head|title|xml)$/.test(tag)) return;
    if (tag === "br") {
      if (inCell) out.text(" ");
      else out.breakIfAny();
      return;
    }
    if (tag === "img") {
      if (equationPicture) return;
      pictures += 1;
      out.text(" [Hình] ");
      return;
    }
    if (tag === "sup" || tag === "sub") {
      out.script(tag === "sup" ? "^" : "_", node.textContent ?? "", marks);
      return;
    }
    const own = marksFor(node, marks);
    const cell = tag === "td" || tag === "th";
    const block = /^(?:p|div|li|tr|table|h[1-6]|ul|ol|blockquote)$/.test(tag);
    if (block && !inCell) out.breakIfAny();
    for (const c of node.childNodes) walk(c, own, inCell || cell);
    if (cell) out.text("   ");
    else if (block) {
      if (inCell) out.text(" ");
      else out.breakIfAny();
    }
  };
  walk(doc.body, 0, false);
  return { lines: out.done(), pictures };
}

/** The comment's own "[if gte msEquation 12]>" is not part of the formula. */
const withoutTags = (n: XmlNode): XmlNode => ({ ...n, text: "" });

const PLAIN_COLOR =
  /^(?:|inherit|initial|windowtext|auto|black|rgba?\(0, 0, 0(?:, 1)?\))$/;
const NO_FILL =
  /^(?:|inherit|initial|transparent|none|white|rgb\(255, 255, 255\)|rgba\(0, 0, 0, 0\))$/;

/** The element's own formatting on top of what it inherits. */
function marksFor(el: HTMLElement, inherited: number): number {
  let marks = inherited;
  const set = (bit: number, on: boolean) => {
    marks = on ? marks | bit : marks & ~bit;
  };
  const tag = el.localName;
  const { style } = el;
  if (tag === "u" || tag === "ins") set(MARK.underline, true);
  if (tag === "mark") set(MARK.highlight, true);
  if (tag === "b" || tag === "strong") set(MARK.bold, true);
  const line = style.textDecorationLine || style.textDecoration;
  if (line) set(MARK.underline, line.includes("underline"));
  if (style.fontWeight)
    set(MARK.bold, /^(?:bold|bolder|[6-9]00)$/.test(style.fontWeight));
  const color = style.color || el.getAttribute("color") || "";
  if (color) set(MARK.color, !PLAIN_COLOR.test(color));
  const fill = style.backgroundColor;
  if (fill && !/^(?:p|div|td|th|table|tr|body)$/.test(tag))
    set(MARK.highlight, !NO_FILL.test(fill));
  return marks;
}
