// Quick look at the replayed security pages (no token needed): one still per page.
const { openReplay } = require("../introduction/replay.cjs");
(async () => {
  const out = process.argv[2];
  const R = await openReplay({ width: 390, height: 844, scale: 2, clock: "2026-12-28T06:00:00Z", sidebar: false, before: () => localStorage.setItem("nla-lang", "ne") });
  for (const [n, p] of [["case-details", "/cases/83f9ba17-221c-45a8-9be7-9975ae7ebd13?tab=details"], ["settings", "/settings"], ["roles", "/settings#team-roles"], ["seclog", "/settings#team-security"], ["actlog", "/settings#team-log"]]) {
    await R.go(p); await R.page.waitForTimeout(1200); await R.page.screenshot({ path: `${out}/${n}.png` }); console.log(n);
  }
  console.log("misses", R.misses.slice(0, 15).join("\n")); await R.browser.close();
})();
