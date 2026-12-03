// Real Niti AI capture in the signed-in HelloWokil app (phone view 390x844 at 3x).
// Types the question in steps (one screenshot per step), sends it, then screenshots the
// answer while it arrives and once it is complete. Also records a video as a motion reference.
//
//   node scripts/capture-niti-ai.cjs <outDir> "<question>"
//
// Login: see hellowokil-app.cjs (token added by the network proxy, never in this script).
// The page greets the account holder by name: crop it out of any footage.
const fs = require("fs");
const path = require("path");
const { openApp } = require("./hellowokil-app.cjs");

const [outDir, question] = process.argv.slice(2);
if (!outDir || !question) {
  console.error('usage: node scripts/capture-niti-ai.cjs <outDir> "<question>"');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(question)].map((s) => s.segment);

(async () => {
  const { browser, context, page } = await openApp({ deviceScaleFactor: 3, recordVideo: { dir: outDir, size: { width: 390, height: 844 } } });
  const log = { question, steps: [], answerShots: [], apiErrors: [] };
  page.on("response", (r) => {
    const u = new URL(r.url());
    if (u.pathname.startsWith("/api/") && r.status() >= 400) log.apiErrors.push(`${r.status()} ${u.pathname}`);
  });
  const rectOf = (sel) => page.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  }, sel);
  try {
    await page.goto("https://app.hellowokil.com/assistant", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1500);
    const box = page.locator("textarea").first();
    await box.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(outDir, "type-00.png") });
    log.steps.push({ file: "type-00.png", text: "", textarea: await rectOf("textarea") });
    // About 12 typing steps, cut on word boundaries.
    const cuts = [];
    let acc = "";
    graphemes.forEach((g, i) => {
      acc += g;
      if ((g === " " || i === graphemes.length - 1) && acc.length >= (cuts.length + 1) * (question.length / 12)) cuts.push(i + 1);
    });
    if (cuts[cuts.length - 1] !== graphemes.length) cuts.push(graphemes.length);
    let typed = 0;
    for (const [n, c] of cuts.entries()) {
      await box.pressSequentially(graphemes.slice(typed, c).join(""), { delay: 18 });
      typed = c;
      const file = `type-${String(n + 1).padStart(2, "0")}.png`;
      await page.screenshot({ path: path.join(outDir, file) });
      log.steps.push({ file, text: graphemes.slice(0, c).join(""), textarea: await rectOf("textarea") });
    }
    await page.getByRole("button", { name: "पठाउनुहोस्" }).click();
    const t0 = Date.now();
    let last = "";
    let stableSince = Date.now();
    let i = 0;
    while (Date.now() - t0 < 150000) {
      await page.waitForTimeout(1500);
      const text = await page.evaluate(() => (document.querySelector("main") || document.body).innerText);
      const file = `answer-${String(++i).padStart(2, "0")}.png`;
      await page.screenshot({ path: path.join(outDir, file) });
      log.answerShots.push({ file, sec: +((Date.now() - t0) / 1000).toFixed(1), chars: text.length });
      if (text !== last) { last = text; stableSince = Date.now(); }
      else if (Date.now() - stableSince > 6000) break;
    }
    await page.screenshot({ path: path.join(outDir, "answer-final-full.png"), fullPage: true });
    log.answerText = last;
    log.links = await page.evaluate(() => [...document.querySelectorAll("main a")].map((a) => ({ text: a.innerText.trim().replace(/\s+/g, " "), href: a.getAttribute("href") })).filter((l) => l.text));
    log.url = page.url();
  } finally {
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await context.close();
    await browser.close();
  }
  console.log(JSON.stringify({ url: log.url, steps: log.steps.length, answerShots: log.answerShots.length, apiErrors: log.apiErrors, links: log.links }, null, 1));
  console.log(log.answerText);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
