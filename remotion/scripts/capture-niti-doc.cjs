// Real Niti AI capture WITH AN ATTACHED DOCUMENT in the signed-in HelloWokil app (390x844 at 3x).
// Attaches a public document with the app's own "कागजात जोड्नुहोस्" button, types the question in
// steps, sends it and screenshots the answer as it really arrives. Nothing is edited or invented.
//
//   node scripts/capture-niti-doc.cjs <outDir> <file> "<question>"
//
// Login: see hellowokil-app.cjs. The page greets the account holder by name: crop it out.
const fs = require("fs");
const path = require("path");
const { openApp } = require("./hellowokil-app.cjs");

const [outDir, file, question] = process.argv.slice(2);
if (!outDir || !file || !question) {
  console.error('usage: node scripts/capture-niti-doc.cjs <outDir> <file> "<question>"');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const graphemes = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(question)].map((s) => s.segment);

(async () => {
  const { browser, context, page } = await openApp({ deviceScaleFactor: 3, recordVideo: { dir: outDir, size: { width: 390, height: 844 } } });
  const log = { question, file: path.basename(file), steps: [], answerShots: [], apiErrors: [] };
  page.on("response", (r) => {
    const u = new URL(r.url());
    if (u.pathname.startsWith("/api/") && r.status() >= 400) log.apiErrors.push(`${r.status()} ${u.pathname}`);
  });
  const t0 = Date.now();
  const shot = async (name, extra = {}) => {
    await page.screenshot({ path: path.join(outDir, name) });
    log.steps.push({ file: name, sec: (Date.now() - t0) / 1000, ...extra });
  };
  const rect = (loc) => loc.boundingBox().catch(() => null);
  const mainText = () => page.evaluate(() => (document.querySelector("main") || document.body).innerText);
  try {
    await page.goto("https://app.hellowokil.com/assistant", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1500);
    if (page.url().includes("/login")) throw new Error("not signed in (token expired)");
    const clip = page.getByRole("button", { name: "कागजात जोड्नुहोस्" }).first();
    await shot("00-open.png", { clip: await rect(clip) });
    await page.locator("input[type=file]").first().setInputFiles(file);
    for (let i = 1; i <= 12; i++) {
      await page.waitForTimeout(1000);
      await shot(`01-attach-${String(i).padStart(2, "0")}.png`);
    }
    fs.writeFileSync(path.join(outDir, "attached.txt"), await mainText());
    const box = page.locator("textarea:visible").first();
    await box.click();
    let typed = 0;
    for (let s = 1; s <= 10; s++) {
      const c = Math.round((graphemes.length * s) / 10);
      await box.pressSequentially(graphemes.slice(typed, c).join(""), { delay: 18 });
      typed = c;
      await shot(`02-type-${String(s).padStart(2, "0")}.png`, { text: graphemes.slice(0, c).join(""), box: await rect(box) });
    }
    const send = page.getByRole("button", { name: "पठाउनुहोस्" });
    await shot("03-send.png", { send: await rect(send) });
    await send.click();
    let last = "", same = 0;
    for (let i = 1; i <= 80 && same < 6; i++) {
      await page.waitForTimeout(1500);
      const text = await mainText();
      same = text === last && text.length > 600 ? same + 1 : 0;
      last = text;
      const f = `04-answer-${String(i).padStart(2, "0")}.png`;
      await page.screenshot({ path: path.join(outDir, f) });
      log.answerShots.push({ file: f, sec: (Date.now() - t0) / 1000, chars: text.length });
    }
    log.answerText = last;
    await page.screenshot({ path: path.join(outDir, "05-final-full.png"), fullPage: true });
    log.url = page.url();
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
  console.log(log.apiErrors, "\n", (log.answerText || "").slice(0, 3500));
})();
