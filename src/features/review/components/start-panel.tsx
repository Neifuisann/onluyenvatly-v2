import { BookOpenText, CheckCheck } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { catalog } from "@/content/ly-thuyet/catalog";
import { relatedTopics } from "@/features/materials/domain/related";
import type { BankSummary, ReviewParams } from "../domain/practice";
import { reviewCopy as t } from "../messages";
import { StartReviewForm } from "./start-review-form";

/**
 * The one thing to do on `/review`: start a practice from the open mistakes,
 * under the page's filters. With a chapter chosen it also offers that
 * chapter's theory page.
 */
export function StartPanel({
  params,
  summary,
  grade,
}: {
  params: ReviewParams;
  summary: BankSummary;
  grade: number | null;
}) {
  const filters = [params.chapter, params.type && t.types[params.type]].filter(
    (x) => x !== null,
  );
  const topic = params.chapter
    ? relatedTopics(
        catalog,
        { title: "", chapter: params.chapter, grade },
        1,
      )[0]
    : undefined;
  return (
    <section
      aria-labelledby="start-review"
      className="dark relative isolate flex animate-rise flex-col gap-4 overflow-hidden rounded-xl bg-ink p-5 text-ink-foreground shadow-raised sm:p-7"
    >
      <Mascot
        pose="idea"
        size={132}
        className="absolute top-5 right-5 max-sm:hidden"
      />
      <div className="space-y-2 sm:pr-40">
        <h2 id="start-review" className="heading-section">
          {t.startTitle}
        </h2>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="num font-bold font-display text-5xl leading-none tracking-tight">
            {summary.matching}
          </span>
          <span className="font-medium">{t.startCount}</span>
          {summary.resolved > 0 && (
            <span className="inline-flex items-center gap-1 text-sm text-success-text">
              <CheckCheck aria-hidden className="size-4" />
              {t.resolved(summary.resolved)}
            </span>
          )}
        </p>
        {filters.length > 0 && (
          <p className="font-medium text-accent text-sm">
            {t.startFilter(filters)}
          </p>
        )}
        <p className="text-ink-muted text-sm">{t.startLead}</p>
      </div>
      <div className="space-y-1 text-sm">
        <p className="font-medium">{t.available(summary.practicable)}</p>
        {summary.matching > summary.practicable && (
          <p className="text-ink-muted">
            {t.hiddenNote(summary.matching - summary.practicable)}
          </p>
        )}
      </div>
      <StartReviewForm
        // A new filter starts from its own smallest size.
        key={`${params.chapter}|${params.type}`}
        chapter={params.chapter}
        type={params.type}
        available={summary.practicable}
      />
      {topic && (
        <Link
          href={topic.href}
          prefetch={false}
          className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-primary text-sm hover:underline"
        >
          <BookOpenText aria-hidden className="size-4 shrink-0" />
          {t.theory(topic.topic.title)}
        </Link>
      )}
    </section>
  );
}
