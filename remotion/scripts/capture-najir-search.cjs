// Real capture of the signed-in HelloWokil app's नजिर search (app.hellowokil.com/najir), phone
// view 390x844 at 3x. Types the query in steps, runs the search, waits for the final ranking,
// opens the top result and shows its details (निर्णय नं.) and headnote. Saves each step's
// screenshot with the on-screen rectangles (CSS px) of what the reel highlights, plus a video
// of the whole session. Uses openApp() (token injected by the proxy; never stored here).
// Never opens the ☰ menu (it shows the account holder's name).
//
//   node scripts/capture-najir-search.cjs <outDir> "<query>"
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, query] = process.argv.slice(2);
if (!outDir || !query) {
  console.error('usage: node scripts/capture-najir-search.cjs <outDir> "<query>"');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(query)].map((s) => s.segment);

(async () => {
  const { browser, context, page } = await openApp({
    deviceScaleFactor: 3,
    recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
  });
  const log = { query, capturedAt: new Date().toISOString(), steps: [] };
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height }).catch(() => null);
  const shot = async (file, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, url: page.url(), scrollY: await page.evaluate(() => scrollY), ...extra });
    console.log("shot", file);
  };
  const settled = () =>
    page
      .waitForFunction(() => !/खोज्दै|राख्दै|खुल्दैछ/.test(document.body.innerText), null, { timeout: 90000 })
      .catch(() => console.log("warning: page still loading"));
  try {
    await page.goto(`${APP}/najir`, { waitUntil: "networkidle", timeout: 60000 });
    await settled();
    await page.waitForTimeout(1200);
    const box = page.getByPlaceholder(/विषय/).first();
    await shot("najir-00.png", { box: await rect(box) });
    await box.tap();
    await page.waitForTimeout(400);
    let typed = 0;
    for (let i = 1; i <= graphemes.length; i++) {
      await page.keyboard.type(graphemes.slice(typed, i).join(""), { delay: 40 });
      typed = i;
      await shot(`type-${String(i).padStart(2, "0")}.png`, { text: graphemes.slice(0, i).join(""), box: await rect(box) });
    }
    await box.press("Enter");
    await page.waitForLoadState("networkidle");
    await settled();
    await page.waitForTimeout(1500);
    const count = page.getByText(/फैसला भेटिए/).first();
    const citation = page.getByText(/ने\.का\.प\..*नि\.नं\./).first();
    const card = citation.locator("xpath=ancestor::*[.//text()[contains(., 'पढ्नुहोस्')]][1]");
    const read = card.getByText("पढ्नुहोस्").first();
    log.top = { citation: (await citation.innerText()).trim(), count: (await count.innerText()).trim() };
    await shot("results.png", {
      count: await rect(count),
      citation: await rect(citation),
      card: await rect(card),
      read: await rect(read),
      cardText: (await card.innerText()).slice(0, 600),
    });
    await Promise.all([page.waitForLoadState("networkidle"), read.tap()]);
    await settled();
    await page.waitForTimeout(1500);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(1200);
    const decision = page.getByText(/निर्णय नं\./).first();
    await decision.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    log.opened = { url: page.url(), decision: (await decision.innerText()).trim() };
    await shot("judgment-top.png", { decision: await rect(decision), subject: await rect(page.getByText(/^अंश$/).first()) });
    // the court's holding (ठहर) block
    const holding = page.getByText(/^ठहर$/).first();
    await holding.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(900);
    await shot("judgment-holding.png", { holding: await rect(holding) });
    await page.screenshot({ path: path.join(outDir, "judgment-full.png"), fullPage: true });
  } finally {
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 2));
    const video = page.video();
    await context.close();
    await browser.close();
    if (video) fs.renameSync(await video.path(), path.join(outDir, "screen-recording.webm"));
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
