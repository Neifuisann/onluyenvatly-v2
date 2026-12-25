import { ArrowRight, ExternalLink, FlaskConical, Sigma } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { cardClass } from "@/components/ui/card";
import { catalog } from "@/content/ly-thuyet/catalog";
import { FORMULAS_PATH } from "@/features/formulas/domain/sheet";
import { formulasCopy } from "@/features/formulas/messages";
import { labFor } from "@/features/labs/domain/topics";
import { labFrameCopy } from "@/features/labs/messages";
import { TopicGlyph } from "@/features/lessons/components/topic-glyph";
import { lessonTopic } from "@/features/lessons/domain/topic";
import { GradeMap } from "@/features/materials/components/grade-map";
import { TopicSearch } from "@/features/materials/components/topic-search";
import {
  chapterAnchor,
  gradeAnchor,
  topicHref,
} from "@/features/materials/domain/materials";
import { materialsCopy as t } from "@/features/materials/messages";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: t.indexTitle,
  description: t.indexLead,
  alternates: { canonical: "/ly-thuyet" },
};

/**
 * `/ly-thuyet` (S8-02): every theory topic by grade and chapter, under a map
 * of the grade. Static; the search runs in the browser over the same catalog.
 */
export default function TheoryIndexPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        title={<span className="study-title">{t.indexTitle}</span>}
        lead={t.indexLead}
      />
      <TopicSearch catalog={catalog} />
      <Link href={FORMULAS_PATH} prefetch={false} className="study-to-formulas">
        <span aria-hidden>
          <Sigma />
        </span>
        <span className="min-w-0 flex-1">
          <strong>{formulasCopy.theoryLinkTitle}</strong>
          <span>{formulasCopy.theoryLinkBody}</span>
        </span>
        <ArrowRight aria-hidden />
      </Link>
      <div className="sticky top-18 z-20 flex flex-wrap items-center gap-x-5 gap-y-2">
        <nav
          aria-label={t.gradeNav}
          className="rounded-full border border-border bg-surface p-1 shadow-raised"
        >
          <ul className="flex gap-1">
            {catalog.map((g) => (
              <li key={g.grade}>
                <a
                  href={`#${gradeAnchor(g.grade)}`}
                  className="inline-flex h-11 items-center rounded-full px-5 font-semibold text-sm transition-colors hover:bg-primary-soft"
                >
                  {t.grade(g.grade)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="flex items-center gap-2.5 text-muted-foreground text-sm">
        <LabMark />
        {t.labLegend}
      </p>
      {catalog.map((g) => (
        <section
          key={g.grade}
          id={gradeAnchor(g.grade)}
          aria-labelledby={`${gradeAnchor(g.grade)}-title`}
          className="scroll-mt-36 space-y-4 pb-8"
        >
          <GradeMap grade={g} />
          <ul className="gap-4 md:columns-2 lg:columns-3">
            {g.chapters.map((chapter, n) => (
              <li
                key={chapter.slug}
                id={chapterAnchor(g.grade, chapter.slug)}
                className={cn(
                  cardClass,
                  "study-chapter mb-4 break-inside-avoid scroll-mt-36 p-4 sm:p-5",
                )}
              >
                <div className="flex items-start gap-3">
                  <span aria-hidden className="study-chapter-no num">
                    {n + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="heading-section">{chapter.title}</h3>
                    <p className="text-muted-foreground text-sm">
                      {t.topicCount(chapter.topics.length)}
                      {chapter.description !== chapter.title &&
                        ` · ${chapter.description}`}
                    </p>
                  </div>
                  <TopicGlyph
                    topic={lessonTopic(chapter.title)}
                    className="size-10 rounded-md"
                  />
                </div>
                <ol className="study-line">
                  {chapter.topics.map((topic) => {
                    const lab = labFor(g.grade, topic.slug);
                    return (
                      <li key={topic.slug}>
                        <Link
                          href={topicHref(g.grade, chapter.slug, topic.slug)}
                          prefetch={false}
                        >
                          {lab ? (
                            <LabMark />
                          ) : (
                            <span aria-hidden className="study-halt" />
                          )}
                          <span>
                            {topic.title}
                            {lab && (
                              <span className="sr-only">
                                {` (${labFrameCopy.badge})`}
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
                {chapter.links.length > 0 && (
                  <details className="mt-3 rounded-md border border-border/70 px-3">
                    <summary className="flex min-h-11 cursor-pointer items-center font-medium text-sm">
                      {t.chapterLinks} ({chapter.links.length})
                    </summary>
                    <ul className="space-y-1 pb-3">
                      {chapter.links.map((link) => (
                        <li key={link.url}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 text-primary text-sm underline-offset-4 hover:underline"
                          >
                            {link.title}
                            <ExternalLink aria-hidden className="size-3.5" />
                            <span className="sr-only">{t.externalHint}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function LabMark() {
  return (
    <span aria-hidden className="study-halt-lab">
      <FlaskConical />
    </span>
  );
}
