import { MathHtml, renderMarkdownLite } from "./render-nodes";

/** Text plus its formulas' HTML, keyed `I…` (inline) or `D…` (display). */
export type MathPayload = { text: string; math: Record<string, string> };

/** Renders what `toMathPayload` made; works in client components. */
export function MathPayloadText({ payload }: { payload: MathPayload }) {
  return (
    <div className="math-text">
      {renderMarkdownLite(payload.text, (tex, display, key) => (
        <MathHtml
          key={key}
          html={payload.math[`${display ? "D" : "I"}${tex}`] ?? ""}
          display={display}
        />
      ))}
    </div>
  );
}
