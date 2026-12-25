import { clsx } from "clsx";
import { Flame } from "lucide-react";
import type { CSSProperties } from "react";
import { laneNames } from "../domain/lane-names";
import { trackProgress } from "../domain/scoring";
import { lanePosition, type StageLayout } from "../domain/stage-layout";
import type { Standing } from "../domain/standings";
import { gameCopy } from "../messages";
import { RacerArt } from "./racer-art";

const t = gameCopy.play;

const PHONE = {
  h: 44,
  gap: 6,
  rank: "w-6",
  name: "w-24 text-sm sm:w-36",
  score: "w-12 text-sm sm:w-16",
};
/** On the projector every width follows the lane's own type size. */
const STAGE = { rank: "w-[1.6em]", name: "", score: "w-[3em]" };
/** Average width of a letter in the semibold face, in em. */
const LETTER = 0.62;

/** What the projector knows about the last poll (`host/race-story.ts`). */
export type TrackStory = {
  step: number;
  trail: Record<number, number[]>;
  movedAt: Record<number, number>;
  climbed: Record<number, number>;
};

/**
 * The race (B-05): one ticker-tape lane per player, ordered by rank. Lanes
 * are moved with transforms, so an overtake glides instead of jumping, and a
 * racer's position is its points against a perfect, instant race. A list for
 * screen readers too: each lane reads as rank, name and points. A player
 * knocked out (B-12) is greyed out and labelled. In a zombie room (B-14)
 * `waves` is set: a lane fills with the waves survived, which it shows.
 */
export function RaceTrack({
  players,
  questionCount,
  waves = null,
  meId = null,
  meFrom = null,
  layout = null,
  story = null,
  label,
}: {
  players: readonly Standing[];
  questionCount: number;
  waves?: number | null;
  meId?: number | null;
  /** My points before this answer: my racer runs up from there. */
  meFrom?: number | null;
  /** The projector's lane sizes (`stageLayout`); phones use fixed ones. */
  layout?: StageLayout | null;
  story?: TrackStory | null;
  label: string;
}) {
  const lane = layout ? STAGE : PHONE;
  const h = layout?.laneHeight ?? PHONE.h;
  // One wide column has room for full names.
  const wide = layout?.columns === 1 && layout.columnWidth > 900;
  const short = laneNames(players.map((p) => p.name));
  const names = wide ? players.map((p) => p.name) : short;
  // Type as large as the lane allows; the name column fits the longest name.
  const font = layout
    ? Math.max(
        layout.fontSize,
        Math.min(34, Math.round(h * 0.5), Math.floor(layout.columnWidth / 21)),
      )
    : 0;
  const longest = Math.max(6, ...names.map((n) => n.length * LETTER));
  const nameEm = layout
    ? Math.min(longest + 0.4, (layout.columnWidth * 0.4) / font)
    : 0;
  return (
    <ol
      aria-label={label}
      className="relative"
      style={{
        height:
          layout?.height ?? players.length * (PHONE.h + PHONE.gap) - PHONE.gap,
      }}
    >
      {players.map((p, i) => {
        const at = (score: number) =>
          waves !== null
            ? Math.min(1, p.answered / Math.max(1, waves))
            : trackProgress(score, questionCount);
        const progress = at(p.score);
        const me = p.id === meId;
        const { top, left } = layout
          ? lanePosition(i, layout)
          : { top: i * (PHONE.h + PHONE.gap), left: 0 };
        const climbed = story?.climbed[p.id];
        const moved = story?.movedAt[p.id];
        const name = me ? t.you : (names[i] ?? p.name);
        const fit = layout ? nameEm / (name.length * LETTER) : 1;
        return (
          <li
            key={p.id}
            className={clsx(
              "gm-row absolute top-0 left-0 flex items-center",
              layout ? "gap-[0.45em]" : "gap-2",
              climbed && "gm-row-up",
              p.eliminated && "opacity-45 grayscale",
            )}
            style={{
              width: layout ? layout.columnWidth : "100%",
              height: h,
              transform: `translate3d(${left}px, ${top}px, 0)`,
              ...(layout && { fontSize: font }),
            }}
          >
            {climbed !== undefined && (
              <span key={story?.step} aria-hidden className="gm-row-flash" />
            )}
            <span
              className={clsx(
                "num relative shrink-0 text-center font-bold font-display",
                lane.rank,
                p.rank <= 3 ? "text-accent" : "text-ink-muted",
              )}
            >
              {p.rank}
            </span>
            <span
              className={clsx(
                "relative shrink-0 font-semibold text-ink-foreground",
                lane.name,
                (!layout || fit >= 1) && "truncate",
              )}
              style={layout ? { width: `${nameEm}em` } : undefined}
            >
              <span
                aria-hidden
                className={clsx(fit < 1 && "line-clamp-2 leading-[1.05]")}
                style={
                  fit < 1
                    ? { fontSize: `${Math.max(0.6, fit).toFixed(2)}em` }
                    : undefined
                }
              >
                {name}
              </span>
              <span className="sr-only">
                {me ? `${t.you} (${p.name})` : p.name},{" "}
                {waves !== null
                  ? t.survivedWaves(p.answered)
                  : t.points(p.score)}
                {p.eliminated && `, ${t.eliminated}`}
              </span>
            </span>
            <span
              aria-hidden
              className={clsx(
                "gm-lane relative h-full min-w-0 flex-1",
                me && "ring-2 ring-accent",
                p.finished && !p.eliminated && "gm-lane-home",
              )}
              style={
                {
                  "--p": progress.toFixed(4),
                  "--from": at(
                    me && meFrom !== null ? meFrom : p.score,
                  ).toFixed(4),
                  "--racer": `var(--racer-${p.color})`,
                } as CSSProperties
              }
            >
              <span className="finish-line absolute inset-y-0 right-0 w-2 opacity-80" />
              <span className="gm-tape" />
              {story?.trail[p.id]?.map((mark, k) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: marks are only added
                  key={k}
                  className="gm-dot"
                  style={{ "--p": mark.toFixed(4) } as CSSProperties}
                />
              ))}
              <span className="gm-lane-racer">
                <span
                  key={moved ?? "still"}
                  className={clsx(
                    "block h-full",
                    (moved !== undefined || (me && meFrom !== null)) &&
                      "gm-running",
                  )}
                >
                  <RacerArt
                    racer={p.racer}
                    color={p.color}
                    className="h-full w-full"
                  />
                </span>
              </span>
              {climbed !== undefined && (
                <span key={`up${story?.step}`} className="gm-climb num">
                  ▲{climbed}
                </span>
              )}
            </span>
            <span
              aria-hidden
              className={clsx(
                "num relative shrink-0 text-right font-bold font-display text-ink-foreground",
                lane.score,
              )}
            >
              {waves !== null
                ? t.wavesShort(p.answered)
                : t.pointsShort(p.score)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** A small flame with the streak length; only from two in a row. */
export function StreakFlame({ streak }: { streak: number }) {
  if (streak < 2) return null;
  return (
    <span
      key={streak}
      className="inline-flex animate-pop items-center gap-1 rounded-full bg-accent px-2.5 py-1 font-bold text-accent-foreground text-sm"
    >
      <Flame aria-hidden className="size-4 fill-current" />
      <span className="num">{t.streak(streak)}</span>
    </span>
  );
}
