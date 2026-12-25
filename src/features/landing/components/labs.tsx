import { clsx } from "clsx";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { LabArt } from "@/features/labs/components/lab-art";
import { LAB_IDS, labGrade, labHref } from "@/features/labs/domain/topics";
import { labCopy } from "@/features/labs/lab-copy";
import { labFrameCopy } from "@/features/labs/messages";
import { stringPath } from "../domain/trace";
import { filmCopy } from "../messages";
import { Scene } from "./scene";

const t = filmCopy.labs;
const BOX = { width: 1000, middle: 100, amplitude: 88 };
/** f₁ = v/2l = 24/(2 · 1,2) = 10 Hz; n loops need n · f₁. */
const FUNDAMENTAL = 10;
const MODES = [1, 2, 3, 4] as const;

/**
 * Standing waves: the frequency follows the scroll, and only at whole
 * multiples of the first one does the string swing wide. Then the ten
 * experiments themselves.
 */
export function Labs() {
  return (
    <>
      <Scene
        id="labs-heading"
        ink
        thread={{ motion: "resonance", turns: 9, caption: t.motion }}
        className="ld-pin ld-pin-long"
      >
        <div className="ld-hold flex flex-col justify-center gap-6 pt-20 pb-6 sm:gap-8">
          <div className="space-y-4">
            <h2 id="labs-heading" className="ld-title">
              {t.title}
            </h2>
            <p className="max-w-xl text-ink-muted sm:text-lg">{t.body}</p>
          </div>
          <VibratingString />
          <Link
            href={labHref("string")}
            prefetch={false}
            className={buttonVariants({
              variant: "accent",
              size: "lg",
              className: "self-start",
            })}
          >
            {t.open}
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </Scene>
      <Scene
        id="lab-list-heading"
        ink
        thread={{ motion: "harmonic", turns: 5 }}
        className="space-y-10 py-20 sm:py-28"
      >
        <div className="max-w-3xl space-y-4">
          <h2 id="lab-list-heading" className="ld-title">
            {t.listTitle(LAB_IDS.length)}
          </h2>
          <p className="max-w-xl text-ink-muted text-lg">{t.listBody}</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-5">
          {LAB_IDS.map((id) => (
            <li key={id}>
              <Link
                href={labHref(id)}
                prefetch={false}
                className="group block space-y-2.5 rounded-lg"
              >
                <LabArt
                  id={id}
                  className="rounded-lg border-2 border-lane bg-lane/60 transition-[border-color,translate] duration-200 group-hover:-translate-y-1 group-hover:border-accent"
                />
                <span className="block">
                  <span className="block font-display font-semibold leading-snug">
                    {labCopy[id].title}
                  </span>
                  <span className="text-ink-muted text-sm">
                    {labFrameCopy.grade(labGrade(id))}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/thi-nghiem"
          prefetch={false}
          className={buttonVariants({ variant: "ink", size: "lg" })}
        >
          {t.all}
          <ArrowRight aria-hidden />
        </Link>
      </Scene>
    </>
  );
}

function VibratingString() {
  return (
    <div aria-hidden className="space-y-3">
      <div className="ld-string relative h-[30svh] max-h-96 min-h-40">
        {MODES.map((n) => {
          const up = stringPath(n, BOX);
          const down = stringPath(n, { ...BOX, amplitude: -BOX.amplitude });
          return (
            <div key={n} className="ld-mode" data-loops={n}>
              <svg
                viewBox="0 0 1000 200"
                preserveAspectRatio="none"
                role="presentation"
                className="ld-swell absolute inset-0 size-full overflow-visible fill-none"
              >
                <path
                  d={`${up}${down.replace("M", "L")}`}
                  className="fill-primary/15"
                />
                <path
                  d={up}
                  className="stroke-primary/70"
                  strokeDasharray="3 6"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={down}
                  className="stroke-primary/70"
                  strokeDasharray="3 6"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={up}
                  className="ld-vibrate stroke-accent"
                  strokeWidth="5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {Array.from({ length: n + 1 }, (_, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: nodes of a fixed drawing
                  key={i}
                  className={clsx(
                    "-translate-x-1/2 -translate-y-1/2 absolute top-1/2 size-3.5 rounded-full bg-ink-foreground ring-4 ring-ink",
                    i > 0 && i < n && "ld-tuned",
                  )}
                  style={{ left: `${(i / n) * 100}%` }}
                />
              ))}
            </div>
          );
        })}
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="relative h-12 flex-1 sm:h-16">
          {MODES.map((n) => (
            <p
              key={n}
              className="ld-mode num font-bold font-display text-4xl sm:text-6xl"
              data-loops={n}
            >
              <span className="ld-tuned flex items-baseline gap-3">
                {t.hertz(n * FUNDAMENTAL)}
                <span className="font-semibold text-accent text-xl sm:text-3xl">
                  {t.loops(n)}
                </span>
              </span>
            </p>
          ))}
        </div>
        <div className="ld-dial relative mb-2 h-6 w-28 sm:w-56">
          {MODES.map((n) => (
            <span
              key={n}
              className="absolute bottom-0 h-full w-0.5 bg-ink-muted"
              style={{ left: `${((n - 1) / 3) * 100}%` } as CSSProperties}
            />
          ))}
          <span className="ld-needle" />
        </div>
      </div>
    </div>
  );
}
