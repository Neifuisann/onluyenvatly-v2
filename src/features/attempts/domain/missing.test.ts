import { describe, expect, it } from "vitest";
import { type AssignedStudent, missingByClass, reminderText } from "./missing";

const row = (
  classId: number,
  fullName: string,
  state: "submitted" | "started" | "none" = "none",
): AssignedStudent => ({
  classId,
  className: `Lớp ${classId}`,
  userId: fullName,
  fullName,
  submitted: state === "submitted",
  started: state === "started",
});

describe("missingByClass", () => {
  it("lists who hasn't submitted, in register order", () => {
    const [c] = missingByClass([
      row(1, "Bùi Văn Yên"),
      row(1, "Lê Bình", "submitted"),
      row(1, "Trần An", "started"),
    ]);
    expect(c?.total).toBe(3);
    expect(c?.missing.map((m) => [m.fullName, m.started])).toEqual([
      ["Trần An", true],
      ["Bùi Văn Yên", false],
    ]);
  });

  it("keeps a class where everyone has submitted, and counts each class", () => {
    const list = missingByClass([
      row(2, "Lê Bình", "submitted"),
      row(1, "Lê Bình"),
    ]);
    expect(list.map((c) => [c.classId, c.total, c.missing.length])).toEqual([
      [2, 1, 0],
      [1, 1, 1],
    ]);
  });

  it("is empty for a lesson in no class", () => {
    expect(missingByClass([])).toEqual([]);
  });
});

describe("reminderText", () => {
  it("numbers the names and ends with the link", () => {
    expect(
      reminderText(
        { lesson: "Bài: Sóng cơ", className: "Lớp 12A1", heading: "Chưa nộp:" },
        ["Trần An", "Lê Bình"],
        "https://example.test/lessons/5",
      ),
    ).toBe(
      "Bài: Sóng cơ\nLớp 12A1\nChưa nộp:\n1. Trần An\n2. Lê Bình\nhttps://example.test/lessons/5",
    );
  });
});
