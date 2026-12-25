import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db/client";
import {
  attempts,
  classes,
  classLessons,
  classMembers,
  lessons,
  users,
} from "@/db/schema";
import { DEFAULT_LESSON_CONFIG } from "@/features/lessons/schema";
import { resetDb, type TestDb } from "@/test/db";
import {
  getClassAttention,
  getClassReport,
  loadTeacherAttention,
} from "./report-queries";

vi.mock("@/db/client", async () => (await import("@/test/db")).mockDbModule());
vi.mock("next/cache", () => ({ cacheTag: () => {}, cacheLife: () => {} }));

const tdb = db as unknown as TestDb;
const NOW = new Date("2026-12-20T03:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const ago = (days: number) => new Date(NOW.getTime() - days * DAY);
const ALL = { limit: 20, since: null, before: null };

let seq = 0;
type Person = { id: string; role: "student" | "teacher" | "admin" };
let teacher: Person;
let other: Person;
let admin: Person;

async function addUser(
  role: Person["role"],
  values: Partial<typeof users.$inferInsert> = {},
): Promise<Person> {
  const [u] = await tdb
    .insert(users)
    .values({
      role,
      status: "active",
      fullName: `${role} ${++seq}`,
      phone: `09${String(10_000_000 + seq)}`,
      dateOfBirth: "2009-05-17",
      passwordHash: "x",
      ...values,
    })
    .returning({ id: users.id });
  if (!u) throw new Error("seed");
  return { id: u.id, role };
}

async function addClass(
  ownerId: string,
  values: Partial<typeof classes.$inferInsert> = {},
) {
  const [c] = await tdb
    .insert(classes)
    .values({ ownerId, name: "12A1", joinCode: `CODE${++seq}`, ...values })
    .returning({ id: classes.id });
  return c?.id ?? 0;
}

/** A lesson given to the class `days` ago. */
async function give(
  classId: number,
  ownerId: string,
  days: number,
  values: Partial<typeof lessons.$inferInsert> = {},
) {
  const [l] = await tdb
    .insert(lessons)
    .values({
      title: `Bài ${++seq}`,
      status: "published",
      config: DEFAULT_LESSON_CONFIG,
      ownerId,
      ...values,
    })
    .returning({ id: lessons.id });
  const lessonId = l?.id ?? 0;
  await tdb
    .insert(classLessons)
    .values({ classId, lessonId, createdAt: ago(days) });
  return lessonId;
}

const join = (
  classId: number,
  userId: string,
  values: Partial<typeof classMembers.$inferInsert> = {},
) =>
  tdb
    .insert(classMembers)
    .values({ classId, userId, createdAt: ago(200), ...values });

const submit = (
  userId: string,
  lessonId: number,
  score10: number | null,
  days: number,
) =>
  tdb.insert(attempts).values({
    userId,
    lessonId,
    status: "submitted",
    items: [],
    answers: [],
    maxScore: 10,
    score10,
    submittedAt: ago(days),
  });

beforeEach(async () => {
  await resetDb(tdb);
  teacher = await addUser("teacher", { fullName: "Cô Hà" });
  other = await addUser("teacher");
  admin = await addUser("admin");
});

describe("getClassReport", () => {
  it("reads the class, its lessons oldest first and each student's marks", async () => {
    const id = await addClass(teacher.id, { grade: 12 });
    const startsAt = "2027-01-05T07:00:00+07:00";
    const l2 = await give(id, teacher.id, 10, {
      config: { ...DEFAULT_LESSON_CONFIG, startsAt },
    });
    const l1 = await give(id, teacher.id, 20, { status: "archived" });
    await give(id, teacher.id, 5, { status: "draft" });
    await give(id, teacher.id, 5, { deletedAt: NOW });
    const an = await addUser("student", {
      fullName: "Bùi An",
      className: "12A1",
    });
    const binh = await addUser("student", { fullName: "Lê Bình" });
    await join(id, an.id);
    await join(id, binh.id);
    await submit(an.id, l1, 9.25, 18);
    await submit(an.id, l1, 6.5, 12);
    await submit(an.id, l2, null, 3);
    await tdb.insert(attempts).values({
      userId: binh.id,
      lessonId: l1,
      items: [],
      answers: [],
      maxScore: 10,
    });

    const r = await getClassReport(teacher, id, ALL);
    expect(r).toMatchObject({
      id,
      name: "12A1",
      grade: 12,
      archived: false,
      teacherName: "Cô Hà",
      lessonsInRange: 2,
    });
    expect(r?.lessons).toMatchObject([
      { id: l1, open: false, opensAt: null, givenAt: ago(20) },
      { id: l2, open: true, opensAt: new Date(startsAt) },
    ]);
    const marks = new Map(r?.students.map((s) => [s.fullName, s]));
    expect(marks.get("Bùi An")?.schoolClass).toBe("12A1");
    expect(marks.get("Bùi An")?.joinedAt).toEqual(ago(200));
    expect([...(marks.get("Bùi An")?.marks ?? [])].sort()).toEqual(
      [
        [l1, { latest: 6.5, best: 9.25, tries: 2, at: ago(12) }],
        [l2, { latest: null, best: null, tries: 1, at: ago(3) }],
      ].sort(),
    );
    // An open attempt is not submitted work.
    expect(marks.get("Lê Bình")?.marks.size).toBe(0);
  });

  it("refuses another teacher's class; an admin reads any", async () => {
    const id = await addClass(teacher.id);
    expect(await getClassReport(other, id, ALL)).toBeNull();
    expect(await getClassAttention(other, id, NOW)).toBeNull();
    expect(await getClassReport(teacher, 999_999, ALL)).toBeNull();
    expect(await getClassReport(admin, id, ALL)).toMatchObject({
      id,
      lessons: [],
      students: [],
    });
  });

  it("hides another teacher's lesson and everyone outside the class", async () => {
    const id = await addClass(teacher.id);
    const elsewhere = await addClass(other.id);
    const mine = await give(id, teacher.id, 10);
    const theirs = await give(id, other.id, 9);
    const inClass = await addUser("student");
    const pending = await addUser("student");
    const disabled = await addUser("student", { status: "disabled" });
    const outsider = await addUser("student");
    await join(id, inClass.id);
    await join(id, pending.id, { status: "pending" });
    await join(id, disabled.id);
    await join(id, teacher.id);
    await join(elsewhere, outsider.id);
    for (const s of [inClass, pending, disabled, outsider]) {
      await submit(s.id, mine, 7, 5);
      await submit(s.id, theirs, 7, 5);
    }
    const r = await getClassReport(teacher, id, ALL);
    expect(r?.lessons.map((l) => l.id)).toEqual([mine]);
    expect(r?.students.map((s) => s.id)).toEqual([inClass.id]);
    expect([...(r?.students[0]?.marks.keys() ?? [])]).toEqual([mine]);
    // An admin sees the class as it is.
    const all = await getClassReport(admin, id, ALL);
    expect(all?.lessons.map((l) => l.id)).toEqual([mine, theirs]);
  });

  it("never carries a phone or a date of birth", async () => {
    const id = await addClass(teacher.id);
    const s = await addUser("student", { phone: "0987654321" });
    await join(id, s.id);
    const text = JSON.stringify(await getClassReport(teacher, id, ALL));
    expect(text).not.toContain("0987654321");
    expect(text).not.toContain("2009-05-17");
  });

  it("keeps the newest lessons, or those given in a window", async () => {
    const id = await addClass(teacher.id);
    const [a, b, c] = [
      await give(id, teacher.id, 30),
      await give(id, teacher.id, 20),
      await give(id, teacher.id, 10),
    ];
    const ids = async (w: Parameters<typeof getClassReport>[2]) => {
      const r = await getClassReport(teacher, id, w);
      return [r?.lessons.map((l) => l.id), r?.lessonsInRange];
    };
    expect(await ids({ ...ALL, limit: 2 })).toEqual([[b, c], 3]);
    expect(await ids({ ...ALL, since: ago(20) })).toEqual([[b, c], 2]);
    expect(await ids({ ...ALL, before: ago(20) })).toEqual([[a], 1]);
  });
});

describe("attention", () => {
  /** Eight weekly lessons; two steady students and one who stopped. */
  async function seedClass(ownerId: string, name: string) {
    const id = await addClass(ownerId, { name });
    const ids: number[] = [];
    for (let i = 7; i >= 0; i--) ids.push(await give(id, ownerId, 8 + 7 * i));
    const people = [
      await addUser("student"),
      await addUser("student"),
      await addUser("student", { fullName: "Lê Chi" }),
    ];
    for (const [p, person] of people.entries()) {
      await join(id, person.id);
      for (const [i, lessonId] of ids.entries())
        if (p < 2 || i < 5)
          await submit(person.id, lessonId, 7, 8 + 7 * (7 - i) - 1);
    }
    return { id, stopped: people[2]?.id };
  }

  it("names the student for the class's own teacher only", async () => {
    const { id, stopped } = await seedClass(teacher.id, "12A1");
    const expected = {
      id: stopped,
      fullName: "Lê Chi",
      reasons: [{ kind: "stopped", streak: 3, submitted: 5, of: 5 }],
    };
    expect(await getClassAttention(teacher, id, NOW)).toEqual({
      students: [expected],
      enoughData: true,
    });
    expect(await getClassAttention(other, id, NOW)).toBeNull();
    expect(await loadTeacherAttention(teacher.id, NOW)).toEqual([
      { classId: id, className: "12A1", students: [expected] },
    ]);
    // Neither the second teacher nor an admin gets someone else's students.
    expect(await loadTeacherAttention(other.id, NOW)).toEqual([]);
    expect(await loadTeacherAttention(admin.id, NOW)).toEqual([]);
  });

  it("leaves archived classes out of the overview", async () => {
    const { id } = await seedClass(teacher.id, "12A1");
    await tdb.update(classes).set({ archivedAt: NOW });
    expect(await loadTeacherAttention(teacher.id, NOW)).toEqual([]);
    expect((await getClassAttention(teacher, id, NOW))?.students).toHaveLength(
      1,
    );
  });
});
