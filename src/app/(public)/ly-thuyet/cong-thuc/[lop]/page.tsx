import "katex/dist/katex.min.css";
import { Layers } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { SegmentedNav } from "@/components/segmented-nav";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { FormulaEntry } from "@/features/formulas/components/formula-entry";
import { FormulaSearch } from "@/features/formulas/components/formula-search";
import { Learn } from "@/features/formulas/components/learn";
import { PrintButton } from "@/features/formulas/components/print-button";
import { ProgressLine } from "@/features/formulas/components/progress-line-lazy";
import {
  FORMULAS_PATH,
  GRADES,
  parseGrade,
  searchIndex,
  sheetChapters,
  sheetHref,
} from "@/features/formulas/domain/sheet";
import { formulasCopy as t } from "@/features/formulas/messages";
import { cn } from "@/lib/utils";

type Props = PageProps<"/ly-thuyet/cong-thuc/[lop]">;

export function generateStaticParams() {
  return GRADES.map((grade) => ({ lop: String(grade) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const grade = parseGrade((await params).lop);
  if (!grade) return {};
  return {
    title: t.sheetTitle(grade),
    description: t.sheetDescription(grade),
    alternates: { canonical: sheetHref(grade) },
    openGraph: { type: "article", title: t.sheetTitle(grade) },
  };
}

/**
 * `/ly-thuyet/cong-thuc/10|11|12`: a grade's formulas, to look up, print and
 * learn. All three are prerendered, so an unknown grade answers a real 404.
 */
export default async function FormulaSheetPage({ params }: Props) {
  const grade = parseGrade((await params).lop);
  if (!grade) notFound();
  const chapters = sheetChapters(grade);
  const cards = chapters.map((c) => ({
    slug: c.slug,
    title: c.title,
    ids: c.formulas.map((f) => f.id),
  }));
  const ids = cards.flatMap((c) => c.ids);
  return (
    <div className="study-sheet mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        back={{ href: FORMULAS_PATH, label: t.allGrades }}
        title={<span className="study-title">{t.sheetTitle(grade)}</span>}
        lead={t.sheetLead(ids.length, chapters.length)}
        actions={<PrintButton />}
      />
      <nav aria-label={t.gradeNav} className="study-noprint">
        <SegmentedNav
          label={t.gradeNav}
          items={GRADES.map((g) => ({
            key: String(g),
            href: sheetHref(g),
            label: t.grade(g),
            active: g === grade,
          }))}
        />
      </nav>
      <section
        aria-label={t.progressTitle}
        className={cn(
          cardClass,
          "study-noprint grid items-center gap-x-8 gap-y-4 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto]",
        )}
      >
        <div className="space-y-3">
          <ProgressLine ids={ids} />
          <p className="text-muted-foreground text-sm">{t.howItWorks}</p>
        </div>
        <a href="#hoc" className={buttonVariants({ size: "lg" })}>
          <Layers aria-hidden />
          {t.learn}
        </a>
      </section>
      <FormulaSearch items={searchIndex([grade])} path={FORMULAS_PATH} here />
      <nav aria-label={t.chapterNav} className="study-noprint">
        <ul className="flex flex-wrap gap-2">
          {chapters.map((c) => (
            <li key={c.slug}>
              <a
                href={`#${c.slug}`}
                className="inline-flex min-h-11 items-center rounded-full bg-primary-soft px-4 font-medium text-sm transition-colors hover:bg-primary-soft/70"
              >
                {c.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="study-sheet-chapters space-y-6">
        {chapters.map((c, n) => (
          <section
            key={c.slug}
            id={c.slug}
            aria-labelledby={`${c.slug}-title`}
            className="study-sheet-chapter"
          >
            <div className="study-sheet-head">
              <span aria-hidden className="study-chapter-no num">
                {n + 1}
              </span>
              <h2 id={`${c.slug}-title`} className="heading-page">
                {c.title}
              </h2>
              <a
                href={`#hoc-${c.slug}`}
                aria-label={t.learnChapterOf(c.title)}
                className={buttonVariants({
                  variant: "ghost",
                  className: "study-noprint",
                })}
              >
                <Layers aria-hidden />
                {t.learnChapter}
              </a>
            </div>
            <div className="study-sheet-list">
              {c.formulas.map((f) => (
                <FormulaEntry key={f.id} formula={f} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <Learn title={t.grade(grade)} chapters={cards} />
    </div>
  );
}
