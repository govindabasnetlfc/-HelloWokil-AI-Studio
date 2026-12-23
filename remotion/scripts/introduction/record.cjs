// Films each HelloWokil feature for the introduction video, timed to the narration.
//   node record.cjs <clip> [outDir] [scale] [dry]
// Times are seconds of the finished video; `from` is where the clip starts in it.
const fs = require("fs"), path = require("path");
const { openReplay, Recorder } = require("./replay.cjs");
const [, , name, outDir = "clips", scale = "2.6666667", dry] = process.argv;
const CASE = "/cases/83f9ba17-221c-45a8-9be7-9975ae7ebd13", DRAFT = "/drafts/copilot?draft=31149bf9-591c-4e15-8728-6cbeb3768f69";
const NAJIR = "ec3bf519-f604-4fef-a9c7-b1b11414b97d", CODE = "/laws/faa4b8c2-f532-5357-8966-cfd25a9aaf53#dafa-537";
const NOTE = "b7ca1227-ac57-4e99-a41c-d509625d3a88";
const ASK = "करार उल्लङ्घन भएको अवस्थामा क्षतिपूर्ति माग गर्न के–कस्ता कानुनी आधार आवश्यक पर्छन्?";
const STORY = "गीता देवी अधिकारीको तर्फबाट काठमाडौं जिल्ला अदालतमा लेनदेनको फिरादपत्र बनाउनुहोस्। २०८१ असोज १० गते हरि प्रसाद ढकालले तमसुक गरी रु. ५,००,००० सापटी लिनुभयो। २०८२ असोज मसान्तको भाका नाघ्दा पनि फिर्ता गर्नुभएन। साँवा र ब्याज भराई पाउँ।";
const REPLY = "१. वार्षिक १० प्रतिशत। २. साँवा वा ब्याज केही तिर्नुभएको छैन। ३. २०८२ मंसिर ५ गते लिखित ताकेता पत्र दिँदा “पछि दिन्छु” मात्र भन्नुभयो।";
const PRINCIPLE = "क्षतिपूर्तिको अंक निर्धारण दुई पक्षबीच भएका समग्र विषयवस्तु, तथ्यहरूलाई सिंहावलोकन गरी मनासिब माफिकको क्षतिपूर्ति भराई दिनु वाञ्छनीय हुने";
const NQ = "करार उल्लङ्घन हुँदा क्षतिपूर्ति निर्धारणको आधार";
const hideBubble = () => { const st = document.createElement("style"); st.textContent = ".fc-launcher-dock{display:none!important}"; const add = () => document.head ? document.head.append(st) : setTimeout(add, 5); add(); };

const CLIPS = {
  today: { from: 22.8, sidebar: true, async run({ R, page, r, at }) {
    await R.go("/"); await r.start(); r.x = 980; r.y = 640;
    await r.rect("day", page.getByText("आज अदालतमा").first().locator("xpath=ancestor::*[self::section or self::div][2]")); await r.mark("start");
    await at(25.0); await r.moveTo(page.getByText("०८३-DEMO-०१११").first(), 0.7); await at(26.3); await r.moveTo(page.getByText("सोम", { exact: true }).first(), 0.7); await r.mark("week"); await at(27.7); await r.moveTo(page.getByText("०८३-DEMO-०११२").first(), 0.7); await r.mark("due");
    await at(29.3); await r.moveTo([1010, 640], 0.8); await at(31.8); } },
  niti: { from: 30.6, stream: { "research/stream": 5200 }, async run({ R, page, r, at }) {
    await R.go("/assistant"); await r.start(); await r.mark("start"); const box = page.locator("main textarea").first(); await r.rect("box", box.locator("xpath=ancestor::*[self::form or self::div][2]"));
    await at(31.8); await r.click(box, 0.7); await at(32.75); await r.mark("typing"); await r.type(ASK, 23); await r.mark("typed");
    await r.click(page.locator("main button[type=submit], main button[aria-label*='पठाउ']").last(), 0.45); await r.mark("sent"); await at(38.4); await r.mark("end"); } },
  // the same answer, opened at its first line
  nitians: { from: 37.4, stream: { "research/stream": 300 }, async run({ R, page, r, at }) {
    await R.go("/assistant"); await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50)); await page.locator("main textarea").first().fill(ASK); await page.keyboard.press("Enter"); await r.ready(page.getByText("उत्तरका स्रोत (७)"), 60000); await r.skip(3000);
    await page.evaluate(() => { document.querySelector(".ws-thread-scroll").scrollTop = 0; }); await r.start(); r.x = 1120; r.y = 560; await r.frame(2); await r.mark("start");
    await r.lines("key", "करारबमोजिमको दायित्व उल्लङ्घन भएको र त्यसबाट प्रत्यक्ष, वास्तविक हानि भएको देखाउनुपर्छ"); await at(39.75); await r.scroll(".ws-thread-scroll", 940, 0.9); await r.mark("sources"); await r.rect("s535", page.getByText("मुलुकी देवानी संहिता २०७४, दफा ५३५").last().locator("xpath=ancestor::*[2]")); await r.rect("s537", page.getByText("मुलुकी देवानी संहिता २०७४, दफा ५३७").last().locator("xpath=ancestor::*[2]"));
    await r.moveTo(page.getByText("मुलुकी देवानी संहिता २०७४, दफा ५३७").last(), 0.6); await at(42.2); await r.mark("end"); } },
  cases: { from: 41.1, async run({ R, page, r, at }) {
    await R.go("/cases/all"); await page.getByText("बुझें").first().click().catch(() => { }); await page.waitForTimeout(400); await r.start(); r.x = 1080; r.y = 640; await r.mark("start"); const card = page.getByText("गीता देवी अधिकारी वि. हरि प्रसाद ढकाल").first();
    await at(42.9); await r.click(card, 0.8); await r.ready(page.getByText("काठमाडौं जिल्ला अदालत").first()); await r.settle(900); await r.frame(4); await r.mark("case");
    await at(44.6); await r.moveTo(page.getByText("गीता देवी अधिकारी").first(), 0.4); await r.mark("client"); await r.rect("client", page.getByText("गीता देवी अधिकारी").first()); await at(45.35); await r.scrollPage(740, 0.6); await r.mark("docs"); await r.rect("docs", page.getByText("तमसुक-नमुना").first().locator("xpath=ancestor::*[4]")); await r.moveTo(page.getByText("तमसुक-नमुना").first(), 0.3); await at(46.6); await r.scrollPage(655, 0.4);
    const ev = page.getByText("अदालतमा हाजिर हुने दिन").last(); await r.moveTo(ev, 0.45); await r.mark("dates"); await r.rect("event", ev.locator("xpath=ancestor::*[1]")); await at(48.4); await r.scrollPage(0, 0.8); await r.mark("top"); await at(51.8); } },
  draftask: { from: 50.6, async run({ R, page, r, at }) {
    await R.go("/drafts/copilot"); await page.getByText("बुझें").first().click().catch(() => { }); await page.waitForTimeout(400); await r.start(); r.x = 1180; r.y = 600; await r.mark("start"); const box = page.locator("textarea").last();
    await at(52.3); await r.click(box, 0.6); await r.mark("typing"); await r.type(STORY, 105); await r.mark("typed"); await at(55.0);
    for (const [k, t] of [["firad", "फिरादपत्र"], ["pratiuttar", "प्रतिउत्तरपत्र"], ["nivedan", "अदालती निवेदन फाराम भर्ने"]]) { const l = page.getByText(t, { exact: true }).last(); await r.rect(k, l); }
    await r.moveTo(page.getByText("फिरादपत्र", { exact: true }).last(), 0.4); await r.mark("firad"); await at(55.95); await r.moveTo(page.getByText("प्रतिउत्तरपत्र", { exact: true }).last(), 0.35); await at(57.0); await r.moveTo(page.getByText("अदालती निवेदन फाराम भर्ने").last(), 0.4); await at(57.75);
    await r.click(page.getByRole("button", { name: "पठाउनुहोस्" }).last(), 0.35); await r.mark("sent"); await at(59); await r.mark("end"); } },
  draftwrite: { from: 57.9, stream: { "draft/stream": 16000 }, async run({ R, page, r, at }) {
    await R.go("/drafts/copilot"); await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50)); await page.getByText("बुझें").first().click().catch(() => { });
    const send = page.getByRole("button", { name: "पठाउनुहोस्" }).last(); await page.locator("textarea").last().fill(STORY); await r.skip(300); await send.click(); await r.ready(page.getByText("यत्तिकै बनाउनुहोस्"), 30000);
    await page.locator("textarea").last().fill(REPLY); await r.skip(300); await send.click(); await r.skip(+(process.env.LEAD || 6560)); await r.start(); r.x = 700; r.y = 720; for (let i = 0; i < 4; i++) { await r.mark("w" + i); await r.frame(22); await r.settle(120); } await r.mark("end"); } },
  draftedit: { from: 60.0, async run({ R, page, r, at }) {
    await R.go(DRAFT); await page.getByText("बुझें").first().click().catch(() => { }); await page.waitForTimeout(500); await r.start(); r.x = 1010; r.y = 700; await r.mark("start"); await r.rect("head", page.getByText("काठमाडौं जिल्ला अदालतमा दायर गरेको").last()); await at(60.7);
    await r.scroll(".niti-pane-right", 640, 0.9); await r.mark("facts"); await r.lines("last", "सम्मानित अदालतको शरणमा आएको छु।"); const l = r.texts.last.lines.at(-1); await r.click([l.x + l.w - 2, l.y + l.h / 2], 0.45); await page.keyboard.press("End"); await r.mark("edit"); await r.type(" सो ताकेता पत्रको प्रतिलिपि यसैसाथ संलग्न छ।", 32); await r.mark("edited"); await r.lines("added", "सो ताकेता पत्रको प्रतिलिपि यसैसाथ संलग्न छ।"); await at(64.4); await r.mark("end"); } },
  company: { from: 62.9, async run({ R, page, r, at }) {
    await R.go("/company"); await page.getByText("हिमशिखर डेमो टेक प्राइभेट लिमिटेड").first().click(); await page.waitForTimeout(1500); if (process.env.STEP1) await page.getByText("कम्पनी", { exact: true }).nth(1).click(); await page.waitForTimeout(500); await r.start(); r.x = 980; r.y = 560; await r.mark("start"); await r.rect("ready", page.getByText("कति तयार भयो").first().locator("xpath=ancestor::*[1]")); await at(65.35); await r.scrollPage(395, 0.85); await r.mark("prabandha"); await r.rect("paper1", page.getByText("अनुसूची–१०").first().locator("xpath=ancestor::*[2]"));
    await at(66.85); await r.click(page.getByText("नियमावली", { exact: true }).last(), 0.45); await r.settle(500); await r.frame(6); await r.mark("niyama"); await at(70); await r.mark("end"); } },
  najir: { from: 69.0, async run({ R, page, r, at }) {
    await R.go("/najir"); await r.start(); r.x = 900; r.y = 600; await r.mark("start"); const q = page.locator("textarea#q"); await r.rect("count", page.getByText("फैसला भेटिए").first()); await at(70.1); await r.click(q, 0.5); await r.mark("typing"); await at(70.9); await r.type(NQ, 17.5); await r.mark("typed");
    await at(73.5); await r.click(page.locator("button.go").first(), 0.45); await r.settle(900); await r.mark("res0"); for (let i = 0; i < 4; i++) { await r.settle(400); await r.frame(8); } await r.mark("results"); await r.rect("count2", page.getByText("फैसला भेटिए").first());
    const hit = page.getByText("नि.नं. १०२००").first(); await at(76.2); await page.evaluate(() => { const e = [...document.querySelectorAll("*")].filter((x) => x.children.length === 0 && /नि\.नं\. १०२००/.test(x.textContent))[0]; let p = e; while (p && !(p.scrollHeight > p.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement; (p || document.scrollingElement).setAttribute("data-list", "1"); }); const b = await r.box(hit); await r.scroll("[data-list]", b.y - 330, 0.9); await r.mark("hit"); await r.rect("hit", hit.locator("xpath=ancestor::*[self::article or self::div][3]"));
    await at(77.3); await r.click(hit, 0.45); await r.settle(900); await r.frame(6); await r.mark("preview"); await at(78.5); await r.click(page.getByText("पूरा फैसला खोल्नुहोस्").first(), 0.5); await r.settle(1500); await r.frame(8); await r.mark("full"); await r.lines("principle", PRINCIPLE); await at(82.1); await r.mark("end"); } },
  law: { from: 81.1, async run({ R, page, r, at }) {
    await R.go("/laws"); await r.start(); r.x = 1080; r.y = 560; await r.mark("start"); await at(81.7); await r.click("#kn-q-act", 0.5); await r.type("मुलुकी देवानी संहिता ५३७", 20); await r.settle(900); await r.frame(8); await r.mark("suggest"); await at(84.5); await page.keyboard.press("Enter"); await r.settle(2500); await r.frame(10); await r.mark("dafa"); await r.lines("marker", "करार उल्लङ्घनबाट भएको वास्तविक हानि, नोक्सानी"); await r.rect("card", page.getByText("करार उल्लङ्घन भएमा त्यसको क्षतिपूर्ति").last().locator("xpath=ancestor::*[3]")); await at(88); await r.mark("end"); } },
  notes: { from: 87.0, override: { ["GET /api/v1/notes/" + NOTE]: (u, d, recs) => { const v = JSON.parse(Buffer.from(recs.byKey.get("POST /api/v1/notes/" + NOTE + "/summary").b64, "base64").toString()).note; v.content_html = v.content_html.replace("सम्झौतापत्र, सूचना र क्षतिको हिसाब", "").replace(/(<p><\/p>\s*)+$/, "<p></p>"); return v; } }, async run({ R, page, r, at }) {
    await R.go("/notes/" + NOTE); await page.waitForTimeout(600); await r.start(); r.x = 1120; r.y = 620; await r.mark("start"); await at(88.3); await r.mark("mid"); const sc = await page.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(x).overflowY) && x.querySelector(".ProseMirror")); if (e) e.setAttribute("data-list", "1"); return !!e; });
    if (sc) await r.scroll("[data-list]", 330, 0.9); else await r.scrollPage(330, 0.9); await r.mark("points"); await r.click(page.locator(".ProseMirror.nts-body p").last(), 0.45); await r.type("सम्झौतापत्र, सूचना र क्षतिको हिसाब", 22); await r.mark("typed"); await at(92.9); await r.mark("end"); } },
  tools: { from: 91.8, async run({ R, page, r, at }) { await R.go("/tools"); await r.start(); r.x = 1240; r.y = 560; await r.mark("start"); await at(93.3); await r.moveTo(page.getByText("अदालती शुल्क").first(), 0.5); await r.mark("fee"); await at(95.5); await r.mark("end"); } },
  toolfee: { from: 94.0, async run({ R, page, r, at }) { await R.go("/tools/court-fee"); await r.start(); r.x = 700; r.y = 640; await r.mark("start"); await r.click("#cf-amount", 0.35); await page.keyboard.press("Control+a"); await r.type("500000", 10); await r.settle(400); await r.frame(6); await r.mark("done"); await at(98.4); await r.mark("end"); } },
  tooldead: { from: 94.3, async run({ R, page, r, at }) { await R.go("/tools/deadlines"); await r.start(); r.x = 700; r.y = 560; await r.mark("start"); await at(94.9); await r.click(page.getByText("लिखित जवाफ / प्रतिउत्तर म्याद").first(), 0.5); await r.mark("done"); await at(98.4); await r.mark("end"); } },
  tooldate: { from: 94.6, async run({ R, page, r, at }) { await R.go("/tools/date-converter"); await r.start(); r.x = 900; r.y = 560; await r.mark("start"); await at(98.4); await r.mark("end"); } },
  closing: { from: 101.5, sidebar: true, async run({ R, page, r, at }) {
    await R.go("/"); await r.start(); r.x = 1010; r.y = 640; await r.mark("start"); const nav = (t) => page.locator("nav, aside").getByText(t, { exact: true }).first(); await r.rect("najir", nav("नजिर").locator("xpath=ancestor-or-self::a[1]")); await r.rect("draft", nav("मस्यौदा").locator("xpath=ancestor-or-self::a[1]"));
    await at(109.2); await r.moveTo(nav("नजिर"), 0.6); await r.mark("najir"); await at(110.9); await r.moveTo(nav("मस्यौदा"), 0.5); await r.mark("draft"); await at(112.9); await r.moveTo([1010, 640], 0.8); await at(115.8); await r.mark("end"); } },
};

(async () => {
  const c = CLIPS[name]; fs.mkdirSync(outDir, { recursive: true });
  const R = await openReplay({ sidebar: !!c.sidebar, scale: dry ? 1 : +scale, stream: c.stream || {}, override: c.override || {}, before: hideBubble });
  const r = new Recorder(R.page, path.join(outDir, name + ".mp4"), { dry: !!dry, scale: +scale }); const t0 = Date.now();
  try { await c.run({ R, page: R.page, r, at: (t) => r.until(t - c.from) }); } catch (e) { console.log(name, "FAILED", String(e).split("\n").slice(0, 6).join(" | ")); await R.page.screenshot({ path: path.join(outDir, name + "-fail.png") }); }
  await r.end(); console.log(name, r.n, "frames", ((Date.now() - t0) / 1000).toFixed(0) + "s", JSON.stringify(r.marks), R.misses.length ? "MISS " + R.misses.join(" ; ") : ""); await R.browser.close();
})();
