import { Check, Layers, Repeat, Sparkles, Trophy } from "lucide-react";
import type * as React from "react";
import { Logo } from "@/components/logo";
import { Mascot, type MascotPose } from "@/components/mascot";
import { ThemeToggle } from "@/components/theme-toggle";
import { onboardingCopy as t } from "@/lib/messages";
import { cn } from "@/lib/utils";

const VALUES = [
  { icon: Layers, ...t.values.format },
  { icon: Sparkles, ...t.values.instant },
  { icon: Repeat, ...t.values.review },
  { icon: Trophy, ...t.values.rank },
] as const;

/**
 * The frame of every sign-in/sign-up screen (07 §2 public). Desktop: a navy
 * panel that says what the site is for, next to the form. Phones: the form
 * alone, under the bunny that matches the moment.
 */
export function AuthScreen({
  pose,
  title,
  lead,
  compactLead,
  compact = false,
  steps,
  children,
}: {
  pose: MascotPose;
  title: string;
  lead?: React.ReactNode;
  compactLead?: string;
  /** Fit the longer registration form in a typical laptop viewport. */
  compact?: boolean;
  /** Registration progress: 1 = sign up, 2 = teacher approves, 3 = practise. */
  steps?: 1 | 2;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside
        className={cn(
          "relative isolate m-3 hidden flex-col overflow-hidden rounded-2xl bg-ink p-6 text-ink-foreground lg:flex",
          !compact && "xl:p-10 2xl:p-14",
        )}
      >
        <Logo
          className={cn(
            "absolute top-6 left-6 z-10 text-ink-foreground",
            !compact && "xl:top-10 xl:left-10 2xl:top-14 2xl:left-14",
          )}
        />
        {/* Takes the height the words leave, up to the panel's top edge. */}
        <div
          className={cn(
            "-mt-6 relative mb-4 min-h-40 flex-1",
            !compact && "xl:-mt-10 2xl:-mt-14",
          )}
        >
          <PendulumWave className="absolute inset-x-0 top-0" />
          <Mascot
            pose={pose}
            size={compact ? 104 : 148}
            priority
            className="absolute right-0 bottom-2 animate-pop"
          />
        </div>
        <div className={cn(compact ? "space-y-6" : "space-y-8")}>
          <p className="font-bold font-display text-3xl leading-[1.35] tracking-tight xl:text-4xl 2xl:text-[2.5rem]">
            <span className="block">{t.headline[0]}</span>
            <span className="block text-accent">{t.headline[1]}</span>
          </p>
          <ul className={cn("grid", compact ? "gap-3" : "gap-4")}>
            {VALUES.map(({ icon: Icon, title: vt, body }) => (
              <li key={vt} className="flex gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink-foreground/10 text-accent">
                  <Icon aria-hidden className="size-5" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{vt}</span>
                  <span className="block text-ink-muted text-[0.8125rem] leading-relaxed xl:text-sm">
                    {body}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header
          className={cn(
            "flex shrink-0 items-center justify-between px-4 sm:px-6",
            compact ? "h-14" : "h-16",
          )}
        >
          <Logo narrow className="lg:invisible" />
          <ThemeToggle />
        </header>
        <main
          id="main"
          className={cn(
            "mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-5 pt-2",
            compact ? "pb-4" : "pb-12",
          )}
        >
          <div
            className={cn(
              "relative isolate mb-5 h-36 shrink-0 overflow-hidden rounded-xl bg-ink lg:hidden",
              compact && "hidden",
            )}
          >
            <PendulumWave small className="-z-10 absolute inset-x-0 top-0" />
            <Mascot
              pose={pose}
              size={88}
              priority
              className="absolute right-3 bottom-2 animate-pop"
            />
          </div>
          {steps && <Steps current={steps} compact={compact} />}
          <div
            className={cn(
              "space-y-2 text-center lg:text-left",
              compact ? "mb-4" : "mb-7",
            )}
          >
            <h1 className="heading-page">{title}</h1>
            {lead && (
              <p
                className={cn(
                  "text-muted-foreground text-sm",
                  !compact && "sm:text-base",
                )}
              >
                {compactLead ? (
                  <>
                    <span className="sm:hidden">{compactLead}</span>
                    <span className="hidden sm:inline">{lead}</span>
                  </>
                ) : (
                  lead
                )}
              </p>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

const PENDULUMS = Array.from({ length: 15 }, (_, i) => i);
/** Everything lines up again after this long. */
const CYCLE_S = 36;

/**
 * A pendulum wave seen along its beam: pendulum i swings 18 + i times per
 * cycle, so its length is (18 / (18 + i))² of the longest one (T² ∝ L).
 * CSS transforms only, a still wave under reduced motion.
 */
function PendulumWave({
  small = false,
  className,
}: {
  small?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("st-wave", small && "st-wave-small", className)}
    >
      {PENDULUMS.map((i) => {
        const swings = 18 + i;
        // Where each one is after 2.6 s: the still picture.
        const phase = Math.cos((2 * Math.PI * swings * 2.6) / CYCLE_S);
        return (
          <span
            key={i}
            className="st-pendulum"
            style={
              {
                "--len": `${Math.round((18 / swings) ** 2 * 1000) / 10}%`,
                "--half": `${Math.round((CYCLE_S / swings / 2) * 10000) / 10000}s`,
                "--still": `${Math.round(phase * 240) / 10}deg`,
                "--mix": `${Math.round((i / 14) * 100)}%`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/** Where a new student is in "đăng ký → giáo viên duyệt → luyện đề". */
function Steps({ current, compact }: { current: 1 | 2; compact: boolean }) {
  return (
    <ol
      aria-label={t.stepsLabel}
      className={cn(
        "flex items-center justify-center gap-2 lg:justify-start",
        compact ? "mb-3" : "mb-6",
      )}
    >
      {t.steps.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && (
              <span
                aria-hidden
                className={cn(
                  "h-0.5 w-4 rounded-full sm:w-6",
                  done || active ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-semibold text-xs",
                active && "bg-primary-soft text-foreground",
                done && "text-primary",
                !done && !active && "text-muted-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "num flex size-5 items-center justify-center rounded-full text-[0.6875rem]",
                  active || done
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted",
                )}
              >
                {done ? <Check className="size-3" strokeWidth={3} /> : n}
              </span>
              <span className={cn(!active && "max-sm:sr-only")}>{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
