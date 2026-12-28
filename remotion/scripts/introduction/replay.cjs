// Replays the real HelloWokil app from recorded API answers and films it frame by frame.
//
// The app's own public JavaScript runs unchanged. Every /api/ answer is one the live app gave
// earlier (rec/*.jsonl, kept outside the repository: it holds account data). Before the page sees an
// answer, the account holder's name and email become a demo name, and records that are not demo
// records are left out. Nothing is written to the live account.
//
//   const { openReplay, Recorder } = require("./replay.cjs");
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const crypto = require("crypto"), fs = require("fs"), path = require("path");

const APP = "https://app.hellowokil.com";
const REC = process.env.HW_REC || path.join(process.cwd(), "rec");
const CACHE = process.env.HW_CACHE || path.join(process.cwd(), "static-cache");
const DEMO = { name: "Demo Advocate", nameNe: "अधिवक्ता नमुना", email: "demo@example.com", firm: "Demo Law Firm" };
const NE = "०१२३४५६७८९";
const isDemoNo = (s) => /०८३-DEMO/.test(s || "");

// what must never be on screen; the private words themselves live beside the recordings
const PRIVATE = fs.existsSync(path.join(REC, "private.json")) ? JSON.parse(fs.readFileSync(path.join(REC, "private.json"))) : { replace: {}, dropCaseIds: [], dropClients: [], dropConversations: "all" };

const clean = (text) => Object.entries(PRIVATE.replace).reduce((t, [a, b]) => t.split(a).join(b), text);
const keepCase = (c) => isDemoNo(c.case_no || c.title || c.case_title) && !(PRIVATE.dropCaseIds || []).includes(c.id) ;

/** Leaves only the demo workspace: other records go, and the totals are counted again from what is left. */
function filterJson(url, j) {
  const p = url.split("?")[0], N = PRIVATE.demoCases || 3;
  if (/\/api\/v1\/cases$/.test(p) && j.items) { const n = j.items.length; j.items = j.items.filter(keepCase); j.total = Math.max(0, j.total - (n - j.items.length)); if (!url.includes("client_id")) j.total = j.items.length; }
  if (/\/cases\/list-counts$/.test(p)) return { views: { all: N, closed: 0, open: N, overdue: 0, week: N }, side: { petitioner: N - 1, respondent: 1 }, client: { linked: N, none: 0 }, years: [{ year: "2083", count: N }] };
  if (/\/cases\/summary$/.test(p)) return { ...j, all: N, supreme: 0, high: 0, district: N, other: 0, counts: { ...j.counts, active: N, open: N, total: N, tracked: N, missing_type: 0 } };
  if (/\/cases\/usage$/.test(p)) j.tracked = N;
  if (/\/cases\/courts$/.test(p) && j.items) j.items = j.items.filter((c) => c.tier === "district").map((c) => ({ ...c, count: N }));
  if (/\/cases\/kinds$/.test(p)) j.items = [];
  if (/\/clients$/.test(p) && j.items) { j.items = j.items.filter((c) => /डेमो|गीता देवी अधिकारी/.test(c.name)); j.total = j.items.length; }
  if (/\/case-events(\/live)?$/.test(p) && j.items) j.items = j.items.filter(keepCase);
  if (/\/case-events\/due$/.test(p)) for (const k in j) if (Array.isArray(j[k])) j[k] = j[k].filter(keepCase);
  if (/\/drafts$/.test(p)) for (const k in j) if (Array.isArray(j[k])) j[k] = j[k].filter((d) => /गीता देवी/.test(JSON.stringify(d)));
  if (/drafting-sessions$/.test(p)) for (const k in j) if (Array.isArray(j[k])) j[k] = [];
  if (/firm-security-policy$/.test(p) && !PRIVATE.keepWatermark) { const walk = (o) => { for (const k in o) { if (k === "watermark_docs") o[k] = false; else if (o[k] && typeof o[k] === "object") walk(o[k]); } }; walk(j); }
  if (/assistant\/conversations$/.test(p)) for (const k in j) { if (Array.isArray(j[k])) j[k] = []; if (k === "total") j[k] = 0; }
  if (/my-documents$|research-files\/documents$/.test(p) && j.items) j.items = [];
  return j;
}

function loadRecordings(names) {
  const byKey = new Map(), byPath = new Map();
  const files = (names || fs.readdirSync(REC).filter((f) => f.endsWith(".jsonl")).map((f) => f.slice(0, -6)));
  const rows = files.flatMap((f) => fs.readFileSync(path.join(REC, f + ".jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
  rows.sort((a, b) => a.t - b.t);
  for (const r of rows) { if (!(r.s >= 200 && r.s < 300) && r.s !== 404) continue; if (r.s === 200 && !r.b64) continue;
    byKey.set(r.m + " " + r.u, r); byPath.set(r.m + " " + r.u.split("?")[0], r); }
  return { byKey, byPath };
}

async function openReplay({ width = 1440, height = 810, scale = 1, clock = "2026-12-23T03:40:00Z", override = {}, files, sidebar = true, stream = {}, before } = {}) {
  const recs = loadRecordings(files);
  const browser = await chromium.launch({ headless: true, args: ["--force-color-profile=srgb", "--font-render-hinting=none", "--hide-scrollbars"] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale: "ne-NP", timezoneId: "Asia/Kathmandu", serviceWorkers: "block" });
  const misses = [];
  await context.addInitScript(({ sidebar, stream }) => {
    localStorage.setItem("token", "replay"); localStorage.setItem("refresh_token", "replay");
    localStorage.setItem("legal-ai-ui-storage", JSON.stringify({ state: { sidebarCollapsed: !sidebar, sidebarHoverOpens: false }, version: 2 }));
    // a recorded streamed answer is handed over in the same pieces, spread over `ms`
    const real = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input.url; const k = Object.keys(stream).find((s) => url.includes(s));
      const res = await real(input, init); if (!k) return res;
      const text = await res.text(); const parts = text.split(/(?<=\n\n)/); const enc = new TextEncoder(); const step = stream[k] / parts.length;
      const body = new ReadableStream({ start(c) { let i = 0; const push = () => { if (i >= parts.length) return c.close(); c.enqueue(enc.encode(parts[i++])); setTimeout(push, step); }; push(); } });
      return new Response(body, { status: res.status, headers: res.headers });
    };
  }, { sidebar, stream });
  if (before) await context.addInitScript(before);
  await context.route("**/*", async (route) => {
    const req = route.request(), url = req.url();
    if (url.startsWith("blob:") || url.startsWith("data:")) return route.continue();
    if (url.includes("/api/")) {
      const u = url.replace(APP, ""), m = req.method();
      const own = Object.entries(override).find(([k]) => { const [km, ku] = k.split(" "); return km === m && (u === ku || u.split("?")[0] === ku || (ku.endsWith("*") && u.startsWith(ku.slice(0, -1)))); });
      if (own) { const v = typeof own[1] === "function" ? own[1](u, req.postData(), recs) : own[1]; return route.fulfill({ status: 200, contentType: "application/json", body: typeof v === "string" ? v : JSON.stringify(v) }); }
      const r = recs.byKey.get(m + " " + u) || recs.byPath.get(m + " " + u.split("?")[0]);
      if (!r) { if (!/activity|notifications/.test(u)) misses.push(m + " " + decodeURIComponent(u).slice(0, 160)); return route.fulfill({ status: 200, contentType: "application/json", body: "{}" }); }
      let body = Buffer.from(r.b64 || "", "base64");
      if (/json|event-stream|text/.test(r.ct || "")) { let t = clean(body.toString("utf8")); if (/json/.test(r.ct)) { try { t = JSON.stringify(filterJson(u, JSON.parse(t))); } catch { } } body = t; }
      return route.fulfill({ status: r.s, contentType: r.ct || "application/json", body });
    }
    if (!url.startsWith(APP)) return route.abort();
    const isPage = req.resourceType() === "document"; const key = isPage ? "index" : crypto.createHash("md5").update(url).digest("hex"); const f = path.join(CACHE, key);
    if (fs.existsSync(f + ".json")) { const h = JSON.parse(fs.readFileSync(f + ".json")); return route.fulfill({ status: h.s, contentType: h.ct, body: fs.readFileSync(f) }); }
    try { const res = await route.fetch(); const b = await res.body(); if (res.ok()) { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, b); fs.writeFileSync(f + ".json", JSON.stringify({ s: res.status(), ct: res.headers()["content-type"], url })); } return route.fulfill({ status: res.status(), contentType: res.headers()["content-type"], body: b }); } catch { return route.abort(); }
  });
  const page = await context.newPage();
  await page.clock.install({ time: new Date(clock) });
  const go = async (p) => { await page.goto(APP + p, { waitUntil: "networkidle", timeout: 40000 }).catch(() => { }); await page.waitForTimeout(500); await page.evaluate(() => document.fonts.ready.then(() => 1)); };
  return { browser, context, page, go, misses, recs, APP };
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Films the page one frame at a time: JS timers, CSS animations, mouse, typing and scroll all move by exactly 1/fps. */
class Recorder {
  constructor(page, out, { fps = 30, width = 1440, height = 810, quality = 94, scale = 1, dry = false } = {}) { Object.assign(this, { page, out, fps, width, height, quality, scale, dry }); this.n = 0; this.ms = 0; this.track = []; this.marks = {}; this.clicks = []; this.x = width * 0.62; this.y = height * 0.7; }
  async start() {
    this.cdp = await this.page.context().newCDPSession(this.page);
    await this.page.clock.pauseAt(await this.page.evaluate(() => Date.now() + 50)); await this.page.mouse.move(this.x, this.y);
    await this.page.addStyleTag({ content: "*{caret-color:auto} html{scroll-behavior:auto!important} *{scroll-behavior:auto!important}" });
    if (!this.dry) { this.ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(this.fps), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-g", "15", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", this.out], { stdio: ["pipe", "inherit", "inherit"] }); }
  }
  async frame(k = 1) {
    for (let i = 0; i < k; i++) {
      const next = Math.round((this.n + 1) * 1000 / this.fps), dt = next - this.ms; this.ms = next;
      await this.page.clock.runFor(dt);
      await this.page.evaluate((dt) => { for (const a of document.getAnimations()) { try { const end = a.effect.getComputedTiming().endTime; if (a.playState === "running") a.pause(); if (a.playState === "paused") { const t = (Number(a.currentTime) || 0) + dt; if (t >= end) a.finish(); else a.currentTime = t; } } catch { } } }, dt);
      if (!this.dry) { const y = await this.page.evaluate(() => scrollY) /* the clip is measured from the top of the page, not of the window */; const { data } = await this.cdp.send("Page.captureScreenshot", { format: "jpeg", quality: this.quality, optimizeForSpeed: true, clip: { x: 0, y, width: this.width, height: this.height, scale: this.scale } }); if (!this.ff.stdin.write(Buffer.from(data, "base64"))) await new Promise((r) => this.ff.stdin.once("drain", r)); }
      this.track.push([+this.x.toFixed(1), +this.y.toFixed(1)]); this.n++;
    }
  }
  /** hold until `sec` of this recording, so clicks land on the narrated word */
  until(sec) { const k = Math.round(sec * this.fps) - this.n; if (k < 0) console.warn(this.out.split("/").pop(), "late by", (-k / this.fps).toFixed(2), "s at", sec); return k > 0 ? this.frame(k) : undefined; }
  hold(sec) { return this.frame(Math.max(1, Math.round(sec * this.fps))); }
  async mark(name) { this.marks[name] = this.n; if (this.dry) await this.page.screenshot({ path: this.out.replace(/\.mp4$/, `-${String(this.n).padStart(4, "0")}-${name}.png`), animations: "allow" }).catch(() => { }); }
  /** eased scroll of the whole page */
  async scrollPage(y1, sec) { const n = Math.round(sec * this.fps), y0 = await this.page.evaluate(() => scrollY); for (let i = 1; i <= n; i++) { await this.page.evaluate((y) => scrollTo(0, y), y0 + (y1 - y0) * easeInOut(i / n)); await this.frame(); } }
  async box(loc) { const h = typeof loc === "string" ? this.page.locator(loc).first() : loc; return h.boundingBox(); }
  /** remember where something is on screen (CSS px) for zooms, spotlights and highlights */
  async rect(name, loc) { const b = await this.box(loc); this.rects = this.rects || {}; if (b) this.rects[name] = { f: this.n, x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; return b; }
  /** where a sentence sits on screen, one box per line, for the marker */
  async lines(name, text, root = "body") { const L = await this.page.evaluate(([text, root]) => { const norm = (t) => t.replace(/\s+/g, " "); const w = document.createTreeWalker(document.querySelector(root), NodeFilter.SHOW_TEXT), nodes = []; let all = ""; const map = []; while (w.nextNode()) { const n = w.currentNode; if (!n.parentElement || !n.parentElement.getClientRects().length) continue; for (let i = 0; i < n.data.length; i++) { const c = /\s/.test(n.data[i]) ? " " : n.data[i]; if (c === " " && all.endsWith(" ")) continue; all += c; map.push([n, i]); } } const k = all.indexOf(norm(text)); if (k < 0) return null; const r = document.createRange(); r.setStart(...map[k]); const e = map[k + norm(text).length - 1]; r.setEnd(e[0], e[1] + 1); const out = []; for (const b of r.getClientRects()) { if (b.width < 2) continue; const l = out.find((o) => Math.abs(o.y + o.h / 2 - (b.top + b.height / 2)) < 8); if (l) { const x2 = Math.max(l.x + l.w, b.right); l.x = Math.min(l.x, b.left); l.w = x2 - l.x; const y2 = Math.max(l.y + l.h, b.bottom); l.y = Math.min(l.y, b.top); l.h = y2 - l.y; } else out.push({ x: b.left, y: b.top, w: b.width, h: b.height }); } return out; }, [text, root]); if (!L) { console.warn("no text for", name); return; } this.texts = this.texts || {}; this.texts[name] = { f: this.n, lines: L.map((l) => ({ x: +l.x.toFixed(1), y: +l.y.toFixed(1), w: +l.w.toFixed(1), h: +l.h.toFixed(1) })) }; }
  /** wait (off camera) until something is on the page */
  async ready(loc, ms = 9000) { for (let i = 0; i < ms / 100; i++) { if (await loc.count() && await loc.first().isVisible()) return; await this.page.clock.runFor(60); await new Promise((r) => setTimeout(r, 40)); } throw new Error("never appeared: " + loc); }
  /** let the app run off camera for `ms` of its own time */
  async skip(ms, step = 100) { for (let i = 0; i < ms / step; i++) { await this.page.clock.runFor(step); await new Promise((r) => setTimeout(r, 12)); } }
  async moveTo(loc, sec = 0.6, [ox, oy] = [0.5, 0.5]) {
    const b = Array.isArray(loc) ? { x: loc[0], y: loc[1], width: 0, height: 0 } : await this.box(loc); if (!b) throw new Error("no box for " + loc);
    const x0 = this.x, y0 = this.y, x1 = b.x + b.width * ox, y1 = b.y + b.height * oy, n = Math.max(2, Math.round(sec * this.fps)); const bend = Math.min(40, Math.hypot(x1 - x0, y1 - y0) * 0.08);
    for (let i = 1; i <= n; i++) { const t = easeInOut(i / n), s = Math.sin(Math.PI * t) * bend; this.x = x0 + (x1 - x0) * t + s * 0.4; this.y = y0 + (y1 - y0) * t - s; await this.page.mouse.move(this.x, this.y); await this.frame(); }
  }
  async click(loc, sec = 0.6, at) { await this.moveTo(loc, sec, at); this.clicks.push(this.n); await this.page.mouse.down(); await this.frame(2); await this.page.mouse.up(); await this.settle(); await this.frame(); }
  /** let the recorded answers arrive without letting time pass on screen */
  async settle(ms = 260) { await new Promise((r) => setTimeout(r, ms)); await this.page.evaluate(() => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(1); c.port2.postMessage(1); })); }
  async type(text, cps = 22) { const seg = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(text)].map((s) => s.segment); let acc = 0; for (const g of seg) { await this.page.keyboard.insertText(g); acc += this.fps / cps; while (acc >= 1) { await this.frame(); acc -= 1; } } }
  /** eased scroll of the element that really scrolls */
  async scroll(sel, dy, sec) { const n = Math.round(sec * this.fps); const y0 = await this.page.evaluate((s) => { const e = document.querySelector(s); return e.scrollTop; }, sel); for (let i = 1; i <= n; i++) { await this.page.evaluate(([s, y]) => { document.querySelector(s).scrollTop = y; }, [sel, y0 + dy * easeInOut(i / n)]); await this.frame(); } }
  async end() { const meta = { fps: this.fps, frames: this.n, width: this.width, height: this.height, clicks: this.clicks, marks: this.marks, rects: this.rects || {}, texts: this.texts || {}, cursor: this.track }; if (this.ff) { this.ff.stdin.end(); await new Promise((r) => this.ff.on("close", r)); } fs.writeFileSync(this.out.replace(/\.mp4$/, ".json"), JSON.stringify(meta)); return meta; }
}
module.exports = { openReplay, Recorder, DEMO, APP };
