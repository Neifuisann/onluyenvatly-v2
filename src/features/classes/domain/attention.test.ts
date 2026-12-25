import { describe, expect, it } from "vitest";
import {
  type AttentionStudent,
  findAttention,
  pickAttention,
} from "./attention";
import type { ReportLesson, ReportStudent } from "./report";

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2026-12-20T03:00:00Z");
const ago = (days: number) => new Date(NOW.getTime() - days * DAY);

/** Lesson `i` of `n`, one a week, the newest given 8 days ago. */
const weekly = (n: number): ReportLesson[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    title: `Bài ${i + 1}`,
    givenAt: ago(8 + 7 * (n - 1 - i)),
    opensAt: null,
    open: true,
  }));

/** Scores by lesson, submitted a day after each was given; null = missing. */
function pupil(
  id: string,
  lessons: readonly ReportLesson[],
  scores: readonly (number | null)[],
  joinedDaysAgo = 200,
): ReportStudent {
  return {
    id,
    fullName: `Em ${id}`,
    schoolClass: null,
    joinedAt: ago(joinedDaysAgo),
    marks: new Map(
      lessons.flatMap((l, i) => {
        const s = scores[i];
        return s == null
          ? []
          : [
              [
                l.id,
                {
                  latest: s,
                  best: s,
                  tries: 1,
                  at: new Date(l.givenAt.getTime() + DAY),
                },
              ] as const,
            ];
      }),
    ),
  };
}

/** Five steady classmates around the student under test. */
function klass(
  lessons: ReportLesson[],
  me: ReportStudent,
  classScore: (i: number) => number | null = () => 7,
) {
  const mates = ["m1", "m2", "m3", "m4", "m5"].map((id) =>
    pupil(
      id,
      lessons,
      lessons.map((_, i) => classScore(i)),
    ),
  );
  return { lessons, students: [me, ...mates] };
}
const reasons = (data: ReturnType<typeof klass>) =>
  findAttention(data, NOW).students.map((s) => [s.id, s.reasons]);

describe("stopped", () => {
  const l = weekly(8);
  it("names a student who submitted, then missed the last three", () => {
    const me = pupil("me", l, [7, 7, null, 7, 7, null, null, null]);
    expect(reasons(klass(l, me))).toEqual([
      ["me", [{ kind: "stopped", streak: 3, submitted: 4, of: 5 }]],
    ]);
  });

  it("stays silent after two, or when they submitted something lately", () => {
    expect(
      reasons(klass(l, pupil("me", l, [7, 7, 7, 7, 7, 7, null, null]))),
    ).toEqual([]);
    const me = pupil("me", l, [7, 7, 7, 7, 7, null, null, null]);
    const back = {
      ...me,
      marks: new Map(me.marks).set(1, {
        latest: 9,
        best: 9,
        tries: 2,
        at: ago(2),
      }),
    };
    expect(reasons(klass(l, back))).toEqual([]);
  });

  it("ignores lessons most of the class skipped (a holiday)", () => {
    const me = pupil("me", l, [7, 7, 7, 7, 7, null, null, null]);
    expect(reasons(klass(l, me, (i) => (i < 5 ? 7 : null)))).toEqual([]);
  });

  it("ignores lessons just given, closed, or not open yet", () => {
    const me = pupil("me", l, [7, 7, 7, 7, 7, null, null, null]);
    const change = (over: Partial<ReportLesson>) =>
      l.map((x) => (x.id === 8 ? { ...x, ...over } : x));
    for (const over of [
      { givenAt: ago(3) },
      { open: false },
      { opensAt: ago(1) },
    ])
      expect(reasons({ ...klass(l, me), lessons: change(over) })).toEqual([]);
  });
});

describe("missing", () => {
  const l = weekly(10);
  it("names a student missing half of the last eight", () => {
    const me = pupil("me", l, [7, 7, null, 7, null, 7, null, 7, null, 7]);
    expect(reasons(klass(l, me))).toEqual([
      ["me", [{ kind: "missing", missing: 4, of: 8 }]],
    ]);
  });

  it("covers a student who never submitted", () => {
    expect(reasons(klass(l, pupil("me", l, [])))).toEqual([
      ["me", [{ kind: "missing", missing: 8, of: 8 }]],
    ]);
  });

  it("needs four lessons before saying anything", () => {
    const few = weekly(3);
    const found = findAttention(klass(few, pupil("me", few, [])), NOW);
    expect(found).toEqual({ students: [], enoughData: false });
  });

  it("doesn't hold old lessons against a late joiner", () => {
    // Joined 30 days ago: only lessons from 44 days ago on are expected.
    const late = pupil("me", l, [], 30);
    expect(reasons(klass(l, late))).toEqual([
      ["me", [{ kind: "missing", missing: 6, of: 6 }]],
    ]);
    expect(reasons(klass(l, pupil("me", l, [], 5)))).toEqual([]);
  });

  it("says nothing in a class of one", () => {
    expect(reasons({ lessons: l, students: [pupil("me", l, [])] })).toEqual([]);
  });
});

describe("dropped", () => {
  const l = weekly(8);
  const falling = [8, 8, 9, 8, 8, 5, 5, 5];
  it("compares the last three scores with the ones before", () => {
    const [found] = findAttention(
      klass(l, pupil("me", l, falling)),
      NOW,
    ).students;
    expect(found?.reasons).toEqual([
      { kind: "dropped", recent: 5, before: 8.2 },
    ]);
  });

  it("isn't fooled by hard lessons, small dips or little data", () => {
    const me = pupil("me", l, falling);
    expect(reasons(klass(l, me, (i) => (i < 5 ? 7 : 4)))).toEqual([]);
    expect(
      reasons(klass(l, pupil("me", l, [7, 7, 7, 7, 7, 5.5, 5.5, 5.5]))),
    ).toEqual([]);
    const six = weekly(6);
    expect(reasons(klass(six, pupil("me", six, [9, 9, 9, 3, 3, 3])))).toEqual(
      [],
    );
  });

  it("uses the best try, and lessons enough students scored", () => {
    const me = pupil("me", l, falling);
    const retried = {
      ...me,
      marks: new Map(
        [...me.marks].map(([id, m]) => [id, { ...m, best: 9 }] as const),
      ),
    };
    expect(reasons(klass(l, retried))).toEqual([]);
    const pair = { lessons: l, students: [me, pupil("m1", l, falling)] };
    expect(reasons(pair)).toEqual([]);
    const unscored = {
      ...me,
      marks: new Map(
        [...me.marks].map(([id, m]) => [id, { ...m, best: null }] as const),
      ),
    };
    expect(reasons(klass(l, unscored))).toEqual([]);
  });

  it("forgets a drop after a month", () => {
    const old = l.map((x) => ({
      ...x,
      givenAt: new Date(x.givenAt.getTime() - 40 * DAY),
    }));
    expect(reasons(klass(old, pupil("me", old, falling)))).toEqual([]);
  });
});

describe("order", () => {
  it("puts stopped first, then missing, then dropped, and can give both", () => {
    const l = weekly(12);
    const both = [9, 9, 9, 9, 9, null, 3, null, 3, null, 3, null];
    const data = klass(l, pupil("both", l, both));
    data.students.push(
      pupil("fall", l, [9, 9, 9, 9, 9, 9, 9, 9, 9, 4, 4, 4]),
      pupil("stop", l, [7, 7, 7, 7, 7, 7, 7, 7, 7, null, null, null]),
      pupil("stop5", l, [7, 7, 7, 7, 7, 7, 7, null, null, null, null, null]),
    );
    const { students, enoughData } = findAttention(data, NOW);
    expect(enoughData).toBe(true);
    expect(students.map((s) => [s.id, s.reasons.map((r) => r.kind)])).toEqual([
      ["stop5", ["stopped"]],
      ["stop", ["stopped"]],
      ["both", ["missing", "dropped"]],
      ["fall", ["dropped"]],
    ]);
  });

  it("picks each student once across classes and counts the rest", () => {
    const s = (id: string, streak: number): AttentionStudent => ({
      id,
      fullName: id,
      reasons: [{ kind: "stopped", streak, submitted: 3, of: 3 }],
    });
    const classes = [
      { classId: 1, className: "12A1", students: [s("a", 3), s("b", 5)] },
      { classId: 2, className: "12A2", students: [s("a", 4), s("c", 3)] },
    ];
    const { shown, more } = pickAttention(classes, 2);
    expect(shown.map((x) => [x.id, x.className])).toEqual([
      ["b", "12A1"],
      ["a", "12A2"],
    ]);
    expect(more).toBe(1);
    expect(pickAttention([], 5)).toEqual({ shown: [], more: 0 });
    // No reasons at all never happens; it must not throw.
    expect(
      pickAttention(
        [
          {
            classId: 1,
            className: "x",
            students: [
              { id: "p", fullName: "p", reasons: [] },
              { id: "q", fullName: "q", reasons: [] },
            ],
          },
        ],
        5,
      ).shown,
    ).toHaveLength(2);
  });
});
