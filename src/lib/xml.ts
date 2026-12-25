/** Just enough XML for Word files: escaping, and reading KaTeX's MathML and
 * Office's own markup. */

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

/** Text or attribute value; characters XML 1.0 forbids are dropped. */
export function esc(text: string): string {
  return (
    text
      // biome-ignore lint/suspicious/noControlCharactersInRegex: XML 1.0 forbids them
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
      // Half of a character, left where a text was cut.
      .replace(/\p{Surrogate}/gu, "")
      .replace(/[&<>"]/g, (c) => ESCAPES[c] ?? c)
  );
}

export type XmlNode = {
  tag: string;
  attrs: Record<string, string>;
  children: XmlNode[];
  /** Text directly inside this element. */
  text: string;
};

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
};

function decode(text: string): string {
  return text.replace(
    /&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi,
    (all, hex, dec, n) =>
      hex
        ? String.fromCodePoint(Number.parseInt(hex, 16))
        : dec
          ? String.fromCodePoint(Number(dec))
          : (NAMED[n] ?? all),
  );
}

const TOKEN =
  /<(\/?)([\w:-]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))*)\s*(\/?)>|<[!?][^>]*>|([^<]+)/g;

/**
 * Parses the markup KaTeX and Office write. The result is only ever read as
 * data. A browser's DOMParser would do, but this also runs in the unit tests
 * and keeps the converters pure. Lenient like HTML: Office's clipboard leaves
 * out quotes, and a closing tag with no opening one is ignored.
 */
export function parseXml(xml: string): XmlNode | null {
  const root: XmlNode = { tag: "", attrs: {}, children: [], text: "" };
  const stack = [root];
  for (const m of xml.matchAll(TOKEN)) {
    const top = stack.at(-1) as XmlNode;
    const [, closing, tag = "", rawAttrs = "", selfClosing, text] = m;
    if (text !== undefined) top.text += decode(text);
    else if (closing) {
      const open = stack.findLastIndex((n) => n.tag === tag);
      if (open > 0) stack.length = open;
    } else if (tag) {
      const attrs: Record<string, string> = {};
      for (const a of rawAttrs.matchAll(
        /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g,
      ))
        attrs[a[1] as string] = decode(a[2] ?? a[3] ?? a[4] ?? "");
      const node: XmlNode = { tag, attrs, children: [], text: "" };
      top.children.push(node);
      if (!selfClosing) stack.push(node);
    }
  }
  return root.children[0] ?? null;
}
