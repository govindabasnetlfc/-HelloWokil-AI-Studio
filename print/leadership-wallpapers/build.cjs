// HelloWokil leadership iPhone wallpapers v3 (CEO, CTO, COO).
// Writes one HTML page per wallpaper next to this file, then screenshots each at 1290×2796
// (iPhone Pro Max size; iOS scales it for smaller phones) into exports/leadership-wallpapers/.
// Also writes a lock-screen preview sheet with a sample clock (preview only, not a wallpaper).
// Run: node print/leadership-wallpapers/build.cjs
//
// One idea per role, all around the transparent official logo:
//   CEO  Center stage: the logo under a keynote spotlight on a glossy floor, a red light ring at its base.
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

// ---------- CEO: Center stage (the logo under a keynote spotlight, on a glossy floor) ----------
function ceo(p) {
  const floor = 1665, cx = W / 2;
  const lw = 840, lh = (lw * 798) / 1320, lt = floor - lh + 4;
  const r = rng(41);
  let dust = "";
  for (let i = 0; i < 170; i++) {
    const y = 620 + r() * (floor - 640);
    const half = 50 + ((y - 620) / (floor - 620)) * 540;
    const x = cx + (r() * 2 - 1) * half * 0.92;
    dust += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(0.8 + r() * 2.6).toFixed(2)}" fill="#fff" opacity="${(0.08 + r() * 0.5).toFixed(2)}"/>`;
  }
  // floor grid in perspective
  let grid = "";
  const vy = 1300, by = 2100;
  for (let k = -14; k <= 14; k++) {
    const xb = cx + k * 150, t = (floor - vy) / (by - vy), xf = cx + (xb - cx) * t;
    grid += `<line x1="${f1(xf)}" y1="${floor}" x2="${f1(xb)}" y2="${by}"/>`;
  }
  for (let j = 1; j < 9; j++) { const y = floor + Math.pow(j / 9, 1.9) * (by - floor); grid += `<line x1="0" y1="${f1(y)}" x2="${W}" y2="${f1(y)}"/>`; }
  const ell = (rx, ry, a, b) => { let d = ""; for (let g = a; g <= b; g += 3) { const t = (g * Math.PI) / 180; d += (d ? " L" : "M") + f1(cx + rx * Math.cos(t)) + "," + f1(floor + ry * Math.sin(t)); } return d; };
  return `
  <div class="base" style="background:
    radial-gradient(1100px 600px at 50% ${floor}px, rgba(40,90,220,.42) 0%, rgba(40,90,220,0) 70%),
    linear-gradient(180deg,#00030C 0%, #000A26 40%, #00103C 60%, #000820 100%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <linearGradient id="bm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#E8EEFF" stop-opacity=".1"/><stop offset=".85" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>
      <linearGradient id="bmR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${RED}" stop-opacity="0"/><stop offset=".6" stop-color="${RED}" stop-opacity=".28"/><stop offset="1" stop-color="${RED}" stop-opacity=".05"/></linearGradient>
      <linearGradient id="bmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C7DFF" stop-opacity="0"/><stop offset=".6" stop-color="#4C7DFF" stop-opacity=".3"/><stop offset="1" stop-color="#4C7DFF" stop-opacity=".05"/></linearGradient>
      <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1E52"/><stop offset=".35" stop-color="#040D2A"/><stop offset="1" stop-color="#01061A"/></linearGradient>
      <linearGradient id="hz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="pool"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#BFD0FF" stop-opacity=".14"/><stop offset="1" stop-color="#BFD0FF" stop-opacity="0"/></radialGradient>
      <linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="gm"><rect x="0" y="${floor}" width="${W}" height="${by - floor}" fill="url(#gf)"/></mask>
      <filter id="b24" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="24"/></filter>
      <filter id="b8" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="b14" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
    </defs>
    ${stars(5, 90, 0, 900, 2.4)}
    <polygon points="-160,180 10,180 720,${floor} 400,${floor}" fill="url(#bmR)" filter="url(#b24)"/>
    <polygon points="${W - 10},180 ${W + 160},180 ${W - 400},${floor} ${W - 720},${floor}" fill="url(#bmB)" filter="url(#b24)"/>
    <polygon points="${cx - 80},540 ${cx + 80},540 ${cx + 600},${floor} ${cx - 600},${floor}" fill="url(#bm)" filter="url(#b24)"/>
    <polygon points="${cx - 22},540 ${cx + 22},540 ${cx + 320},${floor} ${cx - 320},${floor}" fill="url(#bm)" opacity=".8" filter="url(#b8)"/>
    ${dust}
    <rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="url(#fl)"/>
    <g stroke="#9DB8FF" stroke-opacity=".16" stroke-width="2" mask="url(#gm)">${grid}</g>
    <rect x="0" y="${floor - 1}" width="${W}" height="3" fill="url(#hz)"/>
    <ellipse cx="${cx}" cy="${floor + 10}" rx="640" ry="120" fill="url(#pool)"/>
    <ellipse cx="${cx}" cy="${floor + 4}" rx="380" ry="20" fill="#000" opacity=".55" filter="url(#b8)"/>
    <path d="${ell(480, 66, 180, 360)}" stroke="${RED}" stroke-width="16" stroke-opacity=".35" fill="none" filter="url(#b14)"/>
    <path d="${ell(480, 66, 180, 360)}" stroke="#FF4A55" stroke-width="4" stroke-opacity=".7" fill="none"/>
  </svg>
  <img class="abs" src="${LOGO}" style="left:${cx - lw / 2}px;top:${floor + 2}px;width:${lw}px;transform:scaleY(-1);opacity:.22;filter:blur(2px);
    -webkit-mask-image:linear-gradient(to top, rgba(0,0,0,.9) 0%, rgba(0,0,0,0) 42%);mask-image:linear-gradient(to top, rgba(0,0,0,.9) 0%, rgba(0,0,0,0) 42%)"/>
  ${logo(lt, lw)}
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs><filter id="b14f" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
      <linearGradient id="rf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B00714"/><stop offset=".5" stop-color="#FF3341"/><stop offset="1" stop-color="#B00714"/></linearGradient></defs>
    <path d="${ell(480, 66, 0, 180)}" stroke="${RED}" stroke-width="22" stroke-opacity=".5" fill="none" filter="url(#b14f)"/>
    <path d="${ell(480, 66, 0, 180)}" stroke="url(#rf)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="${ell(480, 66, 30, 150)}" stroke="#fff" stroke-width="2.5" stroke-opacity=".8" fill="none" transform="translate(0 -3)"/>
  </svg>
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
