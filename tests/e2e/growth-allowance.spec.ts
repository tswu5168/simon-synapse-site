import { expect, test } from "@playwright/test";

test("成長津貼試算：改出生年月、加孩子、移除孩子", async ({ page }) => {
  await page.goto("/tools/growth-allowance");
  await expect(page.locator("main h1")).toHaveText("成長津貼試算");
  await expect(page.locator(".adsbygoogle")).toHaveCount(0);
  const sum = page.locator("#ga-sum");
  await expect(sum).toContainText("範例");
  await expect(sum).toContainText("865,000 元");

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
