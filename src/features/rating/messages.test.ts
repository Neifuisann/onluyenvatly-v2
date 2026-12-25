import { expect, it } from "vitest";
import { inClass } from "./messages";

it("names a class without saying “lớp” twice", () => {
  expect(inClass("12A1")).toBe("lớp 12A1");
  expect(inClass("Lớp 12A1")).toBe("Lớp 12A1");
  expect(inClass("lớp Lý tối thứ 3".normalize("NFD"))).toMatch(/^l/);
});
