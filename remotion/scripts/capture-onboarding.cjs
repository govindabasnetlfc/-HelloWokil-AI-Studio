// Usage: node remotion/scripts/capture-onboarding.cjs desk|phone  (writes remotion/public/onboarding-capture/<mode>/)
// Read-only capture of HelloWokil Settings for the "before onboarding" video. Clicks only open
// sections or dialogs, then Escape. Never logout, never submit, never start 2FA.
const fs = require("fs");
const { openApp, APP } = require("./hellowokil-app.cjs");
const mode = process.argv[2] || "desk";
const OUT = require("path").resolve(__dirname, "../public/onboarding-capture", mode);
fs.mkdirSync(OUT, { recursive: true });
const ctx = mode === "desk"
  ? { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false }
  : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
(async () => {
  const { browser, context, page } = await openApp(ctx);
  // Keep the account email and IP addresses out of the captures.
  await context.addInitScript(() => {
    const re = /[\w.+-]+@[\w-]+\.[\w.]+|\b\d{1,3}(\.\d{1,3}){3}\b/g;
    const fix = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { re.lastIndex = 0; if (re.test(n.data)) { re.lastIndex = 0; n.data = n.data.replace(re, (m) => m.includes("@") ? "demo@hellowokil" : "•••.•••.•••"); } } };
    new MutationObserver(() => fix(document.body || document)).observe(document, { childList: true, subtree: true, characterData: true });
  });
  const shot = async (n, full = true) => { await page.waitForTimeout(900); await page.screenshot({ path: `${OUT}/${n}.png`, fullPage: full }); console.log("shot", n); };
  const tryClick = async (loc, label) => { try { await loc.first().click({ timeout: 5000 }); return true; } catch (e) { console.log("no", label); return false; } };
  try {
    await page.goto(APP + "/settings", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2000);
    await tryClick(page.getByText("नेपाली", { exact: true }), "lang");
    await page.waitForTimeout(1200);
    const go = async (h) => { await page.evaluate((h) => { location.hash = h; }, h); await page.waitForTimeout(2000); };
    await go(""); await shot("01-profile");
    await go("security"); await shot("02-security");
    await go("team-firm"); await shot("03-firm");
    if (await tryClick(page.getByText("डेटा ब्याकअप", { exact: true }), "backup")) { await shot("03b-firm-backup"); }
    await go("team"); await shot("04-members");
    if (await tryClick(page.getByRole("button", { name: /सदस्य थप्नुहोस्/ }), "add member")) { await shot("04b-add-member", false); await page.keyboard.press("Escape"); }
    await go("team-roles"); await shot("05-roles");
    await go("team-security");
    await tryClick(page.getByText("के के लागू छ", { exact: true }), "rules");
    await shot("06-firm-security");
    await go("team-log"); await shot("07-activity-log", false);
    await go("support"); await shot("08-support");
    await go("plan"); await shot("09-plan");
    await go("");
    if (await tryClick(page.getByText("पात्रो जोड्ने", { exact: true }), "calendar")) { await shot("10-calendar", false); await page.keyboard.press("Escape"); await page.waitForTimeout(600); }
    if (await tryClick(page.getByText("खुला भएका यन्त्र", { exact: true }), "devices")) { await shot("12-devices", false); await page.keyboard.press("Escape"); }
    const txt = await page.evaluate(() => document.body.innerText);
    fs.writeFileSync(require("path").resolve(__dirname, "../public/onboarding-capture", mode, "settings-text.txt"), txt.split("\n").filter(l => !l.includes("@")).join("\n"));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
