import katex from "katex";
import { describe, expect, it } from "vitest";
import { parseXml } from "../../../lib/xml.ts";
import { mathmlOf, mathmlToOmml } from "./omml";

const omml = (tex: string) => {
  const mathml = mathmlOf(
    katex.renderToString(tex, { throwOnError: false, strict: "ignore" }),
  );
  return mathml ? mathmlToOmml(mathml) : null;
};
/** Structure only: run properties and fonts removed. */
const shape = (tex: string) =>
  (omml(tex) ?? "")
    .replace(/<w:rPr>.*?<\/w:rPr>/g, "")
    .replace(/<m:rPr>.*?<\/m:rPr>/g, "")
    .replace(/<m:r><m:t xml:space="preserve">(.*?)<\/m:t><\/m:r>/g, "[$1]")
    .replace(/m:/g, "");

describe("mathmlToOmml", () => {
  it("keeps Vietnamese words in a formula as ordinary letters", () => {
    const words = "khối lượng, lít, tốc độ, từ, vận tốc cực đại, ngã";
    const text = [
      ...(omml(`\\text{${words}}`) ?? "").matchAll(/<m:t [^>]*>(.*?)<\/m:t>/g),
    ]
      .map((m) => m[1])
      .join("");
    expect(text.replace(/\u00a0/g, " ")).toBe(words);
    expect(omml("\\text{lít}")).not.toContain("m:acc");
  });

  it.each([
    ["\\frac{F}{m}", "<f><num>[F]</num><den>[m]</den></f>"],
    ["v_0^2", "<sSubSup><e>[v]</e><sub>[0]</sub><sup>[2]</sup></sSubSup>"],
    ["\\vec{F}", '<acc><accPr><chr val="⃗"/></accPr><e>[F]</e></acc>'],
    ["\\overline{v}", '<bar><barPr><pos val="top"/></barPr><e>[v]</e></bar>'],
    [
      "\\sqrt{x}",
      '<rad><radPr><degHide val="1"/></radPr><deg></deg><e>[x]</e></rad>',
    ],
    ["\\sqrt[3]{x}", "<rad><deg>[3]</deg><e>[x]</e></rad>"],
    [
      "\\left(x\\right)",
      '<d><dPr><begChr val="("/><endChr val=")"/></dPr><e>[x]</e></d>',
    ],
    [
      "{}^{235}_{92}\\mathrm{U}",
      "<sPre><sub>[92]</sub><sup>[235]</sup><e>[U]</e></sPre>",
    ],
    [
      "\\sum_{i} m = 5",
      '<nary><naryPr><chr val="∑"/><limLoc val="undOvr"/><supHide val="1"/></naryPr><sub>[i]</sub><sup></sup><e>[m]</e></nary>[=][5]',
    ],
  ])("converts %s", (tex, expected) => {
    expect(shape(tex)).toBe(`<oMath>${expected}</oMath>`);
  });

  it("writes cases as one brace around a matrix", () => {
    const out = shape("\\begin{cases}x=1\\\\y=2\\end{cases}");
    expect(out).toContain('<begChr val="{"/><endChr val=""/>');
    expect(out.match(/<mr>/g)).toHaveLength(2);
  });

  it("keeps units upright and variables italic", () => {
    expect(omml("\\text{m/s}")).toContain("<m:nor/>");
    expect(omml("\\sin x")).toContain('<m:sty m:val="p"/>');
    expect(omml("x")).not.toContain("m:sty");
  });

  it("drops the TeX source and escapes text", () => {
    const out = omml("a < b") ?? "";
    expect(out).toContain("&lt;");
    expect(out).not.toContain("a &lt; b");
    expect(parseXml(out)?.tag).toBe("m:oMath");
  });

  it("gives up on a formula KaTeX refuses, so its source is printed", () => {
    expect(omml("\\frac{1}{")).toBeNull();
  });
});
