import { clsx } from "clsx";
import { Check, CircleSlash2 } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { filmCopy } from "../messages";
import { Scene } from "./scene";

const f = filmCopy.format;
const m = filmCopy.marking;

/** The three kinds of question, answered on a sample paper. */
export function ExamFormat() {
  return (
    <Scene
      id="format-heading"
      thread={{ motion: "harmonic", turns: 6, caption: f.motion }}
      className="space-y-14 py-20 sm:space-y-20 sm:py-32"
    >
      <h2 id="format-heading" className="ld-title max-w-4xl">
        {f.title}
      </h2>
      <ol className="space-y-14 sm:space-y-20">
        <Kind {...f.mcq}>
          <ul className="grid grid-cols-2 gap-2">
            {f.mcq.options.map((option, i) => {
              const on = i === f.mcq.picked;
              return (
                <li
                  key={option}
                  className={clsx(
                    "relative flex min-h-12 items-center gap-3 rounded-lg border-2 border-border px-3",
                    on && "font-semibold",
                  )}
                >
                  {on && <Chosen />}
                  <span
                    className={clsx(
                      "relative flex size-7 shrink-0 items-center justify-center rounded-full font-bold font-display text-sm",
                      on ? "bg-primary text-primary-foreground" : "bg-muted",
                    )}
                  >
                    {"ABCD"[i]}
                  </span>
                  <span className="num relative">{option}</span>
                </li>
              );
            })}
          </ul>
        </Kind>
        <Kind {...f.tf}>
          <ol className="divide-y divide-border">
            {f.tf.statements.map((s, i) => (
              <li
                key={s.text}
                className="flex min-h-13 items-center gap-3 py-1.5"
              >
                <span className="flex-1">
                  <b className="font-semibold">{"abcd"[i]})</b> {s.text}
                </span>
                <span
                  className="relative shrink-0 rounded-full px-3.5 py-1.5 font-semibold text-sm"
                  style={{ "--ld-i": i } as CSSProperties}
                >
                  <Chosen round />
                  <span className="relative">
                    {s.chosen ? f.tf.yes : f.tf.no}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Kind>
        <Kind {...f.short}>
          <p className="flex items-center gap-3 font-display font-semibold text-2xl">
            <span className="num relative flex h-14 w-40 items-center rounded-lg border-2 border-border px-4">
              <Chosen />
              <span className="ld-typed relative">{f.short.answer}</span>
            </span>
            {f.short.unit}
          </p>
        </Kind>
      </ol>
    </Scene>
  );
}

/** The teal "selected" mark of the real runner; it lands as you scroll. */
const Chosen = ({ round = false }: { round?: boolean }) => (
  <span
    aria-hidden
    className={clsx(
      "ld-chosen -inset-0.5 absolute border-2 border-primary bg-primary-soft",
      round ? "rounded-full" : "rounded-lg",
    )}
  />
);

function Kind({
  name,
  body,
  stem,
  children,
}: {
  name: string;
  body: string;
  stem: string;
  children: ReactNode;
}) {
  return (
    <li className="ld-kind grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-10">
      <div className="space-y-2">
        <h3 className="font-bold font-display text-3xl tracking-tight sm:text-4xl">
          {name}
        </h3>
        <p className="text-lg text-muted-foreground">{body}</p>
      </div>
      <div className="space-y-4 rounded-lg border border-border/70 bg-surface p-5 shadow-raised sm:p-6 dark:border-border">
        <p className="leading-relaxed">{stem}</p>
        {children}
      </div>
    </li>
  );
}

const RING = 2 * Math.PI * 54;

/** The same paper handed in: the stage holds while it is marked. */
export function Marking() {
  return (
    <Scene
      id="marking-heading"
      ink
      thread={{ motion: "harmonic", turns: 7 }}
      className="ld-pin"
    >
      <div className="ld-hold grid content-center items-center gap-5 pt-20 pb-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-12">
        <div className="space-y-3 sm:space-y-6">
          <h2 id="marking-heading" className="ld-title">
            {m.title}
          </h2>
          <p className="max-w-md text-ink-muted sm:text-lg">{m.body}</p>
          <Ladder />
        </div>
        <div className="space-y-3">
          <div className="rounded-xl bg-lane p-4 sm:p-7">
            <div className="flex items-center gap-5">
              <div className="relative size-24 shrink-0 sm:size-36">
                <svg
                  viewBox="0 0 120 120"
                  role="presentation"
                  aria-hidden
                  className="-rotate-90 size-full fill-none"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    className="stroke-lane-tick"
                    strokeWidth="8"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    className="ld-ring stroke-accent"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={RING}
                    strokeDashoffset={RING * (1 - m.share)}
                    style={{ "--ld-len": RING } as CSSProperties}
                  />
                </svg>
                <span className="ld-score num absolute inset-0 flex items-center justify-center font-bold font-display text-4xl sm:text-5xl">
                  {m.score}
                </span>
              </div>
              <p className="space-y-1">
                <span className="block font-display font-semibold text-xl">
                  {m.sheet}
                </span>
                <span className="block text-ink-muted">{m.outOf}</span>
              </p>
            </div>
            <ol className="mt-3 divide-y sm:mt-5 divide-lane-tick/60">
              {m.rows.map((row, i) => (
                <li
                  key={row.name}
                  className="ld-row flex min-h-12 items-center gap-3 py-1.5 sm:min-h-14 sm:py-2"
                  style={{ "--ld-i": i } as CSSProperties}
                >
                  <span
                    aria-hidden
                    className={clsx(
                      "flex size-8 shrink-0 items-center justify-center rounded-full",
                      row.full
                        ? "bg-success text-success-foreground"
                        : "bg-accent text-accent-foreground",
                    )}
                  >
                    {row.full ? (
                      <Check className="size-4.5" strokeWidth={3} />
                    ) : (
                      <CircleSlash2 className="size-4.5" strokeWidth={2.5} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-sm sm:text-base">
                      {row.name}
                    </span>
                    <span className="block text-ink-muted text-sm">
                      {row.note}
                    </span>
                  </span>
                  <span className="num font-bold font-display text-xl">
                    {row.points}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <p className="text-ink-muted text-sm">{m.release}</p>
        </div>
      </div>
    </Scene>
  );
}

/** 0,1 · 0,25 · 0,5 · 1: each step as high as what it is worth. */
function Ladder() {
  return (
    <ol
      aria-label={m.ladderLabel}
      className="flex h-24 max-w-sm items-end gap-2 sm:h-44"
    >
      {m.ladder.map((step, i) => (
        <li
          key={step.count}
          className="flex h-full flex-1 flex-col justify-end gap-1 text-center"
        >
          <span
            className={clsx(
              "num font-bold font-display sm:text-lg",
              i === m.reached && "text-accent",
            )}
          >
            {step.points}
          </span>
          <span
            aria-hidden
            className={clsx(
              "ld-step rounded-t-sm",
              i === m.reached ? "bg-accent" : "bg-lane-tick",
            )}
            style={
              { height: `${step.share * 62}%`, "--ld-i": i } as CSSProperties
            }
          />
          <span className="text-ink-muted text-sm">{step.count}</span>
        </li>
      ))}
    </ol>
  );
}
