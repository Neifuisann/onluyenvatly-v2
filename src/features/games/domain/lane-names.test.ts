import { describe, expect, it } from "vitest";
import { laneNames } from "./lane-names";

describe("laneNames", () => {
  it("keeps the given name, not the family name", () => {
    expect(laneNames(["Nguyễn Thị Minh Anh", "Lê Bình", "Khoa"])).toEqual([
      "Minh Anh",
      "Lê Bình",
      "Khoa",
    ]);
  });

  it("tells apart classmates with the same given name", () => {
    expect(laneNames(["Nguyễn Minh Anh", "Đặng Minh Anh"])).toEqual([
      "N. Minh Anh",
      "Đ. Minh Anh",
    ]);
  });

  it("falls back to the full name when the initial is shared too", () => {
    expect(laneNames(["Trần Văn Minh Anh", "Trịnh Minh Anh"])).toEqual([
      "Trần Văn Minh Anh",
      "Trịnh Minh Anh",
    ]);
  });

  it("survives a blank name and two students with one name", () => {
    expect(laneNames(["", "Lê Bình", "Lê Bình"])).toEqual([
      "",
      "Lê Bình",
      "Lê Bình",
    ]);
  });
});
