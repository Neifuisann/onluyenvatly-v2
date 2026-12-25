import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { TIERS, tierOf } from "../domain/rating";
import { formatRating, tierTrackCopy as t, tierNames } from "../messages";

/** Ratings start near here, so Bronze's open end gets a visible length. */
const BRONZE_FROM = 1000;

/**
 * How far the rating is through its tier, and what the next tier needs (the
 * top tier is a full bar). The
 * words carry the meaning; the bar is decoration.
 */
export function TierTrack({
  rating,
  before,
  onInk = false,
  className,
}: {
  rating: number;
  /** Where it was: the bar moves from there once. */
  before?: number;
  onInk?: boolean;
  className?: string;
}) {
  const i = TIERS.findIndex((tier) => tier.id === tierOf(rating));
  const next = TIERS[i - 1];
  const from = Math.max(BRONZE_FROM, TIERS[i]?.min ?? BRONZE_FROM);
  const share = (r: number) =>
    next ? Math.min(1, Math.max(0, (r - from) / (next.min - from))) : 1;
  return (
    <div className={cn("space-y-1.5", className)}>
      <div
        aria-hidden
        className={cn(
          "h-2 overflow-hidden rounded-full",
          onInk ? "bg-ink-foreground/15" : "bg-muted",
        )}
      >
        <div
          className={cn(
            "st-tier-fill h-full rounded-full",
            onInk ? "bg-accent" : "bg-primary",
          )}
          style={
            {
              "--from": share(before ?? from),
              "--to": share(rating),
            } as CSSProperties
          }
        />
      </div>
      <p
        className={cn(
          "text-xs",
          onInk ? "text-ink-muted" : "text-muted-foreground",
        )}
      >
        {next
          ? t.toNext(formatRating(next.min - rating), tierNames[next.id])
          : t.top}
      </p>
    </div>
  );
}
