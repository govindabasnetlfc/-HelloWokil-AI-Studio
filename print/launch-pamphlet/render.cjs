// Prints pamphlet.html to an A5 PDF and a 300 dpi PNG (run from this folder).
//   node render.cjs <days> <outBase> [pngWidth]   e.g. node render.cjs 7 ../../exports/hellowokil-launch-pamphlet-A5
// days > 0 shows "लन्च हुन N दिन मात्र बाँकी"; 0 shows the evergreen "लन्च नजिकै" tile.
// With pngWidth (e.g. 2480), only a PNG of that width is written (no PDF).
const path = require("path");
const { chromium } = require("playwright");
const days = process.argv[2] ?? "7";
const out = process.argv[3] ?? "pamphlet";
const pngWidth = Number(process.argv[4] || 1748);
const pngOnly = Boolean(process.argv[4]);
(async () => {
  const b = await chromium.launch();
  const url = "file://" + path.resolve(__dirname, "pamphlet.html") + "?days=" + days;
  const p = await b.newPage({ viewport: { width: 1480, height: 2100 }, deviceScaleFactor: pngWidth / 1480 });
  await p.goto(url, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: out + ".png", clip: { x: 0, y: 0, width: 1480, height: 2100 } });
  if (pngOnly) { await b.close(); console.log("ok", out + ".png"); return; }
  await p.emulateMedia({ media: "screen" });
  await p.pdf({ path: out + ".pdf", width: "148mm", height: "210mm", printBackground: true, scale: 559.37 / 1480, margin: { top: 0, right: 0, bottom: 0, left: 0 }, pageRanges: "1" });
  await b.close();
  console.log("ok", out);
})();
