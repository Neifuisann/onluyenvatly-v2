import { clsx } from "clsx";
import { Crown } from "lucide-react";
import type { CSSProperties } from "react";
import type { Standing } from "../domain/standings";
import { gameCopy } from "../messages";
import { RacerArt } from "./racer-art";

const t = gameCopy.play;

/** Literal class names, so Tailwind sees every racer color. */
const BLOCK_BG = [
  "bg-racer-0",
  "bg-racer-1",
  "bg-racer-2",
  "bg-racer-3",
  "bg-racer-4",
  "bg-racer-5",
  "bg-racer-6",
  "bg-racer-7",
] as const;

/** Second, first, third: the classic podium order, tallest in the middle. */
const STEPS = [
  { place: 1, height: "h-24 sm:h-32", tall: "h-[24vh]" },
  { place: 0, height: "h-32 sm:h-44", tall: "h-[34vh]" },
  { place: 2, height: "h-16 sm:h-24", tall: "h-[15vh]" },
];
/** When each place rises, in ms: third, second, a held breath, first. */
const RISE = { phone: [900, 450, 0], stage: [3400, 1700, 300] } as const;

/**
 * The top three rise one after the other, third first. Ties keep their
 * shared rank number. With reduced motion everything is simply there.
 * `survival` (a zombie room, B-14) shows the waves survived, not points.
 */
export function Podium({
  players,
  meId = null,
  label,
  survival = false,
  stage = false,
}: {
  players: readonly Standing[];
  meId?: number | null;
  label: string;
  survival?: boolean;
  /** On the projector: larger and slower, for the whole room. */
  stage?: boolean;
}) {
  return (
    <ol
      aria-label={label}
      className={clsx(
        "mx-auto grid w-full gm-podium grid-cols-3 items-end",
        stage ? "max-w-6xl gap-3 sm:gap-6" : "max-w-xl gap-2 sm:gap-4",
      )}
    >
      {STEPS.map(({ place, height, tall }) => {
        const p = players[place];
        if (!p) return <li key={place} aria-hidden />;
        const first = place === 0;
        const at = RISE[stage ? "stage" : "phone"][place] ?? 0;
        return (
          <li
            key={p.id}
            className={clsx(
              "gm-podium-step relative flex flex-col items-center text-center",
              !first && "z-1",
            )}
            style={{ "--at": `${at}ms` } as CSSProperties}
          >
            {first && stage && <span aria-hidden className="gm-beam" />}
            {first && (
              <Crown
                aria-hidden
                className={clsx(
                  "gm-crown relative fill-accent text-accent",
                  stage ? "size-16" : "size-8",
                )}
              />
            )}
            <span
              className={clsx(
                "relative",
                first && "gm-cheer",
                stage
                  ? first
                    ? "w-[min(16vw,30vh)]"
                    : "w-[min(12vw,20vh)]"
                  : first
                    ? "w-24 sm:w-32"
                    : "w-16 sm:w-24",
              )}
            >
              <RacerArt racer={p.racer} color={p.color} className="w-full" />
            </span>
            <span
              className={clsx(
                "relative w-full rounded-t-xl px-2 pt-2 text-racer-ink",
                BLOCK_BG[p.color] ?? BLOCK_BG[0],
                stage ? tall : height,
              )}
            >
              <span className="sr-only">{t.rank(p.rank)}: </span>
              <span
                aria-hidden
                className={clsx(
                  "num block font-bold font-display leading-none",
                  stage
                    ? first
                      ? "text-[15vh]"
                      : "text-[8vh]"
                    : "text-3xl sm:text-5xl",
                )}
              >
                {p.rank}
              </span>
            </span>
            <span
              className={clsx(
                "relative flex w-full flex-col justify-start gap-0.5 border-ink-foreground/15 border-t-4 bg-lane px-1.5 py-2.5",
                stage ? "min-h-[7.5rem]" : "min-h-[5.75rem]",
              )}
            >
              <span
                className={clsx(
                  "line-clamp-2 max-w-full break-words font-semibold leading-tight",
                  stage ? "text-xl sm:text-3xl" : "text-sm sm:text-base",
                  p.id === meId ? "text-accent" : "text-ink-foreground",
                )}
              >
                {p.id === meId ? `${p.name} (${t.you})` : p.name}
              </span>
              <span
                className={clsx(
                  "num font-display text-ink-muted",
                  stage ? "text-lg sm:text-2xl" : "text-sm",
                )}
              >
                {survival ? t.survivedWaves(p.answered) : t.points(p.score)}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Paper from two cannons at the lower corners. Each piece keeps a constant
 * sideways speed while it rises and falls under constant acceleration, so
 * every path is a true parabola (games.css splits the two axes).
 */
const PIECES = Array.from({ length: 64 }, (_, i) => {
  const r = (k: number) => ((i * k) % 101) / 101;
  return {
    key: i,
    left: i % 2 === 0,
    style: {
      "--x": `${((i % 2 === 0 ? 1 : -1) * (8 + r(37) * 62)).toFixed(1)}vw`,
      "--y": `${-(45 + r(53) * 50).toFixed(1)}vh`,
      "--spin": `${Math.round(360 + r(71) * 900)}deg`,
      "--wait": `${Math.round(r(29) * 500)}ms`,
    } as CSSProperties,
    color: BLOCK_BG[i % BLOCK_BG.length],
    wide: i % 3 === 0,
  };
});

/** One burst of paper confetti over the podium. Decorative. */
export function Confetti({ delayMs = 0 }: { delayMs?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
      style={{ "--after": `${delayMs}ms` } as CSSProperties}
    >
      {PIECES.map((p) => (
        <span
          key={p.key}
          className={clsx("gm-paper", p.left ? "left-0" : "right-0")}
          style={p.style}
        >
          <span
            className={clsx(
              "gm-paper-in",
              p.color,
              p.wide ? "h-3 w-5" : "h-5 w-2.5",
            )}
          />
        </span>
      ))}
    </div>
  );
}
