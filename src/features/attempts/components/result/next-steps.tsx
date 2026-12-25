import { BookOpenText, ListChecks, Repeat2, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Losses } from "../../domain/review";
import { questionTypeNames, resultCopy } from "../../messages";
import { resultNextCopy as t } from "../../result-copy";

const stepLink =
  "inline-flex min-h-9 items-center text-primary underline-offset-4 hover:underline";

/** Questions named in the first step; the map below has them all. */
const FIRST = 4;

/**
 * "Bước tiếp theo": what the result says to do now. Read the questions that
 * cost the most, then the theory, then practise them. `losses` is null while
 * the answers are hidden: then nothing here tells right from wrong.
 */
export function NextSteps({
  losses,
  perfect,
  topics,
  practiseHref,
  againHref,
  practice,
  teacher,
}: {
  losses: Losses | null;
  /** Full marks, which the score says anyway. */
  perfect: boolean;
  /** Titles of the theory pages behind the lesson, linked in `#theory`. */
  topics: string[];
  /** The mistakes bank, when these questions may be practised. */
  practiseHref: string | null;
  againHref: string;
  /** A personalized practice goes back to the bank, not to a lesson. */
  practice: boolean;
  /** The teacher reads the student's losses, without the student's steps. */
  teacher: boolean;
}) {
  const missed = losses?.items ?? [];
  const uneven = (missed[0]?.lost ?? 0) > (missed.at(-1)?.lost ?? 0);
  const lead =
    missed.length > 0 && losses
      ? `${(teacher ? t.teacherLost : t.lost)(losses.total)}${
          losses.worst
            ? t.lostMost(
                questionTypeNames[losses.worst.type],
                losses.worst.lost,
              )
            : ""
        }.`
      : perfect
        ? teacher
          ? t.teacherPerfect
          : t.perfect
        : t.hidden;
  const steps: ReactNode[] = [];
  if (missed.length > 0)
    steps.push(
      <Step key="review" icon={ListChecks} title={t.reviewStep(missed.length)}>
        {uneven && <p>{t.reviewHint}</p>}
        <ul className="mt-2 flex flex-wrap gap-2">
          {missed.slice(0, FIRST).map(({ index, lost }) => (
            <li key={index}>
              <a
                href={`#question-${index + 1}`}
                aria-label={t.questionLabel(index + 1, lost)}
                className="num inline-flex h-11 items-center gap-1 rounded-full border border-border bg-surface px-3 sm:px-3.5 font-semibold text-foreground transition-colors hover:border-primary"
              >
                {t.question(index + 1)}
                <span className="font-medium text-danger-text">
                  {t.minus(lost)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Step>,
    );
  if (!teacher && !perfect && topics.length > 0)
    steps.push(
      <Step
        key="theory"
        icon={BookOpenText}
        title={
          <a href="#theory" className={stepLink}>
            {t.theoryStep}
          </a>
        }
      >
        <p>{topics.join(", ")}</p>
      </Step>,
    );
  if (!teacher && practiseHref && missed.length > 0)
    steps.push(
      <Step
        key="practise"
        icon={Repeat2}
        title={
          <Link href={practiseHref} prefetch={false} className={stepLink}>
            {t.practiseStep}
          </Link>
        }
      >
        <p>{t.practiseHint}</p>
      </Step>,
    );
  return (
    <section
      aria-labelledby="next-step"
      className={cn(cardClass, "flex flex-col gap-5 p-5 sm:p-6 print:hidden")}
    >
      <div className="space-y-0.5">
        <h2 id="next-step" className="heading-section">
          {teacher ? t.teacherHeading : t.heading}
        </h2>
        <p className="text-muted-foreground text-sm">{lead}</p>
      </div>
      {steps.length > 0 && <ol className="flex flex-col gap-5">{steps}</ol>}
      <div className="grid grid-cols-2 gap-3 sm:flex">
        {losses && (
          <a
            href="#review"
            className={buttonVariants({
              variant: missed.length > 0 ? "default" : "secondary",
              size: "lg",
              className: cn("px-5", teacher && "col-span-2"),
            })}
          >
            {resultCopy.review}
          </a>
        )}
        {!teacher && (
          <Link
            href={againHref}
            className={buttonVariants({
              variant: missed.length > 0 ? "secondary" : "default",
              size: "lg",
              className: cn("px-5", !losses && "col-span-2"),
            })}
            prefetch={false}
          >
            <RotateCcw aria-hidden />
            {practice ? resultCopy.backToReview : resultCopy.retake}
          </Link>
        )}
      </div>
    </section>
  );
}

function Step({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof ListChecks;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1 text-muted-foreground text-sm">
        <h3 className="flex min-h-9 items-center font-semibold text-base text-foreground">
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}
