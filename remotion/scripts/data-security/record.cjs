// Data-security video: films the real HelloWokil app's security screens in phone view (390×844, scale 2),
// replayed from the demo account's saved answers (names, email and IPs become demo values; nothing is sent
// to the live account). Times are seconds of the narration take (take-a), so clicks land on the spoken word.
//   HW_REC=/home/user/hw-private/security-capture/rec HW_CACHE=/home/user/hw-private/static-cache \
//     node scripts/data-security/record.cjs <clip|all> [outDir] [dry]
const fs = require("fs"), path = require("path");
const { openReplay, Recorder } = require("../introduction/replay.cjs");
const [, , which = "all", outDir = "public/reels/data-security/clips", dry] = process.argv;
// VIEW=desktop films the full app window (1280×760) for the landscape video; default is the phone view
const DESK = process.env.VIEW === "desktop"; const VW = DESK ? 1280 : 390, VH = DESK ? 760 : 844, SCALE = 2;
const CASE = "/cases/83f9ba17-221c-45a8-9be7-9975ae7ebd13";
const T = (page, s, o) => page.getByText(s, o);
const setNe = () => { try { localStorage.setItem("nla-lang", "ne"); } catch (e) { } const st = document.createElement("style"); st.textContent = ".fc-launcher-dock{display:none!important}"; const add = () => (document.head ? document.head.append(st) : setTimeout(add, 5)); add(); };
const caseJson = (recs, patch) => { const r = recs.byPath.get("GET /api/v1" + CASE); const j = JSON.parse(Buffer.from(r.b64, "base64").toString()); return { ...j, ...patch }; };
/** scroll the page's real scroller so that `loc` sits at `y` */
const bringTo = async (r, page, loc, y, sec) => { const b = await r.box(loc); const dy = b.y - y; const sel = await page.evaluate(() => { const e = [...document.querySelectorAll("main, [class*=scroll], div")].find((x) => x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(x).overflowY)); if (e) { e.setAttribute("data-sc", "1"); return "[data-sc]"; } return null; }); if (sel) await r.scroll(sel, dy, sec); else await r.scrollPage((await page.evaluate(() => scrollY)) + dy, sec); };

const CLIPS = {
  // Access Control: the real role table; the cursor walks the three levels as they are spoken
  roles: { from: 47.9, async run({ R, page, r }) {
    await R.go("/settings#team-roles"); await page.waitForTimeout(900); await r.start(); r.x = 300; r.y = 700; await r.mark("start");
    await r.rect("table", T(page, "हरेक भूमिकाले के हेर्न र बदल्न पाउँछ").first());
    await r.at(48.9); await r.moveTo(T(page, "हेर्न मात्र").first(), 0.5); await r.mark("view"); await r.rect("view", T(page, "हेर्न मात्र").first());
    await r.at(50.45); await r.moveTo(T(page, "हेर्ने र बदल्ने").first(), 0.5); await r.mark("edit"); await r.rect("edit", T(page, "हेर्ने र बदल्ने").first());
    await r.at(52.1); await r.moveTo(T(page, "छैन", { exact: true }).first(), 0.5); await r.mark("none"); await r.rect("none", T(page, "छैन", { exact: true }).first());
    await r.at(53.4); await bringTo(r, page, T(page, "मस्यौदा", { exact: true }).nth(1), 330, 0.8); await r.mark("rows");
    await r.at(55.7); } },
  // Activity Log: who, when, what
  actlog: { from: 56.4, async run({ R, page, r }) {
    await R.go("/settings#team-log"); await page.waitForTimeout(900); await r.start(); r.x = 330; r.y = 520; await r.mark("start");
    await r.rect("first", page.getByText(/कागजातबारे प्रश्न सोधियो/).first());
    await r.at(57.7); await r.moveTo(page.getByText(/कागजातबारे प्रश्न सोधियो/).first(), 0.5, [0.2, 0.5]); await r.mark("who");
    await r.at(58.4); await r.moveTo(T(page, "१४:१९").first(), 0.4); await r.mark("when"); await r.rect("when", T(page, "१४:१९").first());
    await r.at(60.3); await r.moveTo(page.getByText(/^upload$/).first(), 0.4); await r.mark("what");
    await r.at(61.3); await bringTo(r, page, page.getByText(/नयाँ मुद्दा थपियो/).first(), 300, 1.6); await r.mark("more");
    await r.at(63.7); } },
  // Screenshot protection: the watermarked case page, then the screenshot keys
  cover: { from: 63.7, async run({ R, page, r }) {
    await R.go(CASE + "?tab=details"); await page.waitForTimeout(900); await r.start(); r.x = 260; r.y = 560; await r.mark("start");
    await r.at(66.1); r.clicks.push(r.n); await r.mark("keys");
    await page.keyboard.down("Meta"); await page.keyboard.down("Shift"); await page.keyboard.press("Digit4"); await page.keyboard.up("Shift"); await page.keyboard.up("Meta");
    await r.settle(200); await r.frame(2); await r.mark("covered"); await r.rect("msg", T(page, "यो पाना ढाकिएको छ").first());
    await r.at(69.3); } },
  // 2FA and passkey: the real account-security panel
  twofa: { from: 72.6, async run({ R, page, r }) {
    await R.go("/settings"); await page.waitForTimeout(900);
    await page.getByText("बन्द: चालु गर्नुहोस्").first().click(); await page.waitForTimeout(900);
    await r.start(); r.x = 300; r.y = 420; await r.mark("start");
    await r.rect("tfa", T(page, "दुई-चरण साइन इन (2FA)").first()); await r.rect("pk", T(page, "पासकी", { exact: true }).first());
    await r.at(73.76); await r.moveTo(T(page, "दुई-चरण साइन इन (2FA)").first(), 0.5); await r.mark("tfa");
    await r.at(74.4); await r.moveTo(T(page, "2FA सुरु गर्नुहोस्").first(), 0.5); await r.mark("tfabtn");
    await r.at(75.44); await r.moveTo(T(page, "पासकी", { exact: true }).first(), 0.5); await r.mark("pk");
    await r.at(76.6); await r.moveTo(T(page, "यो उपकरणमा पासकी थप्नुहोस्").first(), 0.5); await r.mark("pkbtn");
    await r.at(78.4); } },
  // AI privacy: the real switch, turned on (the saved answer, with ai_off on) and the app's own notice
  ai: { from: 102.9, override: { ["PATCH /api/v1" + CASE]: (u, d, recs) => caseJson(recs, { ai_off: true }) }, async run({ R, page, r }) {
    await R.go(CASE + "?tab=details"); await page.waitForTimeout(900);
    const lab = T(page, "यो मुद्दा AI लाई नदेखाउने").first(); await r.start(); r.x = 240; r.y = 520; await r.mark("start");
    await r.at(103.2); await bringTo(r, page, lab, 470, 0.7); await r.rect("label", lab);
    const sw = await lab.evaluate((e) => { let p = e; for (let i = 0; i < 6 && p; i++) { const s = p.querySelector("[role=switch],input[type=checkbox]"); if (s) { const q = s.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; } p = p.parentElement; } return null; });
    await r.moveTo(sw, 0.6); await r.at(105.85); r.clicks.push(r.n); await r.mark("click"); await page.mouse.down(); await r.frame(2); await page.mouse.up(); await r.settle(500); await r.frame(4); await r.mark("on");
    await r.rect("hint", page.getByText(/खोल्दा यो मुद्दाका कागज/).first());
    await r.at(110.0); } },
  // the real sign-in page, demo address typed, password as dots only
  login: { from: 69.2, async run({ R, page, r }) {
    await R.go("/login"); await page.waitForTimeout(900); await r.start(); r.x = 200; r.y = 300; await r.mark("start");
    const inputs = page.locator("input"); const n = await inputs.count(); let em = null, pw = null;
    for (let i = 0; i < n; i++) { const t = await inputs.nth(i).getAttribute("type"); if (!em && (t === "email" || t === "text")) em = inputs.nth(i); if (!pw && t === "password") pw = inputs.nth(i); }
    if (em) { await r.click(em, 0.4); await r.type("demo@example.com", 26); }
    if (pw) { await r.at(70.6); await r.click(pw, 0.35); await r.type("••••••••••", 18); await r.mark("pw"); await r.rect("pw", pw); }
    await r.at(72.7); } },
};

(async () => {
  const names = which === "all" ? Object.keys(CLIPS) : which.split(",");
  fs.mkdirSync(outDir, { recursive: true });
  for (const name of names) {
    const c = CLIPS[name];
    const R = await openReplay({ width: VW, height: VH, scale: dry ? 1 : SCALE, clock: "2026-12-28T06:00:00Z", sidebar: false, override: c.override || {}, before: setNe });
    const r = new Recorder(R.page, path.join(outDir, name + ".mp4"), { dry: !!dry, scale: 1, width: VW, height: VH, quality: 92 }); r.scale = SCALE; r.at = (t) => r.until(t - c.from);
    const t0 = Date.now(); let ok = true;
    try { await c.run({ R, page: R.page, r }); } catch (e) { ok = false; console.log(name, "FAILED", String(e).split("\n").slice(0, 4).join(" | ")); await R.page.screenshot({ path: path.join(outDir, name + "-fail.png") }); }
    await r.end(); const M = JSON.parse(fs.readFileSync(path.join(outDir, name + ".json"))); M.from = c.from; fs.writeFileSync(path.join(outDir, name + ".json"), JSON.stringify(M));
    console.log(name, ok ? "ok" : "BAD", r.n, "frames", ((Date.now() - t0) / 1000).toFixed(0) + "s", Object.entries(r.marks).map(([k, v]) => k + "@" + (c.from + v / 30).toFixed(2)).join(" "), R.misses.length ? "misses: " + R.misses.slice(0, 4).join(", ") : "");
    await R.browser.close();
  }
})();
