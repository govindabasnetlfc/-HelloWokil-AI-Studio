// Reads what every HelloWokil page offers (text, buttons, tabs, menus), for writing the tutorial script.
// Saves page text and a full-page 1x screenshot per page into <outDir> (keep it outside the repo: it can hold names).
//   node remotion/scripts/tutorial/explore.cjs <outDir> [pages|deep]
// Login through hellowokil-app.cjs (the proxy adds the token). Never clicks logout, never saves, sends or deletes.
const fs = require("fs");
const path = require("path");
const { openApp, APP } = require("../hellowokil-app.cjs");

const [outDir, mode = "pages"] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PAGES = ["/", "/assistant", "/najir", "/bulletins", "/foreign-najir", "/laws", "/laws/constitution", "/rajpatra", "/court-notices",
  "/drafts", "/drafts/create", "/templates", "/cases/all", "/cases/calendar", "/cases/documents", "/cases/research", "/cases/clients",
  "/notes", "/company", "/tools", "/tools/court-fee", "/tools/interest", "/tools/land-area", "/tools/deadlines", "/tools/date",
  "/tools/checklist", "/scan", "/typing", "/dictionary", "/settings"];

async function read(page) {
  return page.evaluate(() => {
    const m = document.querySelector("main") || document.body;
    const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const label = (b) => (b.innerText || b.getAttribute("aria-label") || b.getAttribute("title") || "").trim().replace(/\s+/g, " ").slice(0, 60);
    return {
      url: location.pathname + location.hash,
      text: m.innerText.slice(0, 6000),
      buttons: [...new Set([...document.querySelectorAll("button,[role=tab],[role=menuitem],a[href],[role=button]")].filter(vis).map(label).filter(Boolean))].slice(0, 150),
      inputs: [...document.querySelectorAll("input,textarea,select,[contenteditable=true]")].filter(vis).map((e) => e.placeholder || e.getAttribute("aria-label") || e.name || e.tagName),
      dialogs: [...document.querySelectorAll("[role=dialog],[role=menu],[role=listbox]")].filter(vis).map((d) => d.innerText.slice(0, 1500)),
    };
  });
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const { browser, context, page } = await openApp({ viewport: { width: 1600, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
  const out = {};
  const settle = async () => {
    await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
    await page.waitForFunction(() => !/खुल्दैछ|लोड हुँदैछ|Loading…/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await sleep(1000);
  };
  const go = async (p) => { await page.goto(APP + p, { waitUntil: "domcontentloaded", timeout: 60000 }); await page.mouse.move(1000, 500); await settle(); if (page.url().includes("/login")) throw new Error("not signed in"); };
  const save = async (key) => {
    out[key] = await read(page);
    await page.screenshot({ path: path.join(outDir, key.replace(/[^\w.-]+/g, "_") + ".png"), fullPage: true }).catch(() => {});
    console.log(key, out[key].url, out[key].buttons.length, "buttons");
  };
  // Clicks a visible control by its text and records what opens; Escape closes it again.
  const peek = async (key, text, { exact = false, close = true } = {}) => {
    try {
      const loc = page.getByRole("button", { name: text, exact }).or(page.getByRole("tab", { name: text, exact })).or(page.getByText(text, { exact })).first();
      await loc.click({ timeout: 6000 });
      await sleep(1500);
      await save(key);
      if (close) { await page.keyboard.press("Escape"); await sleep(500); }
    } catch (e) { out[key] = { error: e.message.split("\n")[0] }; console.log(key, "ERROR", out[key].error); }
  };
  try {
   try {
    if (mode === "pages") {
      for (const p of PAGES) { try { await go(p); await save("page" + p); } catch (e) { out["page" + p] = { error: e.message.split("\n")[0] }; } }
    } else {
      // Najir: search, sort menu, the "…" menu of a result, filter panel, then the full reader.
      await go("/najir");
      const box = page.getByPlaceholder(/विषय, कानूनी सिद्धान्त/).first();
      await box.fill("jagga khichola"); await page.keyboard.press("Enter"); await settle(); await sleep(2000);
      await save("najir-results");
      await peek("najir-sort", "सबैभन्दा मिल्दो पहिले");
      await peek("najir-more", "थप काम");
      await peek("najir-chip", "हदम्याद", { exact: true, close: false }); await settle(); await save("najir-chip-results");
      await page.getByPlaceholder(/विषय, कानूनी सिद्धान्त/).first().fill("jagga khichola"); await page.keyboard.press("Enter"); await settle();
      await peek("najir-filter", "फिल्टर");
      await peek("najir-full", "पूरा फैसला खोल्नुहोस्", { close: false });
      await settle(); await save("najir-reader");
      await peek("najir-reader-order", "फैसलाको क्रम", { close: false });
      // Laws: act page extras.
      await go("/laws"); await page.getByPlaceholder(/ऐनको नाम र दफा/).first().fill("अपराध २००"); await sleep(2500); await page.keyboard.press("Enter"); await settle(); await sleep(1500);
      await save("laws-act");
      await peek("laws-najir-def", "नजिर · परिभाषा");
      await peek("laws-more", "थप");
      // Notes: the "…" menu of an open note (pin and others).
      await go("/notes"); await save("notes-list");
      await go("/foreign-najir"); await peek("foreign-network", "नजिर सञ्जाल", { close: false }); await settle(); await save("foreign-network-view");
      await go("/templates"); await peek("templates-firm", "फर्मका ढाँचा", { close: false });
      await go("/drafts"); await peek("drafts-more", "थप विकल्प");
      // Cases: a demo case page and its menus.
      await go("/cases/all"); await save("cases-all");
      await peek("cases-add", "मुद्दा थप्नुहोस्");
      await peek("cases-bulk", "धेरै एकैचोटि");
      await go("/cases/calendar"); await save("cases-calendar");
      // Home: update dialog.
      await go("/"); await peek("home-update", "अपडेट");
      await peek("home-list", "आजको पेशी सूची", { close: false }); await settle(); await save("home-cause-list");
      // Niti AI: a past answer's sources are in the conversation list; open the first one read-only.
      await go("/assistant"); await save("niti-home");
    }
   } catch (e) { console.log("STOPPED:", e.message.split("\n")[0]); }
  } finally {
    fs.writeFileSync(path.join(outDir, `${mode}.json`), JSON.stringify(out, null, 1));
    await context.close(); await browser.close();
  }
})();
