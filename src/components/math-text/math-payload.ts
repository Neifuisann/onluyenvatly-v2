import "server-only";
import type { MathPayload } from "./math-payload-text";
import { renderTex } from "./render";
import { renderMarkdownLite } from "./render-nodes";

/**
 * A text for a client component that got it from a JSON route: the text and
 * the HTML of its formulas, so KaTeX stays on the server.
 */
export function toMathPayload(text: string): MathPayload {
  const math: MathPayload["math"] = {};
  renderMarkdownLite(text, (tex, display) => {
    math[mathKey(tex, display)] = renderTex(tex, display);
    return null;
  });
  return { text, math };
}

const mathKey = (tex: string, display: boolean) =>
  `${display ? "D" : "I"}${tex}`;
