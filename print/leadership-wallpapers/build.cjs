// HelloWokil leadership iPhone wallpapers v4 (CEO, CTO, COO).
// Writes one HTML page per wallpaper next to this file, then screenshots each at 1290×2796
// (iPhone Pro Max size; iOS scales it for smaller phones) into exports/leadership-wallpapers/.
// Also writes a lock-screen preview sheet with a sample clock (preview only, not a wallpaper).
// Run: node print/leadership-wallpapers/build.cjs
//
// One idea per role, all around the transparent official logo:
//   CEO  AI ride: an adventure bike drawn by AI nodes on a trail, wireframe Himalaya behind (owner's idea).
//   CTO  AI core: the logo on a big glass chip, circuits and data pulses running out to the edges.
//   COO  Orbit: every HelloWokil feature (real menu names) runs on orbits around the logo.
// The name sits on a frosted glass plate: metallic first name with a red full stop, spaced surname,
// the role in a red pill and the slogan below.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname;
const ROOT = path.resolve(DIR, "../..");
const OUT = path.join(ROOT, "exports/leadership-wallpapers");
const W = 1290;
const H = 2796;
const RED = "#E3101E";

const rel = (p) => path.relative(DIR, path.join(ROOT, p)).split(path.sep).join("/");
const LOGO = rel("remotion/public/brand/hello-wokil-logo.png");
const FONTS = rel("remotion/public/fonts");

const PEOPLE = [
  { key: "ceo", first: "Pritam", last: "Thakulla Chhetri", role: "CEO", roleLong: "Chief Executive Officer" },
  { key: "cto", first: "Ayush", last: "Khadka", role: "CTO", roleLong: "Chief Technology Officer" },
  { key: "coo", first: "Govinda", last: "Basnet", role: "COO", roleLong: "Chief Operating Officer" },
];

// small seeded random, so every build looks the same
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (v) => v.toFixed(1);

const css = `
@font-face{font-family:Mukta;font-weight:500;src:url(${FONTS}/mukta-devanagari-500-normal.woff2) format('woff2');unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF;}
@font-face{font-family:Mukta;font-weight:700;src:url(${FONTS}/mukta-devanagari-700-normal.woff2) format('woff2');unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF;}
@font-face{font-family:Mukta;font-weight:800;src:url(${FONTS}/mukta-devanagari-800-normal.woff2) format('woff2');unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF;}
@font-face{font-family:Manrope;font-weight:600;src:url(${FONTS}/manrope-latin-600-normal.woff2) format('woff2');}
@font-face{font-family:Manrope;font-weight:800;src:url(${FONTS}/manrope-latin-800-normal.woff2) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000A22}
.abs{position:absolute}
.base{position:absolute;inset:0}
.vignette{position:absolute;inset:0;background:radial-gradient(1500px 2500px at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)}
.grain{position:absolute;inset:0;opacity:.06;mix-blend-mode:overlay}
.halo{position:absolute;border-radius:50%;background:radial-gradient(closest-side, rgba(46,98,217,.62), rgba(46,98,217,.18) 55%, rgba(46,98,217,0))}
.logo{position:absolute;display:block;filter:drop-shadow(0 0 2.5px rgba(255,255,255,.95)) drop-shadow(0 0 30px rgba(150,185,255,.5)) drop-shadow(0 34px 50px rgba(0,0,0,.65))}
.sheen{position:absolute;-webkit-mask-size:100% 100%;mask-size:100% 100%;background:linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.55) 44%, rgba(255,255,255,0) 56%);mix-blend-mode:screen}

.plate{position:absolute;left:60px;right:60px;top:1790px;border-radius:70px;padding:54px 40px 52px;text-align:center;color:#fff;overflow:hidden;
  background:linear-gradient(165deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,.05) 45%, rgba(255,255,255,.09) 100%);
  border:2px solid rgba(255,255,255,.24);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.45), inset 0 -2px 0 rgba(255,255,255,.06), 0 50px 110px rgba(0,0,0,.5);
  backdrop-filter:blur(34px) saturate(150%);-webkit-backdrop-filter:blur(34px) saturate(150%)}
.plate::before{content:'';position:absolute;left:-20%;top:-60%;width:70%;height:180%;transform:rotate(18deg);
  background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.10), rgba(255,255,255,0))}
.kicker{position:relative;display:flex;align-items:center;justify-content:center;gap:24px;font-family:Manrope;font-weight:800;font-size:32px;letter-spacing:9px;color:#FF5560;padding-left:9px}
.kicker::before,.kicker::after{content:'';width:76px;height:3px;border-radius:2px;background:linear-gradient(90deg, rgba(255,85,96,0), #FF5560)}
.kicker::after{transform:scaleX(-1)}
.first{position:relative;font-family:'Inter Display';font-weight:900;font-size:206px;letter-spacing:-8px;line-height:.95;margin-top:26px;
  background:linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 46%, #C4D2F7 72%, #8EA5E6 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 10px 34px rgba(110,150,255,.38))}
.first i{font-style:normal;-webkit-text-fill-color:${RED};filter:drop-shadow(0 0 22px rgba(227,16,30,.8))}
.last{position:relative;font-family:'Inter Display';font-weight:300;font-size:60px;letter-spacing:19px;padding-left:19px;margin-top:24px;color:rgba(255,255,255,.9);text-transform:uppercase;line-height:1.1}
.badge{position:relative;display:inline-flex;align-items:center;gap:26px;margin-top:44px;padding:12px 38px 12px 12px;border-radius:999px;background:rgba(0,8,34,.5);border:2px solid rgba(255,255,255,.14)}
.pill{background:linear-gradient(180deg,#FF2A36,${RED} 55%,#B80A15);color:#fff;font-family:Manrope;font-weight:800;font-size:40px;letter-spacing:7px;padding:12px 26px 12px 33px;border-radius:999px;box-shadow:0 0 60px rgba(227,16,30,.6), inset 0 2px 0 rgba(255,255,255,.4)}
.site{font-family:Manrope;font-weight:600;font-size:34px;letter-spacing:3px;color:rgba(255,255,255,.82)}
.slogan{position:absolute;left:0;right:0;top:2408px;text-align:center;font-family:Mukta;font-weight:700;font-size:50px;color:rgba(255,255,255,.92);text-shadow:0 4px 24px rgba(0,0,0,.6)}
.slogan span{color:#FF3D49}
`;

const grain = `<svg class="grain" width="${W}" height="${H}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;

function logo(top, width, cx = W / 2) {
  const h = (width * 798) / 1320, left = cx - width / 2;
  return `<div class="halo" style="left:${cx - width * 0.75}px;top:${top + h / 2 - width * 0.55}px;width:${width * 1.5}px;height:${width * 1.1}px"></div>
  <img class="logo" src="${LOGO}" style="left:${left}px;top:${top}px;width:${width}px"/>
  <div class="sheen" style="left:${left}px;top:${top}px;width:${width}px;height:${h}px;-webkit-mask-image:url(${LOGO});mask-image:url(${LOGO})"></div>`;
}

function plate(p) {
  return `<div class="plate">
    <div class="kicker">${p.roleLong.toUpperCase()}</div>
    <div class="first">${p.first}<i>.</i></div>
    <div class="last">${p.last}</div>
    <div class="badge"><span class="pill">${p.role}</span><span class="site">hellowokil.com</span></div>
  </div>
  <div class="slogan">नजिरदेखि मस्यौदासम्म, <span>एकै ठाउँमा।</span></div>`;
}

function stars(seed, n, y0, y1, maxR = 3) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), rad = 0.8 + r() * (maxR - 0.8), o = 0.15 + r() * 0.6;
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"/>`;
  }
  return s;
}

// ---------- CEO: AI ride (an adventure bike drawn by AI nodes, on a trail under wireframe Himalaya) ----------
// A generic dual-sport bike in the spirit of the owner's request ("Xpulse bike"); no maker's name or logo.
function ceo(p) {
  const r = rng(61);
  const s = 1.12, ox = 44, oy = 1762 - s * 628;
  const T = ([x, y]) => [ox + s * x, oy + s * y];
  const RW = [205, 488], FW = [815, 478];
  // the bike as polylines in model units (side view, facing right)
  const closed = {
    crank: [[450, 360], [505, 340], [585, 345], [615, 380], [610, 440], [570, 470], [480, 470], [445, 430]],
    cyl: [[560, 345], [598, 290], [652, 302], [628, 372]],
    skid: [[470, 478], [615, 478], [642, 448], [628, 474]],
    tank: [[500, 262], [545, 205], [620, 180], [690, 195], [706, 236], [640, 270], [560, 285]],
    shroud: [[600, 252], [692, 240], [676, 322], [612, 302]],
    seat: [[320, 262], [560, 226], [588, 232], [562, 268], [330, 288]],
    tail: [[330, 262], [118, 230], [112, 247], [150, 262], [330, 292]],
    muffler: [[212, 292], [346, 318], [336, 356], [202, 328]],
    cowl: [[736, 176], [792, 160], [804, 196], [792, 246], [750, 252]],
    screen: [[744, 176], [784, 126], [802, 138], [794, 190]],
    fender: [[742, 256], [884, 270], [874, 288], [758, 282]],
  };
  const open = {
    spine: [[705, 215], [620, 236], [530, 262], [452, 296], [450, 410]],
    down: [[720, 250], [690, 316], [655, 380], [622, 470], [540, 484], [480, 482], [450, 410]],
    sub1: [[452, 296], [300, 270], [150, 252]],
    sub2: [[452, 360], [330, 312], [232, 276]],
    armTop: [[205, 478], [450, 398]], armBot: [[205, 498], [450, 422]],
    chainTop: [[205, 450], [455, 405]], chainBot: [[205, 526], [455, 436]],
    shock: [[330, 440], [425, 300]],
    exhaust: [[640, 345], [668, 392], [652, 452], [600, 492], [470, 494], [400, 470], [355, 400], [300, 335]],
    forkA: [[694, 170], [809, 478]], forkB: [[708, 166], [823, 474]],
    slider: [[760, 330], [818, 478]],
    clampT: [[688, 172], [730, 160]], clampB: [[704, 226], [744, 214]],
    bar: [[694, 168], [690, 140], [640, 128], [724, 118]],
    mirror: [[662, 132], [650, 84]],
    hanger: [[150, 262], [112, 322]],
    peg: [[455, 452], [500, 452]],
  };
  const key = [[765, 214], RW, FW, [124, 240], [612, 300], [622, 188], [638, 128], [500, 452]];

  // sample nodes along every line
  const bikeNodes = [];
  const sampleLine = (pts, closedPath) => {
    const q = closedPath ? [...pts, pts[0]] : pts;
    for (let i = 0; i < q.length - 1; i++) {
      const [x0, y0] = q[i], [x1, y1] = q[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 58));
      for (let k = 0; k < n; k++) bikeNodes.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
    }
    if (!closedPath) bikeNodes.push(q[q.length - 1]);
  };
  Object.values(closed).forEach((pts) => sampleLine(pts, true));
  Object.values(open).forEach((pts) => sampleLine(pts, false));
  const ring = (c, rad, n, off = 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2 + off; return [c[0] + rad * Math.cos(t), c[1] + rad * Math.sin(t)]; });
  for (const [c, tr, rr] of [[RW, 140, 108], [FW, 150, 118]]) { bikeNodes.push(...ring(c, tr, 18), ...ring(c, rr, 12, 0.1)); }

  const pl = (pts, z) => (z ? "M" : "M") + pts.map((q) => T(q).map(f1).join(",")).join(" L") + (z ? " Z" : "");
  const bodyPaths = Object.values(closed).map((q) => pl(q, true)).join(" ") + " " + Object.values(open).map((q) => pl(q, false)).join(" ");
  const circ = (c, rad) => { const [x, y] = T(c); return `M${f1(x - rad * s)},${f1(y)} a${f1(rad * s)},${f1(rad * s)} 0 1,0 ${f1(2 * rad * s)},0 a${f1(rad * s)},${f1(rad * s)} 0 1,0 ${f1(-2 * rad * s)},0`; };
  let wheels = "";
  for (const [c, tr, rr] of [[RW, 140, 108], [FW, 150, 118]]) {
    wheels += circ(c, tr) + " " + circ(c, tr - 26) + " " + circ(c, rr) + " " + circ(c, 22) + " " + circ(c, c === FW ? 52 : 40) + " ";
    for (let i = 0; i < 18; i++) {
      const t = (i / 18) * Math.PI * 2, t2 = t + (i % 2 ? 0.22 : -0.22);
      const a = T([c[0] + 20 * Math.cos(t), c[1] + 20 * Math.sin(t)]), b = T([c[0] + rr * Math.cos(t2), c[1] + rr * Math.sin(t2)]);
      wheels += `M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])} `;
    }
  }
  // knobbly tyre blocks
  let knobs = "";
  for (const [c, tr] of [[RW, 140], [FW, 150]]) {
    for (let i = 0; i < 34; i++) {
      const t = (i / 34) * Math.PI * 2, [x, y] = T([c[0] + (tr - 4) * Math.cos(t), c[1] + (tr - 4) * Math.sin(t)]);
      knobs += `<rect x="${f1(x - 6)}" y="${f1(y - 5)}" width="12" height="10" rx="2" transform="rotate(${f1((t * 180) / Math.PI)} ${f1(x)} ${f1(y)})"/>`;
    }
  }
  const fills = ["tank", "shroud", "seat", "tail", "cowl", "fender", "muffler", "crank", "cyl", "screen"].map((k) => `<path d="${pl(closed[k], true)}" fill="url(#glass)"/>`).join("");
  // the AI mesh around the bike
  const mesh = [];
  for (let i = 0; i < 120; i++) mesh.push([60 + r() * 940, 60 + r() * 600, r()]);
  let links = "";
  const all = bikeNodes;
  for (const [x, y] of mesh) {
    const near = all.map(([a, b]) => [Math.hypot(a - x, b - y), a, b]).filter((d) => d[0] < 150).sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [d, a, b] of near) { const [X, Y] = T([x, y]), [A, B] = T([a, b]); links += `<line x1="${f1(X)}" y1="${f1(Y)}" x2="${f1(A)}" y2="${f1(B)}" stroke="#8FB0FF" stroke-opacity="${(0.3 * (1 - d / 150)).toFixed(3)}" stroke-width="1.8"/>`; }
  }
  const meshDots = mesh.map(([x, y, q]) => { const [X, Y] = T([x, y]); return `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${(2 + q * 2.6).toFixed(1)}" fill="#BFD0FF" opacity="${(0.15 + q * 0.35).toFixed(2)}"/>`; }).join("");
  const nodeDots = bikeNodes.map((q) => { const [X, Y] = T(q); return `<circle cx="${f1(X)}" cy="${f1(Y)}" r="3.8" fill="#fff"/>`; }).join("");
  const keyDots = key.map((q) => { const [X, Y] = T(q); return `<circle cx="${f1(X)}" cy="${f1(Y)}" r="28" fill="${RED}" opacity=".35" filter="url(#kg)"/><circle cx="${f1(X)}" cy="${f1(Y)}" r="12" fill="#000C2C" stroke="#FF3341" stroke-width="5.5"/>`; }).join("");
  // headlight beam ahead, tail light glow, dust and speed streaks behind
  const [hx, hy] = T([765, 214]), [tx, ty] = T([124, 240]);
  let dust = "";
  for (let i = 0; i < 70; i++) {
    const x = ox + s * (30 + r() * 220) - r() * 60, y = 1762 - Math.pow(r(), 1.6) * 210;
    dust += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(1.5 + r() * 4).toFixed(1)}" fill="${r() > 0.85 ? "#FF4A55" : "#DCE6FF"}" opacity="${(0.15 + r() * 0.5).toFixed(2)}"/>`;
  }
  let streaks = "";
  for (let i = 0; i < 16; i++) {
    const y = 1230 + r() * 500, x1 = -20, x2 = 60 + r() * 260;
    streaks += `<line x1="${x1}" y1="${f1(y)}" x2="${f1(x2)}" y2="${f1(y)}" stroke="url(#sk)" stroke-width="${(2 + r() * 3).toFixed(1)}" stroke-linecap="round"/>`;
  }
  // low-poly wireframe Himalaya behind
  const ridgePts = [], baseY = 1500;
  for (let x = -40, i = 0; x <= W + 40; x += 92, i++) ridgePts.push([x + (r() - 0.5) * 30, baseY - 120 - r() * 260 - (i % 3 === 1 ? 120 : 0)]);
  const lowPts = ridgePts.map(([x]) => [x + 46 + (r() - 0.5) * 30, baseY + 60 + r() * 60]);
  let tri = "";
  for (let i = 0; i < ridgePts.length - 1; i++) {
    const a = ridgePts[i], b = ridgePts[i + 1], c = lowPts[i];
    tri += `M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])} L${f1(c[0])},${f1(c[1])} Z `;
    if (i < lowPts.length - 1) { const d = lowPts[i + 1]; tri += `M${f1(b[0])},${f1(b[1])} L${f1(d[0])},${f1(d[1])} L${f1(c[0])},${f1(c[1])} Z `; }
  }
  const mDots = [...ridgePts, ...lowPts].map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="#BFD0FF" opacity=".35"/>`).join("");
  // the trail
  let trail = "M-20,1764";
  for (let x = 0; x <= W + 20; x += 40) trail += ` L${x},${f1(1764 + Math.sin(x / 55) * 3 + (r() - 0.5) * 4)}`;
  return `
  <div class="base" style="background:
    radial-gradient(1100px 700px at 50% 1450px, rgba(40,90,220,.45) 0%, rgba(40,90,220,0) 66%),
    radial-gradient(600px 400px at 85% 1500px, rgba(255,255,255,.08) 0%, rgba(255,255,255,0) 70%),
    linear-gradient(180deg,#00030C 0%, #000A26 38%, #001244 58%, #000820 100%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <filter id="bg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="kg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="hb" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DB8FF" stop-opacity=".26"/><stop offset="1" stop-color="#2E62D9" stop-opacity=".06"/></linearGradient>
      <linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9C0FF"/></linearGradient>
      <linearGradient id="sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9DB8FF" stop-opacity="0"/><stop offset="1" stop-color="#DCE6FF" stop-opacity=".55"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="trl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF3341" stop-opacity="0"/><stop offset=".35" stop-color="#FF3341" stop-opacity=".9"/><stop offset=".7" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
      <linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="mm"><rect x="0" y="880" width="${W}" height="780" fill="url(#mf2)"/></mask>
      <linearGradient id="mf2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".9"/><stop offset=".75" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    ${stars(5, 110, 0, 1000, 2.4)}
    <g mask="url(#mm)"><path d="${tri}" fill="rgba(46,98,217,.08)" stroke="#9DB8FF" stroke-opacity=".2" stroke-width="2" stroke-linejoin="round"/>${mDots}</g>
    <polygon points="${f1(hx + 20)},${f1(hy - 30)} ${W + 40},${f1(hy - 190)} ${W + 40},${f1(hy + 240)} ${f1(hx + 20)},${f1(hy + 30)}" fill="url(#beam)" filter="url(#hb)"/>
    ${streaks}
    ${links}${meshDots}
    <path d="${trail}" stroke="${RED}" stroke-width="18" stroke-opacity=".35" fill="none" filter="url(#bg)"/>
    <path d="${trail}" stroke="url(#trl)" stroke-width="5" fill="none"/>
    ${dust}
    ${fills}
    <path d="${bodyPaths} ${wheels}" stroke="#5B8BFF" stroke-width="11" stroke-opacity=".45" fill="none" filter="url(#bg)" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${bodyPaths} ${wheels}" stroke="url(#bl)" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <g fill="#DCE6FF" opacity=".75">${knobs}</g>
    ${nodeDots}
    <circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(30 * s)}" fill="#fff" opacity=".9"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="70" fill="#fff" opacity=".35" filter="url(#kg)"/>
    <circle cx="${f1(tx)}" cy="${f1(ty)}" r="40" fill="${RED}" opacity=".6" filter="url(#kg)"/>
    ${keyDots}
  </svg>
  ${logo(770, 560)}
  ${plate(p)}
  <div class="vignette"></div>${grain}`;
}

// ---------- CTO: AI core (the logo on a big glass chip, circuits running out to the edges) ----------
function cto(p) {
  const r = rng(51);
  const ch = { x: 225, y: 990, w: 840, h: 610, rad: 64 };
  const cx = W / 2, cy = ch.y + ch.h / 2;
  let traces = "", nodes = "", pins = "", pulses = "";
  const trace = (pts, red) => {
    const d = "M" + pts.map((q) => q.map(f1).join(",")).join(" L");
    if (red) {
      traces += `<path d="${d}" stroke="${RED}" stroke-width="16" fill="none" opacity=".32" filter="url(#tg)" stroke-linejoin="round"/>`;
      traces += `<path d="${d}" stroke="#FF3341" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
      const k = 1 + Math.floor(r() * (pts.length - 1)), [ax, ay] = pts[k - 1], [bx, by] = pts[k], t = 0.3 + r() * 0.4;
      pulses += `<circle cx="${f1(ax + (bx - ax) * t)}" cy="${f1(ay + (by - ay) * t)}" r="9" fill="#fff"/><circle cx="${f1(ax + (bx - ax) * t)}" cy="${f1(ay + (by - ay) * t)}" r="22" fill="#fff" opacity=".35" filter="url(#tg)"/>`;
    } else {
      traces += `<path d="${d}" stroke="#9DB8FF" stroke-opacity=".26" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    }
    const [ex, ey] = pts[pts.length - 1];
    nodes += `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="${red ? 14 : 8}" fill="#000C2C" stroke="${red ? "#FF3341" : "rgba(157,184,255,.45)"}" stroke-width="${red ? 6 : 3}"/>`;
  };
  // top and bottom pins
  const nTB = 13, sp = (ch.w - 180) / (nTB - 1);
  for (let i = 0; i < nTB; i++) {
    const x = ch.x + 90 + i * sp, side = Math.sign(x - cx) || (r() > 0.5 ? 1 : -1), red = i % 4 === 1;
    pins += `<rect x="${f1(x - 11)}" y="${ch.y - 44}" width="22" height="48" rx="6" fill="url(#pin)"/><rect x="${f1(x - 11)}" y="${ch.y + ch.h - 4}" width="22" height="48" rx="6" fill="url(#pin)"/>`;
    const up = ch.y - 44, a = 40 + r() * 120, b = 40 + r() * 110, top = 560 + r() * 260;
    trace([[x, up], [x, up - a], [x + side * b, up - a - b], [x + side * b, top]], red);
    const dn = ch.y + ch.h + 44, a2 = 30 + r() * 50, b2 = 30 + r() * 40;
    const ex = x + side * (b2 + 110 + r() * 200);
    trace([[x, dn], [x, dn + a2], [x + side * b2, dn + a2 + b2], [ex, dn + a2 + b2]], i % 4 === 3);
  }
  // left and right pins
  const nLR = 9, sp2 = (ch.h - 160) / (nLR - 1);
  for (let i = 0; i < nLR; i++) {
    const y = ch.y + 80 + i * sp2, s = Math.sign(y - cy) || 1;
    pins += `<rect x="${ch.x - 44}" y="${f1(y - 11)}" width="48" height="22" rx="6" fill="url(#pin)"/><rect x="${ch.x + ch.w - 4}" y="${f1(y - 11)}" width="48" height="22" rx="6" fill="url(#pin)"/>`;
    const a = 30 + r() * 60, b = 20 + r() * 60;
    trace([[ch.x - 44, y], [ch.x - 44 - a, y], [ch.x - 44 - a - b, y + s * b], [-20, y + s * b]], i % 3 === 1);
    const a2 = 30 + r() * 60, b2 = 20 + r() * 60;
    trace([[ch.x + ch.w + 44, y], [ch.x + ch.w + 44 + a2, y], [ch.x + ch.w + 44 + a2 + b2, y + s * b2], [W + 20, y + s * b2]], i % 3 === 2);
  }
  let dots = "";
  for (let y = 30; y < 1800; y += 46) for (let x = 25; x < W; x += 46) dots += `<circle cx="${x}" cy="${y}" r="1.8"/>`;
  let die = "";
  for (let x = ch.x + 64; x < ch.x + ch.w - 40; x += 34) die += `<line x1="${x}" y1="${ch.y + 40}" x2="${x}" y2="${ch.y + ch.h - 40}"/>`;
  for (let y = ch.y + 64; y < ch.y + ch.h - 40; y += 34) die += `<line x1="${ch.x + 40}" y1="${y}" x2="${ch.x + ch.w - 40}" y2="${y}"/>`;
  const lw = 640, lh = (lw * 798) / 1320;
  return `
  <div class="base" style="background:
    radial-gradient(1000px 800px at 50% ${cy}px, rgba(40,90,220,.5) 0%, rgba(40,90,220,0) 66%),
    radial-gradient(700px 400px at 50% ${ch.y + ch.h + 60}px, rgba(227,16,30,.2) 0%, rgba(227,16,30,0) 70%),
    linear-gradient(180deg,#00030C 0%, #000A26 38%, #001244 58%, #000820 100%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <filter id="tg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="cs" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="34"/></filter>
      <linearGradient id="pin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAF0FF"/><stop offset=".5" stop-color="#9DB0E0"/><stop offset="1" stop-color="#5B6FA8"/></linearGradient>
      <linearGradient id="chipg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B3C86"/><stop offset=".5" stop-color="#0C1E50"/><stop offset="1" stop-color="#071235"/></linearGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="#9DB8FF" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
      <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".13"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity="1"/></linearGradient>
      <mask id="mt"><rect x="0" y="500" width="${W}" height="1300" fill="url(#fadeTop)"/></mask>
    </defs>
    <g fill="#8FB0FF" opacity=".09" mask="url(#mt)">${dots}</g>
    <g mask="url(#mt)">${traces}${nodes}${pulses}</g>
    ${pins}
    <rect x="${ch.x + 10}" y="${ch.y + 40}" width="${ch.w - 20}" height="${ch.h}" rx="${ch.rad}" fill="#000" opacity=".6" filter="url(#cs)"/>
    <rect x="${ch.x}" y="${ch.y + 18}" width="${ch.w}" height="${ch.h}" rx="${ch.rad}" fill="#040B26"/>
    <rect x="${ch.x}" y="${ch.y}" width="${ch.w}" height="${ch.h}" rx="${ch.rad}" fill="url(#chipg)" stroke="url(#rim)" stroke-width="3"/>
    <rect x="${ch.x + 36}" y="${ch.y + 36}" width="${ch.w - 72}" height="${ch.h - 72}" rx="40" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2"/>
    <g stroke="#9DB8FF" stroke-opacity=".07" stroke-width="1.5">${die}</g>
    <circle cx="${ch.x + 76}" cy="${ch.y + 76}" r="13" fill="#fff" opacity=".28"/>
    <rect x="${ch.x}" y="${ch.y}" width="${ch.w}" height="${ch.h}" rx="${ch.rad}" fill="url(#sheen)"/>
    <text x="${cx}" y="${ch.y + ch.h - 62}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="27" letter-spacing="9" fill="#fff" fill-opacity=".5">AI · LAW · NEPAL</text>
  </svg>
  ${logo(cy - lh / 2 - 30, lw)}
  ${plate(p)}
  <div class="vignette"></div>${grain}`;
}

// ---------- COO: Orbit (every HelloWokil feature runs around the logo) ----------
function coo(p) {
  const C = [W / 2, 1290], rot = (-6 * Math.PI) / 180;
  const orbits = [{ rx: 470, ry: 215 }, { rx: 560, ry: 265 }, { rx: 628, ry: 315 }];
  const at = (o, deg) => {
    const t = (deg * Math.PI) / 180, x = o.rx * Math.cos(t), y = o.ry * Math.sin(t);
    return [C[0] + x * Math.cos(rot) - y * Math.sin(rot), C[1] + x * Math.sin(rot) + y * Math.cos(rot)];
  };
  // half ellipse from deg a to b as a path (sampled)
  const arc = (o, a, b) => {
    let d = "";
    for (let g = a; g <= b; g += 3) { const [x, y] = at(o, g); d += (d ? " L" : "M") + f1(x) + "," + f1(y); }
    return d;
  };
  const ring = (o, a, b, w, op) => `<path d="${arc(o, a, b)}" stroke="#BFD0FF" stroke-opacity="${op}" stroke-width="${w}" fill="none"/>`;
  // ticks on the outer orbit, like a precision dial
  let ticks = "";
  const tick = (o, a, b) => {
    for (let g = a; g < b; g += 4) {
      const [x0, y0] = at(o, g), [x1, y1] = at({ rx: o.rx + (g % 36 === 0 ? 26 : 12), ry: o.ry + (g % 36 === 0 ? 9 : 4) }, g);
      ticks += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="#BFD0FF" stroke-opacity="${g % 36 === 0 ? 0.55 : 0.22}" stroke-width="${g % 36 === 0 ? 3 : 2}"/>`;
    }
    return ticks;
  };
  // comet trails running along the orbits
  const comet = (o, head, len, back) => {
    let s = "";
    for (let i = 0; i < 26; i++) {
      const [x, y] = at(o, head - (i * len) / 26), q = 1 - i / 26;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + 7 * q)}" fill="${i < 2 ? "#fff" : RED}" opacity="${(q * (back ? 0.5 : 0.95)).toFixed(2)}"/>`;
    }
    return s;
  };
  // the real menu names, placed on the orbits (back ones sit above the logo, front ones below)
  const chips = [
    ["कानून", 2, 248], ["मस्यौदा", 2, 292], ["नजिर", 1, 213], ["मुद्दा", 1, 327], ["नीति AI", 0, 270],
    ["आज", 1, 165], ["उपकरण", 1, 24], ["कम्पनी", 2, 118], ["नोट्स", 2, 62],
  ];
  const chip = ([name, oi, deg]) => {
    const [x, y] = at(orbits[oi], deg);
    return `<div class="chip" style="left:${f1(x)}px;top:${f1(y)}px">${name}</div>`;
  };
  const isBack = (deg) => deg > 180 && deg < 360;
  return `
  <style>
    .chip{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-family:Mukta,'Inter Display';font-weight:700;font-size:38px;color:#fff;
      padding:8px 30px 10px 54px;border-radius:999px;background:linear-gradient(160deg, rgba(255,255,255,.22), rgba(255,255,255,.07));
      border:2px solid rgba(255,255,255,.34);box-shadow:inset 0 2px 0 rgba(255,255,255,.4), 0 18px 40px rgba(0,0,0,.45);
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
    .chip::before{content:'';position:absolute;left:22px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:${RED};box-shadow:0 0 14px rgba(227,16,30,.95)}
  </style>
  <div class="base" style="background:
    radial-gradient(900px 700px at 50% 1290px, rgba(40,90,220,.5) 0%, rgba(40,90,220,0) 68%),
    radial-gradient(700px 380px at 50% 1290px, rgba(227,16,30,.18) 0%, rgba(227,16,30,0) 70%),
    linear-gradient(180deg,#00030C 0%, #000A26 38%, #001244 58%, #000820 100%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs><filter id="og" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="12"/></filter></defs>
    ${stars(9, 190, 0, 1100)}
    ${[1, 2, 3, 4].map((k) => `<ellipse cx="${C[0]}" cy="${C[1]}" rx="${150 + k * 70}" ry="${70 + k * 32}" transform="rotate(-6 ${C[0]} ${C[1]})" fill="none" stroke="#fff" stroke-opacity="${(0.1 - k * 0.018).toFixed(3)}" stroke-width="2"/>`).join("")}
    ${orbits.map((o, i) => ring(o, 180, 360, i === 2 ? 3 : 2.5, i === 2 ? 0.5 : 0.35)).join("")}
    ${tick(orbits[2], 180, 360)}
    ${comet(orbits[1], 300, 60, true)}${comet(orbits[0], 235, 50, true)}
  </svg>
  ${chips.filter((q) => isBack(q[2])).map(chip).join("")}
  ${logo(1112, 560)}
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs><filter id="og2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="12"/></filter></defs>
    ${orbits.map((o, i) => `<path d="${arc(o, 0, 180)}" stroke="${RED}" stroke-opacity=".45" stroke-width="12" fill="none" filter="url(#og2)"/>` + ring(o, 0, 180, i === 2 ? 3.5 : 3, i === 2 ? 0.75 : 0.55)).join("")}
    ${(ticks = "", tick(orbits[2], 0, 180))}
    ${comet(orbits[2], 160, 70, false)}${comet(orbits[0], 112, 60, false)}${comet(orbits[1], 48, 50, false)}
  </svg>
  ${chips.filter((q) => !isBack(q[2])).map(chip).join("")}
  ${plate(p)}
  <div class="vignette"></div>${grain}`;
}

const BUILD = { ceo, cto, coo };
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;

// preview: the three wallpapers in phone frames with a sample lock-screen clock
function previewPage(files) {
  const phone = (f) => `
  <div style="position:relative;width:430px;height:932px;border-radius:72px;overflow:hidden;box-shadow:0 0 0 12px #1b1d22, 0 0 0 14px #3a3d44, 0 40px 90px rgba(0,0,0,.5)">
    <img src="${f}" style="width:100%;height:100%;display:block"/>
    <div style="position:absolute;top:20px;left:50%;transform:translateX(-50%);width:126px;height:36px;border-radius:20px;background:#000"></div>
    <div style="position:absolute;top:96px;left:0;right:0;text-align:center;color:#fff;font-family:'Inter Display';font-weight:600;font-size:22px;opacity:.92">Friday 25 December</div>
    <div style="position:absolute;top:116px;left:0;right:0;text-align:center;color:#fff;font-family:'Inter Display';font-weight:600;font-size:112px;letter-spacing:-3px;opacity:.95">9:41</div>
    <div style="position:absolute;bottom:44px;left:44px;width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.18);backdrop-filter:blur(10px)"></div>
    <div style="position:absolute;bottom:44px;right:44px;width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.18);backdrop-filter:blur(10px)"></div>
    <div style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);width:150px;height:6px;border-radius:3px;background:rgba(255,255,255,.85)"></div>
  </div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:Mukta;font-weight:500;src:url(${FONTS}/mukta-devanagari-500-normal.woff2) format('woff2');unicode-range:U+0900-097F;}
    body{margin:0;width:1800px;height:1240px;background:linear-gradient(180deg,#EEF1F6,#DDE3EC);font-family:'Inter Display'}
  </style></head><body>
    <div style="display:flex;gap:110px;justify-content:center;padding-top:90px">${files.map(phone).join("")}</div>
    <div style="text-align:center;margin-top:70px;font-family:'Inter Display',Mukta;font-size:30px;color:#334">Lock screen मा कस्तो देखिन्छ (नमुना मात्र: समय, मिति र बटन iPhone आफैँ राख्छ)</div>
  </body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  const shots = [];
  for (const p of PEOPLE) {
    const html = path.join(DIR, `wallpaper-${p.key}.html`);
    fs.writeFileSync(html, page(BUILD[p.key](p)));
    await pg.goto("file://" + html);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(300);
    const out = path.join(OUT, `HelloWokil-Wallpaper-${p.role}-${p.first}.png`);
    await pg.screenshot({ path: out });
    shots.push(out);
    console.log("wrote", path.relative(ROOT, out));
  }
  const prevHtml = path.join(DIR, "preview.html");
  fs.writeFileSync(prevHtml, previewPage(shots.map((s) => path.relative(DIR, s).split(path.sep).join("/"))));
  const pv = await browser.newPage({ viewport: { width: 1800, height: 1240 }, deviceScaleFactor: 1 });
  await pv.goto("file://" + prevHtml);
  await pv.evaluate(() => document.fonts.ready);
  await pv.waitForTimeout(300);
  await pv.screenshot({ path: path.join(OUT, "preview-lock-screen.png") });
  console.log("wrote preview");
  await browser.close();
})();
