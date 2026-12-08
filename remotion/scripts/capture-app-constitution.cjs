// Real capture in the signed-in HelloWokil app (phone view 390x844, 3x screenshots + video):
// कानून page -> search "<law name>" -> open it -> "यस संविधानभित्र" search "<article no.>" -> Enter ->
// scroll the article to the top and measure the on-screen lines of "<phrase>".
// Goes straight to /laws (never opens the ☰ menu, which shows the account holder's name) and
// never clicks logout. Login: the proxy-injected token (see hellowokil-app.cjs).
//
//   node scripts/capture-app-constitution.cjs <outDir> "नेपालको संविधान" "३५" "आधारभूत स्वास्थ्य सेवा निःशुल्क"
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, law, article, phrase] = process.argv.slice(2);
if (!outDir || !law || !article || !phrase) {
  console.error('usage: node scripts/capture-app-constitution.cjs <outDir> "<law>" "<article no.>" "<phrase>"');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = (s) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);

(async () => {
  const { browser, context, page } = await openApp({
    deviceScaleFactor: 3,
    recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
  });
  const log = { law, article, phrase, steps: [] };
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height });
  const shot = async (file, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, url: page.url(), ...extra });
  };
  // Line boxes (CSS px) of a phrase inside the page's text, one per wrapped line.
  const phraseLines = (p) =>
    page.evaluate((p) => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const i = n.data.indexOf(p);
        if (i < 0) continue;
        const r = document.createRange();
        r.setStart(n, i);
        r.setEnd(n, i + p.length);
        const lines = [];
        for (const b of r.getClientRects()) {
          const last = lines[lines.length - 1];
          if (last && Math.abs(last.y - b.y) < 4) { last.w = b.x + b.width - last.x; continue; }
          lines.push({ x: b.x, y: b.y, w: b.width, h: b.height });
        }
        return lines;
      }
      return [];
    }, p);
  try {
    if ((await page.goto(`${APP}/laws`, { waitUntil: "networkidle", timeout: 60000 })).status() >= 400) throw new Error("app not reachable");
    await page.waitForTimeout(1200);
    if (page.url().includes("/login")) throw new Error("not signed in (token expired)");
    const q = page.getByPlaceholder("ऐनको नाम", { exact: false }).first();
    await shot("01-laws.png", { box: await rect(q) });
    await q.tap();
    await page.waitForTimeout(300);
    const g = graphemes(law);
    const cuts = [];
    for (let s = 1; s <= 6; s++) cuts.push(Math.round((g.length * s) / 6));
    let typed = 0;
    for (const [i, c] of cuts.entries()) {
      await page.keyboard.type(g.slice(typed, c).join(""), { delay: 45 });
      typed = c;
      await page.waitForTimeout(120);
      await shot(`02-type-${i + 1}.png`, { text: g.slice(0, c).join(""), box: await rect(q) });
    }
    await page.waitForTimeout(900);
    const hit = page.locator("button", { hasText: law }).first();
    await shot("03-suggest.png", { box: await rect(q), hit: await rect(hit) });
    await Promise.all([page.waitForLoadState("networkidle"), hit.tap()]);
    await page.waitForTimeout(1800);
    const inLaw = page.getByPlaceholder("भित्र", { exact: false }).first();
    await shot("04-law-top.png", { box: await rect(inLaw) });
    await inLaw.tap();
    await page.waitForTimeout(300);
    let t = "";
    for (const [i, ch] of graphemes(article).entries()) {
      t += ch;
      await page.keyboard.type(ch, { delay: 60 });
      await page.waitForTimeout(500);
      await shot(`05-art-${i + 1}.png`, { text: t, box: await rect(inLaw) });
    }
    await page.waitForTimeout(700);
    const opt = page.locator("button", { hasText: `धारा ${article}` }).first();
    await shot("06-art-suggest.png", { box: await rect(inLaw), hit: await rect(opt) });
    await page.keyboard.press("Enter");
    await page.waitForTimeout(2200);
    const head = page.getByText(`धारा ${article}.`, { exact: true }).first();
    await shot("07-arrive.png", { head: await rect(head) });
    // bring the article card near the top of the reader so its (१) text is fully readable
    const hb = await head.boundingBox();
    await page.mouse.move(195, 560);
    await page.mouse.wheel(0, Math.round(hb.y - 330));
    // park the pointer in the left margin so no sub-article shows a hover colour
    await page.mouse.move(4, 300);
    await page.waitForTimeout(1400);
    const lines = await phraseLines(phrase);
    await shot("08-article.png", { head: await rect(head), phrase: lines });
    await page.waitForTimeout(2000);
  } finally {
    const video = page.video();
    await context.close();
    if (video) fs.renameSync(await video.path(), path.join(outDir, "recording.webm"));
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await browser.close();
  }
  console.log(`${log.steps.length} screenshots + recording.webm in ${outDir}`);
})().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
