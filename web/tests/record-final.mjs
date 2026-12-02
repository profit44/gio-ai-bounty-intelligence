// Records the real flows of the LIVE app for the final demo video. Output: /workspace/gio-video-work/raw-*.webm + timeline.json
import { chromium, devices } from "@playwright/test";
import fs from "node:fs";
const BASE = process.env.BASE_URL || "https://gio-ai-bounty-intelligence.vercel.app";
const W = "/workspace/gio-video-work";
const scenes = JSON.parse(fs.readFileSync(`${W}/scenes.json`, "utf8"));
const dur = Object.fromEntries(scenes.map((s) => [s.id, s.dur]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cursorJs = `(() => { const d=document.createElement('div'); d.id='fc'; d.style.cssText='position:fixed;z-index:99999;width:18px;height:18px;border-radius:50%;background:rgba(124,240,197,.85);border:2px solid #04101a;pointer-events:none;transform:translate(-50%,-50%);left:-50px;top:-50px;box-shadow:0 0 0 6px rgba(124,240,197,.25)'; document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(d)); window.addEventListener('mousemove',e=>{d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'},true); })()`;
const smooth = (p, y) => p.evaluate((y) => window.scrollTo({ top: y, behavior: "smooth" }), y);
const click = async (loc) => { const b = await loc.boundingBox(); if (b) await loc.page().mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 18 }); await sleep(250); await loc.click(); };

const timeline = {};
async function desktop() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, recordVideo: { dir: W, size: { width: 1600, height: 900 } } });
  await ctx.addInitScript(cursorJs);
  const p = await ctx.newPage();
  const t0 = Date.now();
  const now = () => (Date.now() - t0) / 1000;
  await p.goto(BASE); await p.getByTestId("recommendation").waitFor({ timeout: 60000 });
  await sleep(500);
  async function scene(id, fn) {
    const start = now(); const min = dur[id] + 0.6;
    await fn();
    const left = min - (now() - start);
    if (left > 0) await sleep(left * 1000);
    timeline[id] = { start: +start.toFixed(2), end: +now().toFixed(2) };
  }
  // pre-roll: park on dashboard in live mode, mouse mid-screen
  await p.mouse.move(800, 450);
  await scene("s1", async () => {
    await click(p.getByTestId("demo-toggle")); await sleep(900);
    await click(p.getByTestId("tab-discover")); await sleep(900);
    await click(p.getByRole("button", { name: "Hide expired" })); await sleep(900);
    await smooth(p, 260); await sleep(2500); await smooth(p, 0);
  });
  await scene("s2", async () => {
    await click(p.getByTestId("demo-toggle")); await sleep(700);
    await click(p.getByTestId("tab-dashboard")); await p.getByTestId("recommendation").waitFor(); await sleep(2500);
    await smooth(p, 120); await sleep(3500);
  });
  await scene("s3", async () => {
    await smooth(p, 330); await sleep(4500); await smooth(p, 640); await sleep(4500);
  });
  await scene("s4", async () => {
    await smooth(p, 0); await click(p.getByTestId("tab-discover")); await sleep(600);
    await click(p.getByTestId("search")); await p.keyboard.type("X Layer", { delay: 90 }); await sleep(600);
    await click(p.locator("[data-testid=opps-table] tbody tr").first()); await sleep(1800);
    await p.evaluate(() => document.querySelector(".modal")?.scrollTo({ top: 260, behavior: "smooth" })); await sleep(2200);
  });
  await scene("s5", async () => {
    await click(p.getByRole("button", { name: "Close" })); await sleep(300);
    await click(p.getByTestId("tab-verify")); await sleep(600);
    await click(p.getByTestId("scam-example")); await sleep(1200);
    await click(p.getByTestId("scam-run")); await p.getByTestId("scam-result").waitFor(); await sleep(1500);
    await smooth(p, 420); await sleep(3500);
  });
  await scene("s6", async () => {
    await smooth(p, 0); await click(p.getByTestId("tab-xlayer"));
    await p.getByTestId("cpu-count").filter({ hasText: /\d/ }).waitFor({ timeout: 40000 }); await sleep(2500);
    await click(p.getByTestId("verify-circuit")); await p.getByTestId("circuit-result").waitFor({ timeout: 40000 }); await sleep(1500);
    await smooth(p, 260); await sleep(3500);
  });
  await scene("s7", async () => {
    await smooth(p, 0); await click(p.getByTestId("tab-tracker")); await sleep(600);
    await click(p.getByTestId("tx-sample")); await p.waitForFunction(() => /^0x[0-9a-f]{64}$/.test(document.querySelector("[data-testid=tx-hash]").value), null, { timeout: 40000 }); await sleep(700);
    await click(p.getByTestId("tx-run")); await p.getByTestId("tx-result").waitFor({ timeout: 40000 }); await sleep(2500);
    await smooth(p, 260); await sleep(1500);
    await click(p.getByTestId("addr-run")); await p.getByTestId("addr-result").waitFor({ timeout: 50000 }); await sleep(800); await smooth(p, 620);
  });
  const v = p.video(); await ctx.close(); await browser.close();
  fs.renameSync(await v.path(), `${W}/raw-desktop.webm`);
}
async function mobile() {
  const browser = await chromium.launch();
  const d = devices["Pixel 7"];
  const ctx = await browser.newContext({ ...d, recordVideo: { dir: W, size: { width: d.viewport.width, height: d.viewport.height } } });
  await ctx.addInitScript(cursorJs);
  const p = await ctx.newPage(); const t0 = Date.now(); const now = () => (Date.now() - t0) / 1000;
  await p.goto(BASE); await p.getByTestId("recommendation").waitFor({ timeout: 60000 }); await sleep(600);
  const start = now(); const min = dur.s8 + 0.6;
  await click(p.getByTestId("lang-toggle")); await sleep(1500);
  await smooth(p, 300); await sleep(2500); await smooth(p, 700); await sleep(2500);
  await smooth(p, 0); await sleep(600);
  await p.getByTestId("tab-xlayer").scrollIntoViewIfNeeded(); await click(p.getByTestId("tab-xlayer")); await sleep(2500); await smooth(p, 350);
  const left = min - (now() - start); if (left > 0) await sleep(left * 1000);
  timeline.s8 = { start: +start.toFixed(2), end: +now().toFixed(2) };
  const v = p.video(); await ctx.close(); await browser.close();
  fs.renameSync(await v.path(), `${W}/raw-mobile.webm`);
}
await desktop(); await mobile();
fs.writeFileSync(`${W}/timeline.json`, JSON.stringify(timeline, null, 1));
console.log(JSON.stringify(timeline));
