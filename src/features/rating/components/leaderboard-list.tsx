import type { CSSProperties } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { mediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import {
  initials,
  type LeaderboardPeriod,
  type LeaderboardView,
  type RankedEntry,
} from "../domain/leaderboard";
import { formatRating, ratingCopy, leaderboardCopy as t } from "../messages";
import { RatingDelta } from "./rating-delta";
import { TierBadge } from "./tier-badge";

/**
 * `LeaderboardTable` of 07 §4 as a list of rows, which fits 360 px. The
 * viewer's row is sticky: it stays in its place while visible and pins to the
 * top or bottom edge (above the mobile tabs) once scrolled away. CSS only.
 */
export function LeaderboardList({
  view,
  period,
}: {
  view: LeaderboardView;
  period: LeaderboardPeriod;
}) {
  const { shown, me, meBelow } = view;
  return (
    <ol aria-label={t.listLabel} className="flex flex-col gap-1.5">
      {shown.map((row) => (
        <Row
          key={row.userId}
          row={row}
          period={period}
          isMe={row.userId === me?.userId}
        />
      ))}
      {me && meBelow && (
        <>
          <li
            aria-hidden
            className="w-full py-1 text-center text-muted-foreground leading-none"
          >
            ⋮
          </li>
          <Row row={me} period={period} isMe />
        </>
      )}
    </ol>
  );
}

function Row({
  row,
  period,
  isMe,
}: {
  row: RankedEntry;
  period: LeaderboardPeriod;
  isMe: boolean;
}) {
  const byWeek = period === "week";
  return (
    <li
      className={cn(
        "grid w-full grid-cols-[2.25rem_2.25rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border/70 bg-surface shadow-card dark:border-border px-3 py-2.5",
        isMe &&
          "sticky top-[4.25rem] bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-10 border-primary bg-primary-soft shadow-card lg:top-4 lg:bottom-4",
      )}
    >
      <span
        className={cn(
          "num flex size-9 items-center justify-center rounded-full font-bold font-display",
          // Podium: metal as a ring, the number keeps full contrast.
          row.rank === 1 &&
            "bg-accent text-accent-foreground ring-2 ring-tier-gold",
          row.rank === 2 && "bg-muted ring-2 ring-tier-silver",
          row.rank === 3 && "bg-peach ring-2 ring-tier-bronze",
          row.rank > 3 && "text-muted-foreground text-sm",
        )}
      >
        <span className="sr-only">{t.rank(row.rank)}</span>
        <span aria-hidden>{row.rank}</span>
      </span>
      <Avatar row={row} className="size-9 text-xs" />
      <div className="min-w-0">
        <p className="line-clamp-3 break-words font-medium">{row.fullName}</p>
        {/* The "Bạn" chip sits here so it never truncates the name at 360 px. */}
        <p className="mt-0.5 flex items-center gap-2 text-muted-foreground text-xs">
          {isMe && (
            <span className="shrink-0 rounded-full bg-primary px-2 font-medium text-primary-foreground">
              {t.me}
            </span>
          )}
          {row.className && <span>{row.className}</span>}
          <TierBadge rating={row.rating} className="py-0" />
        </p>
      </div>
      <div className="flex flex-col items-end gap-0.5 text-right">
        {byWeek ? (
          <>
            <RatingDelta value={row.weekDelta} label={t.weekChange} strong />
            <RatingValue rating={row.rating} />
          </>
        ) : (
          <>
            <RatingValue rating={row.rating} strong />
            <RatingDelta value={row.weekDelta} label={t.weekChange} />
          </>
        )}
      </div>
    </li>
  );
}

/** Second left, first in the middle and highest, third right. */
const PLACES = [
  { at: 1, metal: "var(--tier-silver)", step: "h-14", avatar: "size-14" },
  { at: 0, metal: "var(--tier-gold)", step: "h-20", avatar: "size-18" },
  { at: 2, metal: "var(--tier-bronze)", step: "h-10", avatar: "size-14" },
] as const;

/**
 * The first three on their steps. A picture of the list below, which keeps
 * every row, so it is hidden from screen readers. A tie or a short board has
 * no podium.
 */
export function LeaderboardPodium({ view }: { view: LeaderboardView }) {
  const top = view.shown.slice(0, 3);
  if (top.length < 3 || top.some((r, i) => r.rank !== i + 1)) return null;
  return (
    <div
      aria-hidden
      className="mx-auto grid w-full max-w-lg grid-cols-3 items-end px-2"
    >
      {PLACES.map((p) => {
        const row = top[p.at];
        return (
          row && (
            <div
              key={p.at}
              className="st-podium flex min-w-0 flex-col items-center"
              style={
                {
                  "--st-metal": p.metal,
                  "--st-wait": `${(2 - p.at) * 110}ms`,
                } as CSSProperties
              }
            >
              <Avatar
                row={row}
                className={cn(p.avatar, "text-lg ring-3 ring-(--st-metal)")}
              />
              <p className="mt-2 max-w-full truncate px-1 font-display font-semibold">
                {row.fullName.trim().split(/\s+/).at(-1)}
              </p>
              <div
                className={cn(
                  "st-step num mt-2 flex w-full justify-center rounded-t-md pt-1.5 font-bold font-display text-2xl",
                  p.step,
                )}
              >
                {row.rank}
              </div>
            </div>
          )
        );
      })}
    </div>
  );
}

function Avatar({ row, className }: { row: RankedEntry; className: string }) {
  const src = row.avatarPath ? mediaUrl(row.avatarPath) : null;
  return src ? (
    // biome-ignore lint/performance/noImgElement: ADR-006, pre-sized upload
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn("rounded-full bg-muted object-cover", className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center rounded-full bg-muted font-medium text-muted-foreground",
        className,
      )}
    >
      {initials(row.fullName)}
    </span>
  );
}

function RatingValue({ rating, strong }: { rating: number; strong?: boolean }) {
  return (
    <span
      className={cn(
        "num",
        strong ? "font-semibold" : "text-muted-foreground text-xs",
      )}
    >
      <span className="sr-only">{ratingCopy.label} </span>
      {formatRating(rating)}
    </span>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="flex flex-col gap-1.5">
      {["a", "b", "c", "d", "e", "f", "g", "h"].map((key) => (
        <Skeleton key={key} className="h-[3.75rem] w-full rounded-lg" />
      ))}
    </div>
  );
}
