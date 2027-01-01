// Renders a New Year post to PNG (run from this folder).
//   node render.cjs zoteva 1600 2000 ../../exports/new-year-2027/Zoteva-AI-New-Year-2027-slide-1   (also zoteva-2, zoteva-3)
//   node render.cjs hellowokil-en 1600 2000 ../../exports/new-year-2027/HelloWokil-New-Year-2027-slide-1   (English: hellowokil-en, hellowokil-2, hellowokil-3; Nepali: hellowokil-ne, hellowokil-ne-2, hellowokil-ne-3)
const path = require("path");
const { chromium } = require("playwright");
const [name, w, h, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  await p.goto("file://" + path.resolve(__dirname, name + ".html"), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: out + ".png", clip: { x: 0, y: 0, width: +w, height: +h } });
  await b.close();
  console.log("ok", out + ".png");
})();
