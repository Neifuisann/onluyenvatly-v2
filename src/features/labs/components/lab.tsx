"use client";

import { ArrowRight, Hand, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LabId } from "../domain/topics";
import { labCopy as t } from "../lab-copy";
import {
  LABS,
  type Lab as LabSpec,
  num,
  type Param,
  type Values,
} from "../labs";
import { type Pen, penColors } from "../pen";

/**
 * One experiment (B-17): the stage, its sliders, what is measured, and
 * challenges the physics marks. Nothing is stored or sent. It rests while
 * off screen, and starts paused for people who prefer reduced motion.
 */
export default function Lab({ id }: { id: LabId }) {
  const lab = LABS[id];
  const initial = useMemo(
    () => Object.fromEntries(lab.params.map((p) => [p.key, p.initial])),
    [lab],
  );
  const [values, setValues] = useState<Values>(initial);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [run, setRun] = useState(0);
  /** An experiment that runs once has reached its end. */
  const [ended, setEnded] = useState(false);
  const again = () => {
    setEnded(false);
    setRun((r) => r + 1);
  };
  const facts = lab.facts(values);
  const description = `${lab.title}. ${facts.map(([k, v]) => `${k}: ${v}`).join(". ")}`;

  const change = (key: string, value: number) => {
    setValues((v) => ({ ...v, [key]: value }));
    // An experiment that runs once starts again with the new values.
    if (!lab.duration) return;
    if (ended) setPlaying(true);
    again();
  };

  return (
    <div className="@container">
      <div className="study-lab">
        {/* On a phone the stage stays in sight while the sliders move. */}
        <div className="study-lab-stage">
          <Stage
            lab={lab}
            values={values}
            playing={playing}
            run={run}
            description={description}
            onEnd={() => {
              setEnded(true);
              setPlaying(false);
            }}
            onPull={setValues}
            onRelease={() => setPlaying(true)}
          />
        </div>
        <div className="study-lab-bar">
          {!lab.still && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (ended) again();
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
              {playing ? t.pause : t.play}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              if (lab.duration) setPlaying(true);
              else setValues(initial);
              again();
            }}
          >
            <RotateCcw aria-hidden />
            {lab.duration ? t.restart : t.reset}
          </Button>
          {lab.grab && (
            <p className="flex items-center gap-2 text-muted-foreground text-sm">
              <Hand aria-hidden className="size-4 shrink-0 text-accent-text" />
              <span>
                <span className="font-semibold text-foreground">
                  {t.grabHint}
                </span>{" "}
                {lab.grab.hint}
              </span>
            </p>
          )}
        </div>
        <div className="study-lab-side">
          <fieldset className="study-lab-controls">
            <legend className="sr-only">{t.controls}</legend>
            {lab.params.map((p) => (
              <Slider
                key={p.key}
                param={p}
                value={values[p.key] ?? p.initial}
                onChange={(v) => change(p.key, v)}
              />
            ))}
          </fieldset>
          <Missions lab={lab} values={values} />
        </div>
        <section aria-label={t.facts} className="study-lab-facts">
          <dl>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd className="num">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}

function Slider({
  param: p,
  value,
  onChange,
}: {
  param: Param;
  value: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const digits = (String(p.step).split(".")[1] ?? "").length;
  const shown =
    `${num(value, digits)}${p.unit === "°" ? "" : " "}${p.unit}`.trim();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="font-medium">
          {p.label}
        </label>
        <output htmlFor={id} className="num whitespace-nowrap font-semibold">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={p.min}
        max={p.max}
        step={p.step}
        value={value}
        aria-valuetext={shown}
        aria-describedby={p.hint ? `${id}-hint` : undefined}
        onChange={(e) => onChange(Number(e.target.value))}
        className="study-slider h-11 w-full cursor-pointer touch-pan-y"
        style={
          { "--at": (value - p.min) / (p.max - p.min) } as React.CSSProperties
        }
      />
      {p.hint && (
        <p id={`${id}-hint`} className="-mt-1 text-muted-foreground text-xs">
          {p.hint}
        </p>
      )}
    </div>
  );
}

/** One challenge at a time; once met it stays met while they look around. */
function Missions({ lab, values }: { lab: LabSpec; values: Values }) {
  const [at, setAt] = useState(0);
  const [met, setMet] = useState(false);
  const mission = lab.missions[at];
  const now = mission?.done(values) ?? false;
  if (now && !met) setMet(true);
  const last = at === lab.missions.length - 1;
  if (!mission) return null;
  return (
    <section className={cn("study-mission", met && "study-mission-met")}>
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-muted-foreground">
          {t.mission(at + 1, lab.missions.length)}
        </p>
        <span aria-hidden className="flex gap-1.5">
          {lab.missions.map((m, i) => (
            <span
              key={m.text}
              className={cn(
                "h-1.5 w-6 rounded-full transition-colors",
                i < at || (i === at && met) ? "bg-success" : "bg-input/40",
              )}
            />
          ))}
        </span>
      </div>
      <p className="mt-2 font-medium">{mission.text}</p>
      <output className="block">
        {met && (
          <span className="mt-3 flex items-center gap-3 font-semibold text-success-text">
            <Tick />
            <span>
              {t.missionDone} {last && t.allDone}
            </span>
          </span>
        )}
      </output>
      {met && !last && (
        <Button
          type="button"
          size="sm"
          className="mt-3"
          onClick={() => {
            setAt(at + 1);
            setMet(false);
          }}
        >
          {t.missionNext}
          <ArrowRight aria-hidden />
        </Button>
      )}
    </section>
  );
}

/** A tick drawn by hand, and sparks that fly as things thrown do. */
function Tick() {
  return (
    <span aria-hidden className="study-tick">
      {Array.from({ length: 12 }, (_, i) => (
        <i
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed set of sparks
          key={i}
          style={
            {
              "--dx": `${Math.round(110 * Math.cos((i / 11) * Math.PI))}px`,
              "--up": `${-26 - ((i * 37) % 44)}px`,
            } as React.CSSProperties
          }
        />
      ))}
      <svg viewBox="0 0 24 24" fill="none" role="presentation">
        <path d="M5.5 12.5L10 17L18.5 7.5" pathLength={1} />
      </svg>
    </span>
  );
}

function Stage({
  lab,
  values,
  playing,
  run,
  description,
  onEnd,
  onPull,
  onRelease,
}: {
  lab: LabSpec;
  values: Values;
  playing: boolean;
  run: number;
  description: string;
  onEnd: () => void;
  /** The object itself was pulled: the sliders follow. */
  onPull: (v: Values) => void;
  /** It was let go of, and swings from there. */
  onRelease: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const held = useRef(false);
  const paintNow = useRef(() => {});
  const ready = useMemo(() => lab.prepare?.(values), [lab, values]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new run starts from a new world
  const world = useMemo(() => lab.world?.(), [lab, run]);
  const pace =
    typeof lab.pace === "function" ? lab.pace(values) : (lab.pace ?? 1);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new run starts the clock again
  useEffect(() => {
    time.current = 0;
  }, [run]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` redraws a finished experiment
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const color = penColors(el);
    const font = getComputedStyle(el).fontFamily;
    let visible = true;
    let frame = 0;
    let before: number | null = null;

    const paint = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr)) el.width = Math.round(w * dpr);
      if (el.height !== Math.round(h * dpr)) el.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      const pen: Pen = { c, w, h, color, font };
      lab.draw(pen, values, time.current, world ?? ready);
    };
    paintNow.current = paint;
    const end = lab.duration?.(values) ?? Number.POSITIVE_INFINITY;
    const tick = (now: number) => {
      // A tab coming back must not jump: at most 50 ms a frame.
      const passed =
        before === null ? 0 : Math.min(0.05, (now - before) / 1000);
      before = now;
      if (!(held.current && lab.grab?.release))
        time.current = Math.min(end, time.current + passed * pace);
      lab.step?.(world, values, passed);
      paint();
      if (time.current < end) frame = requestAnimationFrame(tick);
      else onEnd();
    };
    const start = () => {
      cancelAnimationFrame(frame);
      before = null;
      if (playing && visible && !lab.still) frame = requestAnimationFrame(tick);
      else paint();
    };

    const size = new ResizeObserver(paint);
    size.observe(el);
    const seen = new IntersectionObserver(([e]) => {
      visible = e?.isIntersecting ?? true;
      start();
    });
    seen.observe(el);
    start();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
    };
  }, [lab, values, playing, run, ready, world, pace]);

  const { grab } = lab;
  const inHand = (clientX: number, clientY: number) => {
    const el = canvas.current;
    if (!grab || !el) return null;
    const box = el.getBoundingClientRect();
    const at = [clientX - box.left, clientY - box.top] as const;
    const size = { w: el.clientWidth, h: el.clientHeight };
    return {
      size,
      at,
      holds: grab.holds(size, values, time.current, world ?? ready, at),
    };
  };
  const pull = (e: React.PointerEvent) => {
    const hand = inHand(e.clientX, e.clientY);
    if (!grab || !hand) return;
    const next = grab.pull(hand.size, values, hand.at);
    if (grab.release) time.current = 0;
    // The same stop on the slider still has to be drawn at the pulled place.
    if (Object.keys(next).every((k) => next[k] === values[k]))
      paintNow.current();
    else onPull(next);
  };
  const letGo = () => {
    if (!held.current) return;
    held.current = false;
    if (canvas.current) canvas.current.style.cursor = "";
    if (
      grab?.release &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      onRelease();
  };
  // A finger on the object pulls it; anywhere else it scrolls the page. Only
  // a listener that is not passive can tell the browser so.
  const hold = useRef(inHand);
  useEffect(() => {
    hold.current = inHand;
  });
  useEffect(() => {
    const el = canvas.current;
    if (!el || !grab) return;
    const start = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch && hold.current(touch.clientX, touch.clientY)?.holds)
        e.preventDefault();
    };
    el.addEventListener("touchstart", start, { passive: false });
    return () => el.removeEventListener("touchstart", start);
  }, [grab]);

  return (
    // The stage is dark in both themes, so its colours are the dark ones.
    <div className="dark study-stage">
      <canvas
        ref={canvas}
        role="img"
        aria-label={description}
        className="block w-full font-display"
        onPointerDown={(e) => {
          if (e.button || !inHand(e.clientX, e.clientY)?.holds) return;
          held.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.style.cursor = "grabbing";
          pull(e);
        }}
        onPointerMove={(e) => {
          if (held.current) pull(e);
          else if (grab)
            e.currentTarget.style.cursor = inHand(e.clientX, e.clientY)?.holds
              ? "grab"
              : "";
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        style={{ aspectRatio: `1 / ${lab.ratio}` }}
      />
    </div>
  );
}
