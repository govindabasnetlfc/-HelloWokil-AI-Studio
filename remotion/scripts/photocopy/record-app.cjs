// Real capture in the signed-in HelloWokil app: search the Good Governance Act / Rules in कानून, open it,
// "यस ऐनभित्र खोज" -> the section number, then bring the section to a readable height and measure the words.
// Goes straight to /laws (never opens the ☰ menu, never logs out).
//   node scripts/photocopy/record-app.cjs act|rules <outDir>
const fs = require("fs"), path = require("path");
const { openApp, APP } = require("../hellowokil-app.cjs");
const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const JOB = {
  act: { ACT: "सुशासन ऐन", HIT: /सुशासन.*ऐन/, NOT: /नियमावली/, SEC: "२५", ANCHOR: ["हानि नोक्सानी", "नोक्सानी", "क्षतिपूर्ति"], PH: ["मनासिब कारणबिना", "हानि नोक्सानी हुन गएकोमा", "हानि नोक्सानी", "क्षतीपूर्ति सम्बन्धी व्यवस्था", "क्षतीपूर्ति", "नागरिक बडापत्र राख्नु पर्ने", "दफा २५.", "दफा २५", "नागरिक बडापत्र", "क्षतिपूर्ति", "उचित र पर्याप्त कारण", "नोक्सानी", "जाँचबुझ"] },
  rules: { ACT: "सुशासन नियमावली", HIT: /सुशासन.*नियमावली/, NOT: /^$/, SEC: "१४", ANCHOR: ["पाँच हजार", "क्षतिपूर्ति"], PH: ["जाँचबुझ गर्दा", "वास्तविक हानि", "वास्तविक हानि नोक्सानी", "वढीमा पाँच हजार रूपैयाँसम्म क्षतिपूर्ति", "नियम १४.", "नागरिक वडापत्र सम्बन्धी व्यवस्था", "पाँच हजार रुपैयाँसम्म", "हजार रुपैयाँसम्म", "पाँच हजार रूपैयाँसम्म", "आदेश दिन सक्नेछ", "नियम १४", "नागरिक बडापत्र", "पाँच हजार रुपैयाँ", "पाँच हजार", "क्षतिपूर्ति", "नोक्सानी", "मनासिब", "जाँचबुझ", "निःशुल्क"] },
}[process.argv[2]];
const { ACT, SEC } = JOB;
const PH = JOB.PH;
const gr = (s) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
(async () => {
  const { browser, context, page } = await openApp({ deviceScaleFactor: 3 }); await context.addInitScript(() => { try { localStorage.setItem("nla-lang", "ne"); } catch {} }); // the app's own Nepali screen, kept in this browser only
  const log = [];
  const shot = async (f, x = {}) => { await page.screenshot({ path: path.join(out, f) }); log.push({ f, y: await page.evaluate(() => scrollY), url: page.url().replace(APP, ""), ...x }); };
  const box = (l) => l.boundingBox({ timeout: 1500 }).catch(() => null);
  const lines = (p) => page.evaluate((p) => {
    const nodes = []; let all = ""; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { nodes.push({ n, at: all.length }); all += n.data; }
    const res = []; let i = -1;
    while ((i = all.indexOf(p, i + 1)) >= 0) {
      const loc = (k) => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j].at <= k) return [nodes[j].n, k - nodes[j].at]; };
      const r = document.createRange(); r.setStart(...loc(i)); const e = loc(i + p.length - 1); r.setEnd(e[0], e[1] + 1); const L = [];
      for (const b of r.getClientRects()) { if (b.width < 1) continue; const q = L[L.length - 1]; if (q && Math.abs(q.y - b.y) < 6) { q.w = Math.max(q.x + q.w, b.x + b.width) - q.x; continue; } L.push({ x: b.x, y: b.y, w: b.width, h: b.height }); }
      res.push(L);
    } return res; }, p);
  const calm = () => page.waitForFunction(() => !document.body.innerText.includes("नेटवर्क ढिलो"), null, { timeout: 12000 }).catch(() => console.log("slow-network note still there"));
  try {
    await page.goto(`${APP}/laws`, { waitUntil: "domcontentloaded", timeout: 30000 });
    const q = page.locator("textarea[id^=kn-q], input[id^=kn-q]").first(); await q.waitFor({ timeout: 15000 }); await page.waitForFunction(() => document.body.innerText.includes("खण्डअनुसार"), null, { timeout: 12000 }).catch(() => {}); await calm(); await page.waitForTimeout(500);
    await shot("00-laws.png", { box: await box(q) }); await q.tap(); await page.waitForTimeout(250);
    const g = gr(ACT); let done = 0;
    for (let s = 1; s <= 8; s++) { const c = Math.round((g.length * s) / 8); await page.keyboard.type(g.slice(done, c).join(""), { delay: 15 }); done = c; await page.waitForTimeout(60); await shot(`02-type-${s}.png`, { text: g.slice(0, c).join("") }); }
    await page.waitForTimeout(4500); console.log(await page.evaluate(() => [...document.querySelectorAll("[role=option]")].map((e) => e.innerText.replace(/\n/g, " / ")).join("\n"))); await shot("02-all.png");
    const hit = page.locator("[role=option]", { hasText: JOB.HIT }).filter({ hasNotText: JOB.NOT }).first(); await hit.waitFor({ timeout: 15000 }); await calm(); await page.waitForTimeout(400);
    await shot("03-suggest.png", { hit: await box(hit) }); fs.writeFileSync(path.join(out, "03.txt"), await page.evaluate(() => document.body.innerText.slice(0, 1200)));
    await hit.tap(); await page.waitForURL(/laws\/.+/, { timeout: 15000 }); await page.waitForTimeout(1800); await calm();
    const inp = page.locator("#kr-rq"); await inp.waitFor({ timeout: 8000 }); await shot("04-act.png", { inp: await box(inp) }); log.push({ inp: await box(inp), ph: await inp.getAttribute("placeholder").catch(() => null) });
    await inp.tap({ timeout: 6000 }); await page.waitForTimeout(500); await shot("05-open-search.png");
    let i = 0; for (const ch of [...SEC]) { await page.keyboard.type(ch); await page.waitForTimeout(450); await shot(`06-sec-${++i}.png`); }
    await page.waitForTimeout(1500); await shot("07-sec-suggest.png", { opts: await page.evaluate(() => [...document.querySelectorAll("[role=option],[role=listbox] button")].map((e) => { const r = e.getBoundingClientRect(); return [e.innerText.slice(0, 80), r.x, r.y, r.width, r.height]; })) });
    await page.keyboard.press("Enter"); await page.waitForTimeout(2500); await shot("08-enter.png");
    for (const p of PH) log.push({ p, L: (await lines(p)).filter((l) => l.length && l[0].y > 0 && l[0].y < 844) });
    const first = async (a) => (await lines(a)).filter((l) => l.length && l[0].y > 60).sort((x, y) => x[0].y - y[0].y)[0];
    let L; for (const a of JOB.ANCHOR) { L = await first(a); if (L) { console.log("anchor", a, Math.round(L[0].y)); break; } }
    if (L) { const tot = L[0].y - 430, n = Math.max(1, Math.ceil(Math.abs(tot) / 70)); await page.mouse.move(195, 600);
      for (let k = 0; k < Math.min(n, 45); k++) { await page.mouse.wheel(0, tot / n); await page.waitForTimeout(60); await shot(`09-scroll-${String(k + 1).padStart(2, "0")}.png`); }
      await page.waitForTimeout(1000); await shot("10-section.png"); for (const p of PH) log.push({ after: p, L: (await lines(p)).filter((l) => l.length && l[0].y > 0 && l[0].y < 844) }); }
    else console.log("section text not on the page");
    fs.writeFileSync(path.join(out, "page.txt"), await page.evaluate(() => document.body.innerText));
  } catch (e) { console.log("ERROR", e.message.slice(0, 300)); await shot("99-error.png"); }
  fs.writeFileSync(path.join(out, "capture.json"), JSON.stringify(log, null, 1)); await browser.close(); console.log(log.length, "steps");
})();
