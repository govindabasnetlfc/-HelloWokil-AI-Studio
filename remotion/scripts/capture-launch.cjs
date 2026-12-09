// Launch feature captures in the signed-in HelloWokil app (desktop 1440x900 at 2x).
// Each flow clicks through one feature for real, saves a 2x screenshot after every step
// (with the rectangles of the things it clicked or typed into, so Remotion can zoom and
// draw a cursor on them) and records a video of the whole flow as a motion reference.
//
//   node remotion/scripts/capture-launch.cjs <flow> [outRoot]
//   flows: najir, niti, doc, draft, cases, research, laws, company, tools, probe
//
// Login: see hellowokil-app.cjs (the proxy adds the token; this script never holds it).
// Never clicks logout. Uses the demo account and its demo data only.
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("./hellowokil-app.cjs");

const [flow, outRoot = path.join(__dirname, "../public/launch-capture")] = process.argv.slice(2);
const outDir = path.join(outRoot, flow || "none");
const W = 1440, H = 900;
const graphemes = (s) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(fn) {
  fs.mkdirSync(outDir, { recursive: true });
  const { browser, context, page } = await openApp({
    viewport: { width: W, height: H }, isMobile: false, hasTouch: false, deviceScaleFactor: 2,
    recordVideo: { dir: outDir, size: { width: W, height: H } },
  });
  const t0 = Date.now();
  const log = { flow, viewport: { w: W, h: H, scale: 2 }, steps: [], errors: [], apiErrors: [] };
  page.on("response", (r) => {
    try { const u = new URL(r.url()); if (u.pathname.startsWith("/api/") && r.status() >= 400) log.apiErrors.push(`${r.status()} ${u.pathname}`); } catch {}
  });
  let n = 0;
  const rect = async (loc) => {
    try { const b = await loc.boundingBox({ timeout: 2000 }); return b && { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; } catch { return null; }
  };
  const h = {
    page, log,
    rect,
    async shot(name, extra = {}) {
      const file = `${String(++n).padStart(3, "0")}-${name}.png`;
      await page.screenshot({ path: path.join(outDir, file) });
      log.steps.push({ file, sec: +((Date.now() - t0) / 1000).toFixed(2), url: page.url(), ...extra });
      return file;
    },
    async go(p) {
      await page.goto(APP + p, { waitUntil: "domcontentloaded", timeout: 60000 });
      await h.settle();
      if (page.url().includes("/login")) throw new Error("not signed in (token expired)");
    },
    async settle(max = 45000) {
      await page.waitForLoadState("networkidle", { timeout: max }).catch(() => {});
      await page.waitForFunction(() => !/खुल्दैछ|लोड हुँदैछ|Loading…/.test(document.body.innerText), null, { timeout: max }).catch(() => {});
      await sleep(1200);
    },
    async type(loc, text, name, steps = 8) {
      await loc.click();
      await sleep(250);
      const g = graphemes(text);
      let typed = 0;
      for (let s = 1; s <= steps; s++) {
        const c = Math.round((g.length * s) / steps);
        if (c <= typed) continue;
        await page.keyboard.type(g.slice(typed, c).join(""), { delay: 40 });
        typed = c;
        await h.shot(`${name}-${s}`, { typed: g.slice(0, c).join(""), box: await rect(loc) });
      }
      // Some boxes drop keyboard input while the page is still settling: fall back to fill().
      const v = await loc.inputValue().catch(() => null);
      if (v !== null && v.trim() === "") { await loc.fill(text); await sleep(400); await h.shot(`${name}-filled`, { typed: text, box: await rect(loc), fallback: true }); }
    },
    async click(loc, name, extra = {}) {
      await loc.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
      const box = await rect(loc);
      await h.shot(`${name}-before`, { click: box, ...extra });
      await loc.click({ timeout: 10000 });
      await sleep(900);
      return box;
    },
    // Screenshot every `every` ms until the main text stops changing for `quiet` ms.
    async watch(name, { every = 2500, quiet = 8000, max = 240000 } = {}) {
      const start = Date.now();
      let last = "", since = Date.now(), i = 0;
      while (Date.now() - start < max) {
        await sleep(every);
        const text = await page.evaluate(() => (document.querySelector("main") || document.body).innerText);
        await h.shot(`${name}-${++i}`, { chars: text.length });
        if (text !== last) { last = text; since = Date.now(); } else if (Date.now() - since > quiet) break;
      }
      return last;
    },
    async step(label, fn) {
      try { await fn(); } catch (e) {
        log.errors.push(`${label}: ${e.message.split("\n")[0]}`);
        await h.shot(`error-${label}`).catch(() => {});
      }
    },
    // Text, inputs and buttons of the current page, for writing the next flow.
    async dump() {
      return page.evaluate(() => {
        const m = document.querySelector("main") || document.body;
        const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
        return {
          inputs: [...m.querySelectorAll("input,textarea,[contenteditable=true]")].filter(vis).map((e) => ({ tag: e.tagName, type: e.type, ph: e.placeholder || e.getAttribute("aria-label") || "" })),
          files: document.querySelectorAll("input[type=file]").length,
          buttons: [...new Set([...m.querySelectorAll("button,[role=tab],a[href]")].filter(vis).map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean))].slice(0, 80),
          dialogs: [...document.querySelectorAll("[role=dialog]")].map((d) => d.innerText.slice(0, 400)),
        };
      });
    },
  };
  try {
    await fn(h);
  } catch (e) {
    log.errors.push(`fatal: ${e.message.split("\n")[0]}`);
  } finally {
    const video = page.video();
    await context.close();
    if (video) { try { fs.renameSync(await video.path(), path.join(outDir, "recording.webm")); } catch {} }
    fs.writeFileSync(path.join(outDir, "capture.json"), JSON.stringify(log, null, 1));
    await browser.close();
  }
  console.log(`${flow}: ${log.steps.length} shots, errors: ${JSON.stringify(log.errors)}, api errors: ${JSON.stringify([...new Set(log.apiErrors)])}`);
}

const firstInput = (page) => page.locator("main input[type=search], main input[type=text]:not([readonly]), main input:not([type])").first();

const flows = {
  // Prints what each page offers, to fix selectors quickly while the token is fresh.
  async probe(h) {
    for (const p of ["/najir", "/assistant", "/drafts/copilot", "/company", "/tools", "/laws/constitution", "/cases/all", "/cases/research"]) {
      await h.step(p, async () => { await h.go(p); h.log.steps.push({ probe: p, ...(await h.dump()) }); });
    }
  },

  async najir(h) {
    const { page } = h;
    await h.go("/najir");
    await h.shot("list");
    await h.step("search", async () => {
      const q = page.getByPlaceholder("विषय, कानूनी सिद्धान्त", { exact: false }).first();
      await h.type(q, "jagga khichola", "type", 7);
      await page.keyboard.press("Enter");
      await h.settle();
      await h.shot("results", { box: await h.rect(q), count: await h.rect(page.getByText("फैसला भेटिए").first()) });
      await page.mouse.wheel(0, 500); await h.settle(5000); await h.shot("results-scroll");
      await page.mouse.wheel(0, -500); await sleep(600);
    });
    await h.step("preview", async () => {
      const pv = page.getByText("यसले टेकेका नजिर").first();
      if (await pv.count()) { await pv.scrollIntoViewIfNeeded(); await sleep(600); await h.shot("preview-links", { label: await h.rect(pv) }); }
      await page.mouse.wheel(0, -2000); await sleep(600);
    });
    await h.step("compare", async () => {
      const boxes = page.getByLabel("तुलनाका लागि छान्नुहोस्");
      await h.click(boxes.nth(0), "compare-1");
      await h.click(boxes.nth(1), "compare-2");
      await h.shot("compare-bar");
      h.log.compare = await h.dump();
      const go = page.getByRole("button", { name: /तुलना/ }).last();
      if (await go.count()) { await h.click(go, "compare-go"); await h.settle(); await h.watch("compare", { every: 2500, quiet: 8000, max: 150000 }); }
      await h.go("/najir");
    });
    await h.step("filters", async () => { await h.click(page.getByRole("button", { name: "फिल्टर" }).first(), "filter"); await h.shot("filter-open"); await page.keyboard.press("Escape"); });
    await h.step("open", async () => {
      await h.click(page.locator("main a", { hasText: "पढ्नुहोस्" }).first(), "read");
      await h.settle();
      await h.shot("reader-top");
      for (const t of ["प्रश्न र ठहर", "सिद्धान्त र कानून", "आफ्नो मुद्दासँग मिलाउने मुख्य तथ्य", "ठहर / आदेश"]) {
        const l = page.getByText(t).first();
        if (await l.count()) { await l.scrollIntoViewIfNeeded(); await sleep(700); await h.shot(`reader-${t.replace(/\s+/g, "_").replace(/\//g, "")}`, { label: await h.rect(l) }); }
      }
    });
    for (const [p, n] of [["/najir?tab=landmark", "ratna"], ["/bulletins", "bulletin"], ["/foreign-najir", "foreign"]]) {
      await h.step(n, async () => { await h.go(p); await h.shot(n); });
    }
  },

  async niti(h) {
    const { page } = h;
    await h.go("/assistant");
    await h.shot("home");
    await h.step("ask", async () => {
      const box = page.locator("main textarea").first();
      await h.type(box, "छिमेकीले मेरो जग्गा मिचेर पर्खाल लगायो। अब मैले के गर्न सक्छु? कुन कानून र नजिर लाग्छ?", "type", 10);
      await h.click(page.getByRole("button", { name: "पठाउनुहोस्" }).first(), "send");
      h.log.answer = await h.watch("answer");
      await h.shot("answer-final");
      await page.screenshot({ path: path.join(outDir, "answer-full.png"), fullPage: true });
    });
  },

  // Upload a public judgment (PDF) and ask for its summary.
  async doc(h) {
    const { page } = h;
    const pdf = path.join(outRoot, "sample-najir.pdf");
    await h.go("/assistant");
    await h.shot("home");
    await h.step("attach", async () => {
      const btn = page.getByRole("button", { name: "कागजात जोड्नुहोस्" }).first();
      const box = await h.click(btn, "attach");
      const consent = page.getByRole("button", { name: /पढेँ, अगाडि बढ्नुहोस्/ }).first();
      if (await consent.count()) { await h.shot("notice"); await consent.click(); await sleep(700); }
      const chooserP = page.waitForEvent("filechooser", { timeout: 4000 }).catch(() => null);
      const chooser = await chooserP;
      if (chooser) await chooser.setFiles(pdf); else await page.locator("input[type=file]").first().setInputFiles(pdf);
      await sleep(2500);
      await h.shot("attached", { attach: box });
      const ok = page.getByRole("button", { name: /पढेँ, अगाडि बढ्नुहोस्/ }).first();
      if (await ok.count()) { await h.click(ok, "consent"); await sleep(800); }
    });
    await h.step("summary", async () => {
      const chip = page.getByRole("button", { name: "सारांश", exact: true }).first();
      await h.click(chip, "chip-summary");
      await h.shot("chip-filled");
      const send = page.getByRole("button", { name: "पठाउनुहोस्" }).first();
      await h.click(send, "send");
      h.log.answer = await h.watch("summary", { every: 3000, quiet: 25000, max: 300000 });
      await page.screenshot({ path: path.join(outDir, "summary-full.png"), fullPage: true });
    });
    await h.step("chips", async () => {
      for (const c of ["तुलना", "अनुवाद"]) {
        const chip = page.getByRole("button", { name: c, exact: true }).first();
        if (await chip.count()) { await chip.scrollIntoViewIfNeeded(); await h.shot(`chip-${c}`, { chip: await h.rect(chip) }); }
      }
    });
  },

  async draft(h) {
    const { page } = h;
    await h.step("my-drafts", async () => {
      await h.go("/drafts");
      await h.shot("my-drafts");
      h.log.myDrafts = await h.dump();
      const first = page.locator("main a[href^='/drafts/']").filter({ hasNotText: /तयार पार्नुहोस्|मेरा मस्यौदा/ }).first();
      if (await first.count()) {
        await h.click(first, "open-draft"); await h.settle(); await h.shot("draft-done");
        await page.mouse.wheel(0, 900); await sleep(900); await h.shot("draft-done-2");
        await page.mouse.wheel(0, 900); await sleep(900); await h.shot("draft-done-3");
        await page.screenshot({ path: path.join(outDir, "draft-done-full.png"), fullPage: true });
        h.log.doneText = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.slice(0, 4000));
      }
    });
    await h.go("/drafts/create");
    await h.shot("three-ways");
    await h.step("templates", async () => { await h.go("/templates"); await h.shot("templates"); await page.mouse.wheel(0, 600); await sleep(800); await h.shot("templates-scroll"); });
    await h.step("copilot", async () => {
      await h.go("/drafts/copilot");
      await h.shot("copilot");
      const ok = page.getByRole("button", { name: "बुझें" }).first();
      if (await ok.count()) { await ok.click(); await sleep(500); }
      await h.settle(8000);
      const box = page.locator("main textarea").first();
      await h.type(box, "विपक्षी हरि प्रसाद ढकालले दिएको रु. १५ लाखको चेक बैंकबाट अनादर भयो। काठमाडौं जिल्ला अदालतमा फिरादपत्र चाहियो।", "type", 10);
      await h.click(page.getByRole("button", { name: /पठाउनुहोस्|सुरु गर्नुहोस्|बनाउनुहोस्/ }).first(), "send");
      h.log.answer = await h.watch("draft", { every: 8000, quiet: 75000, max: 900000 });
      await page.screenshot({ path: path.join(outDir, "draft-full.png"), fullPage: true });
      h.log.after = await h.dump();
    });
  },

  // Draft v2 (9 Dec): the three ways page, way 2 (the question form), way 3 (a template) and the
  // list of finished drafts. First pass: screenshots plus what each page offers.
  async draft2(h) {
    const { page } = h;
    await h.go("/drafts/create");
    await h.shot("three-ways");
    h.log.create = await h.dump();
    await h.step("form", async () => {
      await h.click(page.getByText("फाराम भर्नुहोस्", { exact: false }).first(), "form-open");
      await h.settle(); await h.shot("form");
      h.log.form = await h.dump();
    });
    await h.step("tpl", async () => {
      await h.go("/drafts/create");
      await h.click(page.getByText("ढाँचा हेर्नुहोस्", { exact: false }).first(), "tpl-open");
      await h.settle(); await h.shot("tpl-list");
      h.log.tplList = await h.dump();
      await h.click(page.getByText("तारिख सकार गरिपाऊँ", { exact: false }).first(), "tpl-pick");
      await h.settle(); await h.shot("tpl");
      h.log.tpl = await h.dump();
    });
    await h.step("mine", async () => {
      await h.go("/drafts");
      await h.shot("mine");
      h.log.mine = await page.evaluate(() => [...document.querySelectorAll("main a[href^='/drafts/'], main [role=button]")].map((a) => ({ href: a.getAttribute("href"), t: a.innerText.slice(0, 100) })));
    });
  },

  // Draft v2, second pass: way 2 opened and filled, a template field filled, and the finished
  // plaint scrolled top to bottom in small steps (for a smooth scroll in the video).
  async draft3(h) {
    const { page } = h;
    await h.step("form", async () => {
      await h.go("/drafts/create");
      await h.click(page.locator("main a, main button").filter({ hasText: "फाराम भर्नुहोस्" }).last(), "form-open");
      await h.settle(); await h.shot("form");
      h.log.form = await h.dump();
    });
    await h.step("final", async () => {
      await h.go("/drafts/eb4f6953-5c90-440c-ba86-44a13f585b8d");
      await h.shot("final");
      h.log.final = await h.dump();
      const sc = await page.evaluateHandle(() => {
        const all = [...document.querySelectorAll("main *")].filter((e) => e.scrollHeight > e.clientHeight + 200 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
        all.sort((a, b) => b.scrollHeight - a.scrollHeight);
        return all[0] || document.scrollingElement;
      });
      const info = await sc.evaluate((e) => ({ tag: e.tagName, cls: e.className && String(e.className).slice(0, 80), sh: e.scrollHeight, ch: e.clientHeight }));
      h.log.scroller = info;
      for (let i = 1; i <= 40; i++) {
        const done = await sc.evaluate((e) => { e.scrollTop += 140; return e.scrollTop + e.clientHeight >= e.scrollHeight - 2; });
        await sleep(250);
        await h.shot(`scroll-${i}`);
        if (done) break;
      }
    });
  },

  // Draft v2, way 2: the step-by-step form (/drafts/new), opened with the page's own key "2".
  async draft4(h) {
    const { page } = h;
    await h.go("/drafts/new");
    await page.waitForFunction(() => document.querySelectorAll("main input, main textarea, main button").length > 3 && !/नेटवर्क ढिलो/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
    await h.settle();
    await h.shot("form");
    h.log.form = await page.evaluate(() => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
      const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
      const m = document.querySelector("main") || document.body;
      return {
        text: m.innerText.slice(0, 2500),
        inputs: [...m.querySelectorAll("input,textarea,select,[contenteditable=true]")].filter(vis).map((e) => ({ tag: e.tagName, type: e.type, ph: e.placeholder || e.getAttribute("aria-label") || "", r: r(e) })),
        buttons: [...m.querySelectorAll("button,[role=radio],[role=tab]")].filter(vis).map((b) => ({ t: (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40), r: r(b) })).slice(0, 60),
      };
    });
  },

  // Way 2 filled: choose फिराद पत्र, answer the court/side question, write the client's story.
  async draft5(h) {
    const { page } = h;
    const dumpForm = () => page.evaluate(() => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
      const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
      const m = document.querySelector("main") || document.body;
      return {
        text: m.innerText.slice(0, 1800),
        inputs: [...m.querySelectorAll("input,textarea,select")].filter(vis).map((e) => ({ tag: e.tagName, type: e.type, ph: e.placeholder || "", v: e.value, r: r(e) })),
        buttons: [...m.querySelectorAll("button,[role=radio]")].filter(vis).map((b) => ({ t: (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40), r: r(b) })).slice(0, 60),
      };
    });
    await h.go("/drafts/new");
    await page.waitForFunction(() => document.querySelectorAll("main input, main textarea, main button").length > 3 && !/नेटवर्क ढिलो/.test(document.body.innerText), null, { timeout: 120000 }).catch(() => {});
    await h.settle(4000);
    await h.shot("form");
    await h.click(page.getByRole("button", { name: "फिराद पत्र", exact: true }).first(), "pick");
    await h.settle(4000);
    await h.shot("picked");
    h.log.picked = await dumpForm();
    await h.step("side", async () => {
      const vadi = page.getByRole("button", { name: /^वादी/ }).or(page.getByRole("radio", { name: /^वादी/ })).first();
      if (await vadi.count()) { await h.click(vadi, "side"); await h.shot("side"); }
    });
    await h.step("story", async () => {
      const box = page.locator("main textarea").first();
      await h.type(box, "२०८० साल साउनमा विपक्षी हरि प्रसाद ढकालले रु. ५,००,००० सापटी लिनुभयो। तमसुक छ। म्याद नाघ्दा पनि फिर्ता गर्नुभएन।", "story", 8);
      await h.settle(4000);
      await h.shot("story-done");
      h.log.after = await dumpForm();
    });
  },

  // Way 3: a ready template, its first blanks filled.
  async draft6(h) {
    const { page } = h;
    await h.go("/drafts/create");
    await h.click(page.locator("main a, main button").filter({ hasText: "ढाँचा हेर्नुहोस्" }).last(), "tpl-open");
    await h.settle(); await h.shot("tpl-list");
    await h.click(page.getByText("तारिख सकार गरिपाऊँ", { exact: false }).first(), "tpl-pick");
    await h.settle(); await h.shot("tpl");
    h.log.fields = await page.evaluate(() => [...document.querySelectorAll("main button")].filter((b) => b.closest("[contenteditable], .ProseMirror, [class*=doc], [class*=page]")).map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.trim().slice(0, 30), r: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }; }).slice(0, 40));
    const fills = [["निवेदकको नाम", "गीता देवी अधिकारी"], ["निवेदकको बाबु", "राम प्रसाद अधिकारी"], ["विपक्षीको नाम", "हरि प्रसाद ढकाल"]];
    for (const [label, value] of fills) {
      await h.step(label, async () => {
        const f = page.locator("main button, main [data-field], main [role=button]").filter({ hasText: label }).first();
        if (!(await f.count())) return;
        await h.click(f, `field-${label.replace(/\s+/g, "_")}`);
        await sleep(600);
        await h.shot(`field-open-${label.replace(/\s+/g, "_")}`);
        await page.keyboard.type(value, { delay: 30 });
        await sleep(400);
        await h.shot(`field-typed-${label.replace(/\s+/g, "_")}`);
        await page.keyboard.press("Enter");
        await sleep(800);
        await h.shot(`field-done-${label.replace(/\s+/g, "_")}`);
      });
    }
  },

  // Cases v2 (9 Dec 2026, owner's request): add four clearly fictional "नमुना" demo cases with dates
  // this week so the list and the B.S. calendar look like a working practice, then record the flow:
  // the add dialog finding a public court case (not added), the list, a case's court history, the
  // calendar with a day open, the reminder, "सेवाग्राहीलाई पठाउनुहोस्" (never sent) and the documents.
  async cases2(h) {
    const { page } = h;
    const dlgInfo = () => page.evaluate(() => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
      return { url: location.pathname, buttons: [...document.querySelectorAll("button")].filter(vis).map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 30)).filter(Boolean).slice(-40) };
    });
    const demo = [
      ["082", "DEMO", "0002", "सीता नमुना", "सीता नमुना वि. नमुना फाइनान्स लिमिटेड", "वादी / निवेदक", [["अर्को तारेख", "2026-12-10"], ["म्याद", "2026-12-14"]]],
      ["082", "DEMO", "0003", "हरि नमुना", "नेपाल सरकार वि. हरि नमुना", "प्रतिवादी / विपक्षी", [["पेशी", "2026-12-11"], ["अर्को तारेख", "2026-12-15"]]],
      ["082", "DEMO", "0004", "गीता नमुना", "गीता नमुना वि. राम नमुना (अंश)", "वादी / निवेदक", [["पेशी", "2026-12-13"]]],
      ["082", "DEMO", "0005", "श्याम नमुना", "श्याम नमुना वि. नमुना कन्स्ट्रक्सन प्रा.लि.", "वादी / निवेदक", [["अर्को तारेख", "2026-12-12"]]],
    ];
    h.log.demo = [];
    for (const [y, t, n, client, title, side, dates] of demo) {
      await h.step(`add-${n}`, async () => {
        await h.go("/cases/all");
        const tip = page.getByRole("button", { name: "बुझें" }).first(); if (await tip.count()) await tip.click().catch(() => {});
        await page.getByRole("button", { name: /मुद्दा थप्नुहोस्/ }).first().click(); await sleep(1500);
        await page.getByRole("combobox").first().click(); await sleep(700);
        await page.keyboard.type("काठमाडौं जिल्ला", { delay: 25 }); await sleep(1000);
        await page.getByRole("option").filter({ hasText: "काठमाडौं जिल्ला अदालत" }).first().click(); await sleep(700);
        await page.getByPlaceholder("०८१").first().fill(y); await page.getByPlaceholder("CI").first().fill(t); await page.getByPlaceholder("१२३४").first().fill(n);
        await sleep(5000);
        await page.getByText(side, { exact: true }).first().click(); await sleep(400);
        const cl = page.getByPlaceholder("नाम लेख्नुहोस् वा छान्नुहोस्…").first();
        await cl.fill(client); await sleep(1200); await page.keyboard.press("Enter"); await sleep(800);
        const more = page.getByText("थप विवरण", { exact: true }).first(); if (await more.count()) { await more.click(); await sleep(700); }
        const tb = page.getByText("मुद्दाको शीर्षक", { exact: true }).first().locator("xpath=following::input[1]");
        if (await tb.count()) await tb.fill(title);
        await h.shot(`add-${n}-ready`);
        await page.getByRole("button", { name: /मुद्दा थप्नुहोस्/ }).last().click(); await sleep(3500); await h.settle(20000);
        let url = page.url();
        if (!/\/cases\/[0-9a-f-]{20,}/.test(url)) {
          await h.go("/cases/all");
          const card = page.locator("main a[href^='/cases/']").filter({ hasText: n.replace(/\d/g, (d) => "०१२३४५६७८९"[d]) }).first();
          if (await card.count()) { await card.click(); await h.settle(20000); }
          url = page.url();
        }
        h.log.demo.push({ n, url });
        for (const [kind, ad] of dates) {
          await h.step(`date-${n}-${ad}`, async () => {
            await page.getByRole("button", { name: /मिति \/ म्याद/ }).first().click(); await sleep(1200);
            await page.getByRole("button").filter({ hasText: kind }).first().click(); await sleep(1000);
            const pick = page.locator("[aria-haspopup]").filter({ hasText: /मिति|छान्नुहोस्|Pick|२०८/ }).first();
            if (await pick.count()) await pick.click(); else await page.locator("button[aria-haspopup]").last().click();
            await sleep(800);
            let cell = page.locator(`[data-ad="${ad}"]`).first();
            if (!(await cell.isVisible().catch(() => false))) { await page.getByRole("button", { name: /Next month|अर्को महिना/ }).first().click().catch(() => {}); await sleep(600); cell = page.locator(`[data-ad="${ad}"]`).first(); }
            await cell.click(); await sleep(700);
            await h.shot(`date-${n}-${ad}`);
            h.log[`dlg-${n}-${ad}`] = await dlgInfo();
            await page.getByRole("button", { name: /^राख्नुहोस्$/ }).last().click(); await sleep(2500);
          });
        }
      });
    }
    // the recording
    await h.step("list", async () => { await h.go("/cases/all"); const tip = page.getByRole("button", { name: "बुझें" }).first(); if (await tip.count()) await tip.click().catch(() => {}); await sleep(600); await h.shot("list"); await page.mouse.wheel(0, 500); await sleep(800); await h.shot("list-2"); });
    await h.step("lookup", async () => {
      await h.go("/cases/all");
      await h.click(page.getByRole("button", { name: /मुद्दा थप्नुहोस्/ }).first(), "add-open"); await sleep(800);
      await h.shot("add-dialog");
      await page.getByRole("combobox").first().click(); await sleep(600);
      await page.keyboard.type("सर्वोच्च", { delay: 60 }); await sleep(800); await h.shot("court-typed");
      await page.getByRole("option").filter({ hasText: "सर्वोच्च अदालत" }).first().click(); await sleep(800); await h.shot("court-picked");
      await h.type(page.getByPlaceholder("०८१").first(), "079", "num-y", 3);
      await h.type(page.getByPlaceholder("CI").first(), "RF", "num-t", 2);
      await h.type(page.getByPlaceholder("१२३४").first(), "0010", "num-n", 4);
      for (let i = 1; i <= 5; i++) { await sleep(2000); await h.shot(`found-${i}`); }
      h.log.found = await page.evaluate(() => document.body.innerText.match(/अदालतमा भेटियो[\s\S]{0,400}/)?.[0] || "not found");
      await page.keyboard.press("Escape"); await sleep(600);
    });
    await h.step("history", async () => {
      await h.go("/cases/all");
      const card = page.locator("main a[href^='/cases/']").filter({ hasText: "RF-" }).first();
      await h.click(card, "open-case"); await h.settle(30000);
      await h.shot("case-top");
      const tl = page.getByText("पेशी र तारेख", { exact: true }).first(); await tl.scrollIntoViewIfNeeded().catch(() => {}); await sleep(900);
      await h.shot("case-history");
      await page.mouse.wheel(0, 500); await sleep(900); await h.shot("case-history-2");
    });
    await h.step("calendar", async () => {
      await h.go("/cases/calendar"); await sleep(1500); await h.shot("calendar");
      const chip = page.locator("main").getByText(/DEMO|CP-/).first();
      if (await chip.count()) { await h.click(chip, "day"); await sleep(1200); await h.shot("calendar-day"); }
    });
    await h.step("today", async () => { await h.go("/"); await sleep(1500); await h.shot("today"); });
    await h.step("send", async () => {
      await h.go("/cases/all");
      await page.locator("main a[href^='/cases/']").filter({ hasText: "CP-" }).first().click(); await h.settle(30000);
      await h.click(page.getByRole("button", { name: "सेवाग्राहीलाई पठाउनुहोस्" }).first(), "send-open"); await sleep(1500);
      await h.shot("send-dialog");
      await page.keyboard.press("Escape"); await sleep(600);
    });
    await h.step("docs", async () => {
      await h.go("/cases/documents"); await sleep(1200); await h.shot("documents");
      await h.click(page.getByRole("button", { name: "कागजात थप्नुहोस्" }).first(), "doc-add"); await sleep(1500);
      await h.shot("doc-dialog");
      await page.keyboard.press("Escape");
    });
  },

  // Cases v2, after the demo dates were added: the list, the calendar with a day open, आज.
  async cases3(h) {
    const { page } = h;
    await h.step("list", async () => { await h.go("/cases/all"); const tip = page.getByRole("button", { name: "बुझें" }).first(); if (await tip.count()) await tip.click().catch(() => {}); await sleep(800); await h.shot("list"); await page.mouse.wheel(0, 560); await sleep(900); await h.shot("list-2"); await page.mouse.wheel(0, 560); await sleep(900); await h.shot("list-3"); });
    await h.step("calendar", async () => {
      await h.go("/cases/calendar"); await sleep(1500); await h.shot("calendar");
      for (const t of ["DEMO-०००२", "CP-७२२५"]) {
        const chip = page.locator("main").getByText(t).first();
        if (await chip.count()) { await h.click(chip, `day-${t.slice(-4)}`); await sleep(1300); await h.shot(`calendar-day-${t.slice(-4)}`); await page.keyboard.press("Escape"); await sleep(500); }
      }
    });
    await h.step("today", async () => { await h.go("/"); await sleep(1800); await h.shot("today"); await page.mouse.wheel(0, 500); await sleep(900); await h.shot("today-2"); });
  },

  // Search, open a matching judgment and walk its reader tabs; then run a real compare.
  async najir2(h) {
    const { page } = h;
    await h.go("/najir");
    const q = page.getByPlaceholder("विषय, कानूनी सिद्धान्त", { exact: false }).first();
    await h.type(q, "jagga khichola", "type", 4);
    await page.keyboard.press("Enter");
    await h.settle();
    await h.shot("results");
    await h.step("reader", async () => {
      await h.click(page.locator("main a", { hasText: "पढ्नुहोस्" }).first(), "read");
      await h.settle();
      await h.shot("reader-top");
      h.log.reader = await h.dump();
      for (const t of ["ने.का.प. सारांश", "विवेचना", "ठहर / आदेश", "नीति AI को सार"]) {
        const tab = page.getByRole("button", { name: t, exact: true }).or(page.getByRole("tab", { name: t, exact: true })).first();
        if (await tab.count()) { await h.click(tab, `tab-${t.replace(/[\s\/.]+/g, "_")}`); await h.settle(5000); await h.shot(`tab-${t.replace(/[\s\/.]+/g, "_")}`); }
      }
      await page.mouse.wheel(0, 900); await sleep(900); await h.shot("reader-scroll-1");
      await page.mouse.wheel(0, 900); await sleep(900); await h.shot("reader-scroll-2");
      const cite = page.getByRole("button", { name: "उद्धरण", exact: true }).first();
      if (await cite.count()) { await page.mouse.wheel(0, -3000); await sleep(600); await h.click(cite, "cite"); await h.shot("cite-done"); }
    });
    await h.step("compare", async () => {
      await h.go("/najir");
      const q2 = page.getByPlaceholder("विषय, कानूनी सिद्धान्त", { exact: false }).first();
      await q2.fill("jagga khichola"); await page.keyboard.press("Enter"); await h.settle();
      const boxes = page.getByLabel("तुलनाका लागि छान्नुहोस्");
      await h.click(boxes.nth(0), "compare-1");
      await h.click(boxes.nth(1), "compare-2");
      await h.click(page.getByRole("button", { name: /नीति AI मा तुलना/ }).first(), "compare-go");
      await h.settle();
      await h.shot("compare-prompt");
      await h.click(page.getByRole("button", { name: "पठाउनुहोस्" }).first(), "send");
      h.log.answer = await h.watch("compare", { every: 3000, quiet: 25000, max: 300000 });
      await page.screenshot({ path: path.join(outDir, "compare-full.png"), fullPage: true });
    });
  },

  // Pages that were still loading in the first pass.
  async extras(h) {
    const { page } = h;
    const slow = async (p, name, until) => {
      await h.go(p);
      if (until) await page.getByText(until, { exact: false }).first().waitFor({ timeout: 60000 }).catch(() => {});
      await sleep(2500);
      await h.shot(name);
    };
    await h.step("today", () => slow("/", "today", "यो हप्ता"));
    await h.step("acts", () => slow("/laws", "acts", "मुलुकी संहिता"));
    await h.step("constitution", () => slow("/laws/constitution", "constitution", "प्रचलित पाठ"));
    await h.step("research-card", async () => {
      await slow("/cases/research", "research", "केस ब्रीफ");
      await h.click(page.getByText("केस ब्रीफ", { exact: false }).first(), "open-research");
      await h.settle(); await h.shot("research-open");
      await page.mouse.wheel(0, 700); await sleep(800); await h.shot("research-open-2");
    });
    await h.step("new-research", async () => {
      await h.go("/cases/research");
      await h.click(page.getByRole("button", { name: "नयाँ अनुसन्धान" }).first(), "new");
      await h.shot("new-open");
      h.log.dialog = await h.dump();
      await page.keyboard.press("Escape");
    });
    await h.step("typing", async () => {
      await h.go("/tools");
      const q = page.getByPlaceholder("उपकरण खोज्नुहोस्", { exact: false }).first();
      await h.type(q, "byaj", "tool-search", 4);
      await sleep(800); await h.shot("tool-search-result");
    });
  },

  async cases(h) {
    const { page } = h;
    await h.go("/");
    await h.shot("today");
    await h.go("/cases/calendar");
    await h.shot("calendar");
    await h.step("next-month", async () => { await h.click(page.getByRole("button", { name: "›" }).first(), "next"); await h.shot("calendar-next"); });
    await h.step("sync", async () => { await h.click(page.getByRole("button", { name: /Google \/ फोन पात्रो/ }).first(), "sync"); await h.shot("sync-open"); await page.keyboard.press("Escape"); });
    await h.step("list", async () => {
      await h.go("/cases/all"); await h.shot("cases");
      const ok = page.getByRole("button", { name: "बुझें" }).first(); if (await ok.count()) { await ok.click(); await sleep(400); }
      await h.click(page.getByText("०८२-DEMO-०००१").first(), "open-case");
      await h.settle(); await h.shot("case-detail");
      await page.mouse.wheel(0, 700); await sleep(800); await h.shot("case-detail-2");
    });
    await h.step("clients", async () => { await h.go("/clients"); await h.shot("clients"); });
    await h.step("documents", async () => { await h.go("/cases/documents"); await h.shot("documents"); });
  },

  // Save a judgment to a named research file, then open the research page.
  async research(h) {
    const { page } = h;
    await h.go("/najir");
    await h.step("save", async () => {
      await h.shot("list");
      await h.click(page.getByRole("button", { name: /राख्नुहोस्/ }).first(), "save");
      await h.shot("save-open");
      h.log.dialog = await h.dump();
      const name = page.locator("[role=dialog] input, [role=dialog] textarea").first();
      if (await name.count()) {
        await h.type(name, "बहस: जग्गा मिचेको मुद्दा", "name", 4);
        await h.click(page.locator("[role=dialog] button").filter({ hasText: /राख्नुहोस्|बनाउनुहोस्|सेभ|थप्नुहोस्/ }).last(), "confirm");
        await h.shot("saved");
      }
    });
    await h.step("page", async () => { await h.go("/cases/research"); await h.shot("research"); h.log.page = await h.dump(); });
  },

  async laws(h) {
    const { page } = h;
    await h.go("/laws");
    await h.shot("acts");
    for (const [p, n] of [["/laws?tab=rules", "rules"], ["/rajpatra", "rajpatra"], ["/court-notices", "notices"]]) await h.step(n, async () => { await h.go(p); await h.shot(n); });
    await h.step("constitution", async () => {
      await h.go("/laws/constitution");
      await h.shot("constitution");
      const q = page.getByPlaceholder("भित्र", { exact: false }).first();
      await h.type(q, "२०", "type", 2);
      await sleep(800);
      await h.shot("suggest", { box: await h.rect(q), hit: await h.rect(page.locator("button", { hasText: "धारा २०" }).first()) });
      await page.keyboard.press("Enter");
      await sleep(2200);
      await h.shot("article-20", { head: await h.rect(page.getByText("धारा २०", { exact: false }).first()) });
      await h.click(page.getByRole("button", { name: /मूल PDF/ }).first(), "pdf");
      await sleep(2500);
      await h.shot("pdf");
    });
  },

  async company(h) {
    const { page } = h;
    await h.go("/company");
    await h.shot("step1");
    await h.step("fill", async () => {
      const box = page.locator("main textarea").first();
      await h.type(box, "नमुना प्रविधि, ललितपुर महानगरपालिका वडा ५, सफ्टवेयर बनाउने र बेच्ने, अधिकृत पूँजी १ करोड, जारी पूँजी ५ लाख, ३ सञ्चालक।", "type", 10);
      await h.click(page.getByRole("button", { name: "विवरणबाट फाराम भर्नुहोस्" }).first(), "fill");
      await h.watch("filling", { every: 2000, quiet: 25000, max: 240000 });
      await page.mouse.wheel(0, 700); await sleep(800); await h.shot("filled-2");
      await page.mouse.wheel(0, 700); await sleep(800); await h.shot("filled-3");
    });
  },

  async tools(h) {
    const { page } = h;
    await h.go("/tools");
    await h.shot("grid");
    const links = await page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href^='/tools/']")].map((a) => a.getAttribute("href")))]);
    h.log.links = links;
    for (const l of links) {
      await h.step(l, async () => {
        await h.go(l);
        await h.shot(l.split("/").pop());
        const inp = firstInput(page);
        if (l.includes("court-fee") && (await inp.count())) { await inp.fill(""); await h.type(inp, "500000", "fee", 3); await sleep(800); await h.shot("fee-result"); }
        if (/typing|nepali/.test(l) && (await inp.count())) { await h.type(inp, "nyaya", "nyaya", 5); await h.shot("nyaya-result"); }
      });
    }
  },
};

if (!flows[flow]) { console.error(`usage: node capture-launch.cjs <${Object.keys(flows).join("|")}> [outRoot]`); process.exit(1); }
run(flows[flow]).catch((e) => { console.error("ERROR", e.message); process.exit(1); });
