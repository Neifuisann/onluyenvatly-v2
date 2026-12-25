import { beforeEach, expect, it, vi } from "vitest";
import { db } from "@/db/client";
import {
  attempts,
  classes,
  classLessons,
  classMembers,
  lessons,
  users,
} from "@/db/schema";
import { resetDb, type TestDb } from "@/test/db";
import { getAssignedStudents } from "./admin-queries";

vi.mock("@/db/client", async () => (await import("@/test/db")).mockDbModule());
beforeEach(() => resetDb(db as unknown as TestDb));

async function user(
  fullName: string,
  role: "student" | "teacher" = "student",
  status: "active" | "disabled" = "active",
) {
  const [row] = await db
    .insert(users)
    .values({
      fullName,
      username: fullName.replaceAll(" ", "_"),
      passwordHash: "test-only",
      role,
      status,
    })
    .returning({ id: users.id });
  return row?.id ?? "";
}

it("lists the active students of the open classes that have the lesson", async () => {
  const ownerId = await user("teacher", "teacher");
  const [submitted, open, none, asked, off, other] = [
    await user("submitted"),
    await user("open"),
    await user("none"),
    await user("asked"),
    await user("off", "student", "disabled"),
    await user("other"),
  ];
  const [l1, l2] = await db
    .insert(lessons)
    .values([
      { title: "One", config: {}, ownerId },
      { title: "Two", config: {}, ownerId },
    ])
    .returning({ id: lessons.id });
  const [has, closed, lacks] = await db
    .insert(classes)
    .values([
      { ownerId, name: "Has it", joinCode: "AAAAAAAA" },
      { ownerId, name: "Closed", joinCode: "BBBBBBBB", archivedAt: new Date() },
      { ownerId, name: "Lacks it", joinCode: "CCCCCCCC" },
    ])
    .returning({ id: classes.id });
  if (!l1 || !l2 || !has || !closed || !lacks) throw new Error("setup");
  await db.insert(classLessons).values([
    { classId: has.id, lessonId: l1.id },
    { classId: closed.id, lessonId: l1.id },
    { classId: lacks.id, lessonId: l2.id },
  ]);
  await db.insert(classMembers).values([
    ...[submitted, open, none, off].map((userId) => ({
      classId: has.id,
      userId,
    })),
    { classId: has.id, userId: asked, status: "pending" as const },
    { classId: closed.id, userId: other },
    { classId: lacks.id, userId: other },
  ]);
  const attempt = { items: [], answers: [], maxScore: 0 };
  await db.insert(attempts).values([
    { ...attempt, userId: submitted, lessonId: l1.id, status: "submitted" },
    { ...attempt, userId: open, lessonId: l1.id },
    // Another lesson's attempt says nothing about this one.
    { ...attempt, userId: none, lessonId: l2.id, status: "submitted" },
  ]);

  const rows = await getAssignedStudents(l1.id);
  expect(
    Object.fromEntries(rows.map((r) => [r.fullName, [r.submitted, r.started]])),
  ).toEqual({
    submitted: [true, false],
    open: [false, true],
    none: [false, false],
  });
  expect(new Set(rows.map((r) => r.className))).toEqual(new Set(["Has it"]));
});
