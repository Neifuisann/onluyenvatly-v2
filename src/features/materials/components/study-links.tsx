import { BookOpenText, ChevronRight, FlaskConical } from "lucide-react";
import Link from "next/link";
import { cardClass } from "@/components/ui/card";
import { catalog } from "@/content/ly-thuyet/catalog";
import { labFor } from "@/features/labs/domain/topics";
import { labFrameCopy } from "@/features/labs/messages";
import { cn } from "@/lib/utils";
import { relatedTopics } from "../domain/related";
import { materialsCopy as t } from "../messages";

/**
 * The theory behind a lesson (B-17), on its page and under a result. Renders
 * nothing for a mixed test. Plain links: no query, no script.
 */
export function StudyLinks({
  lesson,
  className,
}: {
  lesson: { title: string; chapter: string | null; grade: number | null };
  className?: string;
}) {
  const topics = relatedTopics(catalog, lesson);
  if (!topics.length) return null;
  return (
    <section
      aria-labelledby="study-heading"
      className={cn("min-w-0 space-y-3", className)}
    >
      <h2 id="study-heading" className="heading-section">
        {t.studyTitle}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {topics.map((r) => {
          const lab = labFor(r.grade, r.topic.slug);
          const Icon = lab ? FlaskConical : BookOpenText;
          return (
            <li key={r.href} className="flex">
              <Link
                href={r.href}
                prefetch={false}
                className={cn(
                  cardClass,
                  "flex w-full items-center gap-3 p-4 transition-colors hover:border-primary",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-md",
                    lab
                      ? "bg-accent-soft text-accent-text"
                      : "bg-primary-soft text-primary",
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">
                    {r.topic.title}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {lab ? labFrameCopy.badge : r.chapter.title}
                  </span>
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
