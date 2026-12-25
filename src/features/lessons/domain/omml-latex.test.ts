import katex from "katex";
import { describe, expect, it } from "vitest";
import { parseXml } from "../../../lib/xml.ts";
import { mathmlOf, mathmlToOmml } from "../../mixer/domain/omml.ts";
import { ommlToLatex } from "./omml-latex.ts";

const read = (inner: string) => {
  const node = parseXml(`<m:oMath>${inner}</m:oMath>`);
  if (!node) throw new Error("no math");
  return ommlToLatex(node);
};
const mathml = (tex: string) => {
  const m = mathmlOf(katex.renderToString(tex, { throwOnError: true }));
  if (!m) throw new Error(`KaTeX refused ${tex}`);
  return m;
};
/** What a reader sees, without the markup around it. */
const seen = (tex: string) =>
  mathml(tex)
    .replace(/<annotation[\s\S]*?<\/annotation>/, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[\s\u2009\u2061\u200b]/g, "");
const r = (t: string) => `<m:r><m:t>${t}</m:t></m:r>`;

describe("ommlToLatex", () => {
  it.each([
    "T=2\\pi\\sqrt{\\frac{m}{k}}",
    "x=A\\cos(\\omega t+\\varphi)",
    "v^2-v_0^2=2as",
    "\\vec{F}=m\\vec{a}",
    "\\Delta\\Phi=B S\\cos\\alpha",
    "{}^{235}_{92}\\text{U}+{}^1_0 n\\to{}^{140}_{54}\\text{Xe}",
    "Q=mc\\left(\\frac{t_2}{t_1}-1\\right)",
    "\\begin{cases}x+y=1\\\\x-y=2\\end{cases}",
    "\\sum_{i=1}^{n} F_i=0",
    "\\int_0^T i\\,dt",
    "\\overline{v}=\\sqrt[3]{x}",
    "0{,}63\\ \\text{gia tốc}",
    "\\lim_{x\\to 0}\\frac{\\sin x}{x}",
    "a\\le b\\ne c\\approx 3\\cdot 10^{-19}",
  ])("comes back from Word: %s", (tex) => {
    const omml = mathmlToOmml(mathml(tex));
    const node = omml ? parseXml(omml) : null;
    if (!node) throw new Error("not converted");
    expect(seen(ommlToLatex(node))).toBe(seen(tex));
  });

  it("writes what a teacher would type", () => {
    const frac = `<m:f><m:num>${r("𝑚")}</m:num><m:den>${r("𝑘")}</m:den></m:f>`;
    expect(
      read(
        `${r("T=2π")}<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${frac}</m:e></m:rad>`,
      ),
    ).toBe("T=2\\pi\\sqrt{\\frac{m}{k}}");
    expect(
      read(
        `<m:sSub><m:e>${r("v")}</m:e><m:sub>${r("0")}</m:sub></m:sSub>${r("=0,5")}<m:r><m:rPr><m:sty m:val="p"/></m:rPr><m:t>cm</m:t></m:r>`,
      ),
    ).toBe("v_{0}=0{,}5\\mathrm{cm}");
    expect(read(`<m:d><m:e>${r("a")}</m:e></m:d>`)).toBe("(a)");
  });

  it("reads the clipboard's sloppier markup", () => {
    expect(
      read(
        `<m:sSup><m:sSupPr><span style='font-family:"Cambria Math",serif'><m:ctrlPr></m:ctrlPr></span></m:sSupPr><m:e><i><span lang=VI><m:r>v</m:r></span></i></m:e><m:sup><i><span><m:r>2</m:r></span></i></m:sup></m:sSup>`,
      ),
    ).toBe("v^{2}");
  });

  it("keeps the content of what it doesn't know, and escapes text", () => {
    expect(read(`<m:new><m:e>${r("x")}</m:e></m:new>`)).toBe("x");
    const tex = read(
      `<m:r><m:rPr><m:nor/></m:rPr><m:t>50% {a} \\ $</m:t></m:r>${r("#&amp;%_{")}`,
    );
    expect(() =>
      katex.renderToString(tex, { throwOnError: true }),
    ).not.toThrow();
  });
});

describe("ommlToLatex: the rest of Word's equation menu", () => {
  const e = (inner: string) => `<m:e>${inner}</m:e>`;
  const val = (props: string, tag: string, v: string) =>
    `<m:${props}><m:${tag} m:val="${v}"/></m:${props}>`;
  const table = (cells: string[][]) =>
    `<m:m>${cells.map((row) => `<m:mr>${row.map((c) => e(r(c))).join("")}</m:mr>`).join("")}</m:m>`;

  it.each([
    [
      "a slanted fraction",
      `<m:f>${val("fPr", "type", "lin")}<m:num>${r("a")}</m:num><m:den>${r("b")}</m:den></m:f>`,
      "{a}/{b}",
    ],
    [
      "a fraction without its bar",
      `<m:f>${val("fPr", "type", "noBar")}<m:num>${r("n")}</m:num><m:den>${r("k")}</m:den></m:f>`,
      "\\genfrac{}{}{0pt}{}{n}{k}",
    ],
    [
      "degrees written as a raised ring",
      `<m:sSup>${e(r("30"))}<m:sup>${r("∘")}</m:sup></m:sSup>`,
      "{30}^{\\circ}",
    ],
    [
      "a line under",
      `<m:bar>${val("barPr", "pos", "bot")}${e(r("x"))}</m:bar>`,
      "\\underline{x}",
    ],
    [
      "an arrow over two letters",
      `<m:groupChr>${val("groupChrPr", "chr", "→")}${e(r("AB"))}</m:groupChr>`,
      "\\overrightarrow{AB}",
    ],
    [
      "a brace under",
      `<m:groupChr>${e(r("x"))}</m:groupChr>`,
      "\\underbrace{x}",
    ],
    [
      "a brace over",
      `<m:groupChr><m:groupChrPr><m:chr m:val="⏞"/><m:pos m:val="top"/></m:groupChrPr>${e(r("x"))}</m:groupChr>`,
      "\\overbrace{x}",
    ],
    [
      "words under a symbol",
      `<m:limLow>${e(r("F"))}<m:lim>${r("n")}</m:lim></m:limLow>`,
      "\\underset{n}{F}",
    ],
    [
      "words over a symbol",
      `<m:limUpp>${e(r("F"))}<m:lim>${r("n")}</m:lim></m:limUpp>`,
      "\\overset{n}{F}",
    ],
    [
      "a bare matrix",
      table([
        ["a", "b"],
        ["c", "d"],
      ]),
      "\\begin{matrix} a & b \\\\ c & d \\end{matrix}",
    ],
    [
      "a matrix in square brackets",
      `<m:d><m:dPr><m:begChr m:val="["/><m:endChr m:val="]"/></m:dPr>${e(table([["a"], ["b"]]))}</m:d>`,
      "\\begin{bmatrix} a \\\\ b \\end{bmatrix}",
    ],
    [
      "aligned lines",
      `<m:eqArr>${e(r("a"))}${e(r("b"))}</m:eqArr>`,
      "\\begin{aligned} a \\\\ b \\end{aligned}",
    ],
    ["a box", `<m:borderBox>${e(r("x"))}</m:borderBox>`, "\\boxed{x}"],
    [
      "nothing for hidden content",
      `${r("a")}<m:phant>${val("phantPr", "show", "0")}${e(r("x"))}</m:phant>`,
      "a",
    ],
    ["bold", `<m:r>${val("rPr", "sty", "b")}<m:t>F</m:t></m:r>`, "\\mathbf{F}"],
    ["signs LaTeX reserves", r("5%−3∗2"), "5\\%-3*2"],
  ])("%s", (_, omml, tex) => {
    expect(read(omml)).toBe(tex);
    expect(() => mathml(tex)).not.toThrow();
  });
});
