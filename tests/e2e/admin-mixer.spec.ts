import { readFile } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { type Download, expect, type Page, test } from "@playwright/test";
import { loginAdminOnce } from "./admin-helpers";
import type { StorageState } from "./runner-helpers";

/**
 * B-16: one lesson becomes several printed exams (Word files and their
 * answer table), and worked solutions are written on the questions page.
 * Own admin and lesson per project.
 */

let storageState: StorageState;
test.beforeAll(async ({ browser }, info) => {
  storageState = await loginAdminOnce(browser, info, "mixer");
});
test.use({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright requires destructured fixture dependencies.
  storageState: async ({}, use) => {
    await use(storageState);
  },
});

const lessonTitle = (project: string) =>
  `E2E – Trộn đề (${project === "mobile" ? "m" : "d"})`;

/** Name → content of a ZIP's entries, from its central directory. */
function unzip(file: Buffer): Map<string, Buffer> {
  const end = file.lastIndexOf(Buffer.from("504b0506", "hex"));
  const entries = new Map<string, Buffer>();
  let at = file.readUInt32LE(end + 16);
  for (let i = file.readUInt16LE(end + 10); i > 0; i--) {
    const method = file.readUInt16LE(at + 10);
    const size = file.readUInt32LE(at + 20);
    const nameLength = file.readUInt16LE(at + 28);
    const local = file.readUInt32LE(at + 42);
    const name = file.toString("utf8", at + 46, at + 46 + nameLength);
    const from =
      local +
      30 +
      file.readUInt16LE(local + 26) +
      file.readUInt16LE(local + 28);
    const data = file.subarray(from, from + size);
    entries.set(name, method === 8 ? inflateRawSync(data) : data);
    at +=
      46 + nameLength + file.readUInt16LE(at + 30) + file.readUInt16LE(at + 32);
  }
  return entries;
}

const read = async (download: Download) =>
  unzip(await readFile(await download.path()));
const text = (docx: Map<string, Buffer>) =>
  (docx.get("word/document.xml")?.toString("utf8") ?? "").replace(
    /<[^>]+>/g,
    "",
  );

async function openMixer(page: Page, project: string) {
  await page.goto("/admin/mix");
  await page.getByRole("searchbox").fill("tron de");
  await page
    .getByRole("link", {
      name: new RegExp(`^${pattern(lessonTitle(project))}`),
    })
    .click();
  await expect(page).toHaveURL(/\/admin\/mix\/\d+$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    `Trộn đề: ${lessonTitle(project)}`,
  );
}
const pattern = (s: string) => s.replace(/[()]/g, "\\$&");

async function expectAccessible(page: Page) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.filter((v) =>
        ["serious", "critical"].includes(v.impact ?? ""),
      ),
      colorScheme,
    ).toEqual([]);
  }
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
}

test("mixes six exams and downloads them with their answer table", async ({
  page,
}, info) => {
  await openMixer(page, info.project.name);
  await page.getByLabel("Số mã đề").fill("6");
  await page.getByLabel("Trường").fill("Trường THPT Thử Nghiệm");
  await expect(page.getByText("Mã 101 đến 106")).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải 6 đề và đáp án" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/6-ma-de\.zip$/);
  const files = await read(download);
  expect([...files.keys()].sort()).toEqual([
    "Bang-dap-an.docx",
    ...[1, 2, 3, 4, 5, 6].map((n) => `De-10${n}.docx`),
  ]);
  const paper = unzip(files.get("De-101.docx") as Buffer);
  expect(text(paper)).toContain("Trường THPT Thử Nghiệm");
  expect(text(paper)).toContain("Mã đề 101");
  expect(text(paper)).toContain("PHẦN III.");
  // Formulas are Word equations; the paper never carries the key.
  expect(paper.get("word/document.xml")?.toString("utf8")).toContain(
    "<m:oMath>",
  );
  expect(text(paper)).not.toContain("PRIVATE_EXPLANATION");
  expect(text(paper)).not.toContain("Đáp án");
  const table = text(unzip(files.get("Bang-dap-an.docx") as Buffer));
  for (const code of ["101", "106", "0,63"]) expect(table).toContain(code);

  // On screen: the same table, then an accessibility pass.
  await page.getByRole("button", { name: "Bảng đáp án", exact: true }).click();
  await expect(page.getByRole("columnheader", { name: "106" })).toHaveCount(3);
  await expectAccessible(page);

  // Settings are kept on this device.
  await page.reload();
  await expect(page.getByLabel("Số mã đề")).toHaveValue("6");
});

test("draws one question per section", async ({ page }, info) => {
  await openMixer(page, info.project.name);
  await page.getByText("Rút theo phần").click();
  await page.getByLabel("Chia đều thành").fill("2");
  await page.getByRole("button", { name: "Chia", exact: true }).click();
  await expect(page.getByText("Mỗi đề 2 câu")).toBeVisible();
  const paper = page.getByRole("article", { name: "Xem trước đề 101" });
  await expect(paper.locator("ol > li")).toHaveCount(2);
  await expectAccessible(page);
});

test("a worked solution is written, saved without regrading, and printed", async ({
  page,
}, info) => {
  await openMixer(page, info.project.name);
  await page.getByRole("link", { name: "Viết thêm" }).click();
  await expect(page).toHaveURL(/\/admin\/lessons\/\d+\/questions$/);
  await expect(page.getByText("3/4 câu có lời giải")).toBeVisible();

  await page.getByRole("button", { name: "Câu chưa có" }).click();
  const field = page.getByRole("textbox", { name: "Hướng dẫn giải câu 2" });
  await expect(field).toBeFocused();
  await field.fill("Vì tần số là số dao động trong một giây: ");
  await page.getByRole("button", { name: "Phân số" }).click();
  await expect(field).toHaveValue(/\$\\frac\{a\}\{b\}\$$/);
  await field.fill("Vì $f = \\frac{1}{T}$ nên đơn vị là Hz.");
  const section = page.getByRole("region", { name: "Hướng dẫn giải câu 2" });
  await expect(section.locator(".katex").first()).toBeVisible();
  await expectAccessible(page);

  // Only a solution changed: no "chấm lại" question.
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã lưu.", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("4/4 câu có lời giải")).toBeVisible();
  await expect(section).toContainText("nên đơn vị là Hz.");

  await openMixer(page, info.project.name);
  await page.getByLabel("Kèm hướng dẫn giải").check();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải lời giải" }).click(),
  ]);
  expect(text(await read(download))).toContain("nên đơn vị là Hz.");
});

test("a remix after downloading warns, and the downloaded set comes back", async ({
  page,
}, info) => {
  await openMixer(page, info.project.name);
  const all = page.getByRole("button", { name: /^Tải \d+ đề và đáp án/ });
  const warning = page.getByText(/đã khác bản bạn tải/);
  const map = page.getByRole("region", { name: "Bản đồ trộn" });
  const before = await map.innerText();
  await Promise.all([page.waitForEvent("download"), all.click()]);
  await expect(warning).toHaveCount(0);

  await page.getByRole("button", { name: "Trộn lại" }).click();
  await expect(warning).toBeVisible();
  // It is still there on the next visit, when the table is needed.
  await page.reload();
  await expect(warning).toBeVisible();
  const issues = (await new AxeBuilder({ page }).analyze()).violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(issues).toEqual([]);
  await page.getByRole("button", { name: "Quay lại bộ đã tải" }).click();
  await expect(warning).toHaveCount(0);
  expect(await map.innerText()).toBe(before);
});

test("teacher pages fit the screen and the menu shows the current one", async ({
  page,
}) => {
  for (const [path, tab] of [
    ["/admin/lessons", "Bài tập"],
    ["/admin/mix", "Trộn đề"],
    ["/admin/games/new", "Thi đấu"],
    ["/admin/results", "Kết quả"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("link", { name: tab, exact: true }).first(),
    ).toBeInViewport({ ratio: 0.9 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      path,
    ).toBeLessThanOrEqual(0);
  }
});
