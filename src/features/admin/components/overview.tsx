import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import type { AiUsageToday } from "@/features/ai/budget";
import { statsHref } from "@/features/lessons/domain/stats";
import { cn } from "@/lib/utils";
import { barLayout } from "../domain/chart";
import {
  type DayCount,
  formatDayMonth,
  type HardQuestion,
} from "../domain/overview";
import { overviewCopy as t } from "../messages";

/**
 * The navy band at the top: today's submissions beside the last 30 days, or
 * "create your first class" with the bunny for a new teacher (B-03).
 */
export function OverviewHero({
  classes,
  attemptsToday,
  days,
}: {
  classes: number;
  attemptsToday: number;
  days: readonly DayCount[];
}) {
  const setup = classes === 0;
  return (
    <div className="grid animate-rise items-end gap-x-10 gap-y-8 rounded-xl bg-ink p-5 text-ink-foreground shadow-raised sm:p-7 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section
        aria-labelledby="overview-hero"
        className="flex min-w-0 flex-col items-start gap-3 self-stretch"
      >
        <p className="eyebrow inline-flex items-center gap-2 text-ink-muted">
          <span aria-hidden className="size-2 rounded-full bg-accent" />
          {setup ? t.heroSetupLabel : t.heroTodayLabel}
        </p>
        <h2
          id="overview-hero"
          className="font-display font-semibold text-3xl leading-tight tracking-tight sm:text-4xl"
        >
          {setup ? t.heroSetup : t.heroToday(attemptsToday)}
        </h2>
        <p className="max-w-md text-ink-muted">
          {setup ? t.heroSetupBody : t.heroTodayBody}
        </p>
        <Link
          href={setup ? "/admin/classes" : "/admin/results"}
          prefetch={false}
          className={buttonVariants({
            variant: "ink",
            size: "lg",
            className: "mt-auto",
          })}
        >
          {setup ? t.heroSetupCta : t.heroTodayCta}
          <ArrowRight aria-hidden />
        </Link>
      </section>
      {setup && !days.some((d) => d.count > 0) ? (
        <Mascot
          pose="teacher"
          size={170}
          priority
          className="-mb-2 hidden justify-self-end sm:block"
        />
      ) : (
        <AttemptsChart days={days} />
      )}
    </div>
  );
}

function Figure({
  label,
  value,
  quiet,
}: {
  label: string;
  value: string;
  quiet?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-between gap-2 bg-surface px-4 py-4 sm:px-5">
      <dt className="text-muted-foreground text-sm leading-snug">{label}</dt>
      <dd
        className={cn(
          "font-semibold text-3xl leading-none tracking-tight",
          quiet && "text-lg text-muted-foreground",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/** The headline numbers in one strip; the classes one opens the class list. */
export function OverviewTiles({
  classes,
  students,
  activeStudents,
  attemptsToday,
  attemptsWeek,
  ai,
}: {
  classes: number;
  /** Distinct students across the teacher's classes. */
  students: number;
  activeStudents: number;
  attemptsToday: number;
  attemptsWeek: number;
  ai: AiUsageToday;
}) {
  return (
    <dl
      className={cn(
        cardClass,
        // The gaps show the background as hairlines.
        "grid animate-rise grid-cols-2 gap-px overflow-hidden bg-border/70 lg:grid-cols-5 dark:bg-border",
      )}
    >
      <div className="group relative col-span-2 flex min-w-0 flex-col justify-between gap-2 bg-surface px-4 py-4 transition-colors focus-within:bg-muted hover:bg-muted/50 sm:px-5 lg:col-span-1">
        <dt className="text-muted-foreground text-sm">
          <Link
            href="/admin/classes"
            prefetch={false}
            aria-label={t.classesLink(classes, students)}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring focus-visible:after:-outline-offset-2"
          >
            {t.classes}
          </Link>
        </dt>
        <dd className="flex items-end justify-between font-semibold text-3xl leading-none tracking-tight">
          <span>
            {classes}
            <span className="ml-2 font-medium text-muted-foreground text-sm tracking-normal">
              {t.classesStudents(students)}
            </span>
          </span>
          <ChevronRight
            aria-hidden
            className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          />
        </dd>
      </div>
      <Figure label={t.active} value={String(activeStudents)} />
      <Figure label={t.today} value={String(attemptsToday)} />
      <Figure label={t.week} value={String(attemptsWeek)} />
      <Figure
        label={t.ai}
        value={ai.enabled ? t.aiUsage(ai.used, ai.budget) : t.aiOff}
        quiet={!ai.enabled}
      />
    </dl>
  );
}

const W = 300;
const H = 100;

/**
 * Attempts per Vietnam day as a server-rendered SVG (no chart JS), on the
 * navy band. The summary sentence is the accessible text; pointing anywhere
 * in a day's column names the day and its count.
 */
function AttemptsChart({ days }: { days: readonly DayCount[] }) {
  const bars = barLayout(
    days.map((d) => d.count),
    W,
    H,
    3,
  );
  const total = days.reduce((s, d) => s + d.count, 0);
  const top = days.reduce<DayCount | null>(
    (best, d) => (d.count > (best?.count ?? 0) ? d : best),
    null,
  );
  const first = days[0];
  const summary = t.chartSummary(
    total,
    top?.count ?? 0,
    top ? formatDayMonth(top.day) : null,
  );
  return (
    <section
      aria-labelledby="chart-heading"
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="space-y-0.5">
        <h2 id="chart-heading" className="font-semibold">
          {t.chartTitle}
        </h2>
        <p className="text-ink-muted text-sm">{summary}</p>
      </div>
      <div className="relative pt-6">
        {top && (
          <span
            aria-hidden
            className="num absolute top-1 right-0 left-0 border-ink-muted/25 border-b text-ink-muted text-xs leading-5"
          >
            {top.count}
          </span>
        )}
        <svg
          role="img"
          aria-label={`${t.chartTitle}. ${summary}`}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-32 w-full sm:h-36"
        >
          <line
            x1="0"
            y1={H}
            x2={W}
            y2={H}
            className="stroke-ink-muted/50"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          {bars.map((b, i) => {
            const d = days[i];
            if (!d) return null;
            return (
              <rect
                key={d.day}
                x={b.x}
                y={b.y}
                width={b.width}
                height={b.height}
                className={
                  i === bars.length - 1 ? "fill-accent" : "fill-ink-muted"
                }
                data-count={d.count}
              >
                <title>{t.bar(formatDayMonth(d.day), d.count)}</title>
              </rect>
            );
          })}
        </svg>
        <div aria-hidden className="absolute inset-x-0 top-6 bottom-0 flex">
          {days.map((d, i) => {
            const at = ((i + 0.5) / days.length) * 100;
            return (
              <span
                key={d.day}
                className="group flex-1 hover:bg-ink-foreground/10"
              >
                <span
                  className="num pointer-events-none absolute -top-6 whitespace-nowrap rounded-full bg-ink-foreground px-2.5 py-0.5 font-semibold text-ink text-xs opacity-0 group-hover:opacity-100"
                  style={{ left: `${at}%`, translate: `${-at}% 0` }}
                >
                  {t.bar(formatDayMonth(d.day), d.count)}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      <div
        aria-hidden
        className="-mt-1 num flex justify-between text-ink-muted text-xs"
      >
        <span>{first ? t.chartStart(formatDayMonth(first.day)) : ""}</span>
        <span>{t.chartEnd}</span>
      </div>
    </section>
  );
}

/** This week's hardest questions, each linking to its lesson's stats. */
export function HardestList({ items }: { items: readonly HardQuestion[] }) {
  return (
    <section
      aria-labelledby="hardest-heading"
      className={cn(cardClass, "flex flex-col gap-3 p-5 sm:p-6")}
    >
      <div className="space-y-1">
        <h2 id="hardest-heading" className="heading-section">
          {t.hardestTitle}
        </h2>
        <p className="text-muted-foreground text-sm">{t.hardestLead}</p>
      </div>
      {items.length ? (
        <ol className="-mx-2 flex flex-col divide-y divide-border/70 dark:divide-border">
          {items.map((h, i) => {
            const rate = Math.round(h.fullMarksRate * 100);
            return (
              <li key={`${h.lessonId}:${h.questionId}`}>
                <Link
                  href={statsHref(h.lessonId, {
                    version: h.versionId,
                    sort: "hardest",
                    view: "questions",
                  })}
                  prefetch={false}
                  className="group flex min-h-11 items-center gap-3 rounded-sm px-2 py-3 transition-colors hover:bg-muted/60"
                >
                  <span
                    aria-hidden
                    className="num w-5 shrink-0 text-center font-semibold text-muted-foreground text-sm"
                  >
                    {i + 1}
                  </span>
                  <div className="grid min-w-0 flex-1 items-center gap-x-6 gap-y-1.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
                    <div className="min-w-0">
                      <p className="break-words font-semibold">
                        {h.lessonTitle}
                      </p>
                      <p className="num text-muted-foreground text-sm">
                        {t.question(h.position)} ·{" "}
                        {t.hardestRate(`${rate}%`, h.fullMarks, h.answers)}
                      </p>
                    </div>
                    <div
                      aria-hidden
                      className="h-2 overflow-hidden rounded-full bg-muted"
                    >
                      <div
                        className="h-full rounded-r-[3px] bg-danger"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>
                  <ChevronRight
                    aria-hidden
                    className="size-5 shrink-0 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-muted-foreground text-sm">{t.hardestEmpty}</p>
      )}
    </section>
  );
}
