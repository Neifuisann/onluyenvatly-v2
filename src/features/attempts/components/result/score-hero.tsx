import { ArrowDown, ArrowRight, ArrowUp, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Mascot, type MascotPose } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { TierBadge, TierEmblem } from "@/features/rating/components/tier-badge";
import { TierTrack } from "@/features/rating/components/tier-track";
import { tierOf } from "@/features/rating/domain/rating";
import {
  formatRating,
  ratingCopy,
  tierNames,
  tierTrackCopy,
} from "@/features/rating/messages";
import type { AttemptRatingEvent } from "@/features/rating/queries";
import { formatClock, formatDateTime, formatScore } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { correctCount } from "../../domain/review";
import { resultCopy as t } from "../../messages";
import type { AttemptView } from "../../queries";
import { resultNextCopy as next } from "../../result-copy";
import { CountUp } from "./count-up";

/** The bunny cheers a great score and encourages a low one, never blames (07 §1.5). */
function reaction(score10: number): { pose: MascotPose; message: string } {
  if (score10 >= 8) return { pose: "celebrate", message: t.good };
  if (score10 >= 5) return { pose: "ok", message: t.okay };
  return { pose: "keep-going", message: t.keepGoing };
}

const HUB = { x: 160, y: 160 };
const R = 128;
/** 0 to 10 over 150 degrees; 0° points up. */
const angleOf = (score10: number) =>
  (Math.min(10, Math.max(0, score10)) - 5) * 15;
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  const round = (x: number) => Math.round(x * 100) / 100;
  return [
    round(HUB.x + r * Math.sin(a)),
    round(HUB.y - r * Math.cos(a)),
  ] as const;
};
const ARC = `M${at(-75, R).join(" ")}A${R} ${R} 0 0 1 ${at(75, R).join(" ")}`;

/**
 * The score on a moving-coil meter: the needle overshoots and settles, as a
 * damped pointer does (CSS only, styles/student.css). A good score sends
 * wavefronts out from where it settles.
 */
function ScoreDial({ score10, rings }: { score10: number; rings: number }) {
  const angle = angleOf(score10);
  const [tipX, tipY] = at(angle, R);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 178"
      fill="none"
      className="block w-full overflow-visible"
    >
      {Array.from({ length: rings }, (_, i) => (
        <circle
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
          key={i}
          cx={tipX}
          cy={tipY}
          strokeWidth="2"
          className="st-ring stroke-accent"
          style={{ ["--i" as string]: i }}
        />
      ))}
      <path d={ARC} strokeWidth="14" className="stroke-ink-foreground/12" />
      {score10 > 0 && (
        <path
          d={ARC}
          pathLength={100}
          strokeWidth="14"
          strokeDasharray="100 200"
          strokeDashoffset={100 - Math.min(10, score10) * 10}
          className="st-reading stroke-accent"
        />
      )}
      {Array.from({ length: 21 }, (_, i) => {
        const deg = angleOf(i / 2);
        const whole = i % 2 === 0;
        const [x1, y1] = at(deg, 114);
        const [x2, y2] = at(deg, whole ? 104 : 109);
        return (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed scale
            key={i}
            d={`M${x1} ${y1}L${x2} ${y2}`}
            strokeWidth={whole ? 2.5 : 1.5}
            strokeLinecap="round"
            className="stroke-ink-muted"
          />
        );
      })}
      {[0, 2, 4, 6, 8, 10].map((s) => {
        const [x, y] = at(angleOf(s), 147);
        return (
          <text
            key={s}
            x={x}
            y={y + 5}
            textAnchor="middle"
            className="num fill-ink-muted font-semibold text-[0.875rem]"
          >
            {s}
          </text>
        );
      })}
      <g className="st-needle" style={{ ["--angle" as string]: `${angle}deg` }}>
        <path
          d="M156 160L159 46H161L164 160Z"
          className="fill-ink-foreground"
        />
        <path
          d="M160 160V178"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-ink-foreground"
        />
      </g>
      <circle cx={HUB.x} cy={HUB.y} r="11" className="fill-accent" />
      <circle cx={HUB.x} cy={HUB.y} r="4" className="fill-ink" />
    </svg>
  );
}

/**
 * Big score /10, points, time and the rating change (07 §4, §5.4). Only the
 * stored marks are read here; nothing in it depends on the answers.
 */
export function ScoreHero({
  attempt,
  lessonTitle,
  rating,
  hasReview,
}: {
  attempt: AttemptView;
  lessonTitle: string;
  rating: AttemptRatingEvent | null;
  hasReview: boolean;
}) {
  const score10 = attempt.score10 ?? 0;
  const { pose, message } = reaction(score10);
  const total = attempt.items.length;
  const right = correctCount(attempt.items, attempt.earned);
  const missed = total - right;
  // A low score reads the answers first; a good one is free to go again.
  const reviewFirst = hasReview && missed > 0;
  return (
    <header className="flex flex-col gap-5">
      <div className="space-y-1">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-muted-foreground text-xs">
          <span className="eyebrow">{t.title}</span>
          {attempt.submittedAt && (
            <span>{t.submittedAt(formatDateTime(attempt.submittedAt))}</span>
          )}
        </p>
        <h1 className="heading-page break-words">{lessonTitle}</h1>
      </div>
      <section
        aria-label={t.scoreLabel}
        className="st-dial relative isolate overflow-hidden rounded-xl bg-ink text-ink-foreground shadow-raised"
      >
        <span
          aria-hidden
          className="-z-10 -translate-x-1/2 absolute top-0 left-1/2 h-72 w-[36rem] rounded-full bg-primary/30 blur-3xl"
        />
        <div className="mx-auto w-full max-w-[26rem] px-4 pt-5 sm:px-5 sm:pt-8">
          <ScoreDial
            score10={score10}
            rings={score10 >= 8 ? 4 : score10 >= 5 ? 1 : 0}
          />
        </div>
        <p className="text-center">
          <span className="num font-bold font-display text-7xl leading-none tracking-tight sm:text-8xl">
            <span className="sr-only">{formatScore(score10)}</span>
            <span aria-hidden>
              <CountUp value={score10} durationMs={1400} />
            </span>
          </span>{" "}
          <span className="text-ink-muted text-xl">{t.outOf}</span>
        </p>
        <div className="flex items-end justify-center gap-4 px-5 pt-3 sm:gap-6 sm:px-8 sm:pt-5">
          <Mascot
            pose={pose}
            size={128}
            priority
            className={cn(
              "w-20 shrink-0 sm:w-32",
              score10 >= 8 ? "st-cheer" : "animate-pop",
            )}
          />
          <p className="max-w-64 self-center text-balance font-display font-semibold text-xl leading-tight tracking-tight sm:text-2xl">
            {message}
          </p>
        </div>
        <ul className="mt-4 grid grid-cols-[1fr_1fr_1.35fr] divide-x divide-ink-foreground/12 border-ink-foreground/12 border-y bg-ink-foreground/5">
          <Figure value={`${right}/${total}`} label={` ${next.correct}`} />
          <Figure
            value={`${formatScore(attempt.score ?? 0)}/${formatScore(attempt.maxScore)}`}
            label={` ${next.points}`}
          />
          <Figure
            value={
              attempt.timeTakenSec === null
                ? "–"
                : formatClock(attempt.timeTakenSec)
            }
            label={` ${next.time}`}
          />
        </ul>
        <div className="p-5 sm:px-8 sm:py-6">
          {rating ? (
            <RatingChange rating={rating} />
          ) : (
            <p className="text-center text-ink-muted text-sm">
              {ratingCopy.notRated}
            </p>
          )}
        </div>
      </section>
      <section
        aria-labelledby="next-step"
        className={cn(
          cardClass,
          "flex flex-col gap-4 p-5 sm:flex-row sm:items-center",
        )}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <h2 id="next-step" className="heading-section">
            {next.heading}
          </h2>
          <p className="text-muted-foreground text-sm">
            {missed === 0
              ? next.perfect
              : hasReview
                ? next.reviewFirst(missed)
                : next.hidden}
          </p>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-3 sm:flex">
          {hasReview && (
            <a
              href="#review"
              className={buttonVariants({
                variant: reviewFirst ? "default" : "secondary",
                size: "lg",
                className: "px-5",
              })}
            >
              {t.review}
            </a>
          )}
          <Link
            // Personalized practice (S7-06) goes back to the mistakes bank.
            href={attempt.lessonId ? `/lessons/${attempt.lessonId}` : "/review"}
            className={buttonVariants({
              variant: reviewFirst ? "secondary" : "default",
              size: "lg",
              className: cn("px-5", !hasReview && "col-span-2"),
            })}
            prefetch={false}
          >
            <RotateCcw aria-hidden />
            {attempt.lessonId ? t.retake : t.backToReview}
          </Link>
        </div>
      </section>
    </header>
  );
}

/** One number of the result strip, with its unit under it. */
function Figure({ value, label }: { value: string; label: string }) {
  return (
    <li className="px-2 py-4 text-center">
      <span className="num block font-bold font-display text-xl leading-tight tracking-tight sm:text-2xl">
        {value}
      </span>
      <span className="block text-ink-muted text-xs sm:text-sm">{label}</span>
    </li>
  );
}

function RatingChange({ rating }: { rating: AttemptRatingEvent }) {
  const { before, after, delta } = rating;
  const tierUp = after > before && tierOf(after) !== tierOf(before);
  const Icon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : ArrowRight;
  return (
    <div className="mx-auto max-w-md space-y-3">
      {tierUp && (
        <p className="flex items-center justify-center gap-2 font-display font-semibold text-accent text-lg">
          <TierEmblem tier={tierOf(after)} size={44} className="animate-pop" />
          {tierTrackCopy.up(tierNames[tierOf(after)])}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm">
        <span className="text-ink-muted">
          {ratingCopy.label}{" "}
          <span className="num font-semibold text-ink-foreground">
            {ratingCopy.change(formatRating(before), formatRating(after))}
          </span>
        </span>
        <span
          className={cn(
            "num inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold",
            delta > 0 && "bg-success-soft text-success-text",
            delta < 0 && "bg-danger-soft text-danger-text",
            delta === 0 && "bg-ink-foreground/10",
          )}
        >
          <Icon aria-hidden className="size-4" />
          <span aria-hidden>
            {delta > 0 ? `+${delta}` : delta < 0 ? `−${-delta}` : "0"}
          </span>
          <span className="sr-only">
            {delta > 0
              ? ratingCopy.up(delta)
              : delta < 0
                ? ratingCopy.down(-delta)
                : ratingCopy.same}
          </span>
        </span>
        <TierBadge rating={after} className="text-foreground" />
      </div>
      <TierTrack rating={after} before={before} onInk className="text-center" />
    </div>
  );
}
