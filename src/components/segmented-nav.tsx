import Link from "next/link";
import {
  segmentedActiveClass,
  segmentedItemClass,
  segmentedTrackClass,
} from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

export type SegmentedItem = {
  key: string;
  href: string;
  label: string;
  /** Shown as a small pill after the label; hidden when 0 or missing. */
  count?: number | undefined;
  active: boolean;
};

/**
 * Link-based segmented control (07 §3.3): a muted track with the current
 * choice on a raised pill, the same shape as the catalog's grade switch.
 * The URL is the state, so each segment is a link with `aria-current`.
 */
export function SegmentedNav({
  label,
  items,
  layout = "fit",
  landmark,
  className,
}: {
  label: string;
  items: readonly SegmentedItem[];
  /**
   * `fit` (one row, scrolls when long), `fill` (stretches on phones, the
   * options sharing the width), `wrap` (many options, e.g. class names).
   */
  layout?: "fit" | "fill" | "wrap";
  /** Wrap in a `<nav>` named `label`, for a switch that is a page's navigation. */
  landmark?: boolean;
  className?: string;
}) {
  const list = (
    <ul
      aria-label={landmark ? undefined : label}
      className={cn(
        segmentedTrackClass,
        layout === "fill" && "w-full sm:w-fit",
        layout === "wrap" && "flex-wrap gap-y-1 overflow-visible rounded-3xl",
        className,
      )}
    >
      {items.map((item) => (
        <li
          key={item.key}
          className={cn("shrink-0", layout === "fill" && "flex-1 sm:flex-none")}
        >
          <Link
            href={item.href}
            prefetch={false}
            scroll={false}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              segmentedItemClass,
              layout === "fill" && "w-full",
              item.active && segmentedActiveClass,
            )}
          >
            {item.label}
            {item.count ? (
              <span
                className={cn(
                  "num inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-bold text-[0.6875rem] leading-none",
                  item.active
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface text-foreground",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
  return landmark ? <nav aria-label={label}>{list}</nav> : list;
}
