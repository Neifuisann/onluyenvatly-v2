import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { landingCopy as t } from "@/lib/messages";
import { leadPath } from "../domain/trace";
import { filmCopy as film } from "../messages";
import { SpringQuestion } from "./spring-question";

const LEAD = leadPath();

/**
 * The headline's full stop is the ball the page is about: it falls out as
 * the reader scrolls, swings down the page, and lands at the very end.
 */
export function Hero() {
  const [first, ...rest] = film.headline;
  return (
    <section className="ld-paper relative isolate">
      <div className="mx-auto grid max-w-6xl items-center gap-x-10 gap-y-12 px-4 pt-10 pb-10 sm:px-6 sm:pt-16 lg:min-h-[calc(100svh-12rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:pt-12 lg:pb-8">
        <div className="space-y-6">
          <p className="eyebrow text-primary">{t.eyebrow}</p>
          <h1 className="ld-headline">
            <span className="block">{first} </span>
            {rest.map((line, i) => (
              <span key={line} className="block text-primary">
                {line}
                {i < rest.length - 1 ? (
                  " "
                ) : (
                  <>
                    <span className="sr-only">.</span>
                    <span aria-hidden className="ld-stop ld-stop-falls" />
                  </>
                )}
              </span>
            ))}
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
            {t.lead}
          </p>
          <div className="flex flex-col gap-3 min-[400px]:flex-row">
            <Link
              href="/register"
              prefetch={false}
              className={buttonVariants({ size: "xl" })}
            >
              {t.ctaPrimary}
              <ArrowRight aria-hidden />
            </Link>
            <Link
              href="/login"
              prefetch={false}
              className={buttonVariants({ variant: "secondary", size: "xl" })}
            >
              {t.ctaSecondary}
            </Link>
          </div>
        </div>
        <section
          aria-label={t.spring.label}
          className="relative z-10 mx-auto w-full max-w-md rounded-xl border border-border/70 bg-surface p-5 text-surface-foreground shadow-popover sm:p-6 dark:border-border"
        >
          <SpringQuestion
            copy={t.spring}
            cheer={
              <Mascot
                pose="celebrate"
                size={64}
                className="shrink-0 animate-pop"
              />
            }
          />
        </section>
      </div>
      <div aria-hidden className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="ld-lead">
          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            role="presentation"
            className="size-full overflow-visible fill-none"
          >
            <path d={LEAD} vectorEffect="non-scaling-stroke" />
          </svg>
          <p>{film.scroll}</p>
        </div>
      </div>
    </section>
  );
}
