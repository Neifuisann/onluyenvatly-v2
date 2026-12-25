"use client";

import { Play } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useOpenRunner } from "@/features/attempts/components/use-open-runner";
import { REVIEW_SIZES } from "../domain/practice";
import { reviewCopy as t } from "../messages";

/**
 * "Tạo bài ôn tập" (S7-06): size 10/20/30 under the page's filters. A plain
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
      <fieldset className="grid gap-2">
        <legend className="mb-1 font-medium text-sm">{t.size}</legend>
        <div className="grid grid-cols-3 gap-2 sm:flex">
          {REVIEW_SIZES.map((n, i) => (
            <label
              key={n}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-border bg-surface px-2 sm:px-4 font-medium text-sm transition-colors has-checked:border-primary has-checked:bg-primary-soft"
            >
              <input
                type="radio"
                name="count"
                value={n}
                defaultChecked={i === 0}
                className="size-4 accent-primary"
              />
              {t.sizeOption(n)}
            </label>
          ))}
        </div>
      </fieldset>
      <Button
        type="submit"
        size="lg"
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
