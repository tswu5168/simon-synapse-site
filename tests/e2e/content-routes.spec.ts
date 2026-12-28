import { expect, test } from "@playwright/test";

const publishedProjectSlugs = [
  "prompt-optimizer",
  "tianji-ziwei",
  "xiaosai-ai-lottery",
  "fifa-ai-prediction",
  "ssa-compressor",
  "matt-pocock-skills-guide",
  "kakeya-3d-lab",
];
const previewOnlyProjectSlugs = ["exam-roadmap"];
const publishedInsightSlugs = [
  "rework-order-who-holds-it",
  "first-article-inspection",
  "vibe-coding-kanban-smt-dip",
  "sovereign-ai-for-small-factories",
  "self-correcting-workflows",
  "graph-engineering",
  "claude-code-hooks-field-manual",
  "privacy-first-local-video-compression",
  "honest-prediction-models",
  "idea-to-real-product",
  "why-simon-synapse",
  "claude-skills-prompt-workflow",
  "deepseek-harness-guide",
];
const previewOnlyInsightSlugs = [
  "ai-tools-as-digital-assets",
  "designing-an-actionable-exam-roadmap",
];
const showDrafts = process.env.PUBLIC_SHOW_DRAFTS === "true";

test("home uses the approved reading order", async ({ page }) => {
  await page.goto("/");
  const headings = await page.locator("main h1, main h2").allTextContents();
  expect(headings).toEqual([
    "創意遇見 AI，未來由此展開",
    "焦點觀點",
    "最新訊號",
    "作品實證",
    "關於賽腦耶",
    "探索主題",
  ]);
});

test("header omits the removed font-size switch", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: /切換為(?:大字|標準字)/ }),
  ).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-font-scale",
    /.+/,
  );
});

test("home displays the seven approved core projects in order", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.locator('section[aria-labelledby="projects-heading"]');
  await expect(section.locator(".work-card")).toHaveCount(7);
  await expect(section.locator(".work-card img")).toHaveCount(7);
  await expect(section.locator("h3")).toHaveText([
    "賽腦爺 提示詞最佳話：免費、不存資料的提示詞改寫工具",
    "天紀紫微斗數：開源排盤與免費模型 AI 解盤",
    "小賽 AI 樂透預測：把預測變成可驗證研究",
    "Matt Pocock Skills 繁體中文互動速查手冊",
    "2026 世界盃 AI 預測：模型、賠率與結果追蹤",
    "小賽影片壓縮器：瀏覽器本機轉碼的實作與限制",
    "掛谷猜想 3D 實驗室：互動、沉浸與數學教學",
  ]);

  await expect(
    section.getByRole("link", {
      name: "開啟作品：天紀紫微斗數：開源排盤與免費模型 AI 解盤 （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://simonsynapse.net/ziwei/");
  await expect(
    section.getByRole("link", {
      name: "開啟作品：小賽 AI 樂透預測：把預測變成可驗證研究 （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://lotto.simonsynapse.net/");
  await expect(
    section.getByRole("link", {
      name: "開啟作品：Matt Pocock Skills 繁體中文互動速查手冊 （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://mps.simonsynapse.net/");
  await expect(
    section.getByRole("link", {
      name: "開啟作品：2026 世界盃 AI 預測：模型、賠率與結果追蹤 （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://sfiimfoan.simonsynapse.net/");
  await expect(
    section.getByRole("link", {
      name: "開啟作品：小賽影片壓縮器：瀏覽器本機轉碼的實作與限制 （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://ssacompressor.simonsynapse.net/");
  await expect(
    section.getByRole("link", {
      name: "閱讀案例：掛谷猜想 3D 實驗室：互動、沉浸與數學教學",
      exact: true,
    }),
  ).toHaveAttribute("href", "/projects/kakeya-3d-lab");
  await expect(
    section.getByRole("link", {
      name: "開啟作品：掛谷猜想 3D 實驗室：互動、沉浸與數學教學 （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://simonsynapse.net/kakeya/interactive");
});

test("graph engineering insight is listed and preserves its source trail", async ({
  page,
}) => {
  const title = "別再把代理排成一列：圖工程如何讓 AI 工作系統不失控";

  // 首頁焦點區只顯示最新 2 篇焦點文章，較新的焦點文章發布後，這篇改從文章列表進入。
  await page.goto("/insights");
  const featured = page.locator("main");
  await expect(
    featured.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  const articleLink = featured.getByRole("link", {
    name: `閱讀：${title}`,
    exact: true,
  });
  await expect(articleLink).toHaveAttribute("href", "/insights/graph-engineering");
  await Promise.all([
    page.waitForURL("**/insights/graph-engineering"),
    articleLink.click(),
  ]);
  await expect(
    page.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "rari｜Graph Engineering: How to Build AI Agent Systems That Don't Break at Scale （另開新視窗）",
      exact: true,
    }),
  ).toHaveAttribute("href", "https://x.com/0xwhrrari/status/2086784668003598356");
});

test("self-correcting workflow insight presents its interactive teaching layout", async ({
  page,
}) => {
  // 首頁焦點區只顯示最新 2 篇焦點文章，較新的焦點文章發布後，這篇改從文章列表進入。
  await page.goto("/insights");
  const featured = page.locator("main");
  await expect(
    featured.getByRole("heading", {
      name: "AI 做得快，為什麼交付還是卡在你？",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    featured.getByRole("link", {
      name: "閱讀：AI 做得快，為什麼交付還是卡在你？",
      exact: true,
    }),
  ).toHaveAttribute("href", "/insights/self-correcting-workflows");

  const response = await page.goto("/insights/self-correcting-workflows");
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("heading", {
      name: /AI 做得快，\s*為什麼交付還是卡在你？/,
    }),
  ).toBeVisible();
  await expect(page.locator("[data-quality-console]")).toBeVisible();
  await page.getByRole("button", { name: "02 再檢查", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "把可驗證的事情，交給可驗證的檢查。",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "閱讀原始貼文", exact: true }),
  ).toHaveAttribute(
    "href",
    "https://x.com/aitech_komoriya/status/2088118607343743055",
  );
});

test("DeepSeek Harness guide links to its complete accessible infographic", async ({
  page,
}) => {
  const title = "AI 會想，不代表能把事情做好：看懂 DeepSeek Harness";

  await page.goto("/insights/deepseek-harness-guide");
  await expect(
    page.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "開啟完整圖解：AI 會想，不代表它能把事情做好",
      exact: true,
    }),
  ).toHaveAttribute("href", "/learning/deepseek-harness/index.html");

  const response = await page.goto("/learning/deepseek-harness/index.html");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(
    "AI 會想，不代表能把事情做好｜看懂 DeepSeek Harness",
  );
  await expect(
    page.getByRole("heading", {
      name: "AI 會想，不代表它能把事情做好",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://simonsynapse.net/learning/deepseek-harness/",
  );
});

test("Claude Skills workflow guide embeds its complete accessible infographic", async ({
  page,
}) => {
  const title = "從雜亂想法到可用提示詞：9 個 Claude Skills 工作流程";

  await page.goto("/insights/claude-skills-prompt-workflow", {
    waitUntil: "domcontentloaded",
  });
  await expect(
    page.getByRole("heading", { name: title, exact: true }),
  ).toBeVisible();
  const infographic = page.locator('iframe[title="9 個 Claude Skills 工作流程資訊圖"]');
  await expect(infographic).toBeVisible();
  await expect(infographic).toHaveAttribute(
    "src",
    "/learning/claude-skills-workflow/index.html",
  );
  const infographicFrame = infographic.contentFrame();
  await expect(
    infographicFrame.getByRole("heading", {
      name: /9 個幫你自動撰寫提示詞的\s*Claude Skills/,
    }),
  ).toBeVisible();
  const [frameHeight, infographicHeight] = await Promise.all([
    infographicFrame.locator("html").evaluate((element) => element.scrollHeight),
    infographic.evaluate((element) => element.clientHeight),
  ]);
  expect(infographicHeight).toBeGreaterThanOrEqual(frameHeight);
  await expect(
    page.getByRole("link", {
      name: "開啟完整資訊圖：9 個 Claude Skills 工作流程",
      exact: true,
    }),
  ).toHaveCount(0);

  const response = await page.goto("/learning/claude-skills-workflow/index.html");
  expect([200, 304]).toContain(response?.status());
  await expect(page).toHaveTitle("9 個 Claude Skills 工作流程｜Simon Synapse");
  await expect(
    page.getByRole("heading", {
      name: /9 個幫你自動撰寫提示詞的\s*Claude Skills/,
    }),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://simonsynapse.net/learning/claude-skills-workflow/",
  );
});

test("content index routes are available", async ({ page }) => {
  await page.goto("/insights");
  await expect(
    page.getByRole("heading", { name: "觀點與教學", exact: true }),
  ).toBeVisible();
  await page.goto("/projects");
  await expect(
    page.getByRole("heading", { name: "作品案例", exact: true }),
  ).toBeVisible();
});

test("detail page exposes author, dates, sources, and AI disclosure", async ({
  page,
}) => {
  await page.goto("/insights/why-simon-synapse");
  await expect(page.getByText("作者：賽腦耶", { exact: true })).toBeVisible();
  await expect(page.getByText("AI 協作揭露", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "參考來源", exact: true }),
  ).toBeVisible();
});

test("Hook field manual static asset exposes its knowledge-base route", async ({
  page,
}) => {
  const response = await page.goto("/learning/claude-code-hooks/index.html");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Hook Field Manual | Claude Code 實作手冊");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://simonsynapse.net/learning/claude-code-hooks/",
  );
  await expect(
    page.getByRole("link", { name: "返回學習歷程", exact: true }),
  ).toHaveAttribute("href", "/insights/claude-code-hooks-field-manual/");
});

test("project detail exposes status and the separately labeled live work", async ({
  page,
}) => {
  await page.goto("/projects/xiaosai-ai-lottery");
  await expect(page.getByText("狀態：持續改進", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "開啟實際作品 （另開新視窗）", exact: true }),
  ).toHaveAttribute("href", "https://lotto.simonsynapse.net/");
});

test("project routes expose six published production entries and all preview drafts", async ({
  page,
}) => {
  const visibleProjectSlugs = showDrafts
    ? [...publishedProjectSlugs, ...previewOnlyProjectSlugs]
    : publishedProjectSlugs;

  await page.goto("/projects");
  await expect(page.locator(".work-card")).toHaveCount(
    visibleProjectSlugs.length,
  );

  for (const slug of visibleProjectSlugs) {
    await page.goto("/projects");
    await expect(page.locator(`a[href="/projects/${slug}"]`)).toHaveCount(1);
    const response = await page.goto(`/projects/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
  }

  if (!showDrafts) {
    await page.goto("/projects");
    for (const slug of previewOnlyProjectSlugs) {
      await expect(page.locator(`a[href="/projects/${slug}"]`)).toHaveCount(0);
      const response = await page.goto(`/projects/${slug}`);
      expect(response?.status()).toBe(404);
    }
  }
});

test("insight routes expose approved production content and all preview drafts", async ({
  page,
}) => {
  const visibleInsightSlugs = showDrafts
    ? [...publishedInsightSlugs, ...previewOnlyInsightSlugs]
    : publishedInsightSlugs;

  await page.goto("/insights");
  await expect(page.locator(".content-card")).toHaveCount(
    visibleInsightSlugs.length,
  );

  for (const slug of visibleInsightSlugs) {
    await page.goto("/insights");
    await expect(page.locator(`a[href="/insights/${slug}"]`)).toHaveCount(1);
    await page.goto(`/insights/${slug}`);
    await expect(page.locator("main h1")).toHaveCount(1);
  }

  if (!showDrafts) {
    await page.goto("/insights");
    for (const slug of previewOnlyInsightSlugs) {
      await expect(page.locator(`a[href="/insights/${slug}"]`)).toHaveCount(0);
    }
  }
});

test("production returns 404 for preview-only insight routes", async ({ page }) => {
  test.skip(showDrafts, "Preview intentionally exposes draft insight routes.");

  for (const slug of previewOnlyInsightSlugs) {
    const response = await page.goto(`/insights/${slug}`);
    expect(response?.status()).toBe(404);
  }
});

for (const [route, heading] of [
  ["/about", "關於 Simon Synapse"],
  ["/contact", "聯絡 Simon Synapse"],
  ["/privacy", "隱私權政策"],
  ["/terms", "網站使用條款"],
  ["/editorial-policy", "編輯政策"],
  ["/disclaimer", "免責聲明"],
  ["/404", "找不到這個頁面"],
] as const) {
  test(`${route} is a readable, ad-free trust page`, async ({ page }) => {
    const response = await page.goto(route);
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator(".adsbygoogle")).toHaveCount(0);
    if (route === "/404") {
      expect(response?.status()).toBe(404);
    }
  });
}
