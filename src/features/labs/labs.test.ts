import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import {
  isLabId,
  LAB_IDS,
  type LabId,
  labFor,
  labGrade,
  labsForGrade,
  labTopics,
} from "./domain/topics";
import { type Lab, num, snap, type Values, whole } from "./kit";
import { labCopy } from "./lab-copy";
import { LOAD } from "./load";

const LABS = Object.fromEntries(
  await Promise.all(
    LAB_IDS.map(async (id) => [id, (await LOAD[id]()).default] as const),
  ),
) as Record<LabId, Lab>;

const initial = (lab: Lab): Values =>
  Object.fromEntries(lab.params.map((p) => [p.key, p.initial]));

const stops = (lab: Lab) =>
  lab.params.map((p) => Math.round((p.max - p.min) / p.step) + 1);
const places = (lab: Lab) => stops(lab).reduce((a, b) => a * b, 1);

/** The `n`-th of all the places the sliders can stop at. */
function setting(lab: Lab, n: number): Values {
  let rest = n;
  const counts = stops(lab);
  return Object.fromEntries(
    lab.params.map((p, i) => {
      const count = counts[i] ?? 1;
      const at = rest % count;
      rest = Math.floor(rest / count);
      return [p.key, Number((p.min + at * p.step).toFixed(6))];
    }),
  );
}

describe.each(Object.entries(LABS))("%s", (id, lab) => {
  it("is called the same on its page and on its stage", () => {
    const copy = labCopy[id as LabId];
    expect([lab.title, lab.lead]).toEqual([copy.title, copy.lead]);
  });

  it("starts on a slider stop, with every challenge still open", () => {
    const v = initial(lab);
    for (const p of lab.params) {
      expect(p.initial).toBe(snap(p, p.initial));
      if (p.options)
        expect([p.min, p.max, p.step]).toEqual([0, p.options.length - 1, 1]);
    }
    expect(lab.missions.length).toBeGreaterThan(1);
    expect(lab.missions.map((m) => m.done(v))).toEqual(
      lab.missions.map(() => false),
    );
  });

  it("has challenges the sliders can meet", () => {
    const all = places(lab);
    for (const m of lab.missions) {
      let met = false;
      // A prime stride still visits every place once, but far apart, so a
      // rare one is met long before the last.
      for (let n = 0; n < all && !met; n++)
        met = m.done(setting(lab, (n * 1_000_003) % all));
      expect(met, m.text).toBe(true);
    }
  });

  it("measures something finite everywhere", () => {
    const all = places(lab);
    const each = Math.max(1, Math.floor(all / 3000));
    for (let n = 0; n < all; n += each)
      for (const [, value] of lab.facts(setting(lab, n)))
        expect(value).not.toMatch(/NaN|Infinity|undefined/);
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

  it("aims the throw, and moves the point or the charges it holds", () => {
    const { projectile, field } = LABS;
    const thrown = initial(projectile);
    // Straight up from the hand is as steep as it goes; level is level.
    expect(projectile.grab?.pull(size, thrown, [24, 0])).toMatchObject({
      angle: 75,
    });
    expect(projectile.grab?.pull(size, thrown, [900, 400])).toMatchObject({
      angle: 0,
      v0: 25,
    });
    // 330 px show 30 cm: 11 px for each; y runs upwards.
    const v = initial(field);
    const pull = field.grab?.pull;
    expect(pull?.(size, v, [165 + 33, 100 - 22], "m")).toEqual({
      ...v,
      x: 3,
      y: 2,
    });
    expect(pull?.(size, v, [165 - 44, 60], "q")).toEqual({ ...v, d: 8 });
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
  expect(whole(1234567)).toBe("1\u00a0234\u00a0567");
  expect(whole(-14400)).toBe("−14\u00a0400");
  expect(whole(720)).toBe("720");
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
    expect(labsForGrade(10, 4).map(labGrade)).toEqual([10, 10, 10, 10]);
    expect(labsForGrade(10, 6).map(labGrade)).toEqual([10, 10, 10, 10, 11, 11]);
    expect(labsForGrade(null, 2).map(labGrade)).toEqual([12, 12]);
  });
});
