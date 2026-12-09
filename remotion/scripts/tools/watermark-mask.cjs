// Render the app's own document watermark layer alone (black on white, full opacity) at the launch
// capture size (1440x900 @2x), for scripts/tools/strip-watermark.py.
//   node scripts/tools/watermark-mask.cjs "<name · email · YYYY-MM-DD>" mask.png
const { chromium } = require("playwright");
(async () => {
  const [text, out] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto("https://app.hellowokil.com/login", { waitUntil: "networkidle", timeout: 60000 });
  await page.evaluate(async (t) => {
    const bg = document.createElement("div");
    bg.style.cssText = "position:fixed;inset:0;background:#fff;z-index:9997";
    document.body.appendChild(bg);
    const wm = document.createElement("div");
    wm.className = "fsg-watermark";
    wm.style.opacity = "1";
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span");
      s.className = "fsg-watermark-stamp";
      s.style.color = "#000";
      s.textContent = t;
      wm.appendChild(s);
    }
    document.body.appendChild(wm);
    await document.fonts.load('600 12px "JetBrains Mono"');
    await document.fonts.ready;
  }, text);
  await page.waitForTimeout(800);
  const info = await page.evaluate(() => { const s = document.querySelector(".fsg-watermark-stamp"); const cs = getComputedStyle(s); return { font: cs.fontFamily, size: cs.fontSize, loaded: document.fonts.check('600 12px "JetBrains Mono"') }; });
  console.log(JSON.stringify(info));
  await page.screenshot({ path: out });
  await browser.close();
})();
