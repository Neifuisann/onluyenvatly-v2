"use client";

import { Check, Zap } from "lucide-react";
import { type CSSProperties, useSyncExternalStore } from "react";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  DEFAULT_GOAL,
  GOALS,
  type Goal,
  goalView,
  parseGoal,
  WEEKS_READ,
  type Week,
} from "../domain/week";
import { weekCopy as t } from "../week-copy";

const KEY = "ovl-week-goal";
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

// The choice of this page view, for browsers that refuse storage.
let chosen: Goal | null = null;

function readGoal(): Goal {
  try {
    return parseGoal(localStorage.getItem(KEY) ?? chosen);
  } catch {
    return chosen ?? DEFAULT_GOAL;
  }
}

function saveGoal(goal: Goal) {
  chosen = goal;
  try {
    localStorage.setItem(KEY, String(goal));
  } catch {
    // Private mode: the goal lasts until the page is left.
  }
  for (const l of listeners) l();
}

/**
 * The weekly goal (B-07) as a battery: one cell per day aimed for, charged by
 * each day with something handed in. The days come from the server; only the
 * goal lives here, in localStorage.
 */
export function WeekGoal({
  week,
  className,
}: {
  week: Week;
  className?: string;
}) {
  const goal = useSyncExternalStore(subscribe, readGoal, () => DEFAULT_GOAL);
  const { done, left, mood } = goalView(week, goal);
  const streak = week.streaks[goal];
  return (
    <section
      aria-labelledby="week-goal-heading"
      className={cn(cardClass, "flex flex-col gap-4 p-5 lg:p-6", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="week-goal-heading"
          className="font-semibold text-muted-foreground text-sm"
        >
          {t.title}
        </h2>
        <select
          aria-label={t.goalLabel}
          value={goal}
          onChange={(e) => saveGoal(parseGoal(e.target.value))}
          className="pg-goal-select"
        >
          {GOALS.map((g) => (
            <option key={g} value={g}>
              {t.goalOption(g)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="pg-battery"
            data-full={left === 0 || undefined}
          >
            {Array.from({ length: goal }, (_, i) => (
              <i
                // biome-ignore lint/suspicious/noArrayIndexKey: identical cells in a fixed order.
                key={i}
                data-on={i < done || undefined}
                style={{ "--i": i } as CSSProperties}
              />
            ))}
            {left === 0 && <Zap className="pg-battery-bolt" />}
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="num font-bold font-display text-3xl leading-none tracking-tight">
                {t.progress(done, goal)}
              </span>
              <span className="text-muted-foreground text-sm">
                {t.progressUnit}
              </span>
            </p>
          </div>
        </div>
        <ol className="grid grid-cols-7">
          {week.active.map((on, i) => (
            <li
              key={t.days[i]}
              className="flex flex-col items-center gap-1.5 text-xs"
            >
              <span
                aria-hidden
                className={cn(
                  "font-medium",
                  i === week.today
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {t.days[i]}
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex size-8 items-center justify-center rounded-full",
                  on
                    ? "bg-accent text-accent-foreground"
                    : i > week.today
                      ? "border border-border border-dashed"
                      : "bg-muted",
                  i === week.today &&
                    "ring-2 ring-primary ring-offset-2 ring-offset-surface",
                )}
              >
                {on && <Check className="size-4" strokeWidth={3} />}
              </span>
              <span className="sr-only">
                {[
                  t.dayNames[i],
                  i === week.today && t.dayState.today,
                  on ? t.dayState.done : i <= week.today && t.dayState.none,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p aria-live="polite" className="font-medium">
          {t.mood[mood](left)}
        </p>
        {(week.submitted > 0 || streak > 0) && (
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground text-sm">
            {week.submitted > 0 && <span>{t.submitted(week.submitted)}</span>}
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 font-semibold text-accent-text">
                <Zap aria-hidden className="size-4 fill-current" />
                {t.streak(streak, WEEKS_READ)}
              </span>
            )}
          </p>
        )}
      </div>
    </section>
  );
}
