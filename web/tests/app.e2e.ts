import { expect, test, type Page } from "@playwright/test";
const shots = "../submission/screenshots";
const errors: string[] = [];
async function open(page: Page) {
  errors.length = 0;
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByTestId("recommendation")).toBeVisible({ timeout: 45_000 });
}
const tag = (p: { project: { name: string } }) => p.project.name;

test("dashboard (live) renders KPIs, recommendation and charts", async ({ page }, info) => {
  await open(page);
  await expect(page.getByTestId("mode-banner")).toContainText("LIVE");
  await expect(page.locator(".recharts-surface").first()).toBeVisible();
  await page.screenshot({ path: `${shots}/${tag(info)}-01-dashboard-live.png`, fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(2);
  expect(errors).toEqual([]);
});

test("discover table, filters and detail modal", async ({ page }, info) => {
  await open(page);
  await page.getByTestId("tab-discover").click();
  const rows = page.locator("[data-testid=opps-table] tbody tr");
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThan(5);
  await page.getByTestId("search").fill("X Layer");
  await expect(rows.first()).toContainText("X Layer");
  await page.screenshot({ path: `${shots}/${tag(info)}-02-discover.png`, fullPage: true });
  await rows.first().click();
  await expect(page.getByTestId("detail")).toContainText("Verification checks");
  await page.screenshot({ path: `${shots}/${tag(info)}-03-detail.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test("language toggle switches to Bahasa Indonesia", async ({ page }, info) => {
  await open(page);
  await page.getByTestId("lang-toggle").click();
  await expect(page.getByTestId("tab-dashboard")).toHaveText("Dasbor");
  await expect(page.getByText("Temukan Peluang. Verifikasi Hadiah. Eksekusi Lebih Cerdas.")).toBeVisible();
  await page.screenshot({ path: `${shots}/${tag(info)}-04-bahasa.png`, fullPage: true });
});

test("demo mode is clearly labelled", async ({ page }, info) => {
  await open(page);
  await page.getByTestId("demo-toggle").click();
  await expect(page.getByTestId("mode-banner")).toContainText("DEMO MODE");
  await expect(page.getByTestId("recommendation")).toContainText("[DEMO]");
  await page.screenshot({ path: `${shots}/${tag(info)}-05-demo-mode.png`, fullPage: true });
});

test("scam detector flags the scam example as critical", async ({ page }, info) => {
  await open(page);
  await page.getByTestId("tab-verify").click();
  await page.getByTestId("scam-example").click();
  await page.getByTestId("scam-run").click();
  await expect(page.getByTestId("scam-result")).toContainText("critical");
  await expect(page.getByTestId("scam-result")).toContainText("Lookalike domain");
  await page.screenshot({ path: `${shots}/${tag(info)}-06-scam-detector.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test("X Layer + TapeOut live reads and circuit verification", async ({ page }, info) => {
  await open(page);
  await page.getByTestId("tab-xlayer").click();
  await expect(page.getByTestId("xlayer-kpis")).toContainText("196", { timeout: 30_000 });
  await expect(page.getByTestId("cpu-count")).toHaveText(/^\d+$/, { timeout: 30_000 });
  await page.getByTestId("verify-circuit").click();
  await expect(page.getByTestId("circuit-result")).toContainText("verified", { timeout: 30_000 });
  await expect(page.getByTestId("circuit-result")).toContainText("1.2.0.tape");
  await page.screenshot({ path: `${shots}/${tag(info)}-07-xlayer-tapeout.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test("reward tracker verifies a real X Layer transfer", async ({ page }, info) => {
  await open(page);
  await page.getByTestId("tab-tracker").click();
  await page.getByTestId("tx-sample").click();
  await expect(page.getByTestId("tx-hash")).toHaveValue(/^0x[0-9a-f]{64}$/, { timeout: 30_000 });
  await page.getByTestId("tx-run").click();
  await expect(page.getByTestId("tx-result")).toContainText("success", { timeout: 30_000 });
  await expect(page.getByTestId("tx-result")).toContainText("USD₮0");
  await page.getByTestId("addr-run").click();
  await expect(page.getByTestId("addr-result")).toContainText("OKB", { timeout: 45_000 });
  await page.screenshot({ path: `${shots}/${tag(info)}-08-reward-tracker.png`, fullPage: true });
  expect(errors).toEqual([]);
});
