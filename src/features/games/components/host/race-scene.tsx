import { clsx } from "clsx";
import { type CSSProperties, useMemo } from "react";
import { artUrl } from "@/features/zombie/assets";
import type { Standing } from "../../domain/standings";
import { gameCopy } from "../../messages";
import { RacerArt } from "../racer-art";
import { type RaceStory, soleLeader } from "./race-story";
import {
  type Camera,
  camera,
  FAR,
  laneCount,
  laneScale,
  project,
  ridge,
} from "./scene-geometry";

const t = gameCopy.host;

/** Trails for the whole field would be noise: only this many leaders'. */
const CROWD = 12;
const CROWD_TRAILS = 3;
/** The horde (B-14) stays this far behind the slowest one standing. */
const HORDE_GAP = 0.13;

/**
 * The race as television shows it (B-16): one track in true perspective, the
 * whole field on it, hills that slide by as the leader advances, and one line
 * of news. Each racer drops a mark where it stood after every answer, so wide
 * gaps are quick answers: the ticker-timer tape of 07 §5.8, laid on the road.
 * Everything here repeats the lanes below, so screen readers skip it.
 */
export function RaceScene({
  players,
  progress,
  story,
  survival,
  width,
  height,
}: {
  players: readonly Standing[];
  progress: (p: Standing) => number;
  story: RaceStory;
  /** A zombie room (B-14): the horde follows the field. */
  survival: boolean;
  width: number;
  height: number;
}) {
  const crowded = players.length > CROWD;
  const cam = useMemo(
    () => camera(width, height, crowded),
    [width, height, crowded],
  );
  const lanes = laneCount(players.length);
  // A racer keeps its lane for the whole race, whatever its rank.
  const laneOf = useMemo(() => {
    const ids = players.map((p) => p.id).sort((a, b) => a - b);
    return new Map(ids.map((id, i) => [id, (i * 3 + 1) % lanes]));
  }, [players, lanes]);
  const size = Math.min(
    crowded ? height * 0.44 : height * 0.46,
    (width * 0.9) / Math.max(5, Math.min(players.length, 10)),
  );
  const front = Math.max(0, ...players.map(progress));
  const standing = players.filter((p) => !p.eliminated);
  const horde = Math.max(0, Math.min(1, ...standing.map(progress)) - HORDE_GAP);
  const leader = soleLeader(players, progress);

  return (
    <div
      aria-hidden
      className={clsx("gm-scene", survival && "gm-scene-dusk")}
      style={{ height }}
    >
      <Backdrop width={width} horizon={cam.vy} front={front} />
      <div className="gm-infield" style={{ top: cam.vy }} />
      <div
        className="gm-crowd"
        style={{
          top: project(cam, 0, FAR).y - height * 0.13,
          height: height * 0.13,
        }}
      />
      <Road cam={cam} lanes={lanes} />
      {players.map((p, i) => {
        if (crowded && i >= CROWD_TRAILS) return null;
        const s = laneScale(laneOf.get(p.id) ?? 0, lanes);
        return (story.trail[p.id] ?? []).map((at, k) => {
          const { x, y } = project(cam, at, s);
          return (
            <span
              key={`${p.id}-${k}`}
              className="gm-mark"
              style={
                {
                  background: `var(--racer-${p.color})`,
                  transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`,
                } as CSSProperties
              }
            />
          );
        });
      })}
      {survival && (
        <Horde
          x={project(cam, horde, 0.8).x}
          y={cam.nearY}
          size={height * 0.5}
        />
      )}
      {[...players].reverse().map((p) => {
        const lane = laneOf.get(p.id) ?? 0;
        const s = laneScale(lane, lanes);
        const { x, y } = project(cam, progress(p), s);
        const place = players.indexOf(p);
        const moved = story.movedAt[p.id];
        return (
          <div
            key={p.id}
            className="gm-runner"
            style={{
              width: size,
              marginLeft: -size / 2,
              zIndex: 10 + lane,
              transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`,
            }}
          >
            {leader?.id === p.id && <span className="gm-leader-light" />}
            <span className="gm-shadow" />
            <span
              key={moved ?? "still"}
              className={clsx(
                "gm-runner-body",
                moved !== undefined && "gm-running",
                p.eliminated && "opacity-40 grayscale",
              )}
            >
              <RacerArt racer={p.racer} color={p.color} className="w-full" />
            </span>
            {place < (crowded ? 1 : 3) && progress(p) > 0 && !p.eliminated && (
              <span
                className={clsx(
                  "gm-bib num",
                  place === 0
                    ? "bg-accent text-accent-foreground"
                    : "bg-ink-foreground text-ink",
                )}
              >
                {p.rank}
              </span>
            )}
          </div>
        );
      })}
      <Caption
        story={story}
        leader={leader}
        gap={leader && players[1] ? leader.score - players[1].score : 0}
        survival={survival}
        level={
          front > 0 && !leader
            ? players.filter((p) => p.rank === players[0]?.rank).length
            : 0
        }
        height={height}
      />
    </div>
  );
}

/** Stars, two hill lines that slide at different speeds, two floodlights. */
function Backdrop({
  width,
  horizon,
  front,
}: {
  width: number;
  horizon: number;
  front: number;
}) {
  const w = width * 1.25;
  const h = horizon + 4;
  const [far, near] = useMemo(
    () => [
      ridge(w, h, h * 0.55, [
        [h * 0.2, 5, 0.6],
        [h * 0.1, 13, 1.9],
      ]),
      ridge(w, h, h * 0.8, [
        [h * 0.13, 9, 2.4],
        [h * 0.05, 23, 0.2],
      ]),
    ],
    [w, h],
  );
  return (
    <>
      <div className="gm-stars" style={{ height: horizon }} />
      <svg
        aria-hidden="true"
        className="gm-ridge gm-ridge-far"
        width={w}
        height={h}
        style={{ transform: `translate3d(${-front * width * 0.07}px, 0, 0)` }}
      >
        <path d={far} />
      </svg>
      <svg
        aria-hidden="true"
        className="gm-ridge gm-ridge-near"
        width={w}
        height={h}
        style={{ transform: `translate3d(${-front * width * 0.2}px, 0, 0)` }}
      >
        <path d={near} />
      </svg>
    </>
  );
}

/** The plane: lane lines, a mark every 10 % and the checkered finish. */
function Road({ cam, lanes }: { cam: Camera; lanes: number }) {
  const { width, height } = cam;
  const at = (progress: number, s: number) => {
    const { x, y } = project(cam, progress, s);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const NEAR = 1.06;
  const edges = Array.from(
    { length: lanes + 1 },
    (_, i) => 1 / (1 / FAR + ((1 - 1 / FAR) * i) / lanes),
  );
  const rows = 8;
  const row = (r: number) => 1 / (1 / FAR + ((1 / NEAR - 1 / FAR) * r) / rows);
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0"
      width={width}
      height={height}
    >
      <rect
        x={0}
        y={project(cam, 0, FAR).y}
        width={width}
        height={project(cam, 0, NEAR).y - project(cam, 0, FAR).y}
        className="gm-road"
      />
      {edges.map((s) => (
        <line
          key={s}
          x1={0}
          x2={width}
          y1={project(cam, 0, s).y}
          y2={project(cam, 0, s).y}
          className="gm-line"
          strokeWidth={2 * s}
        />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <path
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed marks
          key={i}
          d={`M${at(i / 10, FAR)}L${at(i / 10, NEAR)}`}
          className={i === 0 ? "gm-line-start" : "gm-line"}
          strokeWidth={i === 0 ? 5 : 2}
        />
      ))}
      <path
        d={`M${at(1, FAR)}L${at(1.024, FAR)}L${at(1.024, NEAR)}L${at(1, NEAR)}Z`}
        fill="var(--ink-foreground)"
      />
      {Array.from({ length: rows * 2 }, (_, i) => {
        const r = i >> 1;
        const c = (i % 2) * 0.012;
        if ((r + (i % 2)) % 2) return null;
        return (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed squares
            key={i}
            d={`M${at(1 + c, row(r))}L${at(1.012 + c, row(r))}L${at(1.012 + c, row(r + 1))}L${at(1 + c, row(r + 1))}Z`}
            fill="var(--racer-ink)"
          />
        );
      })}
    </svg>
  );
}

/** Three walkers from the zombie game, closing in behind the field. */
function Horde({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <div
      className="gm-horde"
      style={{
        height: size,
        transform: `translate3d(${x.toFixed(1)}px, ${(y - size).toFixed(1)}px, 0)`,
      }}
    >
      {([2, 1, 3] as const).map((kind) => (
        // biome-ignore lint/performance/noImgElement: static sprites, as in the game
        <img
          key={kind}
          src={artUrl(`zombie-${kind}-walk`) ?? ""}
          alt=""
          draggable={false}
          className="gm-walker"
        />
      ))}
    </div>
  );
}

function Caption({
  story,
  leader,
  gap,
  level,
  survival,
  height,
}: {
  story: RaceStory;
  leader: Standing | null;
  gap: number;
  /** Players sharing the lead, when nobody is alone in front. */
  level: number;
  survival: boolean;
  height: number;
}) {
  const news = story.headline;
  const line = news
    ? {
        lead: survival ? t.newsLeadZombie : t.newsLead,
        home: survival ? t.newsHomeZombie : t.newsHome,
        climb: t.newsClimb(news.by),
      }[news.kind]
    : null;
  const name = news?.name ?? leader?.name;
  return (
    <div
      className="gm-caption"
      style={{ fontSize: Math.max(28, Math.min(48, height * 0.13)) }}
    >
      <div key={news?.step ?? "calm"} className={clsx(news && "gm-news")}>
        <p className={clsx("gm-caption-tag", news && "gm-caption-hot")}>
          {line ?? (leader ? t.leading : level > 1 ? t.level(level) : t.onLine)}
        </p>
        {name && <p className="gm-caption-name">{name}</p>}
        {!news && leader && !survival && gap > 0 && (
          <p className="num text-[0.5em] text-ink-muted">{t.ahead(gap)}</p>
        )}
      </div>
    </div>
  );
}
