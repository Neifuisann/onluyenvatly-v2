import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/db/client";
import {
  attempts,
  lessons,
  lessonVersions,
  mistakes,
  ratingEvents,
  ratings,
  users,
} from "@/db/schema";
import type { TestDb } from "@/test/db";
import { HISTORY_PAGE_SIZE } from "./domain/profile";
import {
  getLearningRecord,
  getMyHistory,
  getProfileSummary,
  getRatingHistory,
} from "./queries";

vi.mock("@/db/client", async () => (await import("@/test/db")).mockDbModule());

const tdb = db as unknown as TestDb;
let me = "";
let fresh = "";

async function student(phone: string) {
  const [u] = await tdb
    .insert(users)
    .values({
      status: "active",
      fullName: "HS",
      phone,
      className: "12A1",
      passwordHash: "x",
    })
    .returning({ id: users.id });
  if (!u) throw new Error("seed");
  return u.id;
}

async function lessonWith(chapter: string, questions: object[][]) {
  const [l] = await tdb
    .insert(lessons)
    .values({
      title: `Bài ${chapter}`,
      chapter,
      status: "published",
      config: {},
    })
    .returning({ id: lessons.id });
  if (!l) throw new Error("seed");
  const versionIds: number[] = [];
  for (const [i, qs] of questions.entries()) {
    const [v] = await tdb
      .insert(lessonVersions)
      .values({ lessonId: l.id, version: i + 1, sourceText: "", questions: qs })
      .returning({ id: lessonVersions.id });
    if (!v) throw new Error("seed");
    versionIds.push(v.id);
  }
  return { lessonId: l.id, versionIds };
}

const q = (id: string, type: string) => ({ id, type, answer: "SECRET" });

beforeAll(async () => {
  me = await student("0900000001");
  fresh = await student("0900000002");
  const waves = await lessonWith("Sóng cơ", [
    [q("a", "mcq"), q("b", "tf")],
    // v2 renamed b's type: an item pinned to v1 keeps v1's type.
    [q("a", "mcq"), q("b", "short")],
  ]);
  const osc = await lessonWith("Dao động cơ", [[q("x", "short")]]);
  const [w1, w2] = waves.versionIds as [number, number];
  const [o1] = osc.versionIds as [number];

  const [first, second] = await tdb
    .insert(attempts)
    .values([
      {
        userId: me,
        lessonId: waves.lessonId,
        lessonVersionId: w2,
        status: "submitted",
        items: [
          { q: "a", p: 1 },
          { q: "b", v: w1, p: 1 },
        ],
        answers: ["A", [true]],
        earned: [1, 0.5],
        maxScore: 2,
        score: 1.5,
        score10: 7.5,
        startedAt: new Date("2026-09-30T00:00:00Z"),
        submittedAt: new Date("2026-09-30T01:00:00Z"),
        timeTakenSec: 600,
      },
      {
        userId: me,
        lessonId: osc.lessonId,
        lessonVersionId: o1,
        status: "submitted",
        items: [{ q: "x", p: 2 }],
        answers: ["3"],
        earned: [0],
        maxScore: 2,
        score: 0,
        score10: 0,
        // 23:30 in Vietnam on 1 Oct.
        submittedAt: new Date("2026-10-01T16:30:00Z"),
      },
      // In progress: not in history, accuracy or averages.
      {
        userId: me,
        lessonId: osc.lessonId,
        lessonVersionId: o1,
        items: [{ q: "x", p: 2 }],
        answers: [null],
        maxScore: 2,
      },
    ])
    .returning({ id: attempts.id });
  if (!first || !second) throw new Error("seed");

  await tdb.insert(ratings).values({ userId: me, rating: 1520, peak: 1540 });
  await tdb.insert(ratingEvents).values([
    {
      userId: me,
      attemptId: first.id,
      before: 1500,
      delta: 40,
      after: 1540,
      formula: "v2",
      createdAt: new Date("2026-09-30T01:00:00Z"),
    },
    {
      userId: me,
      attemptId: second.id,
      before: 1540,
      delta: -20,
      after: 1520,
      formula: "v2",
      createdAt: new Date("2026-10-01T16:30:00Z"),
    },
  ]);
});

describe("getProfileSummary", () => {
  it("reads rating, peak, test count, average and active days", async () => {
    expect(await getProfileSummary(me)).toEqual({
      className: "12A1",
      rating: 1520,
      peak: 1540,
      tests: 2,
      average: 3.75,
      activeDays: ["2026-10-01", "2026-09-30"],
    });
  });

  it("is empty for a new student", async () => {
    expect(await getProfileSummary(fresh)).toEqual({
      className: "12A1",
      rating: null,
      peak: null,
      tests: 0,
      average: null,
      activeDays: [],
    });
  });
});

describe("getRatingHistory", () => {
  it("lists ratings oldest first", async () => {
    expect(await getRatingHistory(me)).toEqual([
      { at: new Date("2026-09-30T01:00:00Z"), rating: 1540 },
      { at: new Date("2026-10-01T16:30:00Z"), rating: 1520 },
    ]);
  });
});

describe("getLearningRecord", () => {
  const brief = (rows: Awaited<ReturnType<typeof getLearningRecord>>["rows"]) =>
    rows
      .map((r) => [r.type, r.chapter, r.questions, r.earned, r.points])
      .sort((a, b) => `${a[1]}${a[0]}`.localeCompare(`${b[1]}${b[0]}`));

  it("groups marks by lesson and the question's type in its own version", async () => {
    const { rows, hiddenLessons } = await getLearningRecord(me);
    expect(brief(rows)).toEqual([
      ["short", "Dao động cơ", 1, 0, 2],
      ["mcq", "Sóng cơ", 1, 1, 1],
      ["tf", "Sóng cơ", 1, 0.5, 1],
    ]);
    expect(hiddenLessons).toBe(0);
    expect(rows[0]).toMatchObject({ grade: null, tags: [], mistakes: 0 });
    expect(JSON.stringify(rows)).not.toContain("SECRET");
  });

  it("is empty without submitted tests", async () => {
    expect(await getLearningRecord(fresh)).toEqual({
      rows: [],
      hiddenLessons: 0,
    });
  });

  it("counts a question once, with its latest answer, practice included", async () => {
    const student1 = await student("0900000003");
    const heat = await lessonWith("Vật lí nhiệt", [
      [q("h1", "mcq"), q("h2", "mcq")],
    ]);
    const [v] = heat.versionIds as [number];
    await tdb.insert(mistakes).values([
      {
        userId: student1,
        lessonId: heat.lessonId,
        questionId: "h2",
        lessonVersionId: v,
      },
      {
        userId: student1,
        lessonId: heat.lessonId,
        questionId: "h1",
        lessonVersionId: v,
        status: "resolved",
      },
    ]);
    await tdb.insert(attempts).values([
      {
        userId: student1,
        lessonId: heat.lessonId,
        lessonVersionId: v,
        status: "submitted",
        items: [
          { q: "h1", p: 1 },
          { q: "h2", p: 1 },
        ],
        answers: ["B", "B"],
        earned: [0, 0],
        maxScore: 2,
        submittedAt: new Date("2026-10-01T01:00:00Z"),
      },
      // A practice set has no lesson of its own: the item's version has.
      {
        userId: student1,
        mode: "review",
        status: "submitted",
        items: [{ q: "h1", v, p: 1 }],
        answers: ["A"],
        earned: [1],
        maxScore: 1,
        submittedAt: new Date("2026-10-02T01:00:00Z"),
      },
    ]);
    const { rows } = await getLearningRecord(student1);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      lessonId: heat.lessonId,
      questions: 2,
      earned: 1,
      points: 2,
      mistakes: 1,
    });
  });

  it("leaves out lessons whose answers are not shown yet", async () => {
    const student2 = await student("0900000004");
    const configs = {
      Never: { revealAnswers: "never" },
      Unscheduled: { revealAnswers: "after_deadline" },
      // Answers open at 02:10:30.
      Scheduled: {
        revealAnswers: "after_deadline",
        startsAt: "2026-10-20T02:00:00Z",
        timeLimitSec: 600,
      },
      Open: { revealAnswers: "after_submit" },
    };
    for (const [chapter, config] of Object.entries(configs)) {
      const l = await lessonWith(chapter, [[q("a", "mcq")]]);
      await tdb
        .update(lessons)
        .set({ config })
        .where(eq(lessons.id, l.lessonId));
      await tdb.insert(attempts).values({
        userId: student2,
        lessonId: l.lessonId,
        lessonVersionId: l.versionIds[0],
        status: "submitted",
        items: [{ q: "a", p: 1 }],
        answers: ["A"],
        earned: [1],
        maxScore: 1,
        submittedAt: new Date("2026-10-20T02:05:00Z"),
      });
    }
    const at = async (iso: string) => {
      const r = await getLearningRecord(student2, new Date(iso));
      return [r.rows.map((x) => x.chapter).sort(), r.hiddenLessons];
    };
    expect(await at("2026-10-20T02:10:29Z")).toEqual([["Open"], 3]);
    expect(await at("2026-10-20T02:10:30Z")).toEqual([
      ["Open", "Scheduled"],
      2,
    ]);
  });
});

describe("getMyHistory", () => {
  it("lists submitted tests newest first with their rating change", async () => {
    const { items, hasMore } = await getMyHistory(me, 1);
    expect(hasMore).toBe(false);
    expect(items.map((i) => [i.lessonTitle, i.score10, i.delta])).toEqual([
      ["Bài Dao động cơ", 0, -20],
      ["Bài Sóng cơ", 7.5, 40],
    ]);
  });

  it("pages by HISTORY_PAGE_SIZE", async () => {
    const [l] = await tdb
      .insert(lessons)
      .values({ title: "Nhiều", status: "published", config: {} })
      .returning({ id: lessons.id });
    const base = {
      userId: fresh,
      lessonId: l?.id,
      status: "submitted" as const,
      items: [{ q: "z", p: 1 }],
      answers: [null],
      earned: [0],
      maxScore: 1,
      score10: 0,
    };
    await tdb.insert(attempts).values(
      Array.from({ length: HISTORY_PAGE_SIZE + 1 }, (_, i) => ({
        ...base,
        submittedAt: new Date(Date.UTC(2026, 8, 1, 0, i)),
      })),
    );
    const one = await getMyHistory(fresh, 1);
    expect(one.items).toHaveLength(HISTORY_PAGE_SIZE);
    expect(one.hasMore).toBe(true);
    const two = await getMyHistory(fresh, 2);
    expect(two.items).toHaveLength(HISTORY_PAGE_SIZE + 1);
    expect(two.hasMore).toBe(false);
  });
});
