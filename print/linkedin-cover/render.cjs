// Renders a LinkedIn company cover (1128×191 shape) at 4512×764. Run from this folder:
//   node render.cjs cover-zoteva ../../exports/linkedin-cover/Zoteva-AI-LinkedIn-Cover
//   node render.cjs cover-hellowokil ../../exports/linkedin-cover/HelloWokil-LinkedIn-Cover
const path = require("path");
const { chromium } = require("playwright");
const [name, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2256, height: 382 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.resolve(__dirname, name + ".html"), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: out + ".png", clip: { x: 0, y: 0, width: 2256, height: 382 } });
  await b.close();
  console.log("ok", out + ".png");
})();
