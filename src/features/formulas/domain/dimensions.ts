import type { Formula } from "./types";

/**
 * Dimensional analysis of the formula data, for its tests only (no page
 * imports it). It reads the small part of TeX the entries use, gives each
 * symbol the dimension of its printed unit, and fails on a letter that is not
 * in the entry's symbol list, on a sum of unlike quantities and on an `=`
 * whose sides differ.
 */

/** Exponents of the SI base units; absent means 0. */
export type Dimension = Record<string, number>;

const BASE = ["kg", "m", "s", "A", "K", "mol"];

/** Derived units, in terms of units above them. */
const DERIVED: Record<string, string> = {
  rad: "",
  Hz: "s⁻¹",
  Bq: "s⁻¹",
  N: "kg·m/s²",
  Pa: "N/m²",
  J: "N·m",
  W: "J/s",
  C: "A·s",
  V: "J/C",
  Ω: "V/A",
  F: "C/V",
  T: "N/(A·m)",
  Wb: "T·m²",
  H: "Wb/A",
};

/** Printed as words; `đơn vị của A` stands for any one quantity. */
const WORDS: Record<string, Dimension> = {
  "không đơn vị": {},
  "độ hoặc rad": {},
  "đơn vị của A": { "?": 1 },
  "°C": { K: 1 },
};

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

const clean = (d: Dimension): Dimension =>
  Object.fromEntries(Object.entries(d).filter(([, n]) => Math.abs(n) > 1e-9));

const times = (a: Dimension, b: Dimension, power = 1): Dimension => {
  const out = { ...a };
  for (const [unit, n] of Object.entries(b))
    out[unit] = (out[unit] ?? 0) + n * power;
  return clean(out);
};

const raise = (d: Dimension, power: number): Dimension => times({}, d, power);

export const sameDimension = (a: Dimension, b: Dimension) =>
  Object.keys(times(a, b, -1)).length === 0;

export const showDimension = (d: Dimension) =>
  Object.entries(d)
    .map(([unit, n]) => (n === 1 ? unit : `${unit}^${n}`))
    .join("·") || "1";

/** "J/(kg·K)" → { m: 2, s: -2, K: -1 }. */
export function unitDimension(unit: string): Dimension {
  const words = WORDS[unit];
  if (words) return words;
  let out: Dimension = {};
  // Everything in a bracket after "/" is divided by.
  const flat = unit.replace(/\/\(([^)]+)\)/g, (_, inside: string) =>
    inside
      .split("·")
      .map((u) => `/${u}`)
      .join(""),
  );
  for (const [, sign, name = "", minus, digits] of flat.matchAll(
    /([·/]?)([\p{L}Ω]+)(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)/gu,
  )) {
    const n = digits
      ? Number([...digits].map((c) => SUPERSCRIPT.indexOf(c)).join(""))
      : 1;
    const power = (minus ? -n : n) * (sign === "/" ? -1 : 1);
    if (BASE.includes(name)) out = times(out, { [name]: power });
    else if (name in DERIVED)
      out = times(out, unitDimension(DERIVED[name] ?? ""), power);
    else throw new Error(`Unknown unit "${name}" in "${unit}"`);
  }
  return out;
}

const FUNCTIONS = ["\\cos", "\\sin", "\\ln"];
const ENDS = ["+", "-", "=", ")", "}", "\\right", "\\pm"];

class Reader {
  private at = 0;
  constructor(
    private readonly tex: string,
    private readonly symbols: readonly (readonly [string, Dimension])[],
  ) {}

  private skip() {
    while (/^(\s|\\,)/.test(this.tex.slice(this.at)))
      this.at += this.tex[this.at] === "\\" ? 2 : 1;
  }

  private take(token: string): boolean {
    this.skip();
    if (!this.tex.startsWith(token, this.at)) return false;
    this.at += token.length;
    return true;
  }

  private need(token: string) {
    if (!this.take(token)) this.fail(`expected "${token}"`);
  }

  private fail(why: string): never {
    throw new Error(`${why} at "${this.tex.slice(this.at)}" in ${this.tex}`);
  }

  private ended(): boolean {
    this.skip();
    return (
      this.at >= this.tex.length ||
      ENDS.some((e) => this.tex.startsWith(e, this.at))
    );
  }

  /** `a = b = c`: every side must agree. */
  equation() {
    const first = this.sum();
    while (this.take("=")) this.same(first, this.sum());
    this.skip();
    if (this.at < this.tex.length) this.fail("left over");
  }

  private same(a: Dimension, b: Dimension) {
    if (!sameDimension(a, b))
      this.fail(`${showDimension(a)} against ${showDimension(b)}`);
  }

  private sum(): Dimension {
    this.take("-");
    const first = this.product();
    while (this.take("+") || this.take("-") || this.take("\\pm"))
      this.same(first, this.product());
    return first;
  }

  private product(): Dimension {
    let out: Dimension = {};
    if (this.ended()) this.fail("missing factor");
    while (!this.ended()) {
      if (this.take("\\cdot")) continue;
      out = times(out, this.factor());
    }
    return out;
  }

  private factor(): Dimension {
    const base = this.atom();
    if (!this.take("^")) return base;
    const start = this.at;
    const digit = /^(\d)|^\{(\d+)\}/.exec(this.tex.slice(start));
    if (digit) {
      this.at += digit[0].length;
      return raise(base, Number(digit[1] ?? digit[2]));
    }
    // An exponent with letters: both it and its base are pure numbers.
    this.need("{");
    this.same({}, base);
    this.same({}, this.sum());
    this.need("}");
    return {};
  }

  private group(open: string, close: string): Dimension {
    this.need(open);
    const inside = this.sum();
    this.need(close);
    return inside;
  }

  private atom(): Dimension {
    this.skip();
    const rest = this.tex.slice(this.at);
    // The longest name wins: `\Delta t` before `t`, `v_0` before `v`.
    const hit = this.symbols.find(([name]) => rest.startsWith(name));
    if (hit) {
      this.at += hit[0].length;
      return hit[1];
    }
    const number = /^(\d+(\{,\}\d+)?(\\%)?|\\pi)/.exec(rest);
    if (number) {
      this.at += number[0].length;
      return {};
    }
    for (const name of FUNCTIONS)
      if (this.take(name)) {
        if (this.take("^")) this.at += 1;
        // Bracketed, or everything up to the end of the product.
        this.same(
          {},
          /^\s*(\(|\\left\()/.test(this.tex.slice(this.at))
            ? this.atom()
            : this.product(),
        );
        return {};
      }
    if (this.take("\\frac")) {
      const top = this.group("{", "}");
      return times(top, this.group("{", "}"), -1);
    }
    if (this.take("\\sqrt")) return raise(this.group("{", "}"), 0.5);
    if (rest.startsWith("(")) return this.group("(", ")");
    if (rest.startsWith("\\left(")) return this.group("\\left(", "\\right)");
    if (rest.startsWith("\\left|")) return this.group("\\left|", "\\right|");
    return this.fail("not in the symbol list");
  }
}

export const symbolNames = (tex: string) => tex.split(/,\s*/);

/** Throws when a line of the formula is not dimensionally right. */
export function checkDimensions(
  formula: Pick<Formula, "lines" | "symbols">,
): void {
  const symbols = formula.symbols
    .flatMap((s) =>
      symbolNames(s.tex).map((name) => [name, unitDimension(s.unit)] as const),
    )
    .sort((a, b) => b[0].length - a[0].length);
  for (const line of formula.lines) new Reader(line.tex, symbols).equation();
}
