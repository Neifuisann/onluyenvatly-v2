import { SegmentedNav } from "@/components/segmented-nav";
import {
  type LeaderboardFilters as Filters,
  LEADERBOARD_PERIODS,
  leaderboardHref,
} from "../domain/leaderboard";
import { leaderboardCopy as t } from "../messages";

/**
 * Period switch + class chips (B-03: the student's own classes). Plain links
 * (URL state, no client JS), like the catalog's chips.
 */
export function LeaderboardFilters({
  filters,
  classes,
}: {
  /** `classId` is the class shown. */
  filters: Filters;
  classes: readonly { id: number; name: string }[];
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <SegmentedNav
        label={t.periodGroup}
        layout="fill"
        items={LEADERBOARD_PERIODS.map((period) => ({
          key: period,
          href: leaderboardHref(filters, { period }),
          label: t.periods[period],
          active: filters.period === period,
        }))}
      />
      {classes.length > 1 && (
        <SegmentedNav
          label={t.classGroup}
          layout="wrap"
          items={classes.map((c) => ({
            key: String(c.id),
            href: leaderboardHref(filters, { classId: c.id }),
            label: c.name,
            active: filters.classId === c.id,
          }))}
        />
      )}
    </div>
  );
}
