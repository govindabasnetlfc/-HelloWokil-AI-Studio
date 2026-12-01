// Captures the real, signed-out hellowokil.com homepage on a phone while a word
// is typed into the "नजिर खोज" search box, one screenshot per keystroke.
// The search is never submitted.
//
// Usage (from remotion/):
//   node scripts/capture-homepage-typing.cjs <word> <outDir>
// Example:
//   node scripts/capture-homepage-typing.cjs अंशबण्डा public/reels/moot-court/typing
//
// Same view as public/hellowokil-home-mobile.png: 390x844 CSS px, deviceScaleFactor 3,
// mobile + touch, reduced motion (the site then shows its search card in a stable state).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const [, , word, outDir] = process.argv;
if (!word || !outDir) {
  console.error("Usage: node scripts/capture-homepage-typing.cjs <word> <outDir>");
  process.exit(1);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const requests = [];
    let typingStarted = false;
    page.on("request", (r) => {
      if (typingStarted && !/\.(png|jpe?g|webp|svg|woff2?|css)(\?|$)/i.test(r.url())) {
        requests.push(r.method() + " " + new URL(r.url()).pathname);
      }
    });

    await page.goto("https://hellowokil.com/", { waitUntil: "load", timeout: 45000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);

    const input = page.locator("input#q");
    const state = async () =>
      page.evaluate(() => ({
        scrollY: window.scrollY,
        value: document.querySelector("#q").value,
        focused: document.activeElement === document.querySelector("#q"),
      }));

    const frames = [];
    const shot = async (name) => {
      const file = path.join(outDir, name + ".png");
      await page.screenshot({ path: file });
      frames.push({ file: path.basename(file), ...(await state()) });
    };

    await shot("00-loaded");

    // Tap the field and clear the site's example text, as a visitor would.
    typingStarted = true;
    await input.tap();
    await input.fill("");
    await page.waitForTimeout(400);
    await shot("01-empty");

    // Type one Unicode code point at a time (how a Nepali keyboard sends it).
    const chars = Array.from(word);
    for (let i = 0; i < chars.length; i++) {
      await page.keyboard.type(chars[i]);
      await page.waitForTimeout(150);
      await shot(String(i + 2).padStart(2, "0") + "-typed");
    }

    // Wait, still without submitting, to see whether the page shows anything new.
    await page.waitForTimeout(1500);
    await shot("99-after-1.5s");

    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify({
      url: "https://hellowokil.com/",
      capturedAt: new Date().toISOString(),
      viewport: "390x844 CSS px, deviceScaleFactor 3, mobile, reduced motion",
      word,
      submitted: false,
      frames,
      requestsDuringTyping: requests,
    }, null, 2));
    console.log(JSON.stringify({ frames, requestsDuringTyping: requests }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error("ERROR:", e && e.message ? e.message : e);
  process.exit(1);
});
