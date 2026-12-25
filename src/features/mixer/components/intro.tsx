import { cn } from "@/lib/utils";
import { introCopy as t } from "./copy";

/** Where question k (0–5) of the original sits in each of the four papers. */
const PAPERS = [
  { code: "101", order: [2, 0, 5, 1, 4, 3] },
  { code: "102", order: [4, 3, 0, 2, 5, 1] },
  { code: "103", order: [1, 5, 3, 4, 0, 2] },
  { code: "104", order: [5, 1, 4, 0, 3, 2] },
] as const;
const ROWS = [0, 1, 2, 3, 4, 5];
/** The question whose thread is picked out in every paper. */
const PICKED = 3;
const y0 = (k: number) => 61 + k * 13;
const paperY = (p: number) => 10 + p * 45;
const cellX = (at: number) => 262 + at * 15;

/**
 * `/admin/mix`: what is about to happen, in three steps and one drawing.
 * Every thread ends exactly where its question sits in that paper.
 */
export function MixIntro() {
  return (
    <section className="grid items-center gap-x-8 gap-y-5 overflow-hidden rounded-xl bg-ink p-5 text-ink-foreground shadow-raised sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <ol className="flex flex-col gap-4">
        {t.steps.map((s, i) => (
          <li key={s.title} className="flex gap-3.5">
            <span
              aria-hidden
              className="num flex size-7 shrink-0 items-center justify-center rounded-full bg-accent font-bold font-display text-accent-foreground text-sm"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="font-display font-semibold leading-7">{s.title}</p>
              <p className="text-ink-muted text-sm">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <svg
        aria-hidden="true"
        viewBox="0 0 356 186"
        className="w-full max-w-lg justify-self-center max-sm:hidden"
      >
        <g className="fill-none stroke-ink-muted/35">
          {PAPERS.map((p, i) =>
            ROWS.filter((k) => k !== PICKED).map((k) => (
              <Thread key={`${p.code}${k}`} paper={i} k={k} />
            )),
          )}
        </g>
        <g className="teacher-trace fill-none stroke-accent" strokeWidth="2">
          {PAPERS.map((p, i) => (
            <Thread key={p.code} paper={i} k={PICKED} />
          ))}
        </g>
        <rect
          x="8"
          y="38"
          width="84"
          height="110"
          rx="6"
          className="fill-ink-foreground"
        />
        {ROWS.map((k) => (
          <rect
            key={k}
            x="18"
            y={y0(k) - 3}
            width={[60, 48, 56, 64, 44, 58][k]}
            height="6"
            rx="3"
            className={k === PICKED ? "fill-accent" : "fill-ink/25"}
          />
        ))}
        {PAPERS.map((p, i) => (
          <g key={p.code}>
            <rect
              x="214"
              y={paperY(i)}
              width="138"
              height="32"
              rx="6"
              className="fill-ink-foreground"
            />
            <text
              x="222"
              y={paperY(i) + 20.5}
              className="fill-ink font-bold font-display text-[12px]"
            >
              {p.code}
            </text>
            {p.order.map((k, at) => (
              <rect
                key={k}
                x={cellX(at) - 6}
                y={paperY(i) + 10}
                width="12"
                height="12"
                rx="3"
                className={cn(k === PICKED ? "fill-accent" : "fill-ink/20")}
              />
            ))}
          </g>
        ))}
      </svg>
    </section>
  );
}

/** From the question's line on the original to the edge of its paper. */
function Thread({ paper, k }: { paper: number; k: number }) {
  const a = y0(k);
  const b = paperY(paper) + 5 + k * 4.4;
  return <path pathLength="100" d={`M92 ${a}C150 ${a} 156 ${b} 214 ${b}`} />;
}
