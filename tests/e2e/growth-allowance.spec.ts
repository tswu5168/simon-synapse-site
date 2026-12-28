import { expect, test } from "@playwright/test";

test("成長津貼試算：改出生年月、加孩子、移除孩子", async ({ page }) => {
  await page.goto("/tools/growth-allowance");
  await expect(page.locator("main h1")).toHaveText("2027 成長津貼試算");
  await expect(page.locator(".adsbygoogle")).toHaveCount(0);
  const sum = page.locator("#ga-sum");
  await expect(sum).toContainText("範例");
  await expect(sum).toContainText("865,000 元");
  await expect(sum.locator("mark")).toHaveText("未滿 6 歲，每月 5,000 元全部是現金；滿 6 歲後，現金才變成 2,500 元。");
  await expect(sum).toContainText("這個孩子 2029 年 5 月滿 6 歲");

  await page.locator('[data-k="year"]').selectOption("2027");
  await page.locator('[data-k="month"]').selectOption("1");
  await expect(sum).not.toContainText("範例");
  await expect(sum).toContainText("1,085,000 元");

  await page.getByRole("button", { name: "再加一個孩子" }).click();
  await expect(page.locator(".ga-kid")).toHaveCount(2);
  await page.locator('[data-k="year"]').nth(1).selectOption("2017");
  await expect(sum.locator(".ga-big")).toContainText("7,500");

  await page.getByRole("button", { name: "移除第 1 個孩子" }).click();
  await expect(page.locator(".ga-kid")).toHaveCount(1);
  await expect(sum.locator(".ga-big")).toContainText("2,500");

  await page.locator('[data-k="year"]').selectOption("2008");
  await expect(sum).toContainText("不在發放範圍");
});

for (const kids of [1, 3, 6]) {
  test(`${kids} 個孩子：捲動時總計不會疊到長條圖`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto("/tools/growth-allowance");
    for (let i = 1; i < kids; i += 1) {
      await page.getByRole("button", { name: "再加一個孩子" }).click();
    }
    const overlaps = await page.evaluate(async () => {
      let count = 0;
      for (let y = 0; y < document.documentElement.scrollHeight; y += 60) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(r));
        const sum = document.querySelector("#ga-sum")!.getBoundingClientRect();
        const plans = document.querySelector("#ga-plans")!.getBoundingClientRect();
        if (sum.bottom > plans.top) count += 1;
      }
      return count;
    });
    expect(overlaps).toBe(0);
  });
}

test("首頁有試算入口，頁面內建各年齡金額表", async ({ page }) => {
  await page.goto("/");
  const entry = page.locator("a.h-tool");
  await expect(entry).toHaveAttribute("href", "/tools/growth-allowance");
  await expect(entry).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.goto("/tools/growth-allowance");
  await expect(page.locator(".ga-ages tbody tr")).toHaveCount(18);
  await expect(page.locator(".ga-ages tbody tr").nth(10)).toContainText("242,500");
});
