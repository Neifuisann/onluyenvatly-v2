/**
 * `tailwind-merge` for the classes this app uses: of two classes that set the
 * same thing under the same variant, the later one wins. The library carries
 * every Tailwind utility (8 KB on each page); this has only our groups, and
 * `merge-classes.test.ts` compares it with the library on every pair of
 * classes in `src/`. A class it does not know is kept, and a new utility that
 * should conflict fails that test: add it to the table.
 */

/** Group, what belongs to it, and the other groups it also replaces. */
type Rule = readonly [group: string, match: RegExp, also?: string];

const SIDES = "t r b l";
const each = (prefix: string, sides = SIDES) =>
  sides
    .split(" ")
    .map((side) => prefix + side)
    .join(" ");

/** `p`, `px`, `pt`…: the wider one replaces the narrower ones. */
const spacing = (name: string, start: string): Rule[] => [
  [name, RegExp(`^-?${start}-`), `${name}x ${name}y ${each(name)}`],
  [`${name}x`, RegExp(`^-?${start}x-`), `${name}r ${name}l`],
  [`${name}y`, RegExp(`^-?${start}y-`), `${name}t ${name}b`],
  ...SIDES.split(" ").map(
    (side): Rule => [name + side, RegExp(`^-?${start}${side}-`)],
  ),
];

const LENGTH = "(\\d|\\[(length:|[\\d.]))";
const one = (names: string) => RegExp(`^(${names})$`);

/**
 * The first match counts, so sizes come before the colors that share a prefix.
 * A string is groups named after their own prefix: `w` is `w-…`.
 */
const RULES = (
  [
    [
      "display",
      one(
        "block|inline-block|inline|flex|inline-flex|table|table-(cell|row)|grid|inline-grid|contents|hidden",
      ),
    ],
    ["position", one("static|fixed|absolute|relative|sticky")],
    ["visibility", one("visible|invisible|collapse")],
    ["sr", one("(not-)?sr-only")],
    ["isolation", one("isolate")],
    ...spacing("p", "p"),
    ...spacing("m", "m"),
    "scroll-mt",
    ["inset", /^-?inset-(?![xy]-)/, "insetx insety top right bottom left"],
    ["insetx", /^-?inset-x-/, "right left"],
    ["insety", /^-?inset-y-/, "top bottom"],
    "top right bottom left",
    ["size", /^size-/, "w h"],
    "w h min-w min-h max-w max-h",
    "gap-x gap-y",
    ["gap", /^gap-/, "gap-x gap-y"],
    "space-x space-y",
    ["flex-dir", one("flex-(row|col)(-reverse)?")],
    ["flex-wrap", one("flex-(wrap|nowrap)")],
    ["flex", /^flex-/, "basis grow shrink"],
    "basis grow shrink order columns grid-cols col-start col row-start row justify-items justify-self justify items self",
    ["content", /^content-(?!\[)/],
    "overflow-x overflow-y",
    ["overflow", /^overflow-/, "overflow-x overflow-y"],
    "overscroll-x",
    ["overscroll", /^overscroll-/, "overscroll-x"],
    ["line-clamp", /^line-clamp-/, "display overflow"],
    "z",
    ["object", one("object-(contain|cover)")],
    "aspect",

    ["text-align", one("text-(left|center|right|start|end)")],
    ["text-wrap", one("text-(wrap|nowrap|balance|pretty)")],
    ["truncate", one("truncate|text-(ellipsis|clip)")],
    ["text-size", RegExp(`^text-(xs|sm|base|lg|\\d?xl|${LENGTH})`), "leading"],
    ["text-color", /^text-/],
    ["font-weight", /^font-(normal|medium|semibold|bold|extrabold|black)/],
    ["font-family", /^font-/],
    ["italic", one("(not-)?italic")],
    "leading tracking",
    ["underline", one("underline|line-through|no-underline")],
    "underline-offset",
    ["case", one("uppercase|lowercase|capitalize|normal-case")],
    "whitespace",
    ["break", one("break-(words|all)")],
    ["list-type", one("list-none")],
    "align",

    ["bg-size", /^bg-\[(length|size):/],
    ["bg-repeat", /^bg-(no-)?repeat/],
    ["bg-color", /^bg-/],
    "from",

    "rounded-t rounded-b rounded-r",
    ["rounded", /^rounded(-|$)/, "rounded-t rounded-b rounded-r"],
    ["border-collapse", one("border-(collapse|separate)")],
    "border-spacing",
    ["border-style", one("border-(dashed|dotted|none)")],
    ["border-w-y", RegExp(`^border-y(-${LENGTH}|$)`), "border-w-t border-w-b"],
    ["border-w-t", RegExp(`^border-t(-${LENGTH}|$)`)],
    ["border-w-b", RegExp(`^border-b(-${LENGTH}|$)`)],
    ["border-w-l", RegExp(`^border-l(-${LENGTH}|$)`)],
    [
      "border-w",
      RegExp(`^border(-${LENGTH}|$)`),
      "border-w-y border-w-t border-w-b border-w-l",
    ],
    ["border-color", /^border-/],
    ["divide-y", /^divide-y(-\d|$)/],
    ["divide-x", /^divide-x(-\d|$)/],
    ["divide-color", /^divide-/],
    ["outline-style", one("outline-(none|hidden)")],
    "outline-offset",
    ["outline-w", RegExp(`^outline(-${LENGTH}|$)`)],
    ["outline-color", /^outline-/],
    ["ring-offset-w", /^ring-offset-\d/],
    ["ring-offset-color", /^ring-offset-/],
    ["ring-inset", one("ring-inset")],
    ["ring-w", RegExp(`^ring(-${LENGTH}|$)`)],
    ["ring-color", /^ring-/],
    ["shadow", /^shadow(-(2?xs|sm|md|lg|2?xl|none|\[)|$)/],
    ["shadow-color", /^shadow-/],
    "opacity",

    "blur backdrop-blur transition duration ease animate translate-x translate-y scale rotate origin cursor select pointer-events resize touch appearance fill",
    ["stroke-w", RegExp(`^stroke-${LENGTH}`)],
    "stroke",
  ] as readonly (Rule | string)[]
).flatMap((r) =>
  typeof r === "string"
    ? r.split(" ").map((name): Rule => [name, RegExp(`^-?${name}(-|$)`)])
    : [r],
);

type Known = { variant: string; group: string; also: readonly string[] };
/** Every class seen, so the table is read once for each. */
const seen = new Map<string, Known | null>();

/** `dark:hover:bg-muted!` → its variants (in any order) and its group. */
function classify(name: string): Known | null {
  let depth = 0;
  let start = 0;
  const variants: string[] = [];
  for (let i = 0; i < name.length; i++) {
    const c = name[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) {
      variants.push(name.slice(start, i));
      start = i + 1;
    }
  }
  const base = name.slice(start);
  const important = base.startsWith("!") || base.endsWith("!");
  const plain = base.replace(/^!|!$/g, "");
  // `[--sheet:52dvh]`: an arbitrary property overrides only itself.
  const property = /^\[([\w-]+):/.exec(plain)?.[1];
  const rule = property
    ? ([property, /^/] as Rule)
    : RULES.find(([, match]) => match.test(plain));
  if (!rule) return null;
  // An arbitrary variant (`[&_svg]:`) keeps its place; the others commute.
  const variant = variants.some((v) => v.startsWith("["))
    ? variants.join(":")
    : variants.sort().join(":");
  return {
    variant: `${variant}${important ? "!" : ""}|`,
    group: property ? `[${property}]` : rule[0],
    also: rule[2]?.split(" ").filter(Boolean) ?? [],
  };
}

export function mergeClasses(classes: string): string {
  const taken = new Set<string>();
  const kept: string[] = [];
  const names = classes.split(/\s+/);
  for (let i = names.length - 1; i >= 0; i--) {
    const name = names[i];
    if (!name) continue;
    let known = seen.get(name);
    if (known === undefined) {
      known = classify(name);
      seen.set(name, known);
    }
    if (known) {
      if (taken.has(known.variant + known.group)) continue;
      taken.add(known.variant + known.group);
      for (const group of known.also) taken.add(known.variant + group);
    }
    kept.push(name);
  }
  return kept.reverse().join(" ");
}
