// Real capture in the signed-in HelloWokil app (phone view 390x844, 3x screenshots + video):
// कानून page -> नियमावली tab -> type "<query>" in the "कुन कानून, कुन दफा?" box in steps and
// screenshot the live suggestions as they really appear. Never opens the ☰ menu (it shows the
// account holder's name) and never clicks logout. Login: proxy-injected token (hellowokil-app.cjs).
//
//   node scripts/capture-app-rules-search.cjs <outDir> "<query>"
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, query] = process.argv.slice(2);
if (!outDir || !query) {
  console.error('usage: node scripts/capture-app-rules-search.cjs <outDir> "<query>"');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(query)].map((x) => x.segment);

(async () => {
  const { browser, context, page } = await openApp({ deviceScaleFactor: 3, recordVideo: { dir: outDir, size: { width: 390, height: 844 } } });
  const log = { query, steps: [] };
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height }).catch(() => null);
  const shot = async (file, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, url: page.url(), ...extra });
  };
  try {
    await page.goto(`${APP}/laws`, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1500);
    if (page.url().includes("/login")) throw new Error("not signed in (token expired)");
    await shot("00-laws.png");
    const tab = page.locator(":visible", { hasText: /^नियमावली$/ }).first();
    await shot("01-tab.png", { tab: await rect(tab) });
    await tab.click();
    await page.waitForTimeout(1500);
    const box = page.locator("#kn-q-rule");
    await shot("02-rules.png", { box: await rect(box) });
    await box.click();
    await page.waitForTimeout(400);
    const cuts = [];
    for (let s = 1; s <= 8; s++) cuts.push(Math.round((graphemes.length * s) / 8));
    let typed = 0;
    for (const [i, c] of cuts.entries()) {
      await page.keyboard.type(graphemes.slice(typed, c).join(""), { delay: 45 });
      typed = c;
      await page.waitForTimeout(250);
      await shot(`03-type-${i + 1}.png`, { text: graphemes.slice(0, c).join(""), box: await rect(box) });
    }
    for (let i = 1; i <= 4; i++) {
      await page.waitForTimeout(900);
      await shot(`04-results-${i}.png`, { box: await rect(box) });
    }
    const text = await page.evaluate(() => document.body.innerText);
    fs.writeFileSync(path.join(outDir, "04-results.txt"), text);
    // rectangles of each suggestion row as shown
    log.options = await page.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => { const b = e.getBoundingClientRect(); return { text: e.innerText.replace(/\s+/g, " ").trim(), x: b.x, y: b.y, w: b.width, h: b.height }; }));
    await page.waitForTimeout(1500);
  } catch (e) {
    console.error("ERROR:", e.message);
    await page.screenshot({ path: path.join(outDir, "99-error.png") }).catch(() => {});
  } finally {
    const video = page.video();
    await context.close();
    if (video) fs.renameSync(await video.path(), path.join(outDir, "recording.webm"));
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await browser.close();
  }
  console.log(`${log.steps.length} screenshots in ${outDir}`);
})();
