import { cardClass } from "@/components/ui/card";
import { formatScore } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { LessonStats } from "../../domain/stats";
import { statsCopy as t } from "../../messages";
import { chartCopy as c } from "./copy";

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5 bg-surface px-5 py-4 sm:px-6">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="font-semibold text-3xl leading-none tracking-tight">
        {value}
      </dd>
    </div>
  );
}

/** Attempts, students, average and median score /10 (S6-05). */
export function StatsSummary({ stats }: { stats: LessonStats }) {
  const score = (x: number | null) => (x === null ? "–" : formatScore(x));
  return (
    <dl
      className={cn(
        cardClass,
        // The gaps show the card's border colour as hairlines.
        "grid grid-cols-2 gap-px overflow-hidden bg-border/70 sm:grid-cols-4 dark:bg-border",
      )}
    >
      <Figure label={t.attempts} value={String(stats.attempts)} />
      <Figure label={t.students} value={String(stats.students)} />
      <Figure label={t.average} value={score(stats.average)} />
      <Figure label={t.median} value={score(stats.median)} />
    </dl>
  );
}

/**
 * Score distribution as server-rendered CSS columns on a true 0–10 axis,
 * with the average marked where it falls. The sentence in each item is the
 * text; the column only draws it.
 */
export function ScoreHistogram({
  distribution,
  average,
}: {
  distribution: readonly number[];
  average: number | null;
}) {
  const max = Math.max(1, ...distribution);
  const at = average === null ? 0 : average * 10;
  return (
    <section
      aria-labelledby="histogram-heading"
      className={cn(cardClass, "flex min-w-0 flex-col gap-4 p-5 sm:p-6")}
    >
      <div className="space-y-1">
        <h2 id="histogram-heading" className="heading-section">
          {t.distribution}
        </h2>
        <p className="text-muted-foreground text-sm">{c.scoreAxis}</p>
      </div>
      <div className="relative mt-auto px-2 pt-7">
        <ol className="flex border-input border-b">
          {distribution.map((n, i) => {
            const last = i === distribution.length - 1;
            return (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed buckets 0–9
                key={i}
                title={t.bucket(i, last, n)}
                className="flex h-44 flex-1 lg:h-60 flex-col items-center justify-end px-px transition-colors duration-100 hover:bg-muted/70"
              >
                <span className="sr-only">{t.bucket(i, last, n)}</span>
                {n > 0 && (
                  <>
                    <span
                      aria-hidden
                      className="num pb-0.5 font-semibold text-xs"
                    >
                      {n}
                    </span>
                    <span
                      aria-hidden
                      className="teacher-grow w-full rounded-t-[4px] bg-primary"
                      style={
                        {
                          // The count above takes the last 10 % of the height.
                          height: `${(n / max) * 88}%`,
                          "--i": i,
                        } as React.CSSProperties
                      }
                    />
                  </>
                )}
              </li>
            );
          })}
        </ol>
        {average !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-2 top-0 h-51 lg:h-67"
          >
            <span
              className="absolute top-6 bottom-0 border-muted-foreground border-l-[1.5px] border-dashed"
              style={{ left: `${at}%` }}
            />
            <span
              className="num absolute top-0 whitespace-nowrap font-semibold text-xs leading-6"
              style={{ left: `${at}%`, translate: `${-at}% 0` }}
            >
              {c.mean(formatScore(average))}
            </span>
          </div>
        )}
        <div
          aria-hidden
          className="num relative mt-1.5 h-4 text-muted-foreground text-xs"
        >
          {[0, 2, 4, 6, 8, 10].map((s) => (
            <span
              key={s}
              className="-translate-x-1/2 absolute"
              style={{ left: `${s * 10}%` }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
