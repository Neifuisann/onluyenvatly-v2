"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Outcome } from "@/features/grading/domain/grade";
import { cn } from "@/lib/utils";
import {
  filterCounts,
  matchesFilter,
  nextMissed,
  type ReviewFilter,
} from "../../domain/review-filter";
import { reviewListCopy as t } from "../../review-list-copy";

/**
 * Filter chips over server-rendered `ReviewItem`s (07 §5.4), and the way from
 * one lost question to the next, both in a bar that stays in reach. Filtering
 * hides items in place: nothing is fetched and nothing new reaches the
 * browser.
 */
export function ReviewList({
  map,
  items,
}: {
  /** Links to the questions (`QuestionMap`). */
  map: ReactNode;
  items: { outcome: Outcome; hinted: boolean; node: ReactNode }[];
}) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const bar = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLFieldSetElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** The last move, until the page is scrolled by hand. */
  const held = useRef<{ card: HTMLElement; y: number } | null>(null);
  const counts = filterCounts(items);
  const shown = counts.find((c) => c.id === filter)?.count ?? 0;
  const missed = items.some((i) => i.outcome !== "correct");

  const go = (card: HTMLElement) => {
    if (card.closest("[hidden]")) flushSync(() => setFilter("all"));
    card.scrollIntoView();
    card.focus({ preventScroll: true });
  };

  // Links to a question, here and in the card above, lead to it even when
  // the filter hides it.
  const goTo = useRef(go);
  useEffect(() => {
    goTo.current = go;
  });
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#question-"]',
      );
      const card = link && document.querySelector<HTMLElement>(link.hash);
      if (!card || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      goTo.current(card);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // On a phone the chips scroll sideways: the one in use stays in view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the filter changes
  useEffect(() => {
    const row = chips.current;
    const on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && on)
      row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [filter]);

  const move = (step: 1 | -1) => {
    const all = [...(list.current?.children ?? [])].flatMap((el, i) => {
      const card = el.querySelector<HTMLElement>("article");
      return card && items[i]?.outcome !== "correct"
        ? [{ card, hidden: (el as HTMLElement).hidden }]
        : [];
    });
    const visible = all.filter((c) => !c.hidden);
    // "Đúng" is on: there is nothing to go to until all are back.
    const cards = (visible.length > 0 ? visible : all).map((c) => c.card);
    if (cards.length === 0) return;
    const line = bar.current?.getBoundingClientRect().bottom ?? 0;
    const last =
      held.current && Math.abs(held.current.y - scrollY) < 2
        ? cards.indexOf(held.current.card)
        : -1;
    const card = cards[
      nextMissed(
        cards.map((c) => c.getBoundingClientRect().top - line),
        step,
        last === -1 ? null : last,
      )
    ] as HTMLElement;
    go(card);
    held.current = { card, y: scrollY };
  };

  return (
    <section
      id="review"
      aria-labelledby="review-heading"
      className="flex scroll-mt-20 flex-col gap-4 lg:scroll-mt-4 print:block"
    >
      <h2 id="review-heading" className="heading-section print:sr-only">
        {t.heading}
      </h2>
      <div className="print:hidden">{map}</div>
      <div
        ref={bar}
        className="sticky top-[3.875rem] z-20 flex max-w-full items-center gap-1.5 lg:top-3 print:hidden"
      >
        <fieldset
          ref={chips}
          className="relative flex min-w-0 gap-1 overflow-x-auto rounded-full border border-border/70 bg-muted p-1 shadow-card [scrollbar-width:none] dark:border-border"
        >
          <legend className="sr-only">{t.filterLabel}</legend>
          {counts.map(({ id, count }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={cn(
                "num h-10 shrink-0 whitespace-nowrap rounded-full px-3.5 font-medium text-sm transition-[background-color,color,box-shadow] duration-150",
                filter === id
                  ? "bg-surface text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.chip(t.filters[id], count)}
            </button>
          ))}
        </fieldset>
        {missed && (
          <fieldset className="ml-auto flex shrink-0 rounded-full border border-border/70 bg-surface p-1 shadow-card dark:border-border">
            <legend className="sr-only">{t.moveLabel}</legend>
            {(
              [
                [-1, ChevronUp, t.previous],
                [1, ChevronDown, t.next],
              ] as const
            ).map(([step, Icon, label]) => (
              <button
                key={step}
                type="button"
                aria-label={label}
                title={label}
                onClick={() => move(step)}
                className="flex h-10 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
              >
                <Icon aria-hidden className="size-5" />
              </button>
            ))}
          </fieldset>
        )}
      </div>
      {filter !== "all" && (
        <p className="mt-3 hidden text-sm print:block">
          {t.printed(t.filters[filter], shown, items.length)}
        </p>
      )}
      {shown === 0 && (filter === "wrong" || filter === "right") && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          {t.empty[filter]}
        </p>
      )}
      <div ref={list} className="contents">
        {items.map((item, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed test order
            key={i}
            hidden={!matchesFilter(item, filter)}
          >
            {item.node}
          </div>
        ))}
      </div>
    </section>
  );
}
