/**
 * Office Math (OMML) → LaTeX, so equations typed in Word stay editable
 * formulas on the site. The opposite of the mixer's `omml.ts`. Reads both a
 * .docx and what Word puts on the clipboard, where the same elements come
 * mixed with `<span>`s and text sits directly in `<m:r>`. Unknown elements
 * fall back to their children: styling may go, content never.
 */
import type { XmlNode } from "../../../lib/xml.ts";

const COMMANDS: Record<string, string> = {
  α: "alpha",
  β: "beta",
  γ: "gamma",
  δ: "delta",
  ε: "varepsilon",
  ϵ: "epsilon",
  ζ: "zeta",
  η: "eta",
  θ: "theta",
  ϑ: "vartheta",
  ι: "iota",
  κ: "kappa",
  λ: "lambda",
  μ: "mu",
  ν: "nu",
  ξ: "xi",
  π: "pi",
  ρ: "rho",
  σ: "sigma",
  τ: "tau",
  υ: "upsilon",
  φ: "varphi",
  ϕ: "phi",
  χ: "chi",
  ψ: "psi",
  ω: "omega",
  Γ: "Gamma",
  Δ: "Delta",
  "∆": "Delta",
  Θ: "Theta",
  Λ: "Lambda",
  Ξ: "Xi",
  Π: "Pi",
  Σ: "Sigma",
  Φ: "Phi",
  Ψ: "Psi",
  Ω: "Omega",
  "×": "times",
  "÷": "div",
  "⋅": "cdot",
  "·": "cdot",
  "∙": "cdot",
  "±": "pm",
  "∓": "mp",
  "≤": "le",
  "≥": "ge",
  "≠": "ne",
  "≈": "approx",
  "≃": "simeq",
  "≅": "cong",
  "≡": "equiv",
  "∼": "sim",
  "∝": "propto",
  "∞": "infty",
  "→": "to",
  "←": "leftarrow",
  "↔": "leftrightarrow",
  "⇒": "Rightarrow",
  "⇐": "Leftarrow",
  "⇔": "Leftrightarrow",
  "↑": "uparrow",
  "↓": "downarrow",
  "∈": "in",
  "∉": "notin",
  "⊂": "subset",
  "∪": "cup",
  "∩": "cap",
  "∀": "forall",
  "∃": "exists",
  "⊥": "perp",
  "∥": "parallel",
  "∠": "angle",
  "∂": "partial",
  "∇": "nabla",
  "…": "dots",
  "⋯": "cdots",
  ℓ: "ell",
  ℏ: "hbar",
  "°": "degree",
  "′": "prime",
  "∑": "sum",
  "∏": "prod",
  "∐": "coprod",
  "∫": "int",
  "∬": "iint",
  "∭": "iiint",
  "∮": "oint",
  "⋃": "bigcup",
  "⋂": "bigcap",
  "‖": "Vert",
};

const FUNCTIONS =
  /^(?:sin|cos|tan|cot|arcsin|arccos|arctan|sinh|cosh|tanh|ln|log|lg|lim|max|min|exp|det)$/;

const ACCENTS: Record<string, string> = {
  "\u0302": "hat",
  "\u0303": "tilde",
  "\u0304": "bar",
  "\u0305": "overline",
  "\u0307": "dot",
  "\u0308": "ddot",
  "\u030c": "check",
  "\u0306": "breve",
  "\u0301": "acute",
  "\u0300": "grave",
  "\u20d7": "vec",
  "→": "vec",
  "^": "hat",
  "~": "tilde",
  "¯": "bar",
};

const DELIMITERS: Record<string, string> = {
  "": ".",
  "{": "\\{",
  "}": "\\}",
  "‖": "\\Vert",
  "⟨": "\\langle",
  "⟩": "\\rangle",
  "〈": "\\langle",
  "〉": "\\rangle",
  "⌊": "\\lfloor",
  "⌋": "\\rfloor",
  "⌈": "\\lceil",
  "⌉": "\\rceil",
};

/** Joins pieces, keeping `\pi` and `r` apart. */
function join(parts: readonly string[]): string {
  let out = "";
  for (const p of parts) {
    if (/\\[a-zA-Z]+$/.test(out) && /^[a-zA-Z]/.test(p)) out += " ";
    out += p;
  }
  return out;
}

/** Text inside `\text{…}`. */
const escapeText = (s: string) =>
  s.replace(/[\\{}$&#^_%~]/g, (c) =>
    c === "\\" ? "\\textbackslash{}" : c === "^" || c === "~" ? " " : `\\${c}`,
  );

/** Characters of a formula: symbols become commands, words `\text`. */
export function mathText(raw: string, upright = false): string {
  const text = raw
    .replace(/[\u2061-\u2064\u200b]/g, "")
    // Word's italic letters are characters of their own (𝑣 → v).
    .replace(/[\u{1d400}-\u{1d7ff}ℎ]/gu, (c) => c.normalize("NFKC"));
  const parts: string[] = [];
  for (const m of text.matchAll(
    /\p{L}\p{M}*(?:[\p{L}\p{M}]|(?<=\p{L}) (?=\p{L}))*|[\s\S]/gu,
  )) {
    const s = m[0];
    if (s.length > 1 || /\p{L}/u.test(s)) {
      if (/[^ -~]/.test(s) && ![...s].every((c) => COMMANDS[c]))
        parts.push(`\\text{${escapeText(s)}}`);
      else if (FUNCTIONS.test(s)) parts.push(s === "lg" ? "\\lg" : `\\${s}`);
      else {
        const letters = join(
          [...s].map((c) => (COMMANDS[c] ? `\\${COMMANDS[c]}` : c)),
        );
        parts.push(
          upright && /^[a-z ]+$/i.test(s)
            ? `\\mathrm{${letters.replace(/ /g, "\\ ")}}`
            : letters,
        );
      }
    } else if (COMMANDS[s]) parts.push(`\\${COMMANDS[s]}`);
    else if (/[{}#%&_$]/.test(s)) parts.push(`\\${s}`);
    else if (s === "\\") parts.push("\\backslash");
    else if (s === "~" || s === "^")
      parts.push(s === "~" ? "\\sim" : "\\wedge");
    else if (s === "−" || s === "–") parts.push("-");
    else if (s === "∗") parts.push("*");
    else if (/[\u2002\u2003]/.test(s)) parts.push("\\quad ");
    else if (/\s/.test(s)) parts.push(parts.at(-1)?.endsWith(" ") ? "" : " ");
    else parts.push(s);
  }
  // A decimal comma, not a list: no space after it.
  return join(parts).replace(/(\d),(?=\d)/g, "$1{,}");
}

const name = (n: XmlNode) => n.tag.replace(/^m:/, "");
const kid = (n: XmlNode, tag: string) =>
  n.children.find((c) => c.tag === `m:${tag}`);
const kids = (n: XmlNode, tag: string) =>
  n.children.filter((c) => c.tag === `m:${tag}`);

/** `<m:chr m:val="→"/>` inside a properties element; undefined if absent. */
function prop(n: XmlNode, props: string, tag: string): string | undefined {
  const p = kid(n, props);
  const found = p && kid(p, tag);
  return found && (found.attrs["m:val"] ?? "");
}
const isOn = (v: string | undefined) =>
  v !== undefined && !/^(?:0|off|false)$/.test(v);

/** Clipboard markup is indented; those line breaks are not content. */
function deepText(n: XmlNode): string {
  if (/^(?:m:rPr|w:rPr|m:ctrlPr)$/.test(n.tag)) return "";
  const own =
    n.tag === "m:t" || n.tag === "w:t"
      ? n.text
      : n.text.replace(/\s*\n\s*/g, "");
  return own + n.children.map(deepText).join("");
}

function run(n: XmlNode): string {
  const text = deepText(n);
  if (!text) return "";
  if (isOn(prop(n, "rPr", "nor"))) {
    // Numbers and signs need no \text; words keep their spaces.
    if (/^[\d\s.,+\-−=()/]+$/.test(text)) return mathText(text);
    return `\\text{${escapeText(text)}}`;
  }
  const style = prop(n, "rPr", "sty");
  const latex = mathText(text, style === "p");
  return style === "b" || style === "bi" ? `\\mathbf{${latex.trim()}}` : latex;
}

const group = (n: XmlNode | undefined) => `{${n ? list(n).trim() : ""}}`;

/** What a script hangs on: a single symbol needs no braces. */
function base(n: XmlNode | undefined): string {
  const s = n ? list(n).trim() : "";
  return /^(?:[^\\\s{}]|\\[a-zA-Z]+|\\(?:vec|bar|hat|dot|mathrm|text|mathbf)\{[^{}]*\})$/u.test(
    s,
  )
    ? s
    : `{${s}}`;
}

const list = (n: XmlNode): string => join(n.children.map(convert));

/** `left` and `right` characters around `inner`. */
function fence(begin: string, end: string, inner: string): string {
  const l = DELIMITERS[begin] ?? begin;
  const r = DELIMITERS[end] ?? end;
  const tall = /\\(?:d?frac|sqrt|sum|int|begin|over|prod)/.test(inner);
  if (!tall && begin && end) return join([l, inner, r]);
  return `${join([`\\left${l}`, inner])}\\right${r}`;
}

function rows(n: XmlNode): string {
  const r =
    name(n) === "eqArr"
      ? kids(n, "e").map((e) => list(e).trim())
      : kids(n, "mr").map((row) =>
          kids(row, "e")
            .map((e) => list(e).trim())
            .join(" & "),
        );
  return r.join(" \\\\ ");
}

function delimited(n: XmlNode): string {
  const begin = prop(n, "dPr", "begChr") ?? "(";
  const end = prop(n, "dPr", "endChr") ?? ")";
  const parts = kids(n, "e");
  const only = parts.length === 1 ? parts[0] : undefined;
  const inside = only?.children.filter((c) => c.tag !== "m:ctrlPr") ?? [];
  const table = inside.length === 1 ? inside[0] : undefined;
  if (table && /^m:(?:m|eqArr)$/.test(table.tag)) {
    // Word lines an array up at "&"; `cases` does it with a column.
    const env =
      begin === "{" && end === ""
        ? "cases"
        : { "()": "pmatrix", "[]": "bmatrix", "||": "vmatrix" }[begin + end];
    if (env) return `\\begin{${env}} ${rows(table)} \\end{${env}}`;
  }
  const sep = prop(n, "dPr", "sepChr") ?? "|";
  return fence(
    begin,
    end,
    parts.map((e) => list(e).trim()).join(DELIMITERS[sep] ?? sep),
  );
}

function convert(n: XmlNode): string {
  switch (name(n)) {
    case "r":
      return run(n);
    case "sSup": {
      const sup = group(kid(n, "sup"));
      // 30°: Word writes it as a superscript ring or letter.
      if (/^\{(?:\\circ|∘|°|\\degree|o)\}$/.test(sup))
        return `${base(kid(n, "e"))}^{\\circ}`;
      return `${base(kid(n, "e"))}^${sup}`;
    }
    case "sSub":
      return `${base(kid(n, "e"))}_${group(kid(n, "sub"))}`;
    case "sSubSup":
      return `${base(kid(n, "e"))}_${group(kid(n, "sub"))}^${group(kid(n, "sup"))}`;
    case "sPre":
      return `{}_${group(kid(n, "sub"))}^${group(kid(n, "sup"))}${base(kid(n, "e"))}`;
    case "f": {
      const type = prop(n, "fPr", "type");
      const a = group(kid(n, "num"));
      const b = group(kid(n, "den"));
      if (type === "lin" || type === "skw") return `${a}/${b}`;
      return type === "noBar"
        ? `\\genfrac{}{}{0pt}{}${a}${b}`
        : `\\frac${a}${b}`;
    }
    case "rad": {
      const deg = kid(n, "deg");
      const index = deg ? list(deg).trim() : "";
      return `\\sqrt${index && !isOn(prop(n, "radPr", "degHide")) ? `[${index}]` : ""}${group(kid(n, "e"))}`;
    }
    case "d":
      return delimited(n);
    case "nary": {
      const chr = prop(n, "naryPr", "chr") ?? "∫";
      const sub = group(kid(n, "sub"));
      const sup = group(kid(n, "sup"));
      const e = kid(n, "e");
      return join([
        COMMANDS[chr] ? `\\${COMMANDS[chr]}` : chr,
        sub === "{}" ? "" : `_${sub}`,
        sup === "{}" ? "" : `^${sup}`,
        e ? ` ${list(e).trim()}` : "",
      ]);
    }
    case "func": {
      const fn = kid(n, "fName");
      const e = kid(n, "e");
      return `${join([fn ? list(fn).trim() : "", e ? ` ${list(e).trim()}` : ""])}`;
    }
    case "acc": {
      const chr = prop(n, "accPr", "chr") ?? "\u0302";
      const e = kid(n, "e");
      const inner = e ? list(e).trim() : "";
      const wide = inner.replace(/\\[a-zA-Z]+/g, "x").length > 1;
      const cmd = ACCENTS[chr] ?? "hat";
      const stretched =
        { vec: "overrightarrow", hat: "widehat", bar: "overline" }[cmd] ?? cmd;
      return `\\${wide ? stretched : cmd}{${inner}}`;
    }
    case "bar":
      return `\\${prop(n, "barPr", "pos") === "top" ? "overline" : "underline"}${group(kid(n, "e"))}`;
    case "groupChr": {
      const chr = prop(n, "groupChrPr", "chr") ?? "⏟";
      const inner = group(kid(n, "e"));
      if (chr === "→") return `\\overrightarrow${inner}`;
      return prop(n, "groupChrPr", "pos") === "top"
        ? `\\overbrace${inner}`
        : `\\underbrace${inner}`;
    }
    case "limLow": {
      const e = kid(n, "e");
      const b = e ? list(e).trim() : "";
      const lim = group(kid(n, "lim"));
      return /^\\(?:lim|max|min)$/.test(b)
        ? `${b}_${lim}`
        : `\\underset${lim}{${b}}`;
    }
    case "limUpp":
      return `\\overset${group(kid(n, "lim"))}${group(kid(n, "e"))}`;
    case "m":
      return `\\begin{matrix} ${rows(n)} \\end{matrix}`;
    case "eqArr":
      return `\\begin{aligned} ${rows(n)} \\end{aligned}`;
    case "borderBox":
      return `\\boxed${group(kid(n, "e"))}`;
    case "phant":
      return prop(n, "phantPr", "show") === "0"
        ? ""
        : list(kid(n, "e") ?? { ...n, children: [] });
    default:
      return /Pr$/.test(n.tag) ? "" : list(n);
  }
}

/** An `<m:oMath>` element as LaTeX without `$`; empty when it says nothing. */
export const ommlToLatex = (math: XmlNode): string =>
  list(math).replace(/ {2,}/g, " ").trim();
