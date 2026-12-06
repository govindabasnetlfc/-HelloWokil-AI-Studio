// Real capture of HelloWokil's public Acts directory (hellowokil.com/acts, no login), phone view
// 390x844 at 3x: types the Act's name in steps (one screenshot per step), runs the search, opens
// the result and scrolls to the sections listed in `marks`. Saves each step's screenshot with
// the on-screen rectangles (CSS px) of the search box, result and marked lines, plus a video of
// the whole session as the screen recording.
//
//   node scripts/capture-acts-search.cjs <outDir> "<act name>" "<mark 1>" ["<mark 2>" ...]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const [outDir, query, ...marks] = process.argv.slice(2);
if (!outDir || !query) {
  console.error('usage: node scripts/capture-acts-search.cjs <outDir> "<act name>" "<mark>"...');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(query)].map((s) => s.segment);

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
  });
  const page = await context.newPage();
  const log = { query, url: [], steps: [] };
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height });
  const shot = async (file, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, url: page.url(), scrollY: await page.evaluate(() => scrollY), ...extra });
  };
  try {
    await page.goto("https://hellowokil.com/acts", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(800);
    const box = page.locator("#act-q");
    await shot("type-00.png", { text: "", box: await rect(box) });
    await box.tap();
    await page.waitForTimeout(300);
    // ~10 typing steps, cut at word ends where possible
    const cuts = [];
    const n = graphemes.length;
    for (let s = 1; s <= 10; s++) cuts.push(Math.round((n * s) / 10));
    let typed = 0;
    for (const [i, c] of cuts.entries()) {
      await page.keyboard.type(graphemes.slice(typed, c).join(""), { delay: 35 });
      typed = c;
      await shot(`type-${String(i + 1).padStart(2, "0")}.png`, { text: graphemes.slice(0, c).join(""), box: await rect(box) });
    }
    const go = page.getByRole("button", { name: "खोज्नुहोस्" }).first();
    await shot("type-go.png", { text: query, box: await rect(box), button: await rect(go) });
    await Promise.all([page.waitForLoadState("networkidle"), go.tap()]);
    await page.waitForTimeout(900);
    const card = page.locator("a", { hasText: "दफा सूची" }).first();
    const title = page.getByText(query.replace(/,/g, ""), { exact: false }).first();
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await shot("results.png", { card: await rect(card), title: await rect(title).catch(() => null) });
    await Promise.all([page.waitForLoadState("networkidle"), card.tap()]);
    await page.waitForTimeout(1200);
    await shot("act-top.png");
    await page.screenshot({ path: path.join(outDir, "act-full.png"), fullPage: true });
    const found = [];
    for (const m of marks) {
      const loc = page.getByText(m, { exact: false }).first();
      await loc.scrollIntoViewIfNeeded();
      found.push(loc);
    }
    // centre the first mark, then capture all marks' rectangles on one screen
    if (found.length) {
      const b = await found[0].boundingBox();
      await page.mouse.wheel(0, b.y - 300);
      await page.waitForTimeout(900);
      const rects = {};
      for (const [i, loc] of found.entries()) rects[marks[i]] = await rect(loc);
      await shot("act-sections.png", { marks: rects });
    }
    await page.waitForTimeout(1500);
  } finally {
    const video = page.video();
    await context.close();
    if (video) fs.renameSync(await video.path(), path.join(outDir, "recording.webm"));
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await browser.close();
  }
  console.log(`${log.steps.length} screenshots + recording.webm in ${outDir}`);
})();
