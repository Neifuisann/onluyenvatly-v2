"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { chartCopy as c } from "./copy";

export type DifficultyColumn = {
  id: string;
  position: number;
  type: string;
  href: string;
  /** Share of attempts with full marks, 0–1. */
  rate: number;
  /** Mean share of the points earned, 0–1. */
  average: number;
  fullMarks: number;
  seen: number;
  blank: number;
  hardest: boolean;
};

const pct = (x: number) => `${Math.round(x * 100)}%`;
const detailOf = (q: DifficultyColumn) =>
  c.detail(q.fullMarks, q.seen, pct(q.average), q.blank);

/**
 * One column per question on a fixed 0–100 % scale: the share of attempts
 * with full marks, and a tick where the average mark is (true/false gives
 * part marks). The figure above reads out the column under the pointer or
 * the keyboard focus, and the hardest question otherwise. A column opens
 * its question.
 */
export function DifficultyChart({
  columns,
  className,
}: {
  columns: readonly DifficultyColumn[];
  className?: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const hard = columns.filter((q) => q.hardest);
  const lowest = hard.reduce<DifficultyColumn | undefined>(
    (a, b) => (a && a.rate <= b.rate ? a : b),
    undefined,
  );
  const shown = columns.find((q) => q.id === active) ?? lowest;
  // Side by side in a long paper, three labels would run together.
  const few = columns.length <= 20;
  const partial = columns.some((q) => q.average - q.rate > 0.005);

  return (
    <section
      aria-labelledby="difficulty-heading"
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-lg border border-border/70 bg-surface p-5 shadow-card sm:p-6 dark:border-border",
        className,
      )}
    >
      <div className="space-y-1">
        <h2 id="difficulty-heading" className="heading-section">
          {c.title}
        </h2>
        <p className="text-muted-foreground text-sm print:hidden">{c.lead}</p>
      </div>

      <div className="flex min-h-14 items-center gap-4">
        {shown ? (
          <>
            <p className="shrink-0 font-semibold text-5xl leading-none tracking-tight">
              {pct(shown.rate)}
            </p>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">
                {c.fullMarksIn(shown.position, shown.type)}
              </p>
              <p className="num text-muted-foreground">{detailOf(shown)}</p>
            </div>
          </>
        ) : (
          <p className="font-semibold">{c.allFull}</p>
        )}
      </div>

      <div className="mt-auto grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
        <div
          aria-hidden
          className="num relative mt-5 h-40 w-9 text-right text-muted-foreground text-xs"
        >
          {[1, 0.5, 0].map((y) => (
            <span
              key={y}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: pct(y) }}
            >
              {pct(y)}
            </span>
          ))}
        </div>
        <div className="-m-1 overflow-x-auto overscroll-x-contain p-1">
          <div className="relative flex min-w-full justify-evenly pt-5">
            <div aria-hidden className="absolute inset-x-0 top-5 h-40">
              {[1, 0.5, 0].map((y) => (
                <span
                  key={y}
                  className={cn(
                    "absolute inset-x-0 border-t",
                    y === 0 ? "border-input" : "border-border",
                  )}
                  style={{ bottom: pct(y) }}
                />
              ))}
            </div>
            {columns.map((q, i) => (
              <Link
                key={q.id}
                href={q.href}
                prefetch={false}
                aria-label={c.column(q.position, pct(q.rate), detailOf(q))}
                onPointerEnter={() => setActive(q.id)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(q.id)}
                onBlur={() => setActive(null)}
                className="group relative flex min-w-7 max-w-28 flex-1 lg:min-w-[1.125rem] flex-col items-center rounded-sm focus-visible:outline-offset-0"
              >
                <span
                  className={cn(
                    "relative flex h-40 w-full items-end justify-center rounded-t-sm transition-colors duration-100",
                    active === q.id && "bg-muted/70",
                  )}
                >
                  <span
                    className={cn(
                      "teacher-grow relative w-[62%] max-w-6 rounded-t-[4px]",
                      q.hardest ? "bg-danger" : "bg-primary",
                    )}
                    style={
                      {
                        height: pct(q.rate),
                        "--i": Math.min(i, 24),
                      } as React.CSSProperties
                    }
                  />
                  {q.hardest && (few || q.id === lowest?.id) && (
                    <span
                      className="num whitespace-nowrap absolute inset-x-0 pb-0.5 text-center font-semibold text-xs"
                      style={{
                        bottom: pct(
                          // Above the average's tick when the two would touch.
                          q.average - q.rate > 0.005 &&
                            q.average - q.rate < 0.16
                            ? q.average + 0.02
                            : q.rate,
                        ),
                      }}
                    >
                      {pct(q.rate)}
                    </span>
                  )}
                  {q.average - q.rate > 0.005 && (
                    <span
                      className="absolute h-0.5 w-[80%] max-w-8 rounded-full bg-foreground"
                      style={{ bottom: pct(q.average) }}
                    />
                  )}
                </span>
                <span
                  className={cn(
                    "num flex h-7 items-center text-xs",
                    q.hardest || active === q.id
                      ? "font-bold text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {q.position}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground text-xs">
        {hard.length > 0 && (
          <Key className="size-2.5 rounded-[3px] bg-danger">
            {c.hardest(hard.length)}
          </Key>
        )}
        {hard.length < columns.length && (
          <Key className="size-2.5 rounded-[3px] bg-primary">{c.others}</Key>
        )}
        {partial && (
          <Key className="h-0.5 w-4 rounded-full bg-foreground">
            {c.average}
          </Key>
        )}
      </ul>
    </section>
  );
}

function Key({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden className={cn("shrink-0", className)} />
      {children}
    </li>
  );
}
