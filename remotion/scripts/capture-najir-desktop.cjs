// Sharp desktop capture (1440x900 at 3x) of the signed-in नजिर flow for one judgment:
// search -> results + preview -> full judgment (outline, नीति AI सार, side tabs विवरण / कानून र नजिर /
// मिल्दा नजिर) -> उद्धरण कपी -> one outline jump. Saves PNGs plus capture.json with the text and
// on-page rectangles (CSS px; multiply by 3 for image px) of what the reel animates.
// Never opens the account menu. Uses openApp() (token injected by the proxy).
//
//   node scripts/capture-najir-desktop.cjs <outDir> "<query>" <judgmentId>
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, query, id] = process.argv.slice(2);
if (!outDir || !query || !id) {
  console.error('usage: node scripts/capture-najir-desktop.cjs <outDir> "<query>" <judgmentId>');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const { browser, context, page } = await openApp({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, isMobile: false, hasTouch: false });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: APP });
  const log = { query, id, capturedAt: new Date().toISOString(), shots: {} };
  const rect = async (loc) => {
    const b = await loc.boundingBox().catch(() => null);
    return b && { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
  };
  const shot = async (name, rects = {}, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, name + ".png") });
    const r = {};
    for (const [k, loc] of Object.entries(rects)) r[k] = await rect(loc);
    log.shots[name] = { url: page.url(), rects: r, ...extra };
    console.log("shot", name, JSON.stringify(r));
  };
  const settled = (extraWords = []) =>
    page
      .waitForFunction((w) => !new RegExp(["खोज्दै", "राख्दै", "खुल्दैछ", ...w].join("|")).test(document.body.innerText), extraWords, { timeout: 90000 })
      .catch(() => console.log("warning: still loading"));
  try {
    // 1. Search
    await page.goto(`${APP}/najir`, { waitUntil: "networkidle", timeout: 60000 });
    await settled();
    await page.waitForTimeout(1200);
    const box = page.getByPlaceholder(/विषय/).first();
    await box.click();
    await box.pressSequentially(query, { delay: 90 });
    await shot("d-typed", { box, go: page.getByRole("button", { name: /खोज्नुहोस्/ }).first() });
    await box.press("Enter");
    await page.waitForLoadState("networkidle");
    await settled();
    await page.waitForTimeout(6000); // let the meaning-based re-ranking finish
    await settled();
    await page.waitForTimeout(1500);
    const count = page.getByText(/फैसला भेटिए/).first();
    const first = page.getByText(/ने\.का\.प\..*नि\.नं\./).first();
    log.topCitation = (await first.innerText()).trim();
    log.count = (await count.innerText()).trim();
    await shot("d-results", { count, first, box });
    // 2. Preview of the top result (desktop shows it on the right)
    await first.click();
    await page.waitForTimeout(2500);
    await settled();
    const openBtn = page.getByText("पूरा फैसला खोल्नुहोस्").first();
    const copyBtn = page.getByText("उद्धरण कपी").first();
    await shot("d-preview", { first, openBtn, copyBtn }, { previewText: (await page.innerText("body")).match(/नतिजा १[\s\S]{0,600}/)?.[0] ?? null });
    // 3. Full judgment
    await page.goto(`${APP}/najir/${id}`, { waitUntil: "networkidle", timeout: 60000 });
    await settled();
    await page.waitForTimeout(3000);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(800);
    await shot("d-judgment", {
      outlineTab: page.getByText("फैसलाको क्रम").first(),
      sar: page.getByText("नीति AI को सार").nth(1),
      detail: page.getByText("विवरण").first(),
      laws: page.getByText("कानून र नजिर").first(),
      related: page.getByText("मिल्दा नजिर").first(),
    });
    await page.screenshot({ path: path.join(outDir, "d-judgment-full.png"), fullPage: true });
    // 4. Side tabs
    for (const [name, label] of [
      ["d-tab-laws", "कानून र नजिर"],
      ["d-tab-related", "मिल्दा नजिर"],
      ["d-tab-detail", "विवरण"],
    ]) {
      const tab = page.getByText(label, { exact: true }).first();
      await tab.click().catch((e) => console.log("tab click failed", label, e.message));
      await page.waitForTimeout(2500);
      await settled();
      const aside = tab.locator("xpath=ancestor::*[self::aside or @role='complementary' or contains(@class,'panel') or contains(@class,'side')][1]");
      const text = (await aside.innerText().catch(() => "")) || "";
      await shot(name, { tab, aside }, { text: text.slice(0, 2500) });
    }
    // 5. Outline jump: click the row whose label mentions प्रकरण १२ (or the first row with a प्रकरण)
    const row = page.getByText(/प्रकरण १२$/).first();
    const rowBox = await rect(row);
    await row.click().catch((e) => console.log("row click failed", e.message));
    await page.waitForTimeout(2000);
    await shot("d-jump", {}, { clickedRow: rowBox, hash: await page.evaluate(() => location.hash), scrollY: await page.evaluate(() => scrollY) });
    // 6. Citation copy
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(800);
    const cite = page.locator('[title="उद्धरण कपी गर्नुहोस्"]').first();
    await cite.click();
    await page.waitForTimeout(800);
    await shot("d-cite-menu", { cite });
    const short = page.getByText("कुन ढाँचामा कपी गर्ने?").first().locator("xpath=ancestor::*[.//*[contains(., 'छोटो')]][1]").getByText(/^ने\.का\.प\..*नि\.नं\./).last();
    log.citeShortRect = await rect(short);
    await short.click();
    await page.waitForTimeout(600);
    await shot("d-cite-copied");
    log.copied = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => "READ FAILED: " + e.message);
  } finally {
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 2));
    await context.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
