"use client";

import { useSyncExternalStore } from "react";
import { type Summary, summarize } from "../domain/schedule";
import { formulasCopy as t } from "../messages";
import { noProgress, savedProgress, watchProgress } from "../progress-store";

const todo = (s: Summary) =>
  s.due > 0
    ? t.dueToday(s.due)
    : s.fresh > 0
      ? t.fresh(s.fresh)
      : s.nextIn && t.comeBack(s.nextIn);

/** How far this browser is with a set of cards: a bar and one line. */
export function ProgressLine({ ids }: { ids: readonly string[] }) {
  const saved = useSyncExternalStore(watchProgress, savedProgress, noProgress);
  const s = summarize(ids, saved?.progress ?? {}, saved?.today ?? 0);
  return (
    <div className="study-known">
      <span
        aria-hidden
        className="study-known-bar"
        style={
          {
            "--known": s.known / s.total,
            "--seen": `${(100 * (s.total - s.fresh)) / s.total}%`,
          } as React.CSSProperties
        }
      />
      <p className="flex flex-wrap justify-between gap-x-4 text-sm">
        <span className="num font-semibold">{t.learned(s)}</span>
        <span className="num text-muted-foreground">{todo(s)}</span>
      </p>
    </div>
  );
}
