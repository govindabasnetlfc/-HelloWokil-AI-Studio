// Renders each <section class="slide"> of slides.html to a 2160x2700 PNG (4:5, 2x) in exports/.
// Usage: node posts/countdown-day5/render.cjs [scale]
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const scale = Number(process.argv[2] || 2);
  const out = path.resolve(__dirname, '../../exports');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: scale });
  await page.goto('file://' + path.join(__dirname, 'slides.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const ids = await page.$$eval('section.slide', (s) => s.map((e) => e.id));
  for (const [i, id] of ids.entries()) {
    const file = path.join(out, `HelloWokil-Day-5-slide-${i + 1}.png`);
    await page.locator('#' + id).screenshot({ path: file });
    console.log(file);
  }
  await browser.close();
})();
