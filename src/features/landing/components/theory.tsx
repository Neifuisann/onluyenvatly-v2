import { clsx } from "clsx";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { catalog } from "@/content/ly-thuyet/catalog";
import { formulas } from "@/features/formulas/data";
import { FORMULAS_PATH } from "@/features/formulas/domain/sheet";
import { gradeAnchor } from "@/features/materials/domain/materials";
import { filmCopy } from "../messages";
import { Scene } from "./scene";

const t = filmCopy.theory;
const GRADES = catalog.map((g) => ({
  grade: g.grade,
  chapters: g.chapters,
  pages: g.chapters.reduce((n, c) => n + c.topics.length, 0),
}));
/** The grade of each page, in order: one bar per page. */
const PAGES = GRADES.flatMap((g) => Array<number>(g.pages).fill(g.grade));
const WAVELENGTH = 30;
const TONE: Record<number, string> = {
  10: "bg-primary",
  11: "bg-accent",
  12: "bg-foreground",
};

/** The fan of cards: formulas that read well on one line, without KaTeX. */
const CARDS = [
  ["Tốc độ truyền sóng", "v = λf"],
  ["Phương trình Clapeyron", "pV = nRT"],
  ["Hệ thức Einstein", "E = mc²"],
] as const;

/** Every theory page is one bar of a wave machine; scrolling moves the wave. */
export function Theory() {
  return (
    <Scene
      id="theory-heading"
      thread={{ motion: "harmonic", turns: 5, caption: filmCopy.format.motion }}
      className="space-y-10 py-20 sm:space-y-14 sm:py-32"
    >
      <div className="flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-end">
        <h2
          id="theory-heading"
          className="flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-end"
        >
          <span className="ld-count num">{PAGES.length} </span>
          <span className="ld-subtitle max-w-md sm:pb-4">{t.title}</span>
        </h2>
      </div>
      <div aria-hidden className="ld-machine flex h-40 items-center sm:h-56">
        {PAGES.map((grade, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: bars of a fixed drawing
            key={i}
            className="ld-bar"
            style={
              {
                "--ld-i": i,
                "--ld-y": Math.sin((2 * Math.PI * i) / WAVELENGTH).toFixed(3),
              } as CSSProperties
            }
          >
            <span className={clsx("block h-full rounded-full", TONE[grade])} />
          </span>
        ))}
      </div>
      <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
        {GRADES.map((g) => (
          <li key={g.grade} className="space-y-3">
            <h3>
              <Link
                href={`/ly-thuyet#${gradeAnchor(g.grade)}`}
                prefetch={false}
                className="group flex min-h-11 items-center gap-3 font-bold font-display text-2xl"
              >
                <span
                  aria-hidden
                  className={clsx("h-7 w-1.5 rounded-full", TONE[g.grade])}
                />
                <span className="underline-offset-4 group-hover:underline">
                  {t.grade(g.grade)}
                </span>
                <span className="num ml-auto font-normal font-sans text-base text-muted-foreground">
                  {t.pages(g.pages)}
                </span>
              </Link>
            </h3>
            <ul className="divide-y divide-border border-border border-t">
              {g.chapters.map((c) => (
                <li key={c.slug} className="py-2">
                  {c.title}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link
          href="/ly-thuyet"
          prefetch={false}
          className={buttonVariants({ size: "lg" })}
        >
          {t.all}
          <ArrowRight aria-hidden />
        </Link>
        <p className="text-muted-foreground">{t.body}</p>
      </div>
      <div className="grid items-center gap-8 pt-6 md:grid-cols-2">
        <div className="space-y-4">
          <h3 className="ld-subtitle num">{t.cardsTitle(formulas.length)}</h3>
          <p className="max-w-md text-lg text-muted-foreground">
            {t.cardsBody}
          </p>
          <Link
            href={FORMULAS_PATH}
            prefetch={false}
            className={buttonVariants({ size: "lg", variant: "secondary" })}
          >
            {t.cardsLink}
            <ArrowRight aria-hidden />
          </Link>
        </div>
        <div aria-hidden className="ld-fan">
          {CARDS.map(([name, formula], i) => (
            <div
              key={name}
              className="ld-card"
              style={{ "--ld-i": i - (CARDS.length - 1) / 2 } as CSSProperties}
            >
              <span className="ld-card-name">{name}</span>
              <span className="ld-card-formula">{formula}</span>
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}
