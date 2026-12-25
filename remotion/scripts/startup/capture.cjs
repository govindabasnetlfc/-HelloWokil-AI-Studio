// Real news pages (phone view) for the numbers: crops one block of text and records where the marked words sit.
const { chromium } = require("playwright"); const fs = require("fs");
const OUT = "public/reels/startup/captures/";
const J = [
  { n: "kp-headline", u: "https://kathmandupost.com/money/2025/11/28/it-startups-dominate-record-10-244-applications-for-subsidised-startup-loans", block: "IT startups dominate record 10,244", mark: "10,244 applications" },
  { n: "bk-headline", u: "https://bankingkhabar.com/archives/171650", block: "स्टार्टअप कर्जामा १३ हजारको दौड", mark: "१३ हजारको" },
  { n: "bk-13142", u: "https://bankingkhabar.com/archives/171650", block: "१३ हजार १४२", mark: "१३ हजार १४२" },
  { n: "bk-922", u: "https://bankingkhabar.com/archives/171650", block: "९२२ उद्यमी", mark: "९२२ उद्यमीलाई" },
];
(async () => {
  const b = await chromium.launch(); const res = {};
  await Promise.all(J.map(async (p) => {
    const pg = await (await b.newContext({ viewport: { width: 430, height: 1500 }, deviceScaleFactor: 3 })).newPage();
    await pg.goto(p.u, { waitUntil: "domcontentloaded", timeout: 40000 }).catch(() => {}); await pg.waitForTimeout(7000);
    const i = await pg.evaluate(({ block, mark }) => {
      const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while ((n = it.nextNode())) if (n.data.includes(block) && n.parentElement.offsetHeight > 0 && !["SCRIPT", "TITLE"].includes(n.parentElement.tagName)) break;
      let el = n.parentElement; while (getComputedStyle(el).display.startsWith("inline")) el = el.parentElement;
      el.scrollIntoView(); const r = el.getBoundingClientRect(); const g = document.createRange(); const k = n.data.indexOf(mark); g.setStart(n, k); g.setEnd(n, k + mark.length);
      return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height, m: [...g.getClientRects()].map((q) => [q.x - r.x, q.y - r.y, q.width, q.height]), t: el.innerText.slice(0, 400) };
    }, p);
    const px = Math.min(6, i.x), clip = { x: i.x - px, y: i.y - 6, width: Math.min(430, i.w + 2 * px), height: i.h + 12 };
    await pg.screenshot({ path: `${OUT}${p.n}.png`, fullPage: true, clip });
    res[p.n] = { w: clip.width, h: clip.height, marks: i.m.map(([x, y, w, h]) => [x + px, y + 6, w, h]) }; console.log(p.n, clip, i.t);
  }));
  fs.writeFileSync("src/reels/startup/captures.json", JSON.stringify(res, null, 1)); await b.close();
})();
