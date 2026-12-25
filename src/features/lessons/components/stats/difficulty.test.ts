import { describe, expect, it } from "vitest";
import type { QuestionStats } from "../../domain/stats";
import { difficultyColumns } from "./difficulty";

const q = (position: number, fullMarks: number, seen = 10): QuestionStats => ({
  id: `q${position}`,
  position,
  type: "mcq",
  seen,
  answered: Math.max(0, seen - 1),
  fullMarks,
  fullMarksRate: seen ? fullMarks / seen : null,
  averageShare: seen ? fullMarks / seen : null,
  detail: { type: "mcq", options: [], blank: 0, blankStudents: [] },
});
const hard = (list: QuestionStats[]) =>
  difficultyColumns(list, (id) => `#${id}`)
    .filter((c) => c.hardest)
    .map((c) => c.position);

describe("difficultyColumns", () => {
  it("keeps the given order and leaves out questions nobody had", () => {
    const columns = difficultyColumns([q(2, 5), q(1, 9), q(3, 0, 0)], (id) =>
      id.toUpperCase(),
    );
    expect(columns.map((c) => c.position)).toEqual([2, 1]);
    expect(columns[0]).toMatchObject({ href: "Q2", rate: 0.5, blank: 1 });
  });

  it("picks out a quarter of the questions, three at most", () => {
    expect(hard([q(1, 9), q(2, 2), q(3, 3)])).toEqual([2]);
    expect(
      hard(Array.from({ length: 40 }, (_, i) => q(i + 1, i % 10))),
    ).toEqual([1, 11, 21]);
  });

  it("calls nothing hard when everybody got it", () => {
    expect(hard([q(1, 10), q(2, 10)])).toEqual([]);
  });
});
