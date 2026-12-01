// Searches the real, signed-out hellowokil.com homepage on a phone and captures the
// result list exactly as the site shows it (no login, nothing edited).
//
// Usage (from remotion/):
//   node scripts/capture-homepage-search.cjs <word> <outDir> [phrase to locate] ...
// Example:
//   node scripts/capture-homepage-search.cjs अंशबण्डा public/reels/moot-court/search "कुनै एउटै मापदण्डको आधारमा"
//
// Writes:
//   card.png         the "नजिर खोज" card with its results (deviceScaleFactor 3)
//   result-1.png …   each result, cropped from card.png (real pixels)
//   viewport-*.png   phone screens while scrolling to the results
//   results.json     result text, positions (card px) and the located phrases' boxes
//
// The site runs its own example search on load; a search submitted before that
// finishes is ignored, so this waits for it first.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const [, , word, outDir, ...phrases] = process.argv;
if (!word || !outDir) {
  console.error("Usage: node scripts/capture-homepage-search.cjs <word> <outDir> [phrase ...]");
  process.exit(1);
}
const SCALE = 3;

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: SCALE,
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
    await page.waitForResponse(
      (r) => r.url().includes("/api/v1/public/search/") && r.url().includes(encodeURIComponent(word)),
      { timeout: 20000 },
    );
    await page.waitForTimeout(1500);

    const cardHandle = await page.evaluateHandle(() => {
      let c = document.querySelector("form[action='/precedents']");
      while (c && c.parentElement && !/नजिर खोज/.test(c.innerText)) c = c.parentElement;
      return c;
    });

    const info = await page.evaluate(
      ({ c, phrases }) => {
        const base = c.getBoundingClientRect();
        const rel = (r) => ({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });

        // Each result: the smallest element holding exactly one "ने.का.प." citation.
        const starts = (e) => /^ने\.का\.प\./.test(e.textContent.trim());
        const citations = [...c.querySelectorAll("*")].filter(
          (e) => starts(e) && ![...e.children].some(starts),
        );
        const results = citations.map((cit) => {
          let el = cit;
          while (el.parentElement && el.parentElement !== c && (el.parentElement.innerText.match(/ने\.का\.प\./g) || []).length === 1) {
            el = el.parentElement;
          }
          return { text: el.innerText, box: rel(el.getBoundingClientRect()) };
        });

        // Boxes of each phrase (one box per text line), found across text nodes.
        const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        const nodes = [];
        let all = "";
        while (walker.nextNode()) {
          nodes.push({ node: walker.currentNode, start: all.length });
          all += walker.currentNode.nodeValue;
        }
        const at = (i) => {
          let k = nodes.length - 1;
          while (k > 0 && nodes[k].start > i) k--;
          return { node: nodes[k].node, offset: i - nodes[k].start };
        };
        const located = phrases.map((p) => {
          const i = all.indexOf(p);
          if (i < 0) return { phrase: p, found: false, boxes: [] };
          const range = document.createRange();
          const s = at(i);
          const e = at(i + p.length);
          range.setStart(s.node, s.offset);
          range.setEnd(e.node, e.offset);
          const lines = [];
          for (const r of range.getClientRects()) {
            if (r.width < 1) continue;
            const last = lines[lines.length - 1];
            if (last && Math.abs(last.top - r.top) < 4) {
              last.right = Math.max(last.right, r.right);
              last.left = Math.min(last.left, r.left);
              last.bottom = Math.max(last.bottom, r.bottom);
            } else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
          }
          return {
            phrase: p,
            found: true,
            boxes: lines.map((l) => rel({ left: l.left, top: l.top, width: l.right - l.left, height: l.bottom - l.top })),
          };
        });

        const count = [...c.querySelectorAll("*")].find((e) => e.children.length === 0 && /मध्ये .* नतिजा/.test(e.textContent));
        return {
          text: c.innerText,
          size: { w: base.width, h: base.height },
          top: base.top + window.scrollY,
          count: count ? { text: count.textContent.trim(), box: rel(count.getBoundingClientRect()) } : null,
          results,
          located,
        };
      },
      { c: cardHandle, phrases },
    );
    await cardHandle.asElement().screenshot({ path: path.join(outDir, "card.png") });

    // Crop each result from card.png (real pixels, 3x).
    info.results.forEach((r, i) => {
      const b = r.box;
      const crop = `${Math.round(b.w * SCALE)}:${Math.round(b.h * SCALE)}:${Math.round(b.x * SCALE)}:${Math.round(b.y * SCALE)}`;
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(outDir, "card.png"), "-vf", `crop=${crop}`, path.join(outDir, `result-${i + 1}.png`)]);
      r.file = `result-${i + 1}.png`;
    });

    // Phone screens while scrolling from the search box down to the last result.
    const maxScroll = Math.max(0, info.top + info.size.h - 844 + 24);
    for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxScroll * s));
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(outDir, `viewport-${String(Math.round(s * 100)).padStart(3, "0")}.png`) });
    }

    const out = {
      url: "https://hellowokil.com/",
      capturedAt: new Date().toISOString(),
      viewport: "390x844 CSS px, deviceScaleFactor 3, mobile, signed out",
      units: "CSS px relative to the card's top-left; multiply by 3 for card.png pixels",
      word,
      searchCalls: calls,
      cardText: info.text,
      cardSize: info.size,
      count: info.count,
      results: info.results,
      located: info.located,
    };
    fs.writeFileSync(path.join(outDir, "results.json"), JSON.stringify(out, null, 2));
    console.log(JSON.stringify({ searchCalls: calls, count: info.count, results: info.results.map((r) => ({ file: r.file, box: r.box, first: r.text.split("\n")[0] })), located: info.located }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error("ERROR:", e && e.message ? e.message : e);
  process.exit(1);
});
