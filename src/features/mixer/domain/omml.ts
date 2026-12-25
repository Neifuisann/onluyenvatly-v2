/**
 * MathML (as KaTeX writes it) → Office Math (OMML), so formulas in the Word
 * file are native equations the teacher can click and edit, not pictures.
 * Unknown elements fall back to their children: a formula may lose a bit of
 * styling but never its content.
 */
import { esc, parseXml, type XmlNode } from "../../../lib/xml.ts";

const FONT =
  '<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';

type Style = "p" | "b" | "i" | "bi";

function run(text: string, style?: Style, plainText = false): string {
  if (!text) return "";
  const props = plainText
    ? "<m:rPr><m:nor/></m:rPr>"
    : style && style !== "i"
      ? `<m:rPr><m:sty m:val="${style}"/></m:rPr>`
      : "";
  return `<m:r>${props}${FONT}<m:t xml:space="preserve">${esc(text)}</m:t></m:r>`;
}

const el = (tag: string, inner: string) => `<m:${tag}>${inner}</m:${tag}>`;
const val = (tag: string, v: string) => `<m:${tag} m:val="${esc(v)}"/>`;

/** ∑ ∫ and friends: Word wants what they apply to inside the operator. */
const NARY = /^[∑∏∐∫∬∭∮⋃⋂⨁⨂]$/;
const NARY_TAGS = new Set([
  "msub",
  "msup",
  "msubsup",
  "munder",
  "mover",
  "munderover",
]);

/** Characters drawn above a base, as Word's combining accents. */
const ACCENTS: Record<string, string> = {
  "⃗": "⃗",
  "→": "⃗",
  "^": "̂",
  ˆ: "̂",
  "~": "̃",
  "˜": "̃",
  "˙": "̇",
  "¨": "̈",
  ˉ: "̅",
  "´": "́",
  "`": "̀",
  ˋ: "̀",
  ˊ: "́",
  "˘": "̆",
  ˇ: "̌",
};

/** All text inside a node (KaTeX splits it over nested elements). */
function textOf(n: XmlNode | undefined): string {
  if (!n) return "";
  return n.text + n.children.map(textOf).join("");
}

/** `<mrow>`s with one child, `<mstyle>`…: the element that matters. */
function unwrap(n: XmlNode): XmlNode {
  const only = n.children[0];
  return n.children.length === 1 &&
    only &&
    ["mrow", "mstyle", "mpadded", "semantics", "math"].includes(n.tag)
    ? unwrap(only)
    : n;
}

const isOperator = (n: XmlNode | undefined) =>
  n !== undefined && unwrap(n).tag === "mo";

const visible = (n: XmlNode) =>
  n.tag !== "annotation" && n.tag !== "annotation-xml";

/** An operator token without KaTeX's invisible "apply function" character. */
const operator = (n: XmlNode) => textOf(n).replace(/[\u2061-\u2064]/g, "");

function nary(
  n: XmlNode,
): { chr: string; sub?: XmlNode; sup?: XmlNode } | null {
  const node = unwrap(n);
  if (node.tag === "mo") {
    const chr = operator(node).trim();
    return NARY.test(chr) ? { chr } : null;
  }
  if (!NARY_TAGS.has(node.tag)) return null;
  const [base, a, b] = node.children;
  const chr = base ? operator(unwrap(base)).trim() : "";
  if (!NARY.test(chr)) return null;
  const upperOnly = node.tag === "msup" || node.tag === "mover";
  const sub = upperOnly ? undefined : a;
  const sup = upperOnly ? a : b;
  return { chr, ...(sub && { sub }), ...(sup && { sup }) };
}

function list(nodes: readonly XmlNode[]): string {
  const items = nodes.filter(visible);
  let out = "";
  for (let i = 0; i < items.length; i++) {
    const n = items[i] as XmlNode;
    const big = nary(n);
    if (big) {
      // The rest of the row, up to a relation (= < …), is what it applies to.
      let end = i + 1;
      while (end < items.length) {
        const next = items[end] as XmlNode;
        if (
          isOperator(next) &&
          /^[=<>≤≥≈≠≡∼⇒⇔→,;]$/.test(operator(next).trim())
        )
          break;
        end++;
      }
      out += el(
        "nary",
        el(
          "naryPr",
          val("chr", big.chr) +
            val("limLoc", /[∫∬∭∮]/.test(big.chr) ? "subSup" : "undOvr") +
            (big.sub ? "" : val("subHide", "1")) +
            (big.sup ? "" : val("supHide", "1")),
        ) +
          el("sub", big.sub ? convert(big.sub) : "") +
          el("sup", big.sup ? convert(big.sup) : "") +
          el("e", list(items.slice(i + 1, end))),
      );
      i = end - 1;
      continue;
    }
    const next = items[i + 1];
    if (next && isPrescript(n)) {
      const [, a, b] = n.children;
      const sup = n.tag === "msup" ? a : b;
      const sub = n.tag === "msup" ? undefined : a;
      out += el(
        "sPre",
        el("sub", sub ? convert(sub) : "") +
          el("sup", sup ? convert(sup) : "") +
          el("e", convert(next)),
      );
      i++;
      continue;
    }
    out += convert(n);
  }
  return out;
}

/** `{}^{235}_{92}U`: scripts on nothing belong to what comes after them. */
const isPrescript = (n: XmlNode) =>
  ["msub", "msup", "msubsup"].includes(n.tag) && textOf(n.children[0]) === "";

/** `\left( … \right)`: a row whose first and last children are fences. */
function fenced(n: XmlNode): string | null {
  const kids = n.children.filter(visible);
  const first = kids[0];
  const last = kids.at(-1);
  // `cases`: one brace, then the table.
  if (
    kids.length === 2 &&
    first?.tag === "mo" &&
    first.attrs.fence === "true" &&
    last?.tag === "mtable"
  )
    return el(
      "d",
      el("dPr", val("begChr", operator(first).trim()) + val("endChr", "")) +
        el("e", table(last)),
    );
  if (
    kids.length < 2 ||
    first?.tag !== "mo" ||
    last?.tag !== "mo" ||
    first.attrs.fence !== "true" ||
    last.attrs.fence !== "true"
  )
    return null;
  return el(
    "d",
    el(
      "dPr",
      val("begChr", operator(first).trim()) +
        val("endChr", operator(last).trim()),
    ) + el("e", list(kids.slice(1, -1))),
  );
}

function table(n: XmlNode): string {
  const rows = n.children.filter((r) => r.tag === "mtr");
  const columns = Math.max(1, ...rows.map((r) => r.children.length));
  // KaTeX: "right left" in aligned, "left left" in cases, else centered.
  const aligns = (n.attrs.columnalign ?? "").split(/\s+/);
  const props = Array.from({ length: columns }, (_, i) => {
    const a = aligns[i] ?? aligns.at(-1);
    return el(
      "mc",
      el(
        "mcPr",
        val("count", "1") +
          val("mcJc", a === "left" || a === "right" ? a : "center"),
      ),
    );
  }).join("");
  return el(
    "m",
    el("mPr", el("mcs", props)) +
      rows
        .map((r) =>
          el(
            "mr",
            Array.from({ length: columns }, (_, i) => {
              const cell = r.children[i];
              return el("e", cell ? list(cell.children) : "");
            }).join(""),
          ),
        )
        .join(""),
  );
}

/**
 * KaTeX writes the "í" of `\text{lít}` as an accent over a dotless "ı".
 * In words that is a letter, not mathematics: put it back together.
 */
function accentedLetter(n: XmlNode): string | null {
  const node = unwrap(n);
  if (node.tag === "mtext") return textOf(node);
  const [base, top] = node.children;
  if (node.tag !== "mover" || !base || !isOperator(top)) return null;
  const accent = ACCENTS[operator(top as XmlNode).trim()];
  const letter = accentedLetter(base);
  if (!accent || !letter) return null;
  const dotted = letter.replace("ı", "i").replace("ȷ", "j");
  return (dotted + accent).normalize("NFC");
}

function over(n: XmlNode): string {
  const [base, top] = n.children;
  if (!base || !top) return list(n.children);
  const letter = accentedLetter(n);
  if (letter) return run(letter, undefined, true);
  const inner = convert(base);
  const mark = operator(top).trim();
  if (mark === "‾" || mark === "¯")
    return el("bar", el("barPr", val("pos", "top")) + el("e", inner));
  const wide = /^[⏞⏜]$/.test(mark) || (mark === "→" && textOf(base).length > 1);
  if (wide)
    return el(
      "groupChr",
      el(
        "groupChrPr",
        val("chr", mark) + val("pos", "top") + val("vertJc", "bot"),
      ) + el("e", inner),
    );
  const accent = isOperator(top) ? ACCENTS[mark] : undefined;
  if (accent)
    return el("acc", el("accPr", val("chr", accent)) + el("e", inner));
  return el("limUpp", el("e", inner) + el("lim", convert(top)));
}

function under(n: XmlNode): string {
  const [base, below] = n.children;
  if (!base || !below) return list(n.children);
  const mark = operator(below).trim();
  if (mark === "‾" || mark === "_")
    return el("bar", el("barPr", val("pos", "bot")) + el("e", convert(base)));
  if (/^[⏟⏝]$/.test(mark))
    return el(
      "groupChr",
      el("groupChrPr", val("chr", mark)) + el("e", convert(base)),
    );
  return el("limLow", el("e", convert(base)) + el("lim", convert(below)));
}

function space(width: string | undefined): string {
  const em = Number.parseFloat(width ?? "0");
  if (!(em > 0.1)) return "";
  return run(em >= 1 ? "\u2003".repeat(Math.min(4, Math.round(em))) : "\u2009");
}

const VARIANTS: Record<string, Style> = {
  normal: "p",
  bold: "b",
  "bold-italic": "bi",
  italic: "i",
};

function convert(n: XmlNode): string {
  const kid = (i: number) => {
    const c = n.children[i];
    return c ? convert(c) : "";
  };
  switch (n.tag) {
    case "annotation":
    case "annotation-xml":
    case "mphantom":
      return "";
    case "mi": {
      const text = textOf(n);
      const style = VARIANTS[n.attrs.mathvariant ?? ""];
      // "sin", "cos" and units are upright; single letters are variables.
      return run(text, style ?? ([...text].length > 1 ? "p" : undefined));
    }
    case "mn":
      return run(textOf(n), VARIANTS[n.attrs.mathvariant ?? ""] ?? "p");
    case "mo":
      return run(operator(n), "p");
    case "mtext":
      return run(textOf(n), undefined, true);
    case "mspace":
      return space(n.attrs.width);
    case "mfrac":
      return el(
        "f",
        (n.attrs.linethickness?.startsWith("0")
          ? el("fPr", val("type", "noBar"))
          : "") +
          el("num", kid(0)) +
          el("den", kid(1)),
      );
    case "msqrt":
      return el(
        "rad",
        el("radPr", val("degHide", "1")) +
          el("deg", "") +
          el("e", list(n.children)),
      );
    case "mroot":
      return el("rad", el("deg", kid(1)) + el("e", kid(0)));
    case "msup":
      return el("sSup", el("e", kid(0)) + el("sup", kid(1)));
    case "msub":
      // "lim" and "max" carry their condition underneath.
      if (/^(?:lim|max|min)\u2061?$/.test(textOf(n.children[0])))
        return el("limLow", el("e", kid(0)) + el("lim", kid(1)));
      return el("sSub", el("e", kid(0)) + el("sub", kid(1)));
    case "msubsup":
      return el(
        "sSubSup",
        el("e", kid(0)) + el("sub", kid(1)) + el("sup", kid(2)),
      );
    case "mover":
      return over(n);
    case "munder":
      return under(n);
    case "munderover":
      return el(
        "limUpp",
        el("e", el("limLow", el("e", kid(0)) + el("lim", kid(1)))) +
          el("lim", kid(2)),
      );
    case "mtable":
      return table(n);
    case "menclose":
      return n.attrs.notation === "box"
        ? el("borderBox", el("e", list(n.children)))
        : list(n.children);
    case "mrow":
      return fenced(n) ?? list(n.children);
    default:
      return list(n.children);
  }
}

/** A `<math>` element as `<m:oMath>`; null when it is not one or is empty. */
export function mathmlToOmml(mathml: string): string | null {
  const root = parseXml(mathml);
  if (root?.tag !== "math") return null;
  const inner = list(root.children);
  return inner ? `<m:oMath>${inner}</m:oMath>` : null;
}

/** The `<math>` element inside KaTeX's HTML, or null for a KaTeX error. */
export function mathmlOf(katexHtml: string): string | null {
  return /<math[\s>][\s\S]*?<\/math>/.exec(katexHtml)?.[0] ?? null;
}
