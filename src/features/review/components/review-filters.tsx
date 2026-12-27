import { SegmentedNav } from "@/components/segmented-nav";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { QUESTION_TYPES } from "@/features/lessons/schema";
import {
  type BankSummary,
  type ReviewParams,
  reviewHref,
} from "../domain/practice";
import { reviewCopy as t } from "../messages";

/**
 * Chapter (a GET form, so the URL is shareable and Back works) and type
 * chips (links). Counts come from `summarizeBank`.
 */
export function ReviewFilters({
  params,
  summary,
}: {
  params: ReviewParams;
  summary: BankSummary;
}) {
  const typeCount = QUESTION_TYPES.reduce((s, q) => s + summary.types[q], 0);
  return (
    <section aria-label={t.filtersLabel} className="flex flex-col gap-4">
      {summary.chapters.length > 0 && (
        <form
          method="get"
          action="/review"
          className="flex flex-wrap items-end gap-2"
        >
          {params.type && (
            <input type="hidden" name="type" value={params.type} />
          )}
          <div className="grid min-w-0 flex-1 gap-1.5 sm:max-w-sm">
            <label htmlFor="review-chapter" className="font-medium text-sm">
              {t.chapter}
            </label>
            <Select
              id="review-chapter"
              name="chapter"
              defaultValue={params.chapter ?? ""}
            >
              <option value="">{t.allChapters}</option>
              {summary.chapters.map((c) => (
                <option key={c.name} value={c.name}>
                  {t.withCount(c.name, c.count)}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="secondary">
            {t.apply}
          </Button>
        </form>
      )}
      <SegmentedNav
        label={t.type}
        items={[
          {
            key: "all",
            href: reviewHref(params, { type: null }),
            label: t.withCount(t.allTypes, typeCount),
            active: params.type === null,
          },
          ...QUESTION_TYPES.map((q) => ({
            key: q,
            href: reviewHref(params, { type: q }),
            label: t.withCount(t.types[q], summary.types[q]),
            active: params.type === q,
          })),
        ]}
      />
    </section>
  );
}
