// Signed-in HelloWokil app (app.hellowokil.com) for real dashboard captures.
//
// The demo account's login token is a network secret on the HelloWokil-AI-Studio cloud
// environment. The network proxy writes it into the Authorization header of every request
// to app.hellowokil.com. The page only holds the placeholder "proxy-injected", so no secret
// is in code, logs or footage.
//
//   node remotion/scripts/hellowokil-app.cjs check              -> prints the /auth/me status (200 = signed in)
//   node remotion/scripts/hellowokil-app.cjs shot /laws out.png -> phone-size screenshot of a page
//
// In your own capture script:  const { openApp } = require("./hellowokil-app.cjs");
// Never click "logout": it may cancel the saved token.
const { chromium } = require("playwright");

const APP = "https://app.hellowokil.com";

async function openApp(contextOptions = {}) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    ...contextOptions,
  });
  await context.addInitScript(() => {
    if (location.host === "app.hellowokil.com" && !localStorage.getItem("token")) {
      localStorage.setItem("token", "proxy-injected");
      localStorage.setItem("refresh_token", "proxy-injected");
    }
  });
  // The app's document watermark (.fsg-watermark-stamp) reads "name · email · date". The owner asked
  // to keep the email out of footage: drop the part with "@" every time the app writes the stamp.
  await context.addInitScript(() => {
    const strip = () =>
      document.querySelectorAll(".fsg-watermark-stamp").forEach((s) => {
        const t = s.textContent || "";
        const n = t.split(" · ").filter((p) => !p.includes("@")).join(" · ");
        if (n !== t) s.textContent = n;
      });
    new MutationObserver(strip).observe(document, { childList: true, subtree: true, characterData: true });
  });
  const page = await context.newPage();
  return { browser, context, page };
}

async function main() {
  const [cmd, path = "/", out = "shot.png"] = process.argv.slice(2);
  if (cmd === "check") {
    // Same path as a capture: the browser asks the API, the proxy adds the token.
    const { browser, page } = await openApp();
    try {
      await page.goto(`${APP}/login`, { waitUntil: "domcontentloaded", timeout: 60000 });
      const status = await page.evaluate(async () => (await fetch("/api/v1/auth/me", { headers: { Authorization: "Bearer proxy-injected" } })).status);
      console.log(`auth/me: ${status}${status === 401 ? " (token expired: ask the owner for a fresh one, CLAUDE.md section 5)" : ""}`);
    } finally {
      await browser.close();
    }
    return;
  }
  if (cmd === "shot") {
    const { browser, page } = await openApp();
    try {
      await page.goto(APP + path, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForFunction(() => !document.body.innerText.includes("खुल्दैछ"), null, { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(1500);
      await page.screenshot({ path: out });
      console.log(`${page.url()} -> ${out}`);
    } finally {
      await browser.close();
    }
    return;
  }
  console.log("usage: check | shot <path> <out.png>");
}

module.exports = { openApp, APP };
if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
