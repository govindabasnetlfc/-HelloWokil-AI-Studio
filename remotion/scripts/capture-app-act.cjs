// Real capture in the signed-in HelloWokil app (phone view 390x844, 3x screenshots + video) of one
// section of an Act: कानून page -> ऐन tab -> type "<act>" -> open it -> "यस ऐनभित्र" search
// "<section no.>" -> Enter -> bring the section near the top and measure the on-screen lines of
// each "<phrase>". Also saves the section's full text as the app shows it.
// Goes straight to /laws (never opens the ☰ menu, which shows the account holder's name) and
// never clicks logout. Login: the proxy-injected token (see hellowokil-app.cjs).
//
//   node scripts/capture-app-act.cjs <outDir> "<act>" "<section no.>" "<phrase>" ["<phrase>" ...]
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [outDir, act, section, ...phrases] = process.argv.slice(2);
if (!outDir || !act || !section) {
  console.error('usage: node scripts/capture-app-act.cjs <outDir> "<act>" "<section no.>" "<phrase>"...');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = (s) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);

(async () => {
  const { browser, context, page } = await openApp({
    deviceScaleFactor: 3,
    recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
  });
  const log = { act, section, phrases, steps: [] };
  const rect = (loc) => loc.boundingBox().then((b) => b && { x: b.x, y: b.y, w: b.width, h: b.height }).catch(() => null);
  const shot = async (file, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, file) });
    log.steps.push({ file, url: page.url(), scrollY: await page.evaluate(() => scrollY), ...extra });
    console.log("shot", file);
  };
  // Line boxes (CSS px) of a phrase in the page text, even when it spans several text nodes
  // (glossary words are separate spans). One box per wrapped line.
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
    await shot("00-laws.png");
    // ऐन tab
    // /laws opens on the ऐन tab already
    const tab = page.locator(":visible", { hasText: /^ऐन$/ }).first();
    const q = page.getByPlaceholder("ऐनको नाम", { exact: false }).first();
    await shot("01-acts-tab.png", { tab: await rect(tab), box: await rect(q) });
    await q.tap();
    await page.waitForTimeout(300);
    const g = graphemes(act);
    const cuts = [];
    for (let s = 1; s <= 7; s++) cuts.push(Math.round((g.length * s) / 7));
    let typed = 0;
    for (const [i, c] of cuts.entries()) {
      await page.keyboard.type(g.slice(typed, c).join(""), { delay: 45 });
      typed = c;
      await page.waitForTimeout(150);
      await shot(`02-type-${i + 1}.png`, { text: g.slice(0, c).join(""), box: await rect(q) });
    }
    await page.waitForTimeout(1500);
    const short = act.split(",")[0];
    const hit = page.locator('[role=option]:not([aria-disabled="true"])', { hasText: short }).first();
    await shot("03-suggest.png", { box: await rect(q), hit: await rect(hit) });
    fs.writeFileSync(path.join(outDir, "03-suggest.txt"), await page.evaluate(() => document.body.innerText));
    await Promise.all([page.waitForLoadState("networkidle"), hit.tap()]);
    await page.waitForTimeout(2200);
    const inAct = page.getByPlaceholder("भित्र", { exact: false }).first();
    await shot("04-act-top.png", { box: await rect(inAct) });
    fs.writeFileSync(path.join(outDir, "04-act-top.txt"), await page.evaluate(() => document.body.innerText.slice(0, 4000)));
    await inAct.tap();
    await page.waitForTimeout(300);
    let t = "";
    for (const [i, ch] of graphemes(section).entries()) {
      t += ch;
      await page.keyboard.type(ch, { delay: 60 });
      await page.waitForTimeout(550);
      await shot(`05-sec-${i + 1}.png`, { text: t, box: await rect(inAct) });
    }
    await page.waitForTimeout(800);
    const opt = page.locator('[role=option]:not([aria-disabled="true"]), button', { hasText: section }).first();
    await shot("06-sec-suggest.png", { box: await rect(inAct), hit: await rect(opt) });
    await page.keyboard.press("Enter");
    for (let i = 1; i <= 6; i++) {
      await page.waitForTimeout(350);
      await shot(`06-enter-${i}.png`);
    }
    await page.waitForTimeout(300);
    await shot("07-arrive.png");
    // the section heading inside the reader (not the breadcrumb)
    const head = page.getByText(`दफा ${section}.`, { exact: true }).first();
    let hb = await head.boundingBox().catch(() => null);
    log.arriveHead = hb;
    if (hb) {
      await page.mouse.move(195, 600);
      // scroll in small steps so the recording shows a natural scroll
      const total = Math.round(hb.y - 330);
      const n = Math.max(1, Math.ceil(Math.abs(total) / 120));
      for (let i = 0; i < n; i++) {
        await page.mouse.wheel(0, total / n);
        await page.waitForTimeout(140);
        await shot(`07-scroll-${String(i + 1).padStart(2, "0")}.png`);
      }
      await page.mouse.move(4, 300);
      await page.waitForTimeout(1500);
      hb = await head.boundingBox().catch(() => null);
    }
    const sectionText = await page.evaluate((s) => {
      const h = [...document.querySelectorAll("*")].find((e) => e.childElementCount === 0 && e.textContent.trim() === `दफा ${s}.`);
      let el = h;
      for (let k = 0; el && k < 4 && el.innerText.length < 120; k++) el = el.parentElement;
      return el ? el.innerText : "";
    }, section);
    fs.writeFileSync(path.join(outDir, "section.txt"), sectionText || "(not found)");
    const marks = {};
    for (const p of phrases) marks[p] = await phraseLines(p);
    await shot("08-section.png", { head: await rect(head), marks });
    await page.screenshot({ path: path.join(outDir, "08-section-full.png"), fullPage: false });
    await page.waitForTimeout(2000);
  } catch (e) {
    console.error("ERROR:", e.message);
    await page.screenshot({ path: path.join(outDir, "99-error.png") }).catch(() => {});
    fs.writeFileSync(path.join(outDir, "99-error.txt"), String(e.stack || e));
  } finally {
    const video = page.video();
    await context.close();
    if (video) fs.renameSync(await video.path(), path.join(outDir, "recording.webm"));
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await browser.close();
  }
  console.log(`${log.steps.length} screenshots + recording.webm in ${outDir}`);
})();
