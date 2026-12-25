"use client";

import { Check, CircleCheck, Copy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { type ClassMissing, reminderText } from "../../domain/missing";
import { lessonResultsCopy } from "../../messages";

const t = lessonResultsCopy.missing;

/**
 * Who hasn't handed the lesson in, class by class, with a ready-made
 * reminder to paste into the class chat. Nothing is sent from here.
 */
export function MissingStudents({
  lessonId,
  lessonTitle,
  classes,
}: {
  lessonId: number;
  lessonTitle: string;
  classes: readonly ClassMissing[];
}) {
  return (
    <section
      aria-labelledby="missing-heading"
      className={cn(cardClass, "flex flex-col gap-4 p-5")}
    >
      <h2 id="missing-heading" className="heading-section">
        {t.heading}
      </h2>
      <ul className="flex flex-col gap-5">
        {classes.map((c) => (
          <li key={c.classId} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div className="min-w-0">
                <h3 className="break-words font-semibold">{c.className}</h3>
                <p className="num text-muted-foreground text-sm">
                  {t.count(c.missing.length, c.total)}
                </p>
              </div>
              {c.missing.length > 0 && (
                <CopyReminder
                  className={c.className}
                  text={() =>
                    reminderText(
                      {
                        lesson: t.reminderLesson(lessonTitle),
                        className: c.className,
                        heading: t.reminderHeading(c.missing.length),
                      },
                      c.missing.map((m) => m.fullName),
                      `${window.location.origin}/lessons/${lessonId}`,
                    )
                  }
                />
              )}
            </div>
            {c.missing.length ? (
              <ul
                aria-label={t.listLabel(c.className)}
                className="flex flex-wrap gap-2"
              >
                {c.missing.map((m) => (
                  <li key={m.userId}>
                    <Link
                      href={`/admin/students/${m.userId}`}
                      prefetch={false}
                      className="inline-flex min-h-9 items-center gap-2 rounded-full bg-muted px-3.5 py-1.5 font-medium text-sm transition-colors hover:bg-primary-soft hover:text-primary"
                    >
                      {m.fullName}
                      {m.started && (
                        <span className="text-accent-text text-xs">
                          {t.started}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-2 text-sm text-success-text">
                <CircleCheck aria-hidden className="size-4" />
                {t.all}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function CopyReminder({
  className,
  text,
}: {
  /** The school class, for the button's name. */
  className: string;
  text: () => string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      aria-label={state === "idle" ? t.copyFor(className) : undefined}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          setState("copied");
        } catch {
          setState("failed");
        }
        setTimeout(() => setState("idle"), 2500);
      }}
    >
      {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">
        {state === "copied" ? t.copied : state === "failed" ? t.failed : t.copy}
      </span>
    </Button>
  );
}
