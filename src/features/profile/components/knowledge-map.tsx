import { BookOpenText, FlaskConical, Repeat } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { labHref } from "@/features/labs/domain/topics";
import { cn } from "@/lib/utils";
import {
  type ChapterState,
  type KnowledgeMap as KnowledgeMapData,
  type MapChapter,
  MIN_QUESTIONS,
  switchClosed,
} from "../domain/mastery";
import { profileCopy as t } from "../messages";

const percent = (x: number) => `${Math.round(x * 100)}%`;

const STATES: readonly ChapterState[] = [
  "strong",
  "growing",
  "weak",
  "measuring",
  "untouched",
];

const isLit = (c: MapChapter) => c.accuracy !== null;

/**
 * "Bản đồ kiến thức" (B-07): the chapters of a grade as lamps in parallel,
 * each on its own branch. A branch closes once there are enough answers to
 * measure, and its lamp glows with the share of points earned. The words
 * beside each lamp say the same, so the drawing is hidden from readers. Server-rendered,
 * no script (styles/progress.css).
 */
export function KnowledgeMap({
  map,
  hiddenLessons,
}: {
  map: KnowledgeMapData;
  hiddenLessons: number;
}) {
  const all = [...map.own.chapters, ...map.others.flatMap((g) => g.chapters)];
  const started = all.some((c) => c.state !== "untouched");
  const counts = STATES.map((state) => ({
    state,
    n: all.filter((c) => c.state === state).length,
  })).filter((c) => c.n > 0);
  return (
    <section
      id="ban-do"
      aria-labelledby="map-heading"
      className="dark pg-map scroll-mt-20"
    >
      <div className="space-y-2">
        <h2 id="map-heading" className="heading-section">
          {t.mapTitle}
        </h2>
        <p className="max-w-xl text-ink-muted text-sm">
          {started ? t.mapLead : t.mapEmpty}
        </p>
        {!started && (
          <Link
            href="/classes"
            prefetch={false}
            className={buttonVariants({ variant: "accent", className: "mt-2" })}
          >
            {t.mapStart}
          </Link>
        )}
        {started && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm">
            {counts.map(({ state, n }) => (
              <li key={state} className="inline-flex items-center gap-1.5">
                <span aria-hidden className="pg-key" data-state={state} />
                {t.mapCount(n, t.mapStates[state])}
              </li>
            ))}
          </ul>
        )}
      </div>

      {map.next && <NextChapter chapter={map.next} />}

      <Circuit grade={map.own.grade} chapters={map.own.chapters} />
      {map.others.length > 0 && (
        <div className="space-y-4 border-border border-t pt-5">
          <h3 className="font-semibold text-ink-muted text-sm">
            {t.mapOtherGrade}
          </h3>
          {map.others.map((g) => (
            <Circuit key={g.grade} grade={g.grade} chapters={g.chapters} />
          ))}
        </div>
      )}

      <div className="space-y-1 text-ink-muted text-xs">
        <p>{t.mapSwitchNote(MIN_QUESTIONS)}</p>
        {hiddenLessons > 0 && <p>{t.mapHidden(hiddenLessons)}</p>}
      </div>
    </section>
  );
}

/** The one chapter to open first, with its one action. */
function NextChapter({ chapter }: { chapter: MapChapter }) {
  const { practice, theory } = chapter;
  const action = practice
    ? { href: practice.href, label: t.mapPractice(practice.count) }
    : theory && { href: theory.href, label: t.mapTheory };
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="min-w-0">
        <span className="block text-muted-foreground text-sm">{t.mapNext}</span>
        <span className="block font-display font-semibold text-lg leading-snug">
          {chapter.title}
        </span>
      </p>
      {action && (
        <Link
          href={action.href}
          prefetch={false}
          className={buttonVariants({ variant: "accent" })}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

function Circuit({
  grade,
  chapters,
}: {
  grade: number;
  chapters: readonly MapChapter[];
}) {
  if (!chapters.length) return null;
  // Current reaches down the rails only as far as the last closed branch.
  const lastLit = chapters.findLastIndex(isLit);
  return (
    <div>
      <div
        aria-hidden
        className="pg-source"
        data-live={lastLit >= 0 || undefined}
      >
        <i className="pg-cell" />
        <i className="pg-cell" />
        <span className="pg-source-label num">{t.mapCircuit(grade)}</span>
      </div>
      <ol aria-label={t.mapCircuit(grade)}>
        {chapters.map((c, i) => (
          <li
            key={c.key}
            className="pg-branch"
            data-state={c.state}
            data-above={i <= lastLit || undefined}
            data-below={i < lastLit || undefined}
            style={
              {
                "--i": i,
                "--glow": c.accuracy ?? 0,
                "--closed": switchClosed(c),
              } as CSSProperties
            }
          >
            <Branch lit={isLit(c)} />
            <Chapter chapter={c} />
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Rails, switch and lamp of one chapter; styles/progress.css does the light. */
function Branch({ lit }: { lit: boolean }) {
  return (
    <span aria-hidden className="pg-rung" data-lit={lit || undefined}>
      <i className="pg-rail pg-rail-l pg-rail-top" />
      <i className="pg-rail pg-rail-l pg-rail-bottom" />
      <i className="pg-rail pg-rail-r pg-rail-top" />
      <i className="pg-rail pg-rail-r pg-rail-bottom" />
      <span className="pg-halo" />
      <svg viewBox="0 0 120 64" fill="none" aria-hidden="true">
        <path className="pg-wire-path" d="M6 50H22M46 50H72M92 50H114" />
        {lit && <path className="pg-flow" d="M6 50H72M92 50H114" />}
        <path className="pg-lever" d="M22 50H46" />
        <circle className="pg-contact" cx="22" cy="50" r="3" />
        <circle className="pg-contact" cx="46" cy="50" r="3" />
        <path
          className="pg-glass"
          d="M76 41C76 34 67 31 67 20a15 15 0 0 1 30 0c0 11-9 14-9 21Z"
        />
        <path
          className="pg-filament"
          d="M78 40 77 23l2.5-5 2.5 5 2.5-5 2.5 5-1 17"
        />
        <path
          className="pg-cap"
          d="M75 42h14v8a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4Z"
        />
      </svg>
    </span>
  );
}

function Chapter({ chapter: c }: { chapter: MapChapter }) {
  const icon = buttonVariants({
    variant: "ghost",
    size: "icon",
    className: "border border-border bg-surface",
  });
  const quiet = c.state === "untouched";
  const pill = buttonVariants({
    variant: "secondary",
    className: "max-sm:px-3.5",
  });
  return (
    <div
      className={cn(
        "flex min-w-0 gap-3 md:flex-row md:items-center md:justify-between md:gap-6",
        // Phones: a chapter not started yet takes one line, with one icon.
        quiet ? "items-center justify-between sm:items-start" : "flex-col",
        quiet && "sm:flex-col",
      )}
    >
      <div className="min-w-0">
        <h3 className="font-display font-semibold text-base leading-snug sm:text-lg">
          {c.title}
        </h3>
        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm">
          {c.accuracy !== null && (
            <span className="num font-bold text-base">
              {percent(c.accuracy)}
            </span>
          )}
          <span className="pg-state font-semibold">{t.mapStates[c.state]}</span>
          {c.state !== "untouched" && (
            <span className="text-ink-muted">
              {c.state === "measuring"
                ? t.mapMeasuring(c.questions, MIN_QUESTIONS)
                : t.mapAnswered(c.questions)}
            </span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-1.5 sm:gap-2">
        {c.practice ? (
          <Link
            href={c.practice.href}
            prefetch={false}
            aria-label={t.mapPracticeOf(c.practice.count, c.title)}
            className={pill}
          >
            <Repeat aria-hidden className="max-sm:hidden" />
            <span className="sm:hidden">
              {t.mapPracticeShort(c.practice.count)}
            </span>
            <span className="max-sm:hidden">
              {t.mapPractice(c.practice.count)}
            </span>
          </Link>
        ) : (
          c.theory && (
            <Link
              href={c.theory.href}
              prefetch={false}
              aria-label={t.mapTheoryOf(c.theory.title)}
              className={cn(pill, quiet && "max-sm:w-11 max-sm:px-0")}
            >
              <BookOpenText
                aria-hidden
                className={cn(!quiet && "max-sm:hidden")}
              />
              <span className={cn(quiet && "max-sm:sr-only")}>
                {t.mapTheory}
              </span>
            </Link>
          )
        )}
        {c.practice && c.theory && (
          <Link
            href={c.theory.href}
            prefetch={false}
            aria-label={t.mapTheoryOf(c.theory.title)}
            title={t.mapTheoryOf(c.theory.title)}
            className={icon}
          >
            <BookOpenText aria-hidden />
          </Link>
        )}
        {c.lab && (
          <Link
            href={labHref(c.lab)}
            prefetch={false}
            aria-label={t.mapLabOf(c.title)}
            title={t.mapLabOf(c.title)}
            className={cn(icon, "text-accent-text", quiet && "max-sm:hidden")}
          >
            <FlaskConical aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
