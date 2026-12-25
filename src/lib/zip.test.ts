import { describe, expect, it } from "vitest";
import { unzip, zip } from "./zip";

const text = (b: Uint8Array | null | undefined) =>
  b ? new TextDecoder().decode(b) : null;

describe("unzip", () => {
  it("reads back what zip wrote, deflated or stored", async () => {
    const file = await zip([
      { name: "word/đề.xml", data: "Câu 1 ".repeat(500) },
      { name: "a.png", data: Uint8Array.from([1, 2, 3]) },
    ]);
    const z = unzip(file);
    expect(text(await z?.read("word/đề.xml"))).toBe("Câu 1 ".repeat(500));
    expect(await z?.read("a.png")).toEqual(Uint8Array.from([1, 2, 3]));
    expect(z?.has("b")).toBe(false);
    expect(await z?.read("b")).toBeNull();
  });

  it("refuses to inflate past the limit", async () => {
    const file = await zip([{ name: "bomb", data: "0".repeat(1_000_000) }]);
    expect(file.length).toBeLessThan(5000);
    expect(await unzip(file, 100_000)?.read("bomb")).toBeNull();
  });

  it("survives files that are not ZIPs, or are cut short", async () => {
    expect(unzip(new Uint8Array(0))).toBeNull();
    expect(unzip(new TextEncoder().encode("Câu 1: x".repeat(40)))).toBeNull();
    const file = await zip([{ name: "a.xml", data: "x".repeat(5000) }]);
    const damaged = file.slice();
    damaged.fill(255, 40, 50);
    await expect(unzip(damaged)?.read("a.xml")).resolves.not.toBe("x");
  });
});
