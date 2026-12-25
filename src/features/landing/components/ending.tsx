import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { landingCopy as t } from "@/lib/messages";
import { bounceSamples, linearEasing } from "../domain/trace";
import { filmCopy } from "../messages";
import { Scene } from "./scene";

export function HowItWorks() {
  return (
    <Scene
      id="how-heading"
      thread={{ motion: "settling", turns: 4, caption: filmCopy.how.motion }}
      className="space-y-12 py-20 sm:space-y-16 sm:py-32"
    >
      <h2 id="how-heading" className="ld-title">
        {t.howTitle}
      </h2>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
        {t.howSteps.map((step, i) => (
          <li key={step.title} className="space-y-3">
            <span
              aria-hidden
              className="num block font-bold font-display text-7xl text-primary leading-none sm:text-8xl"
            >
              {i + 1}
            </span>
            <h3 className="font-bold font-display text-2xl">{step.title}</h3>
            <p className="text-lg text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </Scene>
  );
}

const BOUNCE = linearEasing(bounceSamples(0.55, 4));

/** The ball that fell out of the headline lands as this line's full stop. */
export function Closing() {
  return (
    <section
      aria-labelledby="closing-heading"
      className="ld-closing dark relative isolate overflow-clip bg-ink text-ink-foreground"
    >
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-center gap-8 px-4 py-20 sm:px-6">
        <h2 id="closing-heading" className="ld-finale">
          {filmCopy.closing}
          <span className="sr-only">.</span>
          <span
            aria-hidden
            className="ld-stop ld-stop-lands"
            style={{ "--ld-bounce": BOUNCE } as CSSProperties}
          />
        </h2>
        <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-6">
            <p className="max-w-md text-ink-muted text-lg">{t.closingBody}</p>
            <Link
              href="/register"
              prefetch={false}
              className={buttonVariants({ variant: "accent", size: "xl" })}
            >
              {t.ctaPrimary}
              <ArrowRight aria-hidden />
            </Link>
          </div>
          <Mascot
            pose="rocket"
            size={300}
            className="ld-rocket w-44 self-end sm:w-[300px]"
          />
        </div>
      </div>
    </section>
  );
}
