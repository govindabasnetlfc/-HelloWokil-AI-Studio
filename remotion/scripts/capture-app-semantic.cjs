// Real capture in the signed-in HelloWokil app (phone view 390x844, 3x screenshots + video):
// कानून page -> "कुन कानून, कुन दफा?" search -> type "<query>" -> wait for "अर्थ मिल्ने दफा"
// (meaning-based section match) -> tap the first match -> the section opens -> measure the
// on-screen lines of each "<phrase>" and save the section text.
// Goes straight to /laws (never opens the ☰ menu) and never clicks logout.
//
//   node scripts/capture-app-semantic.cjs <outDir> "<query>" "<phrase>" ["<phrase>" ...]
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, query, ...phrases] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const graphemes = (s) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);

(async () => {
  const { browser, context, page } = await openApp({ deviceScaleFactor: 3, recordVideo: { dir: outDir, size: { width: 390, height: 844 } } });
  const log = { query, phrases, steps: [] };
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height }).catch(() => null);
  const shot = async (file, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, url: page.url(), ...extra });
    console.log("shot", file);
  };
  const phraseLines = (p) =>
    page.evaluate((p) => {
      const nodes = [];
      let all = "";
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        nodes.push({ n, at: all.length });
        all += n.data;
      }
      const i = all.indexOf(p);
      if (i < 0) return [];
      const locate = (k) => {
        for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j].at <= k) return { node: nodes[j].n, off: k - nodes[j].at };
      };
      const s = locate(i), e = locate(i + p.length);
      const r = document.createRange();
      r.setStart(s.node, s.off);
      r.setEnd(e.node, e.off);
      const lines = [];
      for (const b of r.getClientRects()) {
        if (b.width < 1) continue;
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.y - b.y) < 6) { last.w = Math.max(last.x + last.w, b.x + b.width) - last.x; continue; }
        lines.push({ x: b.x, y: b.y, w: b.width, h: b.height });
      }
      return lines;
    }, p);
  try {
    if ((await page.goto(`${APP}/laws`, { waitUntil: "networkidle", timeout: 60000 })).status() >= 400) throw new Error("app not reachable");
    await page.waitForTimeout(1500);
    if (page.url().includes("/login")) throw new Error("not signed in (token expired)");
    const q = page.getByPlaceholder("जस्तै", { exact: false }).first();
    await shot("00-laws.png", { box: await rect(q) });
    await q.tap();
    await page.waitForTimeout(300);
    const g = graphemes(query);
    const cuts = [];
    for (let s = 1; s <= 8; s++) cuts.push(Math.round((g.length * s) / 8));
    let typed = 0;
    for (const [i, c] of cuts.entries()) {
      await page.keyboard.type(g.slice(typed, c).join(""), { delay: 45 });
      typed = c;
      await page.waitForTimeout(120);
      await shot(`01-type-${i + 1}.png`, { text: g.slice(0, c).join(""), box: await rect(q) });
    }
    // wait for the meaning-based match
    let k = 0;
    for (; k < 20; k++) {
      await page.waitForTimeout(700);
      const t = await page.evaluate(() => document.body.innerText);
      if (!t.includes("खोज्दै…") && t.includes("अर्थ मिल्ने दफा")) break;
      if (k % 2 === 0) await shot(`02-wait-${String(k).padStart(2, "0")}.png`, { box: await rect(q) });
    }
    const hit = page.locator('[role=option]', { hasText: "दफा" }).first();
    await shot("03-result.png", { box: await rect(q), hit: await rect(hit), hitText: await hit.innerText().catch(() => "") });
    fs.writeFileSync(path.join(outDir, "03-result.txt"), await page.evaluate(() => document.body.innerText));
    await Promise.all([page.waitForLoadState("networkidle"), hit.tap()]);
    for (let i = 1; i <= 6; i++) {
      await page.waitForTimeout(400);
      await shot(`04-open-${i}.png`);
    }
    await page.waitForTimeout(1500);
    const marks = {};
    for (const p of phrases) marks[p] = await phraseLines(p);
    await shot("05-section.png", { marks });
    fs.writeFileSync(path.join(outDir, "05-section.txt"), await page.evaluate(() => document.body.innerText));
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
})();
