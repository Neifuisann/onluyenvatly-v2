import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import {
  isLabId,
  LAB_IDS,
  labFor,
  labGrade,
  labsForGrade,
  labTopics,
} from "./domain/topics";
import { LABS, type Lab, num, snap, type Values } from "./labs";

const initial = (lab: Lab): Values =>
  Object.fromEntries(lab.params.map((p) => [p.key, p.initial]));

/** Every place the sliders can stop, thinned out to a few thousand. */
function* settings(lab: Lab): Generator<Values> {
  const stops = lab.params.map((p) =>
    Array.from({ length: Math.round((p.max - p.min) / p.step) + 1 }, (_, i) =>
      Number((p.min + i * p.step).toFixed(6)),
    ),
  );
  const walk = function* (i: number, v: Values): Generator<Values> {
    const p = lab.params[i];
    if (!p) yield v;
    else
      for (const x of stops[i] ?? []) yield* walk(i + 1, { ...v, [p.key]: x });
  };
  yield* walk(0, {});
}

describe.each(Object.entries(LABS))("%s", (_, lab) => {
  it("starts on a slider stop, with every challenge still open", () => {
    const v = initial(lab);
    for (const p of lab.params) {
      expect(p.initial).toBeGreaterThanOrEqual(p.min);
      expect(p.initial).toBeLessThanOrEqual(p.max);
      const steps = (p.initial - p.min) / p.step;
      expect(steps).toBeCloseTo(Math.round(steps), 6);
    }
    expect(lab.missions.map((m) => m.done(v))).toEqual(
      lab.missions.map(() => false),
    );
  });

  it("has challenges the sliders can meet", () => {
    for (const m of lab.missions) {
      let met = false;
      for (const v of settings(lab))
        if (m.done(v)) {
          met = true;
          break;
        }
      expect(met, m.text).toBe(true);
    }
  });

  it("measures something finite everywhere", () => {
    let n = 0;
    for (const v of settings(lab)) {
      if (n++ % 37) continue;
      for (const [, value] of lab.facts(v))
        expect(value).not.toMatch(/NaN|Infinity/);
      if (n > 40_000) break;
    }
  });
});

describe("pulling the object on the stage", () => {
  const size = { w: 330, h: 200 };

  it("always lands on a slider stop", () => {
    for (const lab of Object.values(LABS)) {
      if (!lab.grab) continue;
      for (const x of [-50, 0, 40, 101, 165, 222, 330, 900])
        for (const y of [-20, 0, 90, 200]) {
          const v = lab.grab.pull(size, initial(lab), [x, y]);
          for (const p of lab.params)
            expect(v[p.key]).toBe(snap(p, v[p.key] ?? Number.NaN));
        }
    }
  });

  it("puts the pendulum and the mass where the finger is", () => {
    const { pendulum, spring, gas } = LABS;
    const left = pendulum.grab?.pull(size, initial(pendulum), [65, 124]);
    expect(left).toMatchObject({ angle: 45, side: -1 });
    const right = pendulum.grab?.pull(size, initial(pendulum), [265, 124]);
    expect(right).toMatchObject({ angle: 45, side: 1 });
    expect(spring.grab?.pull(size, initial(spring), [900, 0])).toMatchObject({
      a: 12,
      side: 1,
    });
    // Pushed all the way in, the piston stops at the least volume.
    expect(gas.grab?.pull(size, initial(gas), [0, 0])).toMatchObject({ v: 2 });
  });
});

it("every experiment sits on a real theory page", () => {
  const real = new Set(
    catalog.flatMap((g) =>
      g.chapters.flatMap((c) => c.topics.map((x) => `${g.grade}/${x.slug}`)),
    ),
  );
  for (const key of labTopics) expect(real.has(key), key).toBe(true);
  expect(labFor(12, "song-am")).toBeUndefined();
});

it("writes numbers the Vietnamese way", () => {
  expect(num(-1.255, 1)).toBe("−1,3");
  expect(num(-0.001)).toBe("0,00");
});

describe("the lab room", () => {
  it("lists every experiment once, by grade", () => {
    expect([...LAB_IDS].sort()).toEqual(Object.keys(LABS).sort());
    const grades = LAB_IDS.map(labGrade);
    expect(grades).toEqual([...grades].sort((a, b) => a - b));
    expect(isLabId("gas")).toBe(true);
    expect(isLabId("toString")).toBe(false);
  });

  it("starts with the student's grade and fills up with the others", () => {
    expect(labsForGrade(12, 3).map(labGrade)).toEqual([12, 12, 12]);
    expect(labsForGrade(10, 4).map(labGrade)).toEqual([10, 10, 11, 11]);
    expect(labsForGrade(null, 2).map(labGrade)).toEqual([12, 12]);
  });
});
