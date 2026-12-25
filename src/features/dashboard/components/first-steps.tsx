import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { dashboardCopy as t } from "../messages";

/**
 * First visit (nothing handed in yet): where the student is among three
 * steps. Without a class it carries the one thing to do; with one, the first
 * lesson above it does. It needs no dismiss button or storage; it goes away
 * after the first test.
 */
export function FirstSteps({
  className,
}: {
  /** The class I am in, null before a teacher adds me. */
  className: string | null;
}) {
  const steps = t.steps(className);
  const current = className === null ? 0 : 1;
  return (
    <section
      aria-labelledby="welcome-heading"
      className={cn(
        cardClass,
        "flex animate-rise items-center gap-6 p-5 sm:p-7",
      )}
    >
      <div className="min-w-0 flex-1 space-y-4">
        <h2 id="welcome-heading" className="heading-section">
          {t.stepsTitle}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {steps.map((step, i) => {
            const done = i < current;
            const now = i === current;
            return (
              <li
                key={step.title}
                aria-current={now ? "step" : undefined}
                className="flex gap-3"
              >
                <span
                  className={cn(
                    "num flex size-8 shrink-0 items-center justify-center rounded-full font-bold font-display text-sm",
                    done && "bg-success-soft text-success-text",
                    now && "bg-primary text-primary-foreground",
                    !done && !now && "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? (
                    <Check aria-hidden className="size-4" strokeWidth={3} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block font-semibold leading-8",
                      !now && "text-muted-foreground",
                    )}
                  >
                    {step.title}
                    {done && <span className="sr-only"> ({t.stepDone})</span>}
                  </span>
                  <span
                    className={cn(
                      "block text-muted-foreground text-sm",
                      // Phones: only the step to do now is spelled out.
                      !now && "max-sm:hidden",
                    )}
                  >
                    {step.body}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        {className === null && (
          <Link
            href="/classes"
            prefetch={false}
            className={buttonVariants({
              size: "lg",
              className: "max-sm:w-full",
            })}
          >
            {t.seeClasses}
            <ArrowRight aria-hidden />
          </Link>
        )}
      </div>
      <Mascot pose="teacher" size={140} className="hidden shrink-0 md:block" />
    </section>
  );
}
