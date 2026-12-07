// Real capture of the "उद्धरण" (copy citation) button on an opened नजिर in the signed-in app.
// Taps it, picks the short form (छोटो), reads what was copied and saves before/after screenshots (3x) with the rectangles
// of the button and any toast, plus a short video. Never opens the ☰ menu.
//
//   node scripts/capture-najir-citation.cjs <outDir> <najirId>
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");
const [outDir, id] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const { browser, context, page } = await openApp({ deviceScaleFactor: 3, recordVideo: { dir: outDir, size: { width: 390, height: 844 } } });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: APP });
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height }).catch(() => null);
  const log = { id, capturedAt: new Date().toISOString(), steps: [] };
  try {
    await page.goto(`${APP}/najir/${id}`, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2500);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(800);
    const btn = page.locator('[title="उद्धरण कपी गर्नुहोस्"]').first();
    await page.screenshot({ path: path.join(outDir, "cite-before.png") });
    log.steps.push({ file: "cite-before.png", button: await rect(btn) });
    await btn.tap();
    await page.waitForTimeout(700);
    const toast = page.locator('[role="status"],[role="alert"],[data-sonner-toast],.toast').first();
    await page.screenshot({ path: path.join(outDir, "cite-after.png") });
    log.steps.push({ file: "cite-after.png", button: await rect(btn), toast: await rect(toast), toastText: await toast.innerText().catch(() => null) });
    const opt = page.getByText("कुन ढाँचामा कपी गर्ने?").first().locator("xpath=ancestor::*[.//*[contains(., 'छोटो')]][1]").getByText(/^ने\.का\.प\..*नि\.नं\./).last();
    log.steps[1].menu = await rect(page.getByText("कुन ढाँचामा कपी गर्ने?").first().locator("xpath=.."));
    log.steps[1].short = await rect(opt);
    await opt.tap();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(outDir, "cite-copied.png") });
    log.steps.push({ file: "cite-copied.png", body: (await page.innerText("body")).match(/[^\n]*(कपी भयो|कपी गरियो|copied)[^\n]*/i)?.[0] || null });
    log.copied = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => "READ FAILED: " + e.message);
    await page.waitForTimeout(1500);
  } finally {
    fs.writeFileSync(path.join(outDir, "citation.json"), JSON.stringify(log, null, 2));
    const v = page.video();
    await context.close(); await browser.close();
    if (v) fs.renameSync(await v.path(), path.join(outDir, "citation-recording.webm"));
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
