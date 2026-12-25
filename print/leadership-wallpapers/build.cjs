// HelloWokil leadership iPhone wallpapers v2 (CEO, CTO, COO).
// Writes one HTML page per wallpaper next to this file, then screenshots each at 1290×2796
// (iPhone Pro Max size; iOS scales it for smaller phones) into exports/leadership-wallpapers/.
// Also writes a lock-screen preview sheet with a sample clock (preview only, not a wallpaper).
// Run: node print/leadership-wallpapers/build.cjs
//
// One idea per role, all around the transparent official logo:
//   CEO  North Star: a star over the Himalaya lights the way, the logo's red swoosh rises under it.
//   CTO  Neural scales: an AI network that draws the scales of justice above the logo.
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

// ---------- mountains (smooth value noise, snowline, rim light) ----------
function noise1(seed) {
  const r = rng(seed);
  const v = Array.from({ length: 64 }, () => r());
  return (t) => {
    const i = Math.floor(t), f = t - i, u = (1 - Math.cos(f * Math.PI)) / 2;
    return v[i & 63] * (1 - u) + v[(i + 1) & 63] * u;
  };
}
function ridge(seed, base, amp, peakX = null) {
  const n1 = noise1(seed), n2 = noise1(seed + 100), n3 = noise1(seed + 200);
  const pts = [];
  for (let x = -40; x <= W + 40; x += 10) {
    let h = 0.58 * n1(x / 330) + 0.3 * n2(x / 120) + 0.12 * Math.abs(n3(x / 38) - 0.5) * 2;
    if (peakX !== null) h = Math.max(h, 1.05 - Math.abs(x - peakX) / 520 + 0.08 * n3(x / 30));
    pts.push([x, base - amp * h]);
  }
  return pts;
}
const ridgeLine = (pts) => "M" + pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(" L");
const ridgePath = (pts, bottom) => `M${pts[0][0]},${bottom} L` + ridgeLine(pts).slice(1) + ` L${pts[pts.length - 1][0]},${bottom} Z`;
function mountain(pts, id, top, bottom, c0, c1, snow) {
  const minY = Math.min(...pts.map((q) => q[1]));
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${bottom}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>
    <linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="${minY}" x2="0" y2="${minY + snow}"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".55" stop-color="#DCE6FF" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <path d="${ridgePath(pts, bottom)}" fill="url(#${id})"/>
    <path d="${ridgePath(pts, bottom)}" fill="url(#${id}s)"/>
    <path d="${ridgeLine(pts)}" fill="none" stroke="#C9D6FF" stroke-opacity=".38" stroke-width="3" stroke-linejoin="round"/>`;
}

// a four-point star with long spikes
function sparkle(cx, cy, long, short, fill) {
  const k = 0.13;
  const pts = [
    [cx, cy - long], [cx + long * k, cy - long * k], [cx + short, cy], [cx + long * k, cy + long * k],
    [cx, cy + long], [cx - long * k, cy + long * k], [cx - short, cy], [cx - long * k, cy - long * k],
  ];
  return `<path d="M${pts.map((q) => q.map(f1).join(",")).join(" L")} Z" fill="${fill}"/>`;
}

// ---------- CEO: North Star ----------
function ceo(p) {
  const star = [W / 2, 975];
  const back = ridge(3, 1390, 360, W / 2);
  const mid = ridge(8, 1470, 230);
  const front = ridge(13, 1580, 120);
  const edge = "M -60,1400 C 250,1780 800,1820 1350,1200";
  const ribbon = edge + " L 1350,1218 C 820,1865 240,1855 -60,1505 Z";
  return `
  <div class="base" style="background:
    radial-gradient(900px 700px at 50% 1000px, rgba(227,16,30,.22) 0%, rgba(227,16,30,0) 70%),
    radial-gradient(1200px 900px at 50% 1350px, rgba(30,70,170,.55) 0%, rgba(30,70,170,0) 65%),
    linear-gradient(180deg,#00030C 0%, #000A26 35%, #001446 56%, #000820 100%)"></div>
  <div class="abs" style="left:${star[0] - 1100}px;top:${star[1] - 1100}px;width:2200px;height:2200px;border-radius:50%;
    background:repeating-conic-gradient(from 0deg, rgba(255,255,255,.075) 0deg 1.6deg, rgba(255,255,255,0) 1.6deg 9deg);
    -webkit-mask-image:radial-gradient(closest-side, #000 0%, rgba(0,0,0,.5) 35%, rgba(0,0,0,0) 80%);mask-image:radial-gradient(closest-side, #000 0%, rgba(0,0,0,.5) 35%, rgba(0,0,0,0) 80%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <radialGradient id="sg"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="#FFD9DC" stop-opacity=".55"/><stop offset=".5" stop-color="${RED}" stop-opacity=".18"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
      <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030B24"/><stop offset=".45" stop-color="#030B24" stop-opacity=".6"/><stop offset="1" stop-color="#030B24" stop-opacity="0"/></linearGradient>
      <linearGradient id="rib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B00714"/><stop offset=".45" stop-color="${RED}"/><stop offset="1" stop-color="#FF4A55"/></linearGradient>
      <filter id="rg" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
      <filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    ${stars(5, 200, 0, 1250)}
    <circle cx="${star[0]}" cy="${star[1]}" r="330" fill="url(#sg)"/>
    <g filter="url(#sb)">${sparkle(star[0], star[1], 230, 38, "#fff")}</g>
    ${sparkle(star[0], star[1], 210, 30, "#fff")}
    ${sparkle(star[0], star[1], 90, 70, "rgba(255,255,255,.9)")}
    <circle cx="${star[0]}" cy="${star[1]}" r="16" fill="#fff"/>
    ${mountain(back, "m1", 1000, 1720, "#21448F", "#0A1A48", 140)}
    ${mountain(mid, "m2", 1180, 1720, "#112B6C", "#061234", 90)}
    ${mountain(front, "m3", 1360, 1720, "#081B4C", "#030B24", 40)}
    <rect x="0" y="1710" width="${W}" height="${H - 1710}" fill="url(#fadeDown)"/>
    <path d="${ribbon}" fill="${RED}" opacity=".55" filter="url(#rg)"/>
    <path d="${ribbon}" fill="url(#rib)"/>
    <path d="${edge}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linecap="round"/>
  </svg>
  ${logo(1185, 880)}
  ${plate(p)}
  <div class="vignette"></div>${grain}`;
}

// ---------- CTO: Neural scales (an AI network that draws the scales of justice) ----------
function cto(p) {
  const r = rng(31);
  // the scales of justice, as line segments
  const c = W / 2;
  const beam = [[300, 960], [470, 935], [c, 926], [W - 470, 935], [W - 300, 960]];
  const lines = [
    [[c, 800], [c, 1170]], // pillar
    ...beam.slice(0, -1).map((q, i) => [q, beam[i + 1]]),
    [[300, 960], [200, 1120]], [[300, 960], [400, 1120]], // left chains
    [[W - 300, 960], [W - 400, 1120]], [[W - 300, 960], [W - 200, 1120]], // right chains
    [[540, 1190], [W - 540, 1190]], [[c, 1170], [540, 1190]], [[c, 1170], [W - 540, 1190]], // base
  ];
  const pans = [[200, 400], [W - 400, W - 200]].map(([a, b]) => `M${a},1120 Q${(a + b) / 2},1200 ${b},1120`);
  const keys = [[c, 800], [300, 960], [W - 300, 960], [c, 926], [200, 1120], [400, 1120], [W - 400, 1120], [W - 200, 1120], [540, 1190], [W - 540, 1190]];
  // nodes along the scales
  const sNodes = [];
  for (const [[x0, y0], [x1, y1]] of lines) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 44));
    for (let i = 0; i <= n; i++) sNodes.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
  }
  for (const [a, b] of [[200, 400], [W - 400, W - 200]]) {
    for (let i = 1; i < 6; i++) {
      const t = i / 6, x = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * ((a + b) / 2) + t * t * b;
      const y = (1 - t) * (1 - t) * 1120 + 2 * (1 - t) * t * 1200 + t * t * 1120;
      sNodes.push([x, y]);
    }
  }
  // the wider neural mesh around it
  const mesh = [];
  for (let i = 0; i < 150; i++) {
    const x = 30 + r() * (W - 60), y = 700 + r() * 1050;
    mesh.push([x, y, r()]);
  }
  const all = [...sNodes.map((q) => [...q, -1]), ...mesh];
  let links = "";
  for (const [x, y] of mesh) {
    const near = all.map(([a, b]) => [Math.hypot(a - x, b - y), a, b]).filter((d) => d[0] > 1 && d[0] < 230).sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [d, a, b] of near) links += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(a)}" y2="${f1(b)}" stroke="#8FB0FF" stroke-opacity="${(0.32 * (1 - d / 230)).toFixed(3)}" stroke-width="2"/>`;
  }
  const meshDots = mesh.map(([x, y, q]) => q > 0.93
    ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${RED}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="none" stroke="${RED}" stroke-opacity=".4" stroke-width="3"/>`
    : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(2.5 + q * 3).toFixed(1)}" fill="#BFD0FF" opacity="${(0.25 + q * 0.4).toFixed(2)}"/>`).join("");
  const segs = lines.map(([[x0, y0], [x1, y1]]) => `M${x0},${y0} L${x1},${y1}`).join(" ") + " " + pans.join(" ");
  // binary rain in the dark sky, very faint
  let rain = "";
  for (let col = 0; col < 22; col++) {
    const x = 30 + col * 59, len = 6 + Math.floor(r() * 10), y0 = r() * 500;
    for (let k = 0; k < len; k++) rain += `<text x="${x}" y="${f1(y0 + k * 40)}" fill="#8FB0FF" fill-opacity="${(0.03 + 0.09 * (k / len)).toFixed(3)}" font-family="JetBrains Mono" font-size="28">${r() > 0.5 ? 1 : 0}</text>`;
  }
  return `
  <div class="base" style="background:
    radial-gradient(1000px 800px at 50% 1050px, rgba(40,90,220,.45) 0%, rgba(40,90,220,0) 65%),
    radial-gradient(800px 600px at 50% 1500px, rgba(227,16,30,.16) 0%, rgba(227,16,30,0) 70%),
    linear-gradient(180deg,#00030C 0%, #000A26 38%, #001244 58%, #000820 100%)"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <filter id="ng" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
      <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#9FB8FF"/></linearGradient>
    </defs>
    ${rain}
    ${links}${meshDots}
    <path d="${segs}" stroke="#6E98FF" stroke-width="18" opacity=".45" fill="none" filter="url(#ng)" stroke-linecap="round"/>
    <path d="${segs}" stroke="url(#sc)" stroke-width="3.5" fill="none" stroke-opacity=".85" stroke-linecap="round"/>
    ${sNodes.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#fff"/>`).join("")}
    ${keys.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="${RED}" opacity=".35" filter="url(#ng)"/><circle cx="${x}" cy="${y}" r="13" fill="#000C2C" stroke="${RED}" stroke-width="6"/>`).join("")}
  </svg>
  ${logo(1240, 820)}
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
