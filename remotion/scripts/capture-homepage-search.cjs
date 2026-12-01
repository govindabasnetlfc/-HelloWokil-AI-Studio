// Searches the real, signed-out hellowokil.com homepage on a phone and captures the
// result list exactly as the site shows it (no login, nothing edited).
//
// Usage (from remotion/):
//   node scripts/capture-homepage-search.cjs <word> <outDir>
//
// Writes:
//   card.png      the "नजिर खोज" card with its results (deviceScaleFactor 3)
//   viewport-*.png  phone screens while scrolling to the results
//   results.json  the visible result text and the search request/response status
//
// The site runs its own example search on load; submitting before it finishes is
// ignored, so this waits for it first (see the moot-court notes in capture.json).
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const [, , word, outDir] = process.argv;
if (!word || !outDir) {
  console.error("Usage: node scripts/capture-homepage-search.cjs <word> <outDir>");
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
    });
    const page = await context.newPage();
    const calls = [];
    page.on("response", (r) => {
      const u = new URL(r.url());
      if (u.pathname.startsWith("/api/v1/public/search/")) calls.push({ q: u.searchParams.get("q"), status: r.status() });
    });

    await page.goto("https://hellowokil.com/", { waitUntil: "load", timeout: 45000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(6000);

    const input = page.locator("input#q");
    await input.tap();
    await input.fill("");
    await page.keyboard.type(word);
    await page.keyboard.press("Enter");
    await page.waitForResponse((r) => r.url().includes("/api/v1/public/search/") && r.url().includes(encodeURIComponent(word)), { timeout: 20000 });
    await page.waitForTimeout(1500);

    const card = page.locator("form[action='/precedents']").locator("xpath=ancestor::*[contains(., 'नजिर खोज')][1]");
    // Walk up to the card that holds the heading and the results.
    const cardHandle = await page.evaluateHandle(() => {
      let c = document.querySelector("form[action='/precedents']");
      while (c && c.parentElement && !/नजिर खोज/.test(c.innerText)) c = c.parentElement;
      return c;
    });
    const info = await page.evaluate((c) => {
      const r = c.getBoundingClientRect();
      return { text: c.innerText, top: r.top + window.scrollY, height: r.height };
    }, cardHandle);
    await cardHandle.asElement().screenshot({ path: path.join(outDir, "card.png") });

    // Phone screens while scrolling from the search box down to the last result.
    const steps = [0, 0.25, 0.5, 0.75, 1];
    const maxScroll = Math.max(0, info.top + info.height - 844 + 24);
    for (const s of steps) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * s));
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `viewport-${String(Math.round(s * 100)).padStart(3, "0")}.png`) });
    }

    fs.writeFileSync(
      path.join(outDir, "results.json"),
      JSON.stringify(
        {
          url: "https://hellowokil.com/",
          capturedAt: new Date().toISOString(),
          viewport: "390x844 CSS px, deviceScaleFactor 3, mobile, signed out",
          word,
          searchCalls: calls,
          cardText: info.text,
        },
        null,
        2,
      ),
    );
    void card;
    console.log(JSON.stringify({ searchCalls: calls, cardText: info.text }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error("ERROR:", e && e.message ? e.message : e);
  process.exit(1);
});
