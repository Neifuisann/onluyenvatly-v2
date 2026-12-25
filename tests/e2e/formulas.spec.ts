import { expect, type Page, test } from "@playwright/test";

/** The formula sheets: no symbol may run into its meaning, on screen or paper. */

const SHEETS = [
  { grade: 10, cards: 35 },
  { grade: 11, cards: 33 },
  { grade: 12, cards: 27 },
];

const overlaps = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("dl[data-card=symbols] > div")].flatMap(
      (row) => {
        const symbol = row.querySelector("dt .katex-html, dt .katex");
        const meaning = row.querySelector("dd");
        if (!symbol || !meaning) return [`no symbol: ${row.textContent}`];
        const right = Math.max(
          ...[symbol, ...symbol.querySelectorAll(".base")].map(
            (e) => e.getBoundingClientRect().right,
          ),
        );
        return right > meaning.getBoundingClientRect().left
          ? [meaning.textContent ?? ""]
          : [];
      },
    ),
  );

for (const { grade, cards } of SHEETS)
  test(`grade ${grade}: every symbol is clear of its meaning`, async ({
    page,
  }) => {
    await page.goto(`/ly-thuyet/cong-thuc/${grade}`);
    await expect(page.locator("dl[data-card=symbols]")).toHaveCount(cards);
    await page.evaluate(() => document.fonts.ready);
    expect(await overlaps(page)).toEqual([]);

    await page.emulateMedia({ media: "print" });
    // The width between the margins of an A4 page.
    await page.setViewportSize({ width: 718, height: 1000 });
    expect(await overlaps(page)).toEqual([]);
  });

test("a round of cards: flip, forget one, finish, and find it saved", async ({
  page,
}) => {
  await page.goto("/ly-thuyet/cong-thuc/12");
  await page.getByRole("link", { name: "Học bằng thẻ" }).click();
  const deck = page.getByRole("dialog");
  const status = deck.getByText(/^Đã nhớ \d+\/\d+ thẻ$/);
  const knew = deck.getByRole("button", { name: "Nhớ rồi" });
  const forgot = deck.getByRole("button", { name: "Chưa nhớ" });
  await expect(status).toHaveText(/^Đã nhớ 0\//);
  // Nobody can mark a card before seeing its back.
  await expect(knew).toBeDisabled();

  await deck.getByRole("button", { name: "Lật thẻ" }).click();
  await expect(deck.getByRole("group", { name: /^Mặt sau/ })).toBeVisible();
  await forgot.click();
  // The next card is dealt once this one has left the table.
  await expect(deck.getByRole("group", { name: /^Mặt trước/ })).toBeVisible();
  await expect(forgot).toBeDisabled();
  await expect(status).toHaveText(/^Đã nhớ 0\//);

  const total = Number((await status.innerText()).match(/\/(\d+)/)?.[1]);
  expect(total).toBeGreaterThan(1);
  for (let done = 1; done <= total; done++) {
    await page.keyboard.press("Space");
    await expect(knew).toBeEnabled();
    await page.keyboard.press("ArrowRight");
    if (done < total)
      await expect(status).toHaveText(`Đã nhớ ${done}/${total} thẻ`);
  }
  await expect(deck.getByText("Xong lượt này!")).toBeVisible();
  await expect(
    deck.getByText(`${total - 1}/${total} thẻ nhớ ngay lần đầu.`),
  ).toBeVisible();

  await deck.getByRole("button", { name: "Đóng" }).last().click();
  await expect(deck).toBeHidden();
  await page.reload();
  await expect(page.getByText(`Đã học ${total}/27`).first()).toBeVisible();
});
