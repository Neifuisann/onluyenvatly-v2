"use client";

import {
  Eraser,
  type LucideIcon,
  Maximize2,
  Minimize2,
  Pencil,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import {
  type KeyboardEvent,
  memo,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import {
  addPoint,
  EMPTY_SHEET,
  edit,
  eraseAlong,
  fitScale,
  MAX_STROKE_POINTS,
  type Sheet,
  type Stroke,
  strokePath,
  undo,
} from "../../domain/scratch";
import { scratchCopy as t } from "../../scratch-copy";
import { readSheets, writeSheets } from "./scratch-storage";

const PEN = 2.25;
const ERASER = 12;
/** After the stylus was near the glass, a touch is the hand holding it. */
const PALM_MS = 2000;
/** A contact wider than a fingertip. */
const PALM_PX = 60;
const SAVE_MS = 500;

type Gesture = {
  id: number;
  type: string;
  erasing: boolean;
  /** The paper on screen when the stroke began. */
  box: DOMRect;
  points: number[];
  /** What the eraser has left so far. */
  kept: readonly Stroke[];
  last: { x: number; y: number };
};

/** Closes the paper on Esc and on Android's Back, where browsers have it. */
type Watcher = { onclose: (() => void) | null; destroy: () => void };
type WithWatcher = typeof window & { CloseWatcher?: new () => Watcher };

/**
 * "Nháp": scratch paper over the lower part of the runner, one sheet per
 * question. Not a modal: the question above stays readable and answerable.
 * Strokes are SVG paths, so they are sharp on any screen and follow the
 * theme. Everything stays in this browser.
 */
export function Scratchpad({
  attemptId,
  count,
  index,
  reading,
  open,
  large,
  onLarge,
  onSwitch,
  onClose,
}: {
  attemptId: string;
  count: number;
  /** The question of this sheet. */
  index: number;
  /** The question on screen: the list may have scrolled on. */
  reading: number;
  open: boolean;
  large: boolean;
  onLarge: (large: boolean) => void;
  onSwitch: (index: number) => void;
  onClose: () => void;
}) {
  const [sheets, setSheets] = useState(() => readSheets(attemptId, count));
  const [erasing, setErasing] = useState(false);
  /** What is left while the eraser is down. */
  const [draft, setDraft] = useState<readonly Stroke[] | null>(null);
  const [scale, setScale] = useState(1);
  const [status, setStatus] = useState("");
  const [full, setFull] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const paper = useRef<SVGSVGElement>(null);
  const live = useRef<SVGPathElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef(0);
  const penSeen = useRef(Number.NEGATIVE_INFINITY);

  const sheet: Sheet = sheets[index] ?? EMPTY_SHEET;
  const strokes = draft ?? sheet.strokes;
  const change = (update: (sheet: Sheet) => Sheet) =>
    setSheets((all) => {
      const was = all[index] ?? EMPTY_SHEET;
      const next = update(was);
      return next === was ? all : { ...all, [index]: next };
    });
  const addStroke = (points: Stroke) =>
    change((s) => edit(s, [...s.strokes, points]));

  // --- The view: everything drawn stays visible when the paper shrinks.
  const latest = useRef(sheet.strokes);
  useLayoutEffect(() => {
    latest.current = sheet.strokes;
  }, [sheet]);
  const fit = useCallback(() => {
    const box = paper.current?.getBoundingClientRect();
    if (box?.width) setScale(fitScale(latest.current, box.width, box.height));
  }, []);
  useEffect(() => {
    const observer = new ResizeObserver(fit);
    if (paper.current) observer.observe(paper.current);
    return () => observer.disconnect();
  }, [fit]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: another sheet, another drawing to fit
  useLayoutEffect(fit, [fit, index]);

  // --- Opening and closing.
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open]);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const { CloseWatcher } = window as WithWatcher;
    if (!open || !CloseWatcher) return;
    const watcher = new CloseWatcher();
    watcher.onclose = () => close.current();
    return () => watcher.destroy();
  }, [open]);

  // A long press or the stylus button opens the context menu, which the exam
  // guard records as copying. Native: React's own listener sits on the
  // document, beside the guard's.
  useEffect(() => {
    const el = panel.current;
    const stop = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    el?.addEventListener("contextmenu", stop);
    return () => el?.removeEventListener("contextmenu", stop);
  }, []);

  // --- The copy in this browser.
  const saved = useRef(sheets);
  useEffect(() => {
    if (saved.current === sheets) return;
    const save = () => {
      if (saved.current === sheets) return;
      saved.current = sheets;
      setFull(!writeSheets(attemptId, sheets));
    };
    const timer = setTimeout(save, SAVE_MS);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", save);
    };
  }, [attemptId, sheets]);
  // Leaving by a link in the app: no pagehide.
  const now = useRef(sheets);
  useEffect(() => {
    now.current = sheets;
  }, [sheets]);
  useEffect(
    () => () => {
      if (saved.current !== now.current) writeSheets(attemptId, now.current);
    },
    [attemptId],
  );

  // --- Drawing.
  // The finished stroke replaces the live one in the same frame.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the sheet has changed
  useLayoutEffect(() => {
    if (!gesture.current) live.current?.setAttribute("d", "");
  }, [sheet]);

  const showLive = () => {
    frame.current ||= requestAnimationFrame(() => {
      frame.current = 0;
      const g = gesture.current;
      if (g && !g.erasing)
        live.current?.setAttribute("d", strokePath(g.points));
    });
  };
  const showRing = (at: { x: number; y: number } | null) => {
    const el = ring.current;
    if (!el) return;
    el.style.display = at ? "" : "none";
    if (!at) return;
    el.setAttribute("cx", String(at.x));
    el.setAttribute("cy", String(at.y));
  };
  const drop = () => {
    gesture.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    live.current?.setAttribute("d", "");
    showRing(null);
    setDraft(null);
  };
  // Another question or a closed paper never gets the rest of a stroke.
  // biome-ignore lint/correctness/useExhaustiveDependencies: drop only touches refs and setters
  useEffect(
    () => () => {
      drop();
      setStatus("");
    },
    [index, open],
  );

  /** On the paper, also when the hand runs over its edge. */
  const pointOf = (box: DOMRect, e: { clientX: number; clientY: number }) => ({
    x: Math.min(Math.max(e.clientX - box.left, 0), box.width) / scale,
    y: Math.min(Math.max(e.clientY - box.top, 0), box.height) / scale,
  });

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const { pointerType: type } = e;
    // 0: the tip, a finger or the left button; 5: the eraser end of a stylus.
    if (e.button !== 0 && e.button !== 5) return;
    if (type === "pen") penSeen.current = e.timeStamp;
    const palm =
      type === "touch" &&
      (e.timeStamp - penSeen.current < PALM_MS ||
        Math.max(e.width, e.height) > PALM_PX);
    if (palm) return;
    const active = gesture.current;
    if (active) {
      // The hand landed before the tip did: the stylus takes over. A second
      // finger means neither of them was writing.
      if (type === active.type && type !== "touch") return;
      drop();
      if (type === "touch") return;
    }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    // Ctrl+Z and Esc work after drawing with a mouse.
    panel.current?.focus({ preventScroll: true });
    setStatus("");
    const box = e.currentTarget.getBoundingClientRect();
    const last = pointOf(box, e);
    const g: Gesture = {
      id: e.pointerId,
      type,
      erasing: erasing || e.button === 5,
      box,
      points: [],
      kept: sheet.strokes,
      last,
    };
    gesture.current = g;
    if (g.erasing) {
      showRing(last);
      g.kept = eraseAlong(g.kept, last, last, ERASER / scale);
      setDraft(g.kept);
    } else {
      addPoint(g.points, last.x, last.y);
      showLive();
    }
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "pen") penSeen.current = e.timeStamp;
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const step of events.length > 0 ? events : [e.nativeEvent]) {
      const to = pointOf(g.box, step);
      if (g.erasing) g.kept = eraseAlong(g.kept, g.last, to, ERASER / scale);
      else addPoint(g.points, to.x, to.y);
      g.last = to;
    }
    if (g.erasing) {
      showRing(g.last);
      setDraft(g.kept);
      return;
    }
    if (g.points.length >= MAX_STROKE_POINTS * 2) {
      addStroke(g.points);
      g.points = g.points.slice(-2);
    }
    showLive();
  };

  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (g.erasing) {
      showRing(null);
      change((s) => edit(s, g.kept));
      setDraft(null);
      return;
    }
    live.current?.setAttribute("d", strokePath(g.points));
    addStroke(g.points);
  };

  const onCancel = (e: PointerEvent<SVGSVGElement>) => {
    if (gesture.current?.id === e.pointerId) drop();
  };

  const takeBack = () => {
    change(undo);
    // What comes back may have been drawn on larger paper.
    latest.current = undo(sheet).strokes;
    fit();
    setStatus("");
  };

  /** The runner's shortcuts (A–E, 1–6, Enter…) stop at the paper's edge. */
  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
    const key = e.key.toLowerCase();
    if (key === "escape" || (key === "n" && !e.ctrlKey && !e.metaKey)) {
      e.preventDefault();
      onClose();
    } else if (key === "z" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      takeBack();
    }
  };

  return (
    <section
      ref={panel}
      data-scratch
      hidden={!open}
      tabIndex={-1}
      aria-label={t.title(index + 1)}
      onKeyDown={onKeyDown}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 flex h-(--sheet) touch-manipulation select-none flex-col rounded-t-xl border-border/70 border-t bg-surface pb-[env(safe-area-inset-bottom)] shadow-popover outline-none [-webkit-touch-callout:none] dark:border-border",
        "motion-safe:animate-rise",
        // A phone on its side: half the screen each.
        "[@media(max-height:500px)_and_(max-width:1023px)]:inset-y-0 [@media(max-height:500px)_and_(max-width:1023px)]:left-1/2 [@media(max-height:500px)_and_(max-width:1023px)]:h-auto [@media(max-height:500px)_and_(max-width:1023px)]:rounded-none [@media(max-height:500px)_and_(max-width:1023px)]:border-l",
        "lg:inset-x-auto lg:right-6 lg:bottom-6 lg:rounded-xl lg:border",
        large ? "lg:w-[min(56rem,calc(100vw-3rem))]" : "lg:w-80 xl:w-96",
      )}
    >
      <div className="flex items-center gap-0.5 border-border/60 border-b py-1 pr-1 pl-3.5">
        <h2 className="num min-w-0 flex-1 truncate font-display font-semibold text-sm">
          {t.short(index + 1)}
        </h2>
        <div
          role="toolbar"
          aria-label={t.tools}
          className="flex items-center gap-0.5"
        >
          <Tool
            icon={Pencil}
            label={t.pen}
            pressed={!erasing}
            onClick={() => setErasing(false)}
          />
          <Tool
            icon={Eraser}
            label={t.eraser}
            pressed={erasing}
            onClick={() => setErasing(true)}
          />
          <Tool
            icon={Undo2}
            label={t.undo}
            disabled={sheet.past.length === 0}
            onClick={takeBack}
          />
          <Tool
            icon={Trash2}
            label={t.clear}
            disabled={sheet.strokes.length === 0}
            onClick={() => {
              change((s) => edit(s, []));
              setErasing(false);
              setStatus(t.cleared);
            }}
          />
        </div>
        <Tool
          icon={large ? Minimize2 : Maximize2}
          label={large ? t.smaller : t.larger}
          onClick={() => onLarge(!large)}
          className="[@media(max-height:500px)_and_(max-width:1023px)]:hidden"
        />
        <Tool icon={X} label={t.close} onClick={onClose} />
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-b-[inherit] bg-[radial-gradient(color-mix(in_oklab,var(--muted-foreground)_40%,transparent)_1px,transparent_1.5px)] bg-[length:20px_20px]">
        <svg
          ref={paper}
          role="img"
          aria-label={t.paper(index + 1, strokes.length)}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
          className="absolute inset-0 size-full cursor-crosshair touch-none text-foreground"
        >
          <g
            transform={`scale(${scale})`}
            fill="none"
            stroke="currentColor"
            strokeWidth={PEN}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {strokes.map((s, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: strokes have no identity
              <Ink key={i} stroke={s} />
            ))}
            <path ref={live} vectorEffect="non-scaling-stroke" />
            <circle
              ref={ring}
              r={ERASER / scale}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              className="fill-muted/60 stroke-muted-foreground"
              style={{ display: "none" }}
            />
          </g>
        </svg>
        {strokes.length === 0 && !status && reading === index && (
          <p className="pointer-events-none absolute inset-x-6 bottom-4 text-center text-muted-foreground text-xs">
            <span className="block font-medium text-sm">{t.empty}</span>
            {t.emptyNote}
          </p>
        )}
        {reading !== index && (
          <button
            type="button"
            onClick={() => onSwitch(reading)}
            className="num absolute right-3 bottom-3 h-11 rounded-full border border-border bg-surface px-4 font-semibold text-sm shadow-card hover:bg-muted"
          >
            {t.switchTo(reading + 1)}
          </button>
        )}
        <output className="pointer-events-none absolute inset-x-3 top-3 text-sm">
          {(full || status) && (
            <span className="inline-block rounded-md bg-accent-soft px-3 py-2">
              {full ? t.full : status}
            </span>
          )}
        </output>
      </div>
    </section>
  );
}

const Ink = memo(function Ink({ stroke }: { stroke: Stroke }) {
  return <path d={strokePath(stroke)} vectorEffect="non-scaling-stroke" />;
});

function Tool({
  icon: Icon,
  label,
  pressed,
  disabled,
  onClick,
  className,
}: {
  icon: LucideIcon;
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      // Not `disabled`: the button just used would lose the keyboard's focus.
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-disabled:opacity-40 aria-disabled:hover:bg-transparent",
        pressed &&
          "bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary",
        className,
      )}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}
