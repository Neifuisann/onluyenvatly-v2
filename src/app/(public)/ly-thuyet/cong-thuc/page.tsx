import "katex/dist/katex.min.css";
import { ArrowRight, Layers } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { Tex } from "@/features/formulas/components/formula-entry";
import { FormulaSearch } from "@/features/formulas/components/formula-search";
import { ProgressLine } from "@/features/formulas/components/progress-line-lazy";
import { formulas } from "@/features/formulas/data";
import {
  FORMULAS_PATH,
  GRADES,
  searchIndex,
  sheetChapters,
  sheetHref,
} from "@/features/formulas/domain/sheet";
import { formulasCopy as t } from "@/features/formulas/messages";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: t.title,
  description: t.lead(formulas.length),
  alternates: { canonical: FORMULAS_PATH },
};

/** The hand of cards in the header: one known formula per grade. */
const HAND = ["F=ma", "T=2\\pi\\sqrt{\\dfrac{l}{g}}", "pV=nRT"] as const;

/**
 * `/ly-thuyet/cong-thuc`: every formula by grade. Static; the search and the
 * progress run in the browser.
 */
export default function FormulasPage() {
  return (
    <>
      <div className="study-hero dark">
        <div className="mx-auto grid max-w-6xl items-center gap-x-10 gap-y-6 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:py-12">
          <PageHeader
            back={{ href: "/ly-thuyet", label: t.backToTheory }}
            title={<span className="study-title">{t.title}</span>}
            lead={t.lead(formulas.length)}
          />
          <div aria-hidden className="study-hand">
            {HAND.map((tex, i) => (
              <span key={tex} style={{ "--i": i - 1 } as React.CSSProperties}>
                <Tex tex={tex} />
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <FormulaSearch items={searchIndex()} path={FORMULAS_PATH} />
        <ul className="grid gap-5 lg:grid-cols-3">
          {GRADES.map((grade) => {
            const chapters = sheetChapters(grade);
            const ids = chapters.flatMap((c) => c.formulas.map((f) => f.id));
            const href = sheetHref(grade);
            return (
              <li
                key={grade}
                className={cn(cardClass, "flex flex-col gap-4 p-5 sm:p-6")}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="heading-page">{t.grade(grade)}</h2>
                  <p className="num text-muted-foreground text-sm">
                    {t.count(ids.length)}
                  </p>
                </div>
                <ProgressLine ids={ids} />
                <ul className="flex-1 divide-y divide-border/70">
                  {chapters.map((c) => (
                    <li key={c.slug}>
                      <a
                        href={`${href}#${c.slug}`}
                        className="flex min-h-11 items-center justify-between gap-3 py-2 font-medium hover:text-primary"
                      >
                        {c.title}
                        <span className="num text-muted-foreground text-sm">
                          {c.formulas.length}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`${href}#hoc`}
                    aria-label={t.learnGrade(grade)}
                    className={buttonVariants({ className: "flex-1" })}
                  >
                    <Layers aria-hidden />
                    {t.learn}
                  </a>
                  <Link
                    href={href}
                    prefetch={false}
                    aria-label={t.sheetOf(grade)}
                    className={buttonVariants({
                      variant: "secondary",
                      className: "flex-1",
                    })}
                  >
                    {t.openSheet}
                    <ArrowRight aria-hidden />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="max-w-2xl text-muted-foreground text-sm">
          {t.howItWorks}
        </p>
      </div>
    </>
  );
}
