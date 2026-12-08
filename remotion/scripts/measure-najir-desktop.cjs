// Measures where given texts sit (CSS px, 1440x900 desktop) in the same states that
// capture-najir-desktop.cjs photographs, so the reel can highlight the exact words.
//   node scripts/measure-najir-desktop.cjs <outJson> "<query>" <judgmentId>
const fs = require("fs");
const { openApp, APP } = require("./hellowokil-app.cjs");
const [out, query, id] = process.argv.slice(2);
const find = (page, texts) =>
  page.evaluate((texts) => {
    const res = {};
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const t of texts) {
      for (const n of nodes) {
        const i = n.data.indexOf(t);
        if (i < 0) continue;
        const r = document.createRange();
        r.setStart(n, i);
        r.setEnd(n, i + t.length);
        const b = r.getBoundingClientRect();
        if (b.width === 0 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
        res[t] = [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)];
        break;
      }
    }
    return res;
  }, texts);
(async () => {
  const { browser, page } = await openApp({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false });
  const m = {};
  const settled = () => page.waitForFunction(() => !/खोज्दै|राख्दै|खुल्दैछ/.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {});
  try {
    await page.goto(`${APP}/najir`, { waitUntil: "networkidle", timeout: 60000 });
    await settled(); await page.waitForTimeout(1200);
    const box = page.getByPlaceholder(/विषय/).first();
    await box.click(); await box.pressSequentially(query, { delay: 60 });
    m.typed = await find(page, [query, "खोज्नुहोस्"]);
    m.typedButtons = await page.$$eval("button", (bs) => bs.filter((b) => /खोज्नुहोस्/.test(b.innerText)).map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }));
    await box.press("Enter"); await page.waitForLoadState("networkidle"); await settled(); await page.waitForTimeout(6000); await settled(); await page.waitForTimeout(1500);
    m.results = await find(page, ["१४०७ फैसला भेटिए", "१४०० फैसला भेटिए", "नि.नं. ८२९", "ने.का.प. २०३१, अङ्क १, नि.नं. ८२९, पृष्ठ १६९", "पूरा फैसला खोल्नुहोस्", "उद्धरण कपी", "अंश", "नतिजा १"]);
    await page.goto(`${APP}/najir/${id}`, { waitUntil: "networkidle", timeout: 60000 });
    await settled(); await page.waitForTimeout(3000); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(800);
    m.judgment = await find(page, ["नीति AI को सार", "रजिष्ट्रेशन पारित भएको लिखतको अभावमा", "प्रकरण १३", "फैसलाको क्रम", "रजिष्ट्रेशन विना अंशबण्डा सदर नहुने", "प्रकरण १२", "निर्णय दिनुपर्ने प्रश्न", "ठहर / आदेश", "कानून र नजिर", "मिल्दा नजिर", "विवरण", "अंश", "निर्णय नं. ८२९"]);
    for (const [k, label, texts] of [
      ["laws", "कानून र नजिर", ["सम्बद्ध कानूनहरू (०)", "यसलाई उद्धृत गर्ने फैसला", "पछिका २ फैसलाले यसलाई उद्धृत गरेका छन्", "ने.का.प. २०६६, नि.नं. ८२२७", "ने.का.प. २०४९, नि.नं. ४४४७"]],
      ["related", "मिल्दा नजिर", ["यो फैसलासँग मिल्दा नजिर", "अंशदपोट", "ने.का.प. २०२६, अङ्क १, नि.नं. ४६६", "ने.का.प. २०३६, अङ्क १, नि.नं. १२७२"]],
    ]) {
      await page.getByText(label, { exact: true }).first().click(); await page.waitForTimeout(2500); await settled();
      m[k] = await find(page, texts);
      m[k + "Cards"] = await page.$$eval("aside *, [role=complementary] *", (els) => [...new Set(els.filter((e) => /खोल्नुहोस्/.test(e.innerText || "") && e.getBoundingClientRect().height > 80 && e.getBoundingClientRect().height < 260).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)].join(","); }))].slice(0, 6));
    }
    await page.getByText("विवरण", { exact: true }).first().click(); await page.waitForTimeout(1500);
    await page.getByText(/प्रकरण १२$/).first().click().catch(() => {});
    await page.waitForTimeout(2000);
    m.jump = await find(page, ["प्रकरण १२ · रजिष्ट्रेशन विना अंशबण्डा सदर नहुने सिद्धान्त", "रजिष्ट्रेशन विना अंशबण्डा सदर नहुने सिद्धान्त", "उपयुक्त कानूनी व्यवस्थाहरूले अचल सम्पत्तिको बण्डापत्र", "१२."]);
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(600);
    await page.locator('[title="उद्धरण कपी गर्नुहोस्"]').first().click(); await page.waitForTimeout(800);
    m.cite = await find(page, ["कुन ढाँचामा कपी गर्ने?", "छोटो", "पक्षसहित", "प्रकरणसहित", "उद्धरण"]);
    m.citeTitle = await page.locator('[title="उद्धरण कपी गर्नुहोस्"]').first().boundingBox();
  } finally {
    fs.writeFileSync(out, JSON.stringify(m, null, 1));
    await browser.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
