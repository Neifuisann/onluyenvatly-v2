import { Check, Contrast, Minus, X } from "lucide-react";
import type { Outcome } from "@/features/grading/domain/grade";
import { formatScore } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ReviewPart } from "../../domain/review";
import { questionTypeNames, reviewCopy as t } from "../../messages";

const mark: Record<Outcome, { icon: typeof Check; chip: string }> = {
  correct: {
    icon: Check,
    chip: "bg-success-soft text-success-text hover:border-success-text",
  },
  partial: {
    icon: Contrast,
    chip: "bg-accent-soft text-accent-text hover:border-accent-text",
  },
  wrong: {
    icon: X,
    chip: "bg-danger-soft text-danger-text hover:border-danger-text",
  },
  blank: {
    icon: Minus,
    chip: "bg-muted text-muted-foreground hover:border-muted-foreground",
  },
};

/**
 * The whole test at a glance: points per question type, and one chip per
 * question that leads to its review. Server-rendered links; `ReviewList`
 * handles the jump, as a filter may be hiding the question.
 */
export function QuestionMap({ parts }: { parts: ReviewPart[] }) {
  return (
    <div className="flex flex-col gap-5 rounded-xl border border-border/70 bg-surface p-5 shadow-card sm:p-6 dark:border-border">
      {parts.map((part) => (
        <section
          key={part.type}
          aria-label={questionTypeNames[part.type]}
          className="flex flex-col gap-2.5"
        >
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
            <span className="font-semibold">
              {questionTypeNames[part.type]}
            </span>
            <span className="num text-muted-foreground">
              {t.partScore(
                part.right,
                part.items.length,
                formatScore(part.earned),
                formatScore(part.max),
              )}
            </span>
          </p>
          <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
            {part.items.map(({ index, outcome }) => {
              const { icon: Icon, chip } = mark[outcome];
              return (
                <li key={index}>
                  <a
                    href={`#question-${index + 1}`}
                    aria-label={t.mapItem(index + 1, t.outcome[outcome])}
                    className={cn(
                      "num flex h-12 flex-col items-center justify-center gap-0.5 rounded-md border-2 border-transparent font-semibold text-sm leading-none transition-colors",
                      chip,
                    )}
                  >
                    {index + 1}
                    <Icon aria-hidden className="size-3.5" strokeWidth={3} />
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
