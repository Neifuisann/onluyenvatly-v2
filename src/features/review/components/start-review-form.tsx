"use client";

import { Play } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { labelClass } from "@/components/ui/label";
import { SegmentedControl } from "@/components/ui/segmented";
import { useOpenRunner } from "@/features/attempts/components/use-open-runner";
import { REVIEW_SIZES, sizesFor } from "../domain/practice";
import { reviewCopy as t } from "../messages";

/**
 * "Tạo bài ôn tập" (S7-06): size 10/20/30 under the page's filters, asked only
 * when there is more than one way to answer. A plain
 * form posting to `/api/review/start`, which opens the runner.
 */
export function StartReviewForm({
  chapter,
  type,
  available,
}: {
  chapter: string | null;
  type: string | null;
  available: number;
}) {
  const { onSubmit, pending, error } = useOpenRunner(t.failed);
  const sizes = sizesFor(available);
  return (
    <form
      action="/api/review/start"
      method="post"
      onSubmit={onSubmit}
      className="grid gap-4"
    >
      {error && <Alert variant="danger">{error}</Alert>}
      <input type="hidden" name="chapter" value={chapter ?? ""} />
      <input type="hidden" name="type" value={type ?? ""} />
      {sizes.length > 1 ? (
        <div className="grid gap-2">
          {/* The visible caption; the control's own legend names it. */}
          <p aria-hidden className={labelClass}>
            {t.size}
          </p>
          <SegmentedControl
            legend={t.size}
            name="count"
            defaultValue={String(sizes[0])}
            options={sizes.map((n) => ({
              value: String(n),
              label: n >= available ? t.sizeAll(available) : t.sizeOption(n),
            }))}
          />
        </div>
      ) : (
        <input type="hidden" name="count" value={REVIEW_SIZES[0]} />
      )}
      <Button
        type="submit"
        size="lg"
        variant="accent"
        disabled={pending || available === 0}
        aria-disabled={pending || available === 0}
        className="w-full sm:w-fit"
      >
        <Play aria-hidden />
        {pending ? t.starting : t.start}
      </Button>
    </form>
  );
}
