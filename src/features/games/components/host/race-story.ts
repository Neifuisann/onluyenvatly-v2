import type { Standing } from "../../domain/standings";

/**
 * What changed on the track between two polls (B-16), for the projector: who
 * moved, who climbed, and the one line worth reading out. Pure, and built
 * only from the standings already polled. It never names who fell behind.
 */
export type Headline = {
  kind: "lead" | "home" | "climb";
  id: number;
  name: string;
  /** Places climbed. */
  by: number;
  /** The step it happened at; a new one replays the animation. */
  step: number;
};

export type RaceStory = {
  step: number;
  /** Where each player stood after each answer seen here (0–1). */
  trail: Record<number, number[]>;
  /** The step each player last moved forward at. */
  movedAt: Record<number, number>;
  /** Places gained at the last change, only for those who climbed. */
  climbed: Record<number, number>;
  headline: Headline | null;
  players: readonly Standing[];
};

/** A smaller climb than this is not news. */
const NEWS_CLIMB = 3;
/** Polls a headline stays up when nothing newer happens. */
const HEADLINE_STEPS = 2;

type Progress = (p: Standing) => number;

/** The first look at the race: nothing has moved yet. */
export function openStory(
  players: readonly Standing[],
  progress: Progress,
): RaceStory {
  return {
    step: 0,
    trail: Object.fromEntries(
      players.map((p) => [p.id, p.answered > 0 ? [progress(p)] : []]),
    ),
    movedAt: {},
    climbed: {},
    headline: null,
    players,
  };
}

/** The leader, when one player is strictly ahead. */
export function soleLeader(
  players: readonly Standing[],
  progress: Progress,
): Standing | null {
  const [first, second] = players;
  if (!first || progress(first) <= 0) return null;
  if (second && first.rank === second.rank) return null;
  return first;
}

export function tellStory(
  story: RaceStory,
  players: readonly Standing[],
  progress: Progress,
): RaceStory {
  const step = story.step + 1;
  const before = new Map(story.players.map((p, i) => [p.id, { p, i }]));
  const trail = { ...story.trail };
  const movedAt = { ...story.movedAt };
  const climbed: Record<number, number> = {};
  let best: Standing | null = null;
  let home: Standing | null = null;

  players.forEach((p, i) => {
    const was = before.get(p.id);
    if (!was) {
      trail[p.id] = p.answered > 0 ? [progress(p)] : [];
      return;
    }
    if (p.answered > was.p.answered)
      trail[p.id] = [...(trail[p.id] ?? []), progress(p)];
    if (progress(p) > progress(was.p)) {
      movedAt[p.id] = step;
      const by = was.i - i;
      if (by > 0) {
        climbed[p.id] = by;
        // Everybody starts level: leaving the line is not an overtake.
        if (progress(was.p) > 0 && by > (best ? (climbed[best.id] ?? 0) : 0))
          best = p;
      }
    }
    if (p.finished && !p.eliminated && !was.p.finished) home ??= p;
  });

  const lead = soleLeader(players, progress);
  const ledBefore = soleLeader(story.players, progress);
  const nobodyHome = !story.players.some((p) => p.finished && !p.eliminated);
  const say = (kind: Headline["kind"], p: Standing): Headline => ({
    kind,
    id: p.id,
    name: p.name,
    by: climbed[p.id] ?? 0,
    step,
  });

  let headline: Headline | null =
    story.headline && step - story.headline.step <= HEADLINE_STEPS
      ? story.headline
      : null;
  const climber = best as Standing | null;
  const finisher = home as Standing | null;
  if (finisher && nobodyHome) headline = say("home", finisher);
  else if (lead && lead.id !== ledBefore?.id) headline = say("lead", lead);
  else if (climber && (climbed[climber.id] ?? 0) >= NEWS_CLIMB)
    headline = say("climb", climber);

  return { step, trail, movedAt, climbed, headline, players };
}
