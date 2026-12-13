// Real capture in the signed-in HelloWokil app (phone view 390x844, 3x screenshots + video) of the
// /laws search "कुन कानून, कुन दफा?": type "<query>" grapheme by grapheme -> the "सिधै दफामा" suggestion
// -> Enter (opens the law at that section) -> for each "<phrase>", scroll in small steps until it sits
// near the top and measure the on-screen line boxes (CSS px) of every phrase.
// Goes straight to /laws (never opens the ☰ menu, which shows the account holder's name) and never
// clicks logout. Login: the proxy-injected token (see ../hellowokil-app.cjs).
//
//   node scripts/safe-nepal/capture-app-lawsearch.cjs <outDir> "<query>" "<phrase>" ["<phrase>" ...]
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("../hellowokil-app.cjs");

const [outDir, query, ...phrases] = process.argv.slice(2);
// Phrases are looked up after the section's own heading ("दफा २१९." or "धारा १६."), so the same words
// in an earlier section are skipped. KIND=धारा for the constitution.
const NUM = query.trim().split(/\s+/).pop();
const ANCHOR = `${process.env.KIND || "दफा"} ${NUM}.`;
if (!outDir || !query) {
  console.error('usage: node capture-app-lawsearch.cjs <outDir> "<query>" "<phrase>"...');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = (s) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);

(async () => {
  const { browser, context, page } = await openApp({
    deviceScaleFactor: 3,
    recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
  });
  const log = { query, phrases, steps: [] };
  let n = 0;
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height }).catch(() => null);
  const phraseLines = (p) =>
    page.evaluate(([p, anchor]) => {
      const nodes = [];
      let all = "";
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) { nodes.push({ t, at: all.length }); all += t.data; }
      const a = all.indexOf(anchor);
      const i = all.indexOf(p, a < 0 ? 0 : a);
      if (i < 0) return [];
      const locate = (k) => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j].at <= k) return { node: nodes[j].t, off: k - nodes[j].at }; };
      const s = locate(i), e = locate(i + p.length);
      const r = document.createRange();
      r.setStart(s.node, s.off); r.setEnd(e.node, e.off);
      const lines = [];
      for (const b of r.getClientRects()) {
        if (b.width < 1) continue;
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.y - b.y) < 6) { last.w = Math.max(last.x + last.w, b.x + b.width) - last.x; continue; }
        lines.push({ x: b.x, y: b.y, w: b.width, h: b.height });
      }
      return lines;
    }, [p, ANCHOR]);
  const marks = async () => { const m = {}; for (const p of phrases) m[p] = await phraseLines(p); return m; };
  const shot = async (tag, extra = {}) => {
    const file = `${String(++n).padStart(3, "0")}-${tag}.png`;
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, t: Date.now(), url: page.url(), ...extra });
    return file;
  };
  try {
    const res = await page.goto(`${APP}/laws`, { waitUntil: "networkidle", timeout: 60000 });
    if (res.status() >= 400) throw new Error("app not reachable");
    await page.waitForTimeout(1500);
    if (page.url().includes("/login")) throw new Error("not signed in (token expired)");
    const q = page.getByPlaceholder("जस्तै", { exact: false }).first();
    await shot("laws", { box: await rect(q) });
    await q.tap();
    await page.waitForTimeout(400);
    await shot("focus", { box: await rect(q) });
    let typed = "";
    for (const ch of graphemes(query)) {
      typed += ch;
      await page.keyboard.type(ch, { delay: 40 });
      await page.waitForTimeout(260);
      await shot("type", { text: typed, box: await rect(q) });
    }
    await page.waitForTimeout(1600);
    const direct = page.locator("[role=option]").first();
    await shot("suggest", { box: await rect(q), hit: await rect(direct) });
    fs.writeFileSync(path.join(outDir, "suggest.txt"), await page.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => e.innerText.replace(/\s+/g, " ")).join("\n")));
    await page.keyboard.press("Enter");
    for (let i = 0; i < 8; i++) { await page.waitForTimeout(250); await shot("enter"); }
    await page.waitForTimeout(1500);
    const card = await page.evaluate((anchor) => {
      const h = [...document.querySelectorAll("*")].find((e) => e.childElementCount === 0 && e.textContent.trim() === anchor);
      let el = h;
      for (let k = 0; el && k < 6 && el.innerText.length < 400; k++) el = el.parentElement;
      return el ? el.innerText : "";
    }, ANCHOR);
    fs.writeFileSync(path.join(outDir, "section.txt"), card || "(not found)");
    await shot("arrive", { marks: await marks() });
    await page.mouse.move(195, 620);
    for (const [k, p] of phrases.entries()) {
      let lines = await phraseLines(p);
      if (!lines.length) { console.log("phrase not found:", p); log.steps.push({ missing: p }); continue; }
      const total = Math.round(lines[0].y - 290);
      if (Math.abs(total) > 20) {
        const steps = Math.max(1, Math.ceil(Math.abs(total) / 70));
        for (let i = 0; i < steps; i++) {
          await page.mouse.wheel(0, total / steps);
          await page.waitForTimeout(110);
          await shot(`scroll${k + 1}`);
        }
      }
      await page.waitForTimeout(900);
      await shot(`stop${k + 1}`, { phrase: p, marks: await marks() });
    }
    await page.waitForTimeout(1200);
  } catch (e) {
    console.error("ERROR:", e.message);
    await page.screenshot({ path: path.join(outDir, "999-error.png") }).catch(() => {});
    fs.writeFileSync(path.join(outDir, "999-error.txt"), String(e.stack || e));
  } finally {
    const video = page.video();
    await context.close();
    if (video) fs.renameSync(await video.path(), path.join(outDir, "recording.webm"));
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await browser.close();
  }
  console.log(`${n} screenshots + recording.webm in ${outDir}`);
})();
