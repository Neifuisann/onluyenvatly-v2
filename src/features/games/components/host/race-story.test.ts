import { describe, expect, it } from "vitest";
import type { Standing } from "../../domain/standings";
import { openStory, soleLeader, tellStory } from "./race-story";

const at = (id: number, score: number, more: Partial<Standing> = {}) =>
  ({
    id,
    name: `P${id}`,
    racer: "cat",
    color: 0,
    score,
    answered: score > 0 ? 1 : 0,
    correct: 0,
    bestStreak: 0,
    lives: null,
    rank: 1,
    finished: false,
    eliminated: false,
    ...more,
  }) as Standing;
const ranked = (...ps: Standing[]) => ps.map((p, i) => ({ ...p, rank: i + 1 }));
const progress = (p: Standing) => p.score / 5000;

describe("tellStory", () => {
  it("has no leader while everyone is level", () => {
    expect(soleLeader([at(1, 0), at(2, 0)], progress)).toBeNull();
    expect(soleLeader([at(1, 500), at(2, 500)], progress)).toBeNull();
  });

  it("announces a new leader and keeps one dot per answer", () => {
    let s = openStory([at(1, 0), at(2, 0)], progress);
    s = tellStory(s, ranked(at(1, 900), at(2, 0)), progress);
    expect(s.headline).toMatchObject({ kind: "lead", id: 1 });
    s = tellStory(s, ranked(at(2, 1000), at(1, 900)), progress);
    expect(s.headline).toMatchObject({ kind: "lead", id: 2, by: 1 });
    expect(s.climbed).toEqual({ 2: 1 });
    expect(s.trail).toEqual({ 1: [0.18], 2: [0.2] });
    expect(s.movedAt).toEqual({ 1: 1, 2: 2 });
  });

  it("a wrong answer leaves a dot but no movement", () => {
    let s = openStory(ranked(at(1, 900), at(2, 500)), progress);
    s = tellStory(s, ranked(at(1, 900, { answered: 2 }), at(2, 500)), progress);
    expect(s.trail[1]).toEqual([0.18, 0.18]);
    expect(s.movedAt).toEqual({});
    expect(s.headline).toBeNull();
  });

  it("tells of a climb of three, and drops old news", () => {
    const start = ranked(
      at(1, 900),
      at(2, 800),
      at(3, 700),
      at(4, 600),
      at(5, 1),
    );
    let s = openStory(start, progress);
    const next = ranked(
      at(1, 900),
      at(5, 850),
      at(2, 800),
      at(3, 700),
      at(4, 600),
    );
    s = tellStory(s, next, progress);
    expect(s.headline).toMatchObject({ kind: "climb", id: 5, by: 3 });
    for (let i = 0; i < 3; i++) s = tellStory(s, next, progress);
    expect(s.headline).toBeNull();
  });

  it("only the first player home is news, never one knocked out", () => {
    let s = openStory(ranked(at(1, 900), at(2, 800)), progress);
    s = tellStory(
      s,
      ranked(at(1, 900), at(2, 800, { finished: true, eliminated: true })),
      progress,
    );
    expect(s.headline).toBeNull();
    s = tellStory(
      s,
      ranked(at(1, 900, { finished: true }), at(2, 800)),
      progress,
    );
    expect(s.headline).toMatchObject({ kind: "home", id: 1 });
  });
});
