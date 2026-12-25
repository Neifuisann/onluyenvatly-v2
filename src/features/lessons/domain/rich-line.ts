import type { Rich } from "./tidy.ts";

/**
 * Builds the lines of a Word document. Word splits what a reader sees as one
 * formula ("v₀²", or "10⁻" + "¹") over several pieces; they are joined here,
 * because `$…$` right after `$…$` would read as a displayed formula.
 */
export class RichLines {
  readonly lines: { text: string; marks: number[] }[] = [];
  #text = "";
  #marks: number[] = [];
  /** The line ends with a formula added here; `kind` when it's a script. */
  #open: { kind: "^" | "_" | null } | null = null;

  text(text: string, marks = 0) {
    if (!text) return;
    this.#open = null;
    this.#push(text, marks);
  }

  /** LaTeX without its `$`. */
  math(latex: string, marks = 0) {
    if (latex) this.#formula(latex, marks, null);
  }

  /** Raised or lowered text; false when it is not plain characters. */
  script(kind: "^" | "_", raw: string, marks = 0) {
    const text = raw.replace(/\s+/g, "").replace(/[–−]/g, "-");
    if (!text) return;
    if (/^[o°∘]$/.test(text) && kind === "^") {
      this.text("°", marks);
      return;
    }
    if (!/^[\p{L}\d+\-,.*/()=]+$/u.test(text)) {
      this.text(raw, marks);
      return;
    }
    const plain = /[^ -~]/.test(text) ? `\\text{${text}}` : text;
    if (this.#open?.kind === kind) {
      // One script in two runs: "10⁻" then "¹".
      this.#text = this.#text.slice(0, -2);
      this.#marks.length -= 2;
      this.#push(`${plain}}$`, marks);
      return;
    }
    // The letter in front belongs to the formula: v₀, not "v" and "₀".
    const letter =
      kind === "_" && !this.#open
        ? /(?:^|[^\p{L}\d$\\])(\p{L})$/u.exec(this.#text)?.[1]
        : undefined;
    if (letter && /[a-zA-Z]/.test(letter)) {
      this.#text = this.#text.slice(0, -1);
      this.#marks.length -= 1;
      this.#formula(`${letter}_{${plain}}`, marks, kind);
      return;
    }
    this.#formula(`${kind}{${plain}}`, marks, kind);
  }

  break() {
    this.lines.push({ text: this.#text, marks: this.#marks });
    this.#text = "";
    this.#marks = [];
    this.#open = null;
  }

  /** Ends the line only if it says something. */
  breakIfAny() {
    if (this.#text.trim()) this.break();
  }

  done(): Rich[] {
    this.breakIfAny();
    return this.lines;
  }

  #push(text: string, marks: number) {
    this.#text += text;
    for (let i = 0; i < text.length; i++) this.#marks.push(marks);
  }

  #formula(latex: string, marks: number, kind: "^" | "_" | null) {
    if (this.#open) {
      this.#text = this.#text.slice(0, -1);
      this.#marks.length -= 1;
      const apart = /\\[a-zA-Z]+$/.test(this.#text) && /^[a-zA-Z]/.test(latex);
      this.#push(`${apart ? " " : ""}${latex}$`, marks);
    } else this.#push(`$${latex}$`, marks);
    this.#open = { kind };
  }
}

/**
 * Word's "Symbol" font keeps Greek letters at private code points; older
 * papers write ω, λ and Δ that way.
 */
const SYMBOL: Record<string, string> = {
  a: "α",
  b: "β",
  g: "γ",
  d: "δ",
  e: "ε",
  z: "ζ",
  h: "η",
  q: "θ",
  i: "ι",
  k: "κ",
  l: "λ",
  m: "μ",
  n: "ν",
  x: "ξ",
  p: "π",
  r: "ρ",
  s: "σ",
  t: "τ",
  u: "υ",
  f: "φ",
  j: "ϕ",
  c: "χ",
  y: "ψ",
  w: "ω",
  G: "Γ",
  D: "Δ",
  Q: "Θ",
  L: "Λ",
  X: "Ξ",
  P: "Π",
  S: "Σ",
  F: "Φ",
  Y: "Ψ",
  W: "Ω",
  "\u00a2": "′",
  "\u00a3": "≤",
  "\u00a5": "∞",
  "\u00ab": "↔",
  "\u00ac": "←",
  "\u00ad": "↑",
  "\u00ae": "→",
  "\u00af": "↓",
  "\u00b0": "°",
  "\u00b1": "±",
  "\u00b3": "≥",
  "\u00b4": "×",
  "\u00b5": "∝",
  "\u00b7": "•",
  "\u00b8": "÷",
  "\u00b9": "≠",
  "\u00ba": "≡",
  "\u00bb": "≈",
  "\u00bc": "…",
  "\u00d0": "∠",
  "\u00d6": "√",
  "\u00d7": "⋅",
  "\u00db": "⇔",
  "\u00de": "⇒",
  "\u00e5": "∑",
  "\u00f2": "∫",
  "^": "⊥",
  "-": "−",
};

/** `font` is the run's font; private code points are Symbol's in any case. */
export function fromSymbolFont(text: string, font = ""): string {
  const all = /^symbol$/i.test(font);
  return text.replace(/[\s\S]/g, (c) => {
    const code = c.charCodeAt(0);
    const inner =
      code >= 0xf020 && code <= 0xf0ff
        ? String.fromCharCode(code - 0xf000)
        : all
          ? c
          : null;
    return inner === null ? c : (SYMBOL[inner] ?? inner);
  });
}
