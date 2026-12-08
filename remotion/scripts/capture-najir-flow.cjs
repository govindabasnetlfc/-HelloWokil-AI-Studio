// One fast run (the app token lasts only minutes) of the signed-in नजिर flow at 1440x900, 3x:
// typing strips -> results -> scroll to the chosen judgment's card -> preview -> पूरा फैसला ->
// कानून र नजिर / मिल्दा नजिर tabs -> outline jump -> उद्धरण (प्रकरणसहित).
// For every state it saves a PNG and every visible text node with its rectangle (CSS px),
// so the reel can highlight exact words without another capture. Never opens the account menu.
//
//   node scripts/capture-najir-flow.cjs <outDir> "<query>" "<नि.नं. text, e.g. ७६१८>" "<outline label, e.g. प्रकरण ५०>"
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, query, nn, jumpLabel] = process.argv.slice(2);
if (!outDir || !query || !nn) {
  console.error('usage: node scripts/capture-najir-flow.cjs <outDir> "<query>" "<नि.नं.>" "<outline label>"');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const texts = (page) =>
  page.evaluate(() => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode;
      const t = n.data.replace(/\s+/g, " ").trim();
      if (!t) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const rects = [...r.getClientRects()].filter((b) => b.width > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth);
      if (!rects.length) continue;
      out.push({ t, r: rects.map((b) => [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]) });
    }
    return out;
  });

(async () => {
  const { browser, context, page } = await openApp({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, isMobile: false, hasTouch: false });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: APP });
  const log = { query, nn, capturedAt: new Date().toISOString(), states: {} };
  const save = () => fs.writeFileSync(path.join(outDir, "flow.json"), JSON.stringify(log, null, 1));
  const shot = async (name, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, name + ".png") });
    log.states[name] = { url: page.url(), scrollY: await page.evaluate(() => scrollY), ...extra, texts: await texts(page) };
    save();
    console.log("shot", name);
  };
  const settled = () =>
    page.waitForFunction(() => !/खोज्दै|राख्दै|खुल्दैछ/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => console.log("warning: still loading"));
  const expired = async () => /फेरि लगइन/.test(await page.innerText("body").catch(() => ""));
  try {
    // 1. Search box, typed in steps
    await page.goto(`${APP}/najir`, { waitUntil: "networkidle", timeout: 60000 });
    await settled();
    await page.waitForTimeout(800);
    const box = page.getByPlaceholder(/विषय/).first();
    await box.click();
    const bb = await box.boundingBox();
    log.box = bb;
    const clip = { x: 280, y: Math.round(bb.y) - 16, width: 1160, height: Math.round(bb.height) + 32 };
    log.typeClip = clip;
    await shot("q-0");
    const words = query.split(" ");
    for (let i = 0; i < words.length; i++) {
      await box.pressSequentially((i ? " " : "") + words[i], { delay: 25 });
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(outDir, `qt-${i + 1}.png`), clip });
    }
    await shot("q-typed");
    // 2. Results
    await box.press("Enter");
    await page.waitForLoadState("networkidle");
    await settled();
    await page.waitForTimeout(5000);
    await settled();
    await page.waitForTimeout(1000);
    await shot("r-top");
    // 3. Scroll the list to the chosen judgment
    const card = page.getByText(new RegExp(`नि\\.नं\\. ${nn}`)).first();
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await shot("r-card", { card: await card.boundingBox() });
    await card.click();
    await page.waitForTimeout(2000);
    await settled();
    await shot("r-preview");
    // 4. Full judgment, opened the way a user does
    await page.getByText("पूरा फैसला खोल्नुहोस्").first().click();
    await page.waitForLoadState("networkidle");
    await settled();
    await page.waitForTimeout(2500);
    if (await expired()) throw new Error("token expired");
    log.judgmentUrl = page.url();
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    await shot("j-top");
    // 5. Side tabs
    for (const [name, label] of [["j-laws", "कानून र नजिर"], ["j-related", "मिल्दा नजिर"]]) {
      await page.getByText(label, { exact: true }).first().click().catch((e) => console.log("tab", label, e.message));
      await page.waitForTimeout(2000);
      await settled();
      await shot(name);
    }
    await page.getByText("विवरण", { exact: true }).nth(1).click().catch(() => {});
    await page.waitForTimeout(800);
    // 6. Outline jump
    if (jumpLabel) {
      const row = page.getByText(new RegExp(`${jumpLabel}$`)).first();
      const rowBox = await row.boundingBox().catch(() => null);
      await row.click().catch((e) => console.log("row", e.message));
      await page.waitForTimeout(1800);
      await shot("j-jump", { row: rowBox, hash: await page.evaluate(() => location.hash) });
    }
    // 7. Citation with प्रकरण
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(600);
    const cite = page.locator('[title="उद्धरण कपी गर्नुहोस्"]').first();
    log.citeBtn = await cite.boundingBox();
    await cite.click();
    await page.waitForTimeout(700);
    await shot("c-menu");
    const opt = page.getByText("कुन ढाँचामा कपी गर्ने?").first().locator("xpath=ancestor::*[.//*[contains(., 'छोटो')]][1]").getByText(/^ने\.का\.प\..*नि\.नं\./).last();
    log.citeOpt = await opt.boundingBox();
    await opt.click();
    await page.waitForTimeout(500);
    await shot("c-copied");
    log.copied = await page.evaluate(() => navigator.clipboard.readText()).catch((e) => "READ FAILED: " + e.message);
  } finally {
    save();
    await context.close();
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
