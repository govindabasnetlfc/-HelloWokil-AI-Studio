// The two company documents the app wrote, photographed whole (for the layered papers).
const { openReplay } = require("./replay.cjs"); const path = require("path");
(async () => { const out = process.argv[2]; const R = await openReplay({ height: 2300, scale: 2, sidebar: false }); const p = R.page; await R.go("/company"); await p.getByText("हिमशिखर डेमो टेक प्राइभेट लिमिटेड").first().click(); await p.waitForTimeout(1800);
  for (const [n, t] of [["prabandha", "प्रबन्धपत्र"], ["niyama", "नियमावली"]]) { await p.getByText(t, { exact: true }).last().click(); await p.waitForTimeout(700);
    const b = await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let q = null; while (w.nextNode()) if (/अनुसूची/.test(w.currentNode.data)) { q = w.currentNode.parentElement; break; } while (q.parentElement && q.getBoundingClientRect().height < 300) q = q.parentElement; const r = q.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, c: q.className }; }); console.log(n, b);
    await p.screenshot({ path: path.join(out, n + ".png"), clip: { x: b.x, y: b.y, width: b.width, height: Math.min(b.height, b.width * 1.32) } }); }
  await R.browser.close(); })();
