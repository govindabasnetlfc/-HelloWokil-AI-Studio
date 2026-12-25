// Renders a LinkedIn carousel: node linkedin/render.cjs linkedin/posts/<date-topic>
// Reads slides.json there; writes slide-1.png… (1080×1350 at 2x) and carousel.pdf (upload this as a LinkedIn document).
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const dir = path.resolve(process.argv[2]);
(async () => {
  const data = JSON.parse(fs.readFileSync(path.join(dir, "slides.json"), "utf8"));
  const logo = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "../remotion/public/brand/hello-wokil-logo-clear.png")).toString("base64");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "template.html"));
  await p.evaluate(([d, l]) => window.build(d, l), [data, logo]);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  // A card must never reach the source line or the page number.
  const low = await p.$$eval(".card", (c) => c.map((x) => Math.round(x.offsetTop + x.offsetHeight)));
  low.forEach((y, i) => { if (y > 1035) console.warn(`slide ${i + 1}: card ends at ${y}, limit 1035. Shorten the text.`); });
  const slides = await p.$$(".slide");
  for (let i = 0; i < slides.length; i++) await slides[i].screenshot({ path: path.join(dir, `slide-${i + 1}.png`) });
  await p.pdf({ path: path.join(dir, "carousel.pdf"), width: "1080px", height: "1350px", printBackground: true, preferCSSPageSize: true });
  await b.close();
  // Chrome rounds the page up and leaves a white hairline at the bottom: crop 1pt (same byte length, so offsets hold).
  const pdf = path.join(dir, "carousel.pdf");
  fs.writeFileSync(pdf, fs.readFileSync(pdf, "latin1").replace(/\/MediaBox \[0 0 /g, "/MediaBox [0 1 "), "latin1");
  console.log("ok", slides.length, "slides; card ends", low.join(", "));
})();
