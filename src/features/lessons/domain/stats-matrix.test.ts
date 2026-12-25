import { describe, expect, it } from "vitest";
import {
  statsAttempts,
  statsQuestionsV2,
  statsStudents,
} from "../../../../tests/e2e/fixtures/stats";
import { byGivenName } from "../../../lib/names";
import type { Question } from "../schema";
import type { StatsAttempt } from "./stats";
import { studentMatrix } from "./stats-matrix";

const attempts: StatsAttempt[] = statsAttempts
  .filter((a) => a.version === 2)
  .map((a) => ({
    userId: `u${a.student}`,
    name: statsStudents[a.student]?.fullName ?? "?",
    score10: a.score10,
    items: a.items,
    answers: a.answers,
    earned: a.earned,
  }));

/** "✓ .x.. 1,5": the row as text. */
const line = (m: ReturnType<typeof studentMatrix>, i: number) =>
  m.rows[i]?.cells.map((c) => {
    if (!c) return "none";
    const marks = c.statements
      .map((s) => ({ right: "1", wrong: "0", blank: "-" })[s])
      .join("");
    return `${c.mark}${marks && ` ${marks}`}${c.answer && ` ${c.answer}`}`;
  });

describe("studentMatrix", () => {
  const m = studentMatrix(statsQuestionsV2, attempts, "thpt2025");

  it("lists students by given name with their score", () => {
    expect(m.students).toBe(5);
    expect(m.rows.map((r) => [r.name.split(" ").at(-1), r.score10])).toEqual([
      ["An", 10],
      ["Bình", 8.33],
      ["Chi", 0.33],
      ["Dũng", 0.83],
      ["Giang", 3.33],
    ]);
  });

  it("marks every question and every statement", () => {
    expect(line(m, 0)).toEqual(["right C", "right 1111", "right 1,5"]);
    // "B" on a shuffled paper is the teacher's option C.
    expect(line(m, 1)).toEqual(["right C", "wrong 1101", "right 1.50"]);
    expect(line(m, 2)).toEqual(["wrong B", "wrong 1000", "wrong 2"]);
    expect(line(m, 3)).toEqual(["wrong A", "wrong 11--", "blank"]);
    expect(line(m, 4)).toEqual(["blank", "blank ----", "right 1,5"]);
  });

  it("keeps the latest attempt of a student", () => {
    const [first] = attempts as [StatsAttempt];
    const older = { ...first, score10: 1, answers: [null, null, null] };
    const one = studentMatrix(statsQuestionsV2, [first, older], "thpt2025");
    expect(one.rows).toHaveLength(1);
    expect(one.rows[0]?.score10).toBe(10);
  });

  it("caps the rows but counts everyone", () => {
    const capped = studentMatrix(statsQuestionsV2, attempts, "thpt2025", 2);
    expect(capped.rows).toHaveLength(2);
    expect(capped.students).toBe(5);
  });

  it("leaves a gap for a question the paper did not have", () => {
    const extra: Question = {
      id: "q_new",
      type: "short",
      stem: "?",
      answer: "1",
    };
    const wide = studentMatrix(
      [...statsQuestionsV2, extra],
      attempts,
      "thpt2025",
    );
    expect(wide.rows[0]?.cells.at(-1)).toBeNull();
  });
});

it("sorts like a class register", () => {
  expect(
    ["Trần Văn Bình", "Nguyễn Đức Ánh", "Lê An", "Đỗ Bình"].sort(byGivenName),
  ).toEqual(["Lê An", "Nguyễn Đức Ánh", "Đỗ Bình", "Trần Văn Bình"]);
});
