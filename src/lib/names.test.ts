import { describe, expect, it } from "vitest";
import { byGivenName, shortName } from "./names";

describe("byGivenName", () => {
  it("orders a class like its register", () => {
    expect(
      ["Bùi Ngọc Uyên", "Đỗ Gia Khánh", "Trần Văn Anh", "Hồ Ngọc Anh"].sort(
        byGivenName,
      ),
    ).toEqual(["Hồ Ngọc Anh", "Trần Văn Anh", "Đỗ Gia Khánh", "Bùi Ngọc Uyên"]);
  });

  it("keeps the Vietnamese alphabet: D before Đ", () => {
    expect(["Lê Đạt", "Lê Dũng"].sort(byGivenName)).toEqual([
      "Lê Dũng",
      "Lê Đạt",
    ]);
  });
});

describe("shortName", () => {
  it("keeps the end, where the given name is", () => {
    expect(shortName("Dương Công Tằng Tôn Nữ Thị Minh Trang")).toBe(
      "Minh Trang",
    );
    expect(shortName(" Khoa ")).toBe("Khoa");
  });
});
