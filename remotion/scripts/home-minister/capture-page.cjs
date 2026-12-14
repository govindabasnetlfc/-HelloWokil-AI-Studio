// Capture a public news or government page at phone size (390x844, 3x) for the Home Minister explainer:
// scrolls the first phrase near the top, hides sticky ads and pop-ups, saves the screenshot and the
// on-screen line boxes (CSS px) of every phrase, so highlights sit exactly on the real words.
//
//   node scripts/home-minister/capture-page.cjs <url> <out.png> [--top=140] [--wait=4000] [--root=h1] "<phrase>" ...
const fs = require("fs");
const { chromium } = require("playwright");
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [url, out, ...phrases] = args.filter((a) => !a.startsWith("--"));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: Number(opt.w || 390), height: Number(opt.h || 844) }, deviceScaleFactor: 3, locale: "ne-NP", isMobile: opt.desktop ? false : true, hasTouch: !opt.desktop,
    userAgent: opt.desktop ? undefined : "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" });
  const page = await ctx.newPage();
  const r = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 }).catch((e) => ({ status: () => "ERR " + e.message.split("\n")[0] }));
  await page.waitForTimeout(Number(opt.wait || 4000));
  // Close interstitial ads ("SKIP THIS") before anything else.
  for (const t of [/^\s*skip this\s*$/i, /^\s*skip\s*$/i, /^\s*close\s*$/i]) {
    const b = page.getByText(t).first();
    if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(1500); }
  }
  // Hide sticky/fixed layers (ads, cookie bars, app banners) and ad iframes; keep the article itself.
  await page.addStyleTag({ content: "iframe, ins, [id*=google_ads], [class*=popup], [class*=modal], [id*=popup] { display:none !important }" });
  await page.evaluate(() => {
    // full-screen interstitials that say "Advertisement"
    for (const el of document.querySelectorAll("body *")) {
      const s = getComputedStyle(el);
      if ((s.position === "fixed" || s.position === "absolute") && el.getBoundingClientRect().height > 500 && /advertisement/i.test(el.innerText || "") && (el.innerText || "").length < 400) el.remove();
    }
    document.documentElement.style.overflow = "auto"; document.body.style.overflow = "auto";
    for (const el of document.querySelectorAll("body *")) {
      const s = getComputedStyle(el);
      if ((s.position === "fixed" || s.position === "sticky") && el.getBoundingClientRect().height < 400) el.style.setProperty("display", "none", "important");
    }
  });
  const lines = (p) => page.evaluate(([p, root]) => {
    const nodes = []; let all = "";
    const w = document.createTreeWalker((root && document.querySelector(root)) || document.body, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) { if (t.parentElement && t.parentElement.offsetParent === null) continue; nodes.push({ t, at: all.length }); all += t.data; }
    const i = all.indexOf(p); if (i < 0) return [];
    const loc = (k) => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j].at <= k) return { n: nodes[j].t, o: k - nodes[j].at }; };
    const s = loc(i), e = loc(i + p.length), rg = document.createRange(); rg.setStart(s.n, s.o); rg.setEnd(e.n, e.o);
    const L = [];
    for (const b of rg.getClientRects()) { if (b.width < 1) continue; const l = L[L.length - 1];
      if (l && Math.abs(l.y - b.y) < 6) { l.w = Math.max(l.x + l.w, b.x + b.width) - l.x; continue; } L.push({ x: b.x, y: b.y, w: b.width, h: b.height }); }
    return L;
  }, [p, opt.root || ""]);
  if (phrases.length) {
    const first = await lines(phrases[0]);
    if (first.length) { await page.mouse.wheel(0, first[0].y - Number(opt.top || 140)); await page.waitForTimeout(1500); }
  } else if (opt.scroll) { await page.mouse.wheel(0, Number(opt.scroll)); await page.waitForTimeout(1500); }
  await page.screenshot({ path: out });
  const marks = {}; for (const p of phrases) marks[p] = await lines(p);
  fs.writeFileSync(out.replace(/\.png$/, ".json"), JSON.stringify({ url, status: r.status && r.status(), captured: new Date().toISOString(), viewport: page.viewportSize(), marks }, null, 1));
  console.log(out, r.status && r.status(), Object.fromEntries(Object.entries(marks).map(([k, v]) => [k.slice(0, 20), v.length])));
  await browser.close();
})();
