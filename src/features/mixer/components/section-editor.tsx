"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  evenSections,
  MAX_SECTIONS,
  moveEnd,
  type Section,
  toggleCut,
} from "../domain/mix";
import { mixerCopy as t } from "../messages";
import { NumberField } from "./number-field";

/**
 * "Chia phần": the bank as a strip of question numbers that is cut with a
 * click between two of them. The rows below say the same in numbers, which
 * is also how the keyboard and screen readers edit it.
 */
export function SectionEditor({
  sections,
  total,
  short,
  onChange,
}: {
  sections: readonly Section[];
  total: number;
  /** Indexes of sections that cannot give what they are asked. */
  short: readonly number[];
  onChange: (sections: Section[]) => void;
}) {
  const [parts, setParts] = useState(String(sections.length));
  const wanted = Number(parts);
  const max = Math.min(total, MAX_SECTIONS);
  const valid = Number.isInteger(wanted) && wanted >= 1 && wanted <= max;

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-wrap items-center gap-2 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onChange(evenSections(total, wanted));
        }}
      >
        <label htmlFor="mix-parts">{t.splitInto}</label>
        <Input
          id="mix-parts"
          inputMode="numeric"
          value={parts}
          aria-invalid={!valid || undefined}
          onChange={(e) => setParts(e.target.value.trim())}
          className="num h-10 w-16 px-2 text-center"
        />
        <span>{t.splitUnit}</span>
        <Button type="submit" size="sm" variant="secondary" disabled={!valid}>
          {t.split}
        </Button>
      </form>

      <div>
        <p className="mb-2 text-muted-foreground text-sm">{t.sectionsLead}</p>
        <div className="flex flex-wrap gap-y-1.5">
          {sections.map((s, i) => (
            <div key={s.from} className="contents">
              {Array.from({ length: s.to - s.from + 1 }, (_, k) => {
                const q = s.from + k;
                const starts = k === 0;
                const label = starts ? t.joinHere(q + 1) : t.cutHere(q + 1);
                return (
                  <span key={q} className="flex">
                    {q > 0 && (
                      <button
                        type="button"
                        // The rows below are the keyboard's way to do this.
                        tabIndex={-1}
                        aria-label={label}
                        title={label}
                        onClick={() => {
                          const next = toggleCut(sections, q);
                          setParts(String(next.length));
                          onChange(next);
                        }}
                        className={cn(
                          "group flex h-8 items-center justify-center transition-[width] duration-150",
                          starts ? "w-4" : "w-2 hover:w-4",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "h-7 w-0.5 rounded-full transition-colors",
                            starts
                              ? "bg-foreground group-hover:bg-danger"
                              : "bg-transparent group-hover:bg-primary",
                          )}
                        />
                      </button>
                    )}
                    <span
                      className={cn(
                        "num flex size-8 items-center justify-center rounded-[6px] text-xs",
                        i % 2 ? "bg-accent-soft" : "bg-primary-soft",
                      )}
                    >
                      {q + 1}
                    </span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <ol className="flex max-h-80 flex-col divide-y divide-border/70 overflow-y-auto rounded-md border border-border/70 dark:divide-border dark:border-border">
        {sections.map((s, i) => {
          const size = s.to - s.from + 1;
          const last = i === sections.length - 1;
          return (
            <li
              key={s.from}
              className={cn(
                "flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-sm",
                short.includes(i) && "bg-danger-soft",
              )}
            >
              <span className="w-16 font-semibold">{t.section(i + 1)}</span>
              <span className="num text-muted-foreground">
                {last ? t.range(s.from + 1, s.to + 1) : `câu ${s.from + 1} `}
                {!last && t.to}
              </span>
              {!last && (
                <NumberField
                  label={t.end(i + 1)}
                  value={s.to + 1}
                  min={s.from + 1}
                  max={(sections[i + 1]?.to ?? s.to) as number}
                  onChange={(n) => onChange(moveEnd(sections, i, n - 1))}
                />
              )}
              <span className="ml-auto flex items-center gap-2">
                {t.takeShort}
                <NumberField
                  label={t.take(i + 1)}
                  value={s.take}
                  min={0}
                  max={size}
                  onChange={(take) =>
                    onChange(
                      sections.map((x, j) => (j === i ? { ...x, take } : x)),
                    )
                  }
                />
                <span className="num w-14 text-muted-foreground">
                  {t.of(size)}
                </span>
              </span>
              {short.includes(i) && (
                <p className="w-full text-danger-text">{t.short(i + 1)}</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
