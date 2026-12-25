import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { loginAdminOnce } from "./admin-helpers";
import { emulateScheme, type StorageState } from "./runner-helpers";

/** B-04: the class report and the slips for parents. Read only. */

let storageState: StorageState;
test.beforeAll(async ({ browser }, info) => {
  storageState = await loginAdminOnce(browser, info, "results");
});
test.use({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright requires destructured fixture dependencies.
  storageState: async ({}, use) => {
    await use(storageState);
  },
});

async function openReport(page: Page, name: string) {
  await page.goto("/admin/classes");
  // The card is one link: the class's name, then its counts.
  await page
    .getByRole("link")
    .filter({ has: page.getByText(name, { exact: true }) })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name, exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Báo cáo lớp" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: `Báo cáo: ${name}` }),
  ).toBeVisible();
}

async function expectClean(page: Page) {
  for (const scheme of ["light", "dark"] as const) {
    await emulateScheme(page, scheme);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.filter((v) =>
        ["serious", "critical"].includes(v.impact ?? ""),
      ),
    ).toEqual([]);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
}

test("a class report, then one student's slip without private details", async ({
  page,
}) => {
  await openReport(page, "Lớp E2E");
  await expect(page.getByText("Nguyễn Thống Kê An").first()).toBeAttached();
  await expectClean(page);

  await page.getByRole("link", { name: "Phiếu kết quả" }).click();
  const select = page.getByLabel("In phiếu của");
  const option = select.locator("option", { hasText: "Nguyễn Thống Kê An" });
  await select.selectOption(await option.getAttribute("value"));
  await page.getByRole("button", { name: "Xem", exact: true }).click();
  await expect(page).toHaveURL(/student=/);
  await expect(
    page.getByRole("button", { name: "In phiếu này" }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);
  // On paper too: the class page, with its phone numbers, may still be kept
  // hidden in the document (Next.js keeps the last pages for "back").
  await page.emulateMedia({ media: "print" });
  const printed = await page.evaluate(() => document.body.innerText);
  expect(printed).toContain("Nguyễn Thống Kê An");
  expect(printed).not.toMatch(/09\d{8}/);
  await page.emulateMedia({ media: "screen" });
  await expectClean(page);
});

test("a class without lessons says so instead of printing empty slips", async ({
  page,
}) => {
  await openReport(page, "Lớp E2E 11");
  await expect(page.getByText("Chưa có bài nào để báo cáo")).toBeVisible();
  await expect(page.getByText("Sắp xếp học sinh")).toHaveCount(0);
  await page.goto(`${page.url()}/slips`);
  await expect(page.getByText("Chưa có bài nào để báo cáo")).toBeVisible();
  await expect(page.getByRole("button", { name: /^In/ })).toHaveCount(0);
});
