// HelloWokil leadership iPhone wallpapers v6 (CEO, CTO, COO).
// Writes one HTML page per wallpaper next to this file, then screenshots each at 1290×2796
// (iPhone Pro Max size; iOS scales it for smaller phones) into exports/leadership-wallpapers/.
// Also writes a lock-screen preview sheet with a sample clock (preview only, not a wallpaper).
// Run: node print/leadership-wallpapers/build.cjs
//
// One idea per role, all around the transparent official logo:
//   CEO  AI ride: an adventure bike drawn by AI nodes on a trail, wireframe Himalaya behind (owner's idea).
//   CTO  The celebration: a faceless player from behind landing the famous jump, number 7, a stadium in lights (owner: "Ronaldo vibe").
//   COO  Thunder: a war hammer on cracked ground with lightning pouring into it (owner: "Thor vibe").
// Generic figures only: no real player's face, name or number, no film character's name or logo.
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

// ---------- shared AI-node helpers (screen coordinates) ----------
const polyD = (pts, z) => "M" + pts.map((q) => q.map(f1).join(",")).join(" L") + (z ? " Z" : "");
function along(pts, z, step) {
  const out = [], q = z ? [...pts, pts[0]] : pts;
  for (let i = 0; i < q.length - 1; i++) {
    const [x0, y0] = q[i], [x1, y1] = q[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 0; k < n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  if (!z) out.push(q[q.length - 1]);
  return out;
}
function meshAround(seed, targets, box, n, reach) {
  const r = rng(seed);
  let links = "", dots = "";
  for (let i = 0; i < n; i++) {
    const x = box[0] + r() * (box[2] - box[0]), y = box[1] + r() * (box[3] - box[1]), q = r();
    const near = targets.map(([a, b]) => [Math.hypot(a - x, b - y), a, b]).filter((d) => d[0] < reach).sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [d, a, b] of near) links += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(a)}" y2="${f1(b)}" stroke="#8FB0FF" stroke-opacity="${(0.3 * (1 - d / reach)).toFixed(3)}" stroke-width="1.8"/>`;
    dots += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(2 + q * 2.6).toFixed(1)}" fill="#BFD0FF" opacity="${(0.15 + q * 0.35).toFixed(2)}"/>`;
  }
  return links + dots;
}
const nodeDots = (pts, rad = 3.8) => pts.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${rad}" fill="#fff"/>`).join("");
const keyDots = (pts) => pts.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="28" fill="${RED}" opacity=".35" filter="url(#kg)"/><circle cx="${f1(x)}" cy="${f1(y)}" r="12" fill="#000C2C" stroke="#FF3341" stroke-width="5.5"/>`).join("");
const wireDefs = `
  <filter id="bg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="kg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="hb" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DB8FF" stop-opacity=".26"/><stop offset="1" stop-color="#2E62D9" stop-opacity=".06"/></linearGradient>
  <linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9C0FF"/></linearGradient>
  <linearGradient id="trl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF3341" stop-opacity="0"/><stop offset=".35" stop-color="#FF3341" stop-opacity=".9"/><stop offset=".7" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>`;
const wireStroke = (d, w = 3.4) => `<path d="${d}" stroke="#5B8BFF" stroke-width="11" stroke-opacity=".45" fill="none" filter="url(#bg)" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${d}" stroke="url(#bl)" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
function groundTrail(seed, y) {
  const r = rng(seed);
  let d = `M-20,${y}`;
  for (let x = 0; x <= W + 20; x += 40) d += ` L${x},${f1(y + Math.sin(x / 55) * 3 + (r() - 0.5) * 4)}`;
  return `<path d="${d}" stroke="${RED}" stroke-width="18" stroke-opacity=".35" fill="none" filter="url(#bg)"/><path d="${d}" stroke="url(#trl)" stroke-width="5" fill="none"/>`;
}
const baseBg = (glowY) => `<div class="base" style="background:
    radial-gradient(1100px 700px at 50% ${glowY}px, rgba(40,90,220,.45) 0%, rgba(40,90,220,0) 66%),
    linear-gradient(180deg,#00030C 0%, #000A26 38%, #001244 58%, #000820 100%)"></div>`;

// ---------- CTO: The celebration (a faceless player seen from behind, landing the famous jump, a stadium in lights) ----------
// Owner asked for a "Ronaldo vibe". A real person's face or photo is not used: only a generic back-view figure,
// the landing pose with arms spread, a number 7, floodlights, flashes and confetti.
function cto(p) {
  const r = rng(71), G = 1762, cx = W / 2;
  const J = {
    head: [cx + 4, 1158], neck: [cx, 1216], sl: [cx - 110, 1248], sr: [cx + 110, 1248],
    el: [cx - 222, 1314], wl: [cx - 330, 1374], er: [cx + 222, 1314], wr: [cx + 330, 1374],
    hl: [cx - 62, 1462], hr: [cx + 62, 1462], kl: [cx - 186, 1584], al: [cx - 212, 1728], kr: [cx + 186, 1584], ar: [cx + 212, 1728],
  };
  const add = (q, dx, dy) => [q[0] + dx, q[1] + dy];
  const quad = (a, b, wa, wb) => {
    const [x0, y0] = J[a], [x1, y1] = J[b], L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    return [[x0 + nx * wa, y0 + ny * wa], [x1 + nx * wb, y1 + ny * wb], [x1 - nx * wb, y1 - ny * wb], [x0 - nx * wa, y0 - ny * wa]];
  };
  const limbs = [quad("sl", "el", 25, 18), quad("el", "wl", 18, 12), quad("sr", "er", 25, 18), quad("er", "wr", 18, 12),
    quad("hl", "kl", 40, 27), quad("kl", "al", 28, 15), quad("hr", "kr", 40, 27), quad("kr", "ar", 28, 15)];
  const hands = [[add(J.wl, 4, -14), add(J.wl, -44, -4), add(J.wl, -54, 18), add(J.wl, -30, 32), add(J.wl, 6, 14)],
    [add(J.wr, -4, -14), add(J.wr, 44, -4), add(J.wr, 54, 18), add(J.wr, 30, 32), add(J.wr, -6, 14)]];
  let fingers = "";
  for (const [w, sg] of [[J.wl, -1], [J.wr, 1]]) for (let i = 0; i < 4; i++) { const a0 = add(w, sg * (40 + i * 2), -2 + i * 10), a1 = add(w, sg * (70 + i * 3 - (i === 0 ? 8 : 0)), 2 + i * 16); fingers += polyD([a0, a1], false) + " "; }
  const boots = [[add(J.al, -14, -6), add(J.al, 16, -6), add(J.al, 14, 26), add(J.al, -46, 28), add(J.al, -40, 12)],
    [add(J.ar, 14, -6), add(J.ar, -16, -6), add(J.ar, -14, 26), add(J.ar, 46, 28), add(J.ar, 40, 12)]];
  const jersey = [add(J.sl, -26, -10), add(J.neck, -34, 2), add(J.neck, 34, 2), add(J.sr, 26, -10), add(J.sr, 8, 56), add(J.hr, 14, -10), add(J.hl, -14, -10), add(J.sl, -8, 56)];
  const sleeves = [[add(J.sl, -26, -10), add(J.sl, -8, 56), add(J.sl, -62, 66), add(J.sl, -78, 24)], [add(J.sr, 26, -10), add(J.sr, 8, 56), add(J.sr, 62, 66), add(J.sr, 78, 24)]];
  const shorts = [add(J.hl, -14, -10), add(J.hr, 14, -10), add(J.hr, 44, 70), add(J.hr, 4, 92), add(J.hr, -30, 46), add(J.hl, 30, 46), add(J.hl, -4, 92), add(J.hl, -44, 70)];
  const shapes = [...limbs, ...sleeves, jersey, shorts, ...hands, ...boots];
  const shapeD = shapes.map((q) => polyD(q, true)).join(" ");
  let meshIn = "";
  for (const q of limbs) meshIn += polyD([q[0], q[2]], false) + " " + polyD([[(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], [(q[3][0] + q[2][0]) / 2, (q[3][1] + q[2][1]) / 2]], false) + " ";
  for (const q of [jersey, shorts]) { const c = q.reduce((m, v) => [m[0] + v[0] / q.length, m[1] + v[1] / q.length], [0, 0]); for (const v of q) meshIn += polyD([c, v], false) + " "; }
  // head from behind, with a short sharp hairline and the neck
  const hd = J.head;
  const headD = `M${hd[0] - 46},${hd[1]} a46,50 0 1,1 92,0 a46,50 0 1,1 -92,0 M${hd[0] - 44},${hd[1] - 6} Q${hd[0]},${hd[1] - 74} ${hd[0] + 44},${hd[1] - 6} M${hd[0] - 30},${hd[1] - 34} Q${hd[0]},${hd[1] - 58} ${hd[0] + 30},${hd[1] - 34} M${hd[0] - 22},${hd[1] + 44} L${hd[0] - 26},${J.neck[1] + 6} M${hd[0] + 22},${hd[1] + 44} L${hd[0] + 26},${J.neck[1] + 6}`;
  // the number on the back
  const seven = [[cx - 54, 1292], [cx + 54, 1292], [cx - 8, 1420]];
  const sevenD = polyD(seven, false) + ` M${cx - 30},1358 L${cx + 28},1358`;
  const bones = [["head", "neck"], ["neck", "sl"], ["neck", "sr"], ["sl", "el"], ["el", "wl"], ["sr", "er"], ["er", "wr"], ["sl", "hl"], ["sr", "hr"], ["hl", "hr"],
    ["hl", "kl"], ["kl", "al"], ["hr", "kr"], ["kr", "ar"]];
  const boneD = bones.map(([a, b]) => polyD([J[a], J[b]], false)).join(" ");
  const bodyNodes = shapes.flatMap((q) => along(q, true, 46));
  const keys = [J.sl, J.sr, J.el, J.er, J.wl, J.wr, J.kl, J.kr, J.hl, J.hr];
  // the stadium: tiers of crowd lights, two floodlight towers, camera flashes, confetti
  const sc = [cx, 1500];
  let tiers = "";
  for (let i = 0; i < 6; i++) {
    const rx = 680 + i * 95, ry = 250 + i * 46;
    for (let g = 196; g <= 344; g += 2.2 - i * 0.18) {
      const t = (g * Math.PI) / 180, x = sc[0] + rx * Math.cos(t), y = sc[1] + ry * Math.sin(t) + (r() - 0.5) * 8;
      if (x < -10 || x > W + 10) continue;
      const q = r();
      tiers += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.6 + q * 2.4)}" fill="${q > 0.93 ? "#FF4A55" : "#DCE6FF"}" opacity="${(0.12 + q * 0.5).toFixed(2)}"/>`;
    }
    let d = "";
    for (let g = 190; g <= 350; g += 4) { const t = (g * Math.PI) / 180; d += (d ? " L" : "M") + f1(sc[0] + rx * Math.cos(t)) + "," + f1(sc[1] + ry * Math.sin(t)); }
    tiers += `<path d="${d}" stroke="#9DB8FF" stroke-opacity="${0.16 - i * 0.015}" stroke-width="2" fill="none"/>`;
  }
  const tower = (x, y) => {
    let g = "";
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g += `<circle cx="${x - 22 + i * 22}" cy="${y - 11 + j * 22}" r="7" fill="#fff"/>`;
    return `<circle cx="${x}" cy="${y}" r="110" fill="#DCE6FF" opacity=".28" filter="url(#hb)"/>${g}
      <path d="M${x - 170},${y} L${x + 170},${y} M${x},${y - 120} L${x},${y + 120}" stroke="#fff" stroke-opacity=".22" stroke-width="2.5"/>`;
  };
  const beams = `<polygon points="50,790 110,790 ${cx + 40},${G} ${cx - 260},${G}" fill="url(#beamD)" filter="url(#hb)"/>
    <polygon points="${W - 110},790 ${W - 50},790 ${cx + 260},${G} ${cx - 40},${G}" fill="url(#beamD)" filter="url(#hb)"/>`;
  let flashes = "";
  for (let i = 0; i < 26; i++) {
    const g = 200 + r() * 140, i2 = Math.floor(r() * 6), t = (g * Math.PI) / 180, x = sc[0] + (680 + i2 * 95) * Math.cos(t), y = sc[1] + (250 + i2 * 46) * Math.sin(t);
    if (x < 0 || x > W) continue;
    flashes += sparkle(x, y, 16 + r() * 18, 3, "#fff") + `<circle cx="${f1(x)}" cy="${f1(y)}" r="14" fill="#fff" opacity=".35" filter="url(#kg)"/>`;
  }
  let confetti = "";
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = 760 + r() * 980, w = 8 + r() * 10, h = 4 + r() * 6, c = r();
    confetti += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="1.5" transform="rotate(${f1(r() * 180)} ${f1(x)} ${f1(y)})" fill="${c > 0.6 ? RED : c > 0.25 ? "#FFFFFF" : "#6E98FF"}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
  }
  const spin = (a0, a1) => { let d = ""; for (let g = a0; g <= a1; g += 3) { const t = (g * Math.PI) / 180, x = cx + 300 * Math.cos(t), y = 1400 + 70 * Math.sin(t) - 0.12 * 300 * Math.cos(t); d += (d ? " L" : "M") + f1(x) + "," + f1(y); } return d; };
  const spinBack = `<path d="${spin(180, 360)}" stroke="#9DB8FF" stroke-opacity=".35" stroke-width="3" fill="none"/>`;
  let spinFront = `<path d="${spin(0, 180)}" stroke="${RED}" stroke-width="16" stroke-opacity=".4" fill="none" filter="url(#bg)"/><path d="${spin(0, 180)}" stroke="url(#trl)" stroke-width="5" fill="none"/>`;
  for (let i = 0; i < 22; i++) { const g = 150 - i * 6, t = (g * Math.PI) / 180, x = cx + 300 * Math.cos(t), y = 1400 + 70 * Math.sin(t) - 0.12 * 300 * Math.cos(t), q = 1 - i / 22; spinFront += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2 + 8 * q)}" fill="${i < 2 ? "#fff" : RED}" opacity="${(0.9 * q).toFixed(2)}"/>`; }
  let burst = "";
  for (const fx of [J.al[0], J.ar[0]]) for (let i = 0; i < 26; i++) { const a = Math.PI + r() * Math.PI, d = 30 + r() * 150; burst += `<circle cx="${f1(fx + Math.cos(a) * d)}" cy="${f1(G - 6 + Math.sin(a) * d * 0.45)}" r="${f1(1.6 + r() * 3.6)}" fill="${r() > 0.8 ? "#FF4A55" : "#DCE6FF"}" opacity="${(0.2 + r() * 0.55).toFixed(2)}"/>`; }
  burst += [J.al[0], J.ar[0]].map((fx) => `<ellipse cx="${f1(fx)}" cy="${G}" rx="120" ry="16" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><ellipse cx="${f1(fx)}" cy="${G}" rx="190" ry="24" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>`).join("");
  // pitch markings in perspective just above the plate
  const pitch = `<path d="M-20,${G} L${W + 20},${G}" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>
    <ellipse cx="${cx}" cy="${G + 30}" rx="420" ry="44" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`;
  return `
  ${baseBg(1350)}
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>${wireDefs}
      <radialGradient id="spot"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="rim"><stop offset="0" stop-color="#9DB8FF" stop-opacity=".55"/><stop offset=".5" stop-color="#2E62D9" stop-opacity=".22"/><stop offset="1" stop-color="#2E62D9" stop-opacity="0"/></radialGradient>
      <linearGradient id="beamD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD0FF" stop-opacity=".42"/><stop offset="1" stop-color="#2E62D9" stop-opacity=".16"/></linearGradient>
    </defs>
    ${stars(7, 80, 0, 760, 2.2)}
    ${tiers}
    ${beams}
    ${tower(80, 790)}${tower(W - 80, 790)}
    ${flashes}
    <ellipse cx="${cx}" cy="1420" rx="560" ry="460" fill="url(#rim)"/>
    <ellipse cx="${cx}" cy="${G + 6}" rx="520" ry="80" fill="url(#spot)"/>
    ${pitch}
    ${groundTrail(73, G)}
    ${meshAround(72, bodyNodes, [180, 1100, 1110, 1760], 100, 150)}
    ${spinBack}${burst}
    <path d="${shapeD}" fill="url(#body)"/>
    <ellipse cx="${hd[0]}" cy="${hd[1]}" rx="46" ry="50" fill="url(#body)"/>
    <path d="${meshIn}" stroke="#BFD0FF" stroke-opacity=".28" stroke-width="1.6" fill="none"/>
    ${wireStroke(shapeD + " " + headD + " " + fingers, 3)}
    <path d="${boneD}" stroke="#FF6A73" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-dasharray="1 9" stroke-linecap="round"/>
    <path d="${sevenD}" stroke="${RED}" stroke-width="30" stroke-opacity=".45" fill="none" filter="url(#bg)" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${sevenD}" stroke="#FF3341" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${sevenD}" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    ${nodeDots(bodyNodes, 3.6)}
    ${nodeDots(along(seven, false, 30), 4.2)}
    ${keyDots(keys)}
    ${spinFront}
    ${confetti}
  </svg>
  ${logo(750, 520)}
  ${plate(p)}
  <div class="vignette"></div>${grain}`;
}

// a four-point star with long spikes
function sparkle(cx, cy, long, short, fill) {
  const k = 0.13;
  const pts = [[cx, cy - long], [cx + long * k, cy - long * k], [cx + short, cy], [cx + long * k, cy + long * k], [cx, cy + long], [cx - long * k, cy + long * k], [cx - short, cy], [cx - long * k, cy - long * k]];
  return `<path d="M${pts.map((q) => q.map(f1).join(",")).join(" L")} Z" fill="${fill}"/>`;
}

// ---------- COO: Thunder (a war hammer of the storm, standing on cracked ground, lightning pouring into it) ----------
function bolt(seed, a, b, jag, steps) {
  const r = rng(seed), pts = [a];
  for (let i = 1; i < steps; i++) {
    const t = i / steps, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], L = Math.hypot(nx, ny), off = (r() - 0.5) * 2 * jag;
    pts.push([x + (nx / L) * off, y + (ny / L) * off]);
  }
  pts.push(b);
  return pts;
}
function coo(p) {
  const G = 1724;
  const x0 = 420, x1 = 870, y0 = 1490, y1 = G, c = 28, d = [62, -46];
  const front = [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]];
  const top = [[x0 + c, y0], [x0 + c + d[0], y0 + d[1]], [x1 - c + d[0], y0 + d[1]], [x1 + d[0], y0 + c + d[1]], [x1, y0 + c], [x1 - c, y0]];
  const side = [[x1, y0 + c], [x1 + d[0], y0 + c + d[1]], [x1 + d[0], y1 - c + d[1]], [x1 - c + d[0] * 0.6, y1 + d[1] * 0.6], [x1, y1 - c]];
  const k = 34;
  const inset = [[x0 + c + k, y0 + k], [x1 - c - k, y0 + k], [x1 - k, y0 + c + k], [x1 - k, y1 - c - k], [x1 - c - k, y1 - k], [x0 + c + k, y1 - k], [x0 + k, y1 - c - k], [x0 + k, y0 + c + k]];
  const bands = [[[x0 + 78, y0], [x0 + 78, y1]], [[x1 - 78, y0], [x1 - 78, y1]], [[x0 + 78, y0], [x0 + 78 + d[0], y0 + d[1]]], [[x1 - 78, y0], [x1 - 78 + d[0], y0 + d[1]]]];
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  // a three-lobed knot (a common Norse and Celtic ornament) inside a ring
  const L = 74;
  let knot = `M${mx - L * 0.95},${my} a${L * 0.95},${L * 0.95} 0 1,0 ${L * 1.9},0 a${L * 0.95},${L * 0.95} 0 1,0 ${-L * 1.9},0 `;
  const knotNodes = [];
  for (let i = 0; i < 3; i++) {
    const t1 = ((-90 + i * 120) * Math.PI) / 180, t2 = ((30 + i * 120) * Math.PI) / 180;
    const A = [mx + L * 0.8 * Math.cos(t1), my + L * 0.8 * Math.sin(t1)], Bp = [mx + L * 0.8 * Math.cos(t2), my + L * 0.8 * Math.sin(t2)];
    knot += `M${f1(A[0])},${f1(A[1])} A${f1(L * 0.8)},${f1(L * 0.8)} 0 0,1 ${f1(Bp[0])},${f1(Bp[1])} A${f1(L * 0.8)},${f1(L * 0.8)} 0 0,0 ${f1(A[0])},${f1(A[1])} `;
    knotNodes.push(A);
  }
  // handle, grip wrap, pommel and wrist strap
  const hc = [(x0 + x1 + d[0]) / 2, y0 + d[1] / 2], hw = 52, hTop = 1172;
  const handle = [[hc[0] - hw / 2, hc[1]], [hc[0] - hw / 2, hTop], [hc[0] + hw / 2, hTop], [hc[0] + hw / 2, hc[1]]];
  let wrap = "";
  for (let y = hTop + 26; y < hc[1] - 20; y += 32) wrap += `M${f1(hc[0] - hw / 2)},${f1(y + 16)} L${f1(hc[0] + hw / 2)},${f1(y)} `;
  const pom = [[hc[0] - 42, hTop], [hc[0] - 34, hTop - 46], [hc[0] + 34, hTop - 46], [hc[0] + 42, hTop]];
  const strap = `M${f1(hc[0] + 30)},${f1(hTop - 20)} C${f1(hc[0] + 120)},${f1(hTop + 10)} ${f1(hc[0] + 130)},${f1(hTop + 130)} ${f1(hc[0] + 60)},${f1(hTop + 150)} C${f1(hc[0] + 20)},${f1(hTop + 120)} ${f1(hc[0] + 40)},${f1(hTop + 40)} ${f1(hc[0] + 30)},${f1(hTop - 6)}`;
  const shapes = [[front, true], [top, true], [side, true], [inset, true], ...bands.map((q) => [q, false]), [handle, false], [pom, true]];
  const hammerD = shapes.map(([q, z]) => polyD(q, z)).join(" ") + " " + wrap + " " + strap + " " + knot;
  const hammerNodes = [...shapes.flatMap(([q, z]) => along(q, z, 58)), ...knotNodes];
  const keys = [[mx, my], [x0, y0 + c], [x1 + d[0], y0 + c + d[1]], [hc[0], hTop - 46], [x0 + c + d[0], y0 + d[1]], [x1, y1 - c]];
  const F = { x0, x1, y0, y1 };
  // lightning: one great bolt from behind the logo into the pommel, two from the sky corners to the ground
  const tip = [hc[0], hTop - 50];
  const bolts = [
    bolt(81, [610, 860], tip, 34, 11),
    bolt(82, [60, 820], [250, G], 46, 12),
    bolt(83, [W - 50, 860], [1080, G], 46, 12),
  ];
  const branches = [
    bolt(84, bolts[0][5], [480, 1150], 18, 5), bolt(85, bolts[1][5], [40, 1330], 22, 5), bolt(86, bolts[1][8], [380, 1520], 20, 5),
    bolt(87, bolts[2][4], [1270, 1210], 22, 5), bolt(88, bolts[2][8], [930, 1560], 20, 5),
  ];
  // crackling arcs around the head
  const arcs = [bolt(89, [F.x0 - 10, F.y0 + 30], [F.x0 - 120, F.y0 - 60], 16, 6), bolt(90, [F.x1 + d[0] + 10, F.y0 + d[1] + 40], [F.x1 + 200, F.y0 - 70], 16, 6),
    bolt(91, [F.x0 + 20, F.y1], [F.x0 - 190, F.y1 - 40], 14, 6), bolt(92, [F.x1 + d[0], F.y1 + d[1]], [F.x1 + 230, F.y1 - 30], 14, 6)];
  const boltSvg = (pts, w) => `<path d="${polyD(pts, false)}" stroke="${RED}" stroke-width="${w * 6}" stroke-opacity=".35" fill="none" filter="url(#hb)" stroke-linejoin="round"/>
    <path d="${polyD(pts, false)}" stroke="#8FB0FF" stroke-width="${w * 2.6}" stroke-opacity=".7" fill="none" filter="url(#bg)" stroke-linejoin="round"/>
    <path d="${polyD(pts, false)}" stroke="#fff" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  // shockwave rings and ground cracks
  const ell = (rx, ry) => `<ellipse cx="${mx + d[0] / 2}" cy="${G}" rx="${rx}" ry="${ry}" fill="none"/>`;
  const ringNodes = [];
  for (const [rx, ry] of [[300, 34], [430, 48], [560, 62]]) for (let g = 0; g < 360; g += 12) { const t = (g * Math.PI) / 180; ringNodes.push([mx + d[0] / 2 + rx * Math.cos(t), G + ry * Math.sin(t)]); }
  const cracks = [bolt(93, [F.x0 + 30, G], [120, G + 26], 8, 7), bolt(94, [F.x1, G], [1180, G + 30], 8, 7), bolt(95, [mx, G], [mx - 160, G + 60], 6, 5), bolt(96, [mx + 40, G], [mx + 230, G + 58], 6, 5)];
  const rr = rng(97);
  let debris = "";
  for (let i = 0; i < 40; i++) {
    const x = F.x0 - 120 + rr() * (F.x1 - F.x0 + 300), y = G - 10 - Math.pow(rr(), 1.4) * 260, sz = 4 + rr() * 9;
    debris += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(sz)}" height="${f1(sz * 0.8)}" transform="rotate(${f1(rr() * 90)} ${f1(x)} ${f1(y)})" fill="${rr() > 0.8 ? "#FF4A55" : "#BFD0FF"}" opacity="${(0.25 + rr() * 0.5).toFixed(2)}"/>`;
  }
  // storm clouds: a dim node mesh in the sky corners
  const cloud = meshAround(98, [[150, 900], [300, 860], [1000, 880], [1150, 840], [80, 1000], [1220, 980]], [0, 760, W, 1100], 90, 260);
  return `
  ${baseBg(1500)}
  <div class="abs" style="left:0;top:0;width:${W}px;height:1300px;background:radial-gradient(700px 420px at 15% 860px, rgba(120,150,255,.12), rgba(0,0,0,0) 70%), radial-gradient(700px 420px at 85% 880px, rgba(120,150,255,.12), rgba(0,0,0,0) 70%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>${wireDefs}</defs>
    ${stars(9, 90, 0, 900, 2.2)}
    ${cloud}
    ${bolts.slice(1).map((q) => boltSvg(q, 4)).join("")}${branches.slice(1).map((q) => boltSvg(q, 2.2)).join("")}
    <g stroke="#9DB8FF" stroke-opacity=".3" stroke-width="2">${ell(300, 34)}${ell(430, 48)}${ell(560, 62)}</g>
    <g fill="#DCE6FF" opacity=".5">${ringNodes.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.4"/>`).join("")}</g>
    ${groundTrail(99, G)}
    ${cracks.map((q) => `<path d="${polyD(q, false)}" stroke="${RED}" stroke-width="12" stroke-opacity=".4" fill="none" filter="url(#bg)"/><path d="${polyD(q, false)}" stroke="#FF6A73" stroke-width="3" fill="none"/>`).join("")}
    ${meshAround(100, hammerNodes, [250, 1150, 1100, 1720], 90, 170)}
    <path d="${polyD(top, true)}" fill="url(#glass)"/><path d="${polyD(side, true)}" fill="rgba(46,98,217,.12)"/><path d="${polyD(front, true)}" fill="rgba(157,184,255,.1)"/>
    <path d="${polyD(handle, true)}" fill="url(#glass)"/><path d="${polyD(inset, true)}" fill="rgba(157,184,255,.06)"/>
    ${wireStroke(hammerD, 3.6)}
    ${nodeDots(hammerNodes, 4)}
    ${keyDots(keys)}
    ${arcs.map((q) => boltSvg(q, 2)).join("")}
    ${debris}
    ${boltSvg(bolts[0], 6.5)}${boltSvg(branches[0], 2.6)}
    <circle cx="${tip[0]}" cy="${tip[1]}" r="70" fill="#fff" opacity=".55" filter="url(#hb)"/>
  </svg>
  ${logo(760, 540)}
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
