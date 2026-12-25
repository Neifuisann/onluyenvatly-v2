"use client";

import {
  type KeyboardEvent,
  memo,
  type PointerEvent,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { QUESTION_TYPES } from "@/features/lessons/domain/question-types";
import { questionTypeLabels } from "@/features/lessons/messages";
import type { Question, QuestionType } from "@/features/lessons/schema";
import { cn } from "@/lib/utils";
import { answerText, type Exam } from "../domain/mix";
import { mixerCopy as t } from "../messages";
import { mapCopy as m } from "./copy";

const TONES: Record<QuestionType, string> = {
  mcq: "bg-primary-soft",
  tf: "bg-accent-soft",
  short: "bg-peach",
};
const THREADS: Record<QuestionType, string> = {
  mcq: "stroke-primary",
  tf: "stroke-accent",
  short: "stroke-muted-foreground",
};
/** Wide enough for "B", "ĐSĐS" and "0,63", so turning the cells over moves nothing. */
const WIDTHS: Record<QuestionType, string> = {
  mcq: "w-8",
  tf: "w-11",
  short: "w-12",
};
/** The same in rem, with the gap after it. */
const PITCH: Record<QuestionType, number> = {
  mcq: 2.125,
  tf: 2.875,
  short: 3.125,
};
const BASIS: Record<QuestionType, string> = {
  mcq: "basis-[2.125rem]",
  tf: "basis-[2.875rem]",
  short: "basis-[3.125rem]",
};

/** Above this many cells a remix just swaps them, without the glide. */
const MAX_ANIMATED = 600;
/** Up to this many exams the rows are woven together by threads. */
const MAX_WOVEN = 8;
/** Exams named in the readout; the rest are counted. */
const MAX_NAMED = 6;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Face = "source" | "answer";
type Box = { x: number; top: number; bottom: number };

const boxOf = (el: HTMLElement): Box => ({
  x: el.offsetLeft + el.offsetWidth / 2,
  top: el.offsetTop,
  bottom: el.offsetTop + el.offsetHeight,
});

/** A thread from one cell's foot to another's head, leaving both upright. */
const thread = (a: Box, b: Box) => {
  const mid = (a.bottom + b.top) / 2;
  return `M${a.x} ${a.bottom}C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.top}`;
};

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Where every question went. The original is the top row; a row per exam
 * below it holds, at each position, the question's number in the original,
 * or the answer it has there ("Đáp án" turns the cells over, and the map is
 * the answer table). Threads join each question to its next place. The cells
 * are dealt out of the original when the map is first seen, and glide to
 * their new places on a remix (FLIP, transform only). The original row is a
 * slider: pointing, dragging or the arrow keys follow one question through
 * every exam.
 */
export function MixMap({
  questions,
  exams,
  cuts,
  selected,
  onSelect,
}: {
  questions: readonly Question[];
  exams: readonly Exam[];
  /** First question of each section after the first, when drawing. */
  cuts: readonly number[] | null;
  selected: number;
  onSelect: (index: number) => void;
}) {
  const [face, setFace] = useState<Face>("source");
  const [traced, setTraced] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const places = useRef(new Map<string, Box>());
  /** When the first deal started; 0 until the map has been on screen. */
  const dealt = useRef(0);

  const types = QUESTION_TYPES.filter((type) =>
    questions.some((q) => q.type === type),
  );
  // Shuffling keeps the parts apart, so the original is shown in parts too;
  // drawing works on the bank in its own order.
  const order = useMemo(() => {
    const all = questions.map((q, source) => ({ type: q.type, source }));
    return cuts
      ? all
      : QUESTION_TYPES.flatMap((type) => all.filter((q) => q.type === type));
  }, [questions, cuts]);
  const opens = (i: number) =>
    i > 0 &&
    (cuts
      ? cuts.includes(order[i]?.source ?? -1)
      : order[i - 1]?.type !== order[i]?.type);
  // Full-size cells need this much, parts' gaps and padding included.
  const room = order.reduce(
    (sum, q, i) => sum + PITCH[q.type] + (opens(i) ? 0.5 : 0),
    0.5,
  );
  const used = useMemo(
    () => new Set(exams.flatMap((e) => e.items.map((i) => i.source))),
    [exams],
  );
  const woven = exams.length <= MAX_WOVEN;

  const cells = () => [
    ...(field.current?.querySelectorAll<HTMLElement>("[data-cell]") ?? []),
  ];

  const deal = useCallback(() => {
    const list = [
      ...(field.current?.querySelectorAll<HTMLElement>("[data-cell]") ?? []),
    ];
    if (list.length > MAX_ANIMATED || still()) return;
    for (const cell of list) {
      const from = places.current.get(`o:${cell.dataset.source}`);
      if (!from) continue;
      const to = boxOf(cell);
      cell.animate(
        [
          {
            transform: `translate(${from.x - to.x}px, ${from.top - to.top}px) scale(0.7)`,
            opacity: 0,
          },
          { opacity: 1, offset: 0.35 },
          { transform: "none", opacity: 1 },
        ],
        {
          duration: 620,
          delay: Math.min(Number(cell.dataset.row) * 60, 480),
          easing: EASE,
          fill: "backwards",
        },
      );
    }
  }, []);

  /** Reads every cell's place and redraws the threads. */
  const measure = useCallback(() => {
    const el = field.current;
    if (!el) return;
    const next = new Map<string, Box>();
    for (const cell of el.querySelectorAll<HTMLElement>("[data-original]"))
      next.set(`o:${cell.dataset.source}`, boxOf(cell));
    for (const cell of el.querySelectorAll<HTMLElement>("[data-cell]"))
      next.set(cell.dataset.cell as string, boxOf(cell));
    places.current = next;
    const head = el.querySelector<HTMLElement>("[data-head]")?.offsetTop ?? 0;
    for (const path of el.querySelectorAll<SVGPathElement>("[data-thread]")) {
      let d = "";
      for (const [row, exam] of exams.entries()) {
        if (row > 0 && !woven) break;
        for (const item of exam.items) {
          if (item.question.type !== path.dataset.thread) continue;
          const to = next.get(`${row}:${item.source}`);
          const from = next.get(`${row ? row - 1 : "o"}:${item.source}`);
          if (to && from) d += thread(from, row ? to : { ...to, top: head });
        }
      }
      path.setAttribute("d", d);
    }
  }, [exams, woven]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `cuts` moves the original's cells, which are read from the DOM
  useLayoutEffect(() => {
    const before = places.current;
    measure();
    if (dealt.current === 0) return;
    // Settings restored from this device arrive just after the first deal.
    if (performance.now() - dealt.current < 400) return deal();
    const list = cells();
    if (list.length > MAX_ANIMATED || still()) return;
    for (const cell of list) {
      const from = before.get(cell.dataset.cell as string);
      const to = boxOf(cell);
      const origin = places.current.get(`o:${cell.dataset.source}`);
      const dx = from ? from.x - to.x : 0;
      if (from && dx === 0) continue;
      cell.animate(
        from || !origin
          ? [{ transform: `translateX(${dx}px)` }, { transform: "none" }]
          : [
              {
                transform: `translate(${origin.x - to.x}px, ${origin.top - to.top}px) scale(0.7)`,
                opacity: 0,
              },
              { transform: "none", opacity: 1 },
            ],
        {
          duration: 520,
          delay: Math.min(Number(cell.dataset.row) * 24, 360),
          easing: EASE,
          fill: "backwards",
        },
      );
    }
    for (const path of field.current?.querySelectorAll("[data-thread]") ?? [])
      path.animate(
        [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: 640, easing: "ease-out" },
      );
  }, [exams, measure, deal, cuts]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const resize = new ResizeObserver(measure);
    if (field.current) resize.observe(field.current);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || dealt.current) return;
        dealt.current = performance.now();
        seen.disconnect();
        measure();
        deal();
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, [measure, deal]);

  // Straight to the DOM: hundreds of cells must not re-render per hover.
  // biome-ignore lint/correctness/useExhaustiveDependencies: new exams have new cells to light
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    for (const cell of el.querySelectorAll<HTMLElement>("[data-source]"))
      cell.toggleAttribute(
        "data-lit",
        traced !== null && Number(cell.dataset.source) === traced,
      );
    let d = "";
    if (traced !== null) {
      let last = places.current.get(`o:${traced}`);
      for (const row of exams.keys()) {
        const to = places.current.get(`${row}:${traced}`);
        if (!to) continue;
        if (last) d += thread(last, to);
        last = to;
      }
    }
    line.current?.setAttribute("d", d);
  }, [traced, exams, face]);

  const turn = (next: Face) => {
    if (next === face) return;
    setFace(next);
    const list = cells();
    if (list.length > MAX_ANIMATED || still()) return;
    for (const cell of list)
      cell.animate([{ transform: "scaleY(0)" }, { transform: "none" }], {
        duration: 260,
        delay: Math.min(cell.offsetLeft * 0.5, 420),
        easing: EASE,
        fill: "backwards",
      });
  };

  const at = (x: number, y: number) => {
    const cell = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-source]");
    return cell && field.current?.contains(cell)
      ? Number(cell.dataset.source)
      : null;
  };
  const follow = (e: PointerEvent) => {
    const next = at(e.clientX, e.clientY);
    if (next !== null || e.pointerType === "mouse") setTraced(next);
  };
  const step = (e: KeyboardEvent) => {
    const now = order.findIndex((q) => q.source === traced);
    const to = {
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      Home: 0,
      End: order.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = order[Math.max(0, Math.min(to, order.length - 1))];
    if (next) setTraced(next.source);
  };

  const story = traced === null ? null : storyOf(traced, exams);
  const position = Math.max(
    0,
    order.findIndex((q) => q.source === traced),
  );

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={root}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={(e) => e.pointerType === "mouse" && setTraced(null)}
        className="max-h-[30rem] overflow-auto overscroll-x-contain pb-1"
      >
        <div ref={field} className="relative isolate w-max min-w-full">
          <svg
            aria-hidden="true"
            className="-z-10 pointer-events-none absolute inset-0 size-full fill-none"
          >
            {types.map((type) => (
              <path
                key={type}
                data-thread={type}
                className={cn("teacher-weave", THREADS[type])}
                strokeWidth="1.5"
              />
            ))}
            <path
              ref={line}
              className="stroke-primary"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          {/* Never wider than the exams: a long bank shrinks to a barcode. */}
          <div className="flex w-0 min-w-full items-center gap-1">
            <span
              aria-hidden
              className="sticky left-0 z-10 flex h-9 w-16 shrink-0 items-center rounded-md bg-surface font-semibold text-xs"
            >
              {m.original}
            </span>
            <div
              role="slider"
              tabIndex={0}
              aria-label={m.trace}
              aria-valuemin={1}
              aria-valuemax={order.length}
              aria-valuenow={position + 1}
              aria-valuetext={
                story
                  ? `${story.title}: ${story.places.join("; ") || m.unused}`
                  : m.tracing((order[position]?.source ?? 0) + 1)
              }
              onKeyDown={step}
              onFocus={(e) => {
                if (
                  traced === null &&
                  e.currentTarget.matches(":focus-visible")
                )
                  setTraced(order[0]?.source ?? null);
              }}
              onBlur={() => setTraced(null)}
              style={{ maxWidth: `${room}rem` }}
              className="-ml-1 flex h-11 min-w-0 flex-1 touch-pan-y items-center rounded-md px-1 focus-visible:-outline-offset-1"
            >
              {order.map(({ type, source }, i) => (
                <span
                  key={source}
                  data-original
                  data-source={source}
                  data-type={type}
                  className={cn(
                    "group/o @container flex h-9 min-w-0 shrink grow-0 cursor-default items-stretch pr-0.5",
                    BASIS[type],
                    opens(i) && "ml-2",
                  )}
                >
                  <span
                    className={cn(
                      "num flex min-w-0 flex-1 items-center justify-center rounded-[6px] font-semibold text-foreground text-xs ring-1 ring-foreground/15 ring-inset transition-colors duration-100 group-data-lit/o:bg-primary group-data-lit/o:text-primary-foreground @max-[1.25rem]:rounded-[2px] @max-[1.25rem]:ring-0",
                      used.has(source)
                        ? cn(
                            TONES[type],
                            "@max-[1.25rem]:bg-primary/55 @max-[1.25rem]:group-data-lit/o:bg-primary",
                          )
                        : "bg-transparent text-muted-foreground @max-[1.25rem]:bg-border",
                    )}
                  >
                    <span className="@max-[1.25rem]:hidden">{source + 1}</span>
                  </span>
                </span>
              ))}
            </div>
          </div>

          <Rows
            exams={exams}
            types={types}
            face={face}
            woven={woven}
            selected={selected}
            onSelect={onSelect}
          />
        </div>
      </div>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 flex-1 basis-64 text-sm max-sm:min-h-10">
          {story ? (
            <p className="line-clamp-2">
              <b className="font-semibold">{story.title}</b>
              <span className="num text-muted-foreground">
                {" "}
                {story.places.length === 0
                  ? m.unused
                  : [
                      ...story.places.slice(0, MAX_NAMED),
                      ...(story.places.length > MAX_NAMED
                        ? [m.more(story.places.length - MAX_NAMED)]
                        : []),
                    ].join(" · ")}
              </span>
            </p>
          ) : (
            types.length > 1 && <Legend types={types} />
          )}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a pair of toggle buttons, not a form fieldset */}
        <div
          role="group"
          aria-label={m.face}
          className="flex shrink-0 rounded-full bg-muted p-1"
        >
          {(["source", "answer"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={face === f}
              onClick={() => turn(f)}
              className={cn(
                "h-9 rounded-full px-3.5 font-medium text-sm transition-[background-color,color,box-shadow] duration-150",
                face === f
                  ? "bg-surface text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m.faces[f]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function storyOf(source: number, exams: readonly Exam[]) {
  return {
    title: m.tracing(source + 1),
    places: exams.flatMap((e) => {
      const item = e.items.find((i) => i.source === source);
      return item
        ? [m.place(e.code, item.number, answerText(item.question))]
        : [];
    }),
  };
}

function Legend({ types }: { types: readonly QuestionType[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground text-xs">
      {types.map((type) => (
        <li key={type} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn(
              "size-3 rounded-[3px] ring-1 ring-foreground/15",
              TONES[type],
            )}
          />
          {questionTypeLabels[type]}
        </li>
      ))}
    </ul>
  );
}

/** The exams. Memoised: following a question must not render them again. */
const Rows = memo(function Rows({
  exams,
  types,
  face,
  woven,
  selected,
  onSelect,
}: {
  exams: readonly Exam[];
  types: readonly QuestionType[];
  face: Face;
  woven: boolean;
  selected: number;
  onSelect: (index: number) => void;
}) {
  // Drawn exams may differ in how many questions of a type they got.
  const longest = new Map(
    types.map((type) => [
      type,
      Math.max(
        0,
        ...exams.map(
          (e) => e.items.filter((i) => i.question.type === type).length,
        ),
      ),
    ]),
  );
  return (
    <>
      <div
        aria-hidden
        data-head
        className="mt-9 flex items-center gap-1 pb-1 text-[0.6875rem] text-muted-foreground"
      >
        <span className="sticky left-0 z-10 w-16 shrink-0 bg-surface">
          {m.position}
        </span>
        {types.map((type) => (
          <span
            key={type}
            className={cn("flex gap-0.5", type !== types[0] && "ml-1.5")}
          >
            {Array.from({ length: longest.get(type) ?? 0 }, (_, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: positions 1, 2, 3…
                key={i}
                className={cn("num shrink-0 text-center", WIDTHS[type])}
              >
                {i + 1}
              </span>
            ))}
          </span>
        ))}
      </div>
      <ol className={cn("flex flex-col", woven ? "gap-4" : "gap-1")}>
        {exams.map((exam, row) => (
          <li key={exam.code} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelect(row)}
              aria-pressed={row === selected}
              className={cn(
                "num sticky left-0 z-10 h-8 w-16 shrink-0 rounded-md px-1 font-bold font-display text-sm transition-colors",
                row === selected
                  ? "bg-ink text-ink-foreground"
                  : "bg-muted text-foreground hover:bg-border",
              )}
            >
              {exam.code}
            </button>
            <span className="sr-only">
              {t.mapRow(exam.code)}:{" "}
              {exam.items.map((i) => i.source + 1).join(", ")}
            </span>
            {types.map((type) => {
              const items = exam.items.filter((i) => i.question.type === type);
              return (
                <span
                  key={type}
                  aria-hidden
                  style={
                    { "--cells": longest.get(type) } as React.CSSProperties
                  }
                  className={cn(
                    "flex gap-0.5",
                    type !== types[0] && "ml-1.5",
                    type === "mcq" &&
                      "min-w-[calc(var(--cells)*2.125rem-0.125rem)]",
                    type === "tf" &&
                      "min-w-[calc(var(--cells)*2.875rem-0.125rem)]",
                    type === "short" &&
                      "min-w-[calc(var(--cells)*3.125rem-0.125rem)]",
                  )}
                >
                  {items.map((i) => (
                    <span
                      key={i.source}
                      data-cell={`${row}:${i.source}`}
                      data-row={row}
                      data-source={i.source}
                      className={cn(
                        "num flex h-8 shrink-0 cursor-default items-center justify-center overflow-hidden rounded-[6px] text-foreground text-xs transition-[background-color,color,box-shadow] duration-100 data-lit:bg-primary data-lit:font-bold data-lit:text-primary-foreground data-lit:shadow-raised",
                        WIDTHS[type],
                        TONES[type],
                        face === "answer" && "font-bold",
                      )}
                    >
                      {face === "answer"
                        ? answerText(i.question)
                        : i.source + 1}
                    </span>
                  ))}
                </span>
              );
            })}
          </li>
        ))}
      </ol>
    </>
  );
});
