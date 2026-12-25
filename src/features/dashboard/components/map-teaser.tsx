import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cardClass } from "@/components/ui/card";
import type { chapterCoverage } from "@/features/profile/domain/mastery";
import { cn } from "@/lib/utils";
import { dashboardCopy as t } from "../messages";

/**
 * The way to "Bản đồ kiến thức" on the profile (B-07): which chapters of my
 * grade I have handed something in for, as terminals on one wire. Only that:
 * the marks need the profile's own read.
 */
export function MapTeaser({
  coverage,
  className,
}: {
  coverage: NonNullable<ReturnType<typeof chapterCoverage>>;
  className?: string;
}) {
  const { chapters, done, total, grade } = coverage;
  return (
    <Link
      href="/profile#ban-do"
      prefetch={false}
      className={cn(
        cardClass,
        "group flex flex-col justify-between gap-4 p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-raised lg:p-6",
        className,
      )}
    >
      <span className="font-semibold text-muted-foreground text-sm">
        {t.mapTitle}
      </span>
      <span aria-hidden className="pg-wire">
        {chapters.map((c) => (
          <i key={c.title} data-on={c.done || undefined} />
        ))}
      </span>
      <span className="flex items-end justify-between gap-2">
        <span>
          <span className="block font-display font-semibold text-xl leading-tight tracking-tight">
            {done ? t.mapCoverage(done, total) : t.mapNone}
          </span>
          <span className="mt-0.5 block text-muted-foreground text-sm">
            {done ? t.mapSub(grade) : t.mapNoneSub(total, grade)}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-primary"
        />
      </span>
    </Link>
  );
}
