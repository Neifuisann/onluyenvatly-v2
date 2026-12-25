import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { finishCopy as f } from "./copy";

/** Sheets drawn at most; the caption has the exact number. */
const SHEETS = 5;

/**
 * The set of papers under the download button: a stack that riffles while
 * the Word files are written, then fans out with the answer table on top.
 */
export function PaperFan({
  codes,
  done,
}: {
  codes: readonly string[];
  done: boolean;
}) {
  const shown = codes.slice(0, SHEETS);
  const n = shown.length + 1;
  return (
    <span
      aria-hidden
      data-done={done || undefined}
      className="teacher-fan relative block h-17 w-40 shrink-0"
    >
      {[...shown, null].map((code, i) => (
        <span
          key={code ?? "answers"}
          style={
            {
              "--i": i,
              "--at": n > 1 ? i / (n - 1) - 0.5 : 0,
            } as React.CSSProperties
          }
          className={cn(
            "teacher-sheet absolute top-1 left-1/2 flex h-13 w-10 flex-col items-center gap-1 rounded-[4px] border bg-surface pt-1.5 shadow-card",
            code ? "border-border" : "border-primary",
          )}
        >
          {code ? (
            <>
              <span className="num font-bold font-display text-[0.625rem] leading-none">
                {code}
              </span>
              {["w-6", "w-5", "w-6", "w-4"].map((w, k) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: drawn lines of text
                  key={k}
                  className={cn("h-0.5 rounded-full bg-border", w)}
                />
              ))}
            </>
          ) : (
            <>
              <Check
                className="teacher-tick size-4 text-primary"
                strokeWidth={3}
              />
              <span className="font-semibold text-[0.5625rem] leading-none">
                {f.answersShort}
              </span>
            </>
          )}
        </span>
      ))}
    </span>
  );
}
