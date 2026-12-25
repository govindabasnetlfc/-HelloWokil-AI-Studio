// HelloWokil leadership iPhone wallpapers (CEO, CTO, COO).
// Writes one HTML page per wallpaper next to this file, then screenshots each at 1290×2796
// (iPhone Pro Max size; iOS scales it for smaller phones) into exports/leadership-wallpapers/.
// Also writes a lock-screen preview sheet with a sample clock (preview only, not a wallpaper).
// Run: node print/leadership-wallpapers/build.cjs
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const DIR = __dirname;
const ROOT = path.resolve(DIR, "../..");
const OUT = path.join(ROOT, "exports/leadership-wallpapers");
const W = 1290;
const H = 2796;
const NAVY = "#001038";
const RED = "#E3101E";

const rel = (p) => path.relative(DIR, path.join(ROOT, p)).split(path.sep).join("/");
const LOGO = rel("remotion/public/brand/hello-wokil-logo.png");
const FONTS = rel("remotion/public/fonts");
const nepal = JSON.parse(fs.readFileSync(path.join(ROOT, "remotion/src/reels/women-safety/nepal-outline.json"), "utf8"));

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

const css = `
@font-face{font-family:Mukta;font-weight:500;src:url(${FONTS}/mukta-devanagari-500-normal.woff2) format('woff2');unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF;}
@font-face{font-family:Mukta;font-weight:700;src:url(${FONTS}/mukta-devanagari-700-normal.woff2) format('woff2');unicode-range:U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF;}
@font-face{font-family:Manrope;font-weight:600;src:url(${FONTS}/manrope-latin-600-normal.woff2) format('woff2');}
@font-face{font-family:Manrope;font-weight:800;src:url(${FONTS}/manrope-latin-800-normal.woff2) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000A22}
.abs{position:absolute}
.base{position:absolute;inset:0;background:
  radial-gradient(1100px 900px at 50% 1420px, rgba(20,60,150,.55) 0%, rgba(20,60,150,0) 65%),
  radial-gradient(900px 700px at 50% 2500px, rgba(227,16,30,.10) 0%, rgba(227,16,30,0) 70%),
  linear-gradient(180deg,#00040F 0%, #000C2C 38%, #001240 58%, #000820 100%);}
.vignette{position:absolute;inset:0;background:radial-gradient(1500px 2400px at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%);}
.grain{position:absolute;inset:0;opacity:.07;mix-blend-mode:overlay}
.giant{position:absolute;left:0;right:0;text-align:center;font-family:'Inter Display';font-weight:900;font-size:560px;letter-spacing:-10px;line-height:1;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.11)}
.giant.fill{color:rgba(255,255,255,.025)}
.halo{position:absolute;border-radius:50%;background:radial-gradient(closest-side, rgba(46,98,217,.62), rgba(46,98,217,.18) 55%, rgba(46,98,217,0))}
.logo{position:absolute;display:block;filter:drop-shadow(0 0 2.5px rgba(255,255,255,.95)) drop-shadow(0 0 30px rgba(150,185,255,.5)) drop-shadow(0 34px 50px rgba(0,0,0,.65))}
.sheen{position:absolute;-webkit-mask-size:100% 100%;mask-size:100% 100%;background:linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.55) 44%, rgba(255,255,255,0) 56%);mix-blend-mode:screen}
.id{position:absolute;left:90px;right:90px;top:1830px;text-align:center;color:#fff}
.first{font-family:'Inter Display';font-weight:800;font-size:168px;letter-spacing:-5px;line-height:1}
.last{font-family:'Inter Display';font-weight:300;font-size:74px;letter-spacing:12px;text-transform:uppercase;color:rgba(255,255,255,.84);margin-top:22px;line-height:1.1}
.role{display:flex;align-items:center;justify-content:center;gap:26px;margin-top:52px}
.pill{background:${RED};color:#fff;font-family:Manrope;font-weight:800;font-size:44px;letter-spacing:7px;padding:14px 30px 14px 37px;border-radius:999px;box-shadow:0 0 70px rgba(227,16,30,.6), inset 0 2px 0 rgba(255,255,255,.35)}
.roletxt{font-family:Manrope;font-weight:600;font-size:44px;color:rgba(255,255,255,.88);letter-spacing:.5px}
.rule{width:520px;height:2px;margin:62px auto 0;background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.35), rgba(255,255,255,0))}
.slogan{font-family:Mukta;font-weight:500;font-size:46px;color:rgba(255,255,255,.74);margin-top:34px;line-height:1.3}
.url{font-family:Manrope;font-weight:600;font-size:30px;letter-spacing:8px;color:rgba(255,255,255,.38);margin-top:18px;text-transform:uppercase}
`;

const grain = `<svg class="grain" width="${W}" height="${H}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;

function logo(top, width, cx = W / 2) {
  const h = width * 798 / 1320, left = cx - width / 2;
  return `<div class="halo" style="left:${cx - width * 0.75}px;top:${top + h / 2 - width * 0.55}px;width:${width * 1.5}px;height:${width * 1.1}px"></div>
  <img class="logo" src="${LOGO}" style="left:${left}px;top:${top}px;width:${width}px"/>
  <div class="sheen" style="left:${left}px;top:${top}px;width:${width}px;height:${h}px;-webkit-mask-image:url(${LOGO});mask-image:url(${LOGO})"></div>`;
}
function idBlock(p, top = 1830) {
  return `<div class="id" style="top:${top}px">
    <div class="first">${p.first}</div>
    <div class="last">${p.last}</div>
    <div class="role"><span class="pill">${p.role}</span><span class="roletxt">${p.roleLong}</span></div>
    <div class="rule"></div>
    <div class="slogan">नजिरदेखि मस्यौदासम्म, एकै ठाउँमा।</div>
    <div class="url">hellowokil.com</div>
  </div>`;
}

function stars(seed, n, y0, y1) {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), rad = 0.8 + r() * 2.2, o = 0.15 + r() * 0.55;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"/>`;
  }
  return s;
}

// ---------- CEO: vision. Himalaya at dawn, the logo's red swoosh as a sweeping trajectory ----------
// smooth value noise, so the ridges look like real mountains rather than waves
function noise1(seed) {
  const r = rng(seed);
  const v = Array.from({ length: 64 }, () => r());
  return (t) => {
    const i = Math.floor(t), f = t - i, u = (1 - Math.cos(f * Math.PI)) / 2;
    return v[i & 63] * (1 - u) + v[(i + 1) & 63] * u;
  };
}
function ridge(seed, base, amp) {
  const n1 = noise1(seed), n2 = noise1(seed + 100), n3 = noise1(seed + 200);
  const pts = [];
  for (let x = -40; x <= W + 40; x += 10) {
    const h = 0.58 * n1(x / 330) + 0.3 * n2(x / 120) + 0.12 * Math.abs(n3(x / 38) - 0.5) * 2;
    pts.push([x, base - amp * h]);
  }
  return pts;
}
const ridgeLine = (pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");
const ridgePath = (pts, bottom) => `M${pts[0][0]},${bottom} L` + ridgeLine(pts).slice(1) + ` L${pts[pts.length - 1][0]},${bottom} Z`;
function mountain(pts, id, top, bottom, c0, c1, snow) {
  const minY = Math.min(...pts.map((q) => q[1]));
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${bottom}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>
    <linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="${minY}" x2="0" y2="${minY + snow}"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="#DCE6FF" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <path d="${ridgePath(pts, bottom)}" fill="url(#${id})"/>
    <path d="${ridgePath(pts, bottom)}" fill="url(#${id}s)"/>
    <path d="${ridgeLine(pts)}" fill="none" stroke="#BFD0FF" stroke-opacity=".35" stroke-width="3" stroke-linejoin="round"/>`;
}
// a tapered red swoosh under the logo, rising to the right (an echo of the logo's own swoosh)
const RIBBON_EDGE = "M -60,1470 C 250,1850 800,1890 1350,1270";
const RIBBON = RIBBON_EDGE + " L 1350,1288 C 820,1935 240,1925 -60,1575 Z";
function ceo(p) {
  const back = ridge(3, 1360, 330);
  const mid = ridge(8, 1450, 230);
  const front = ridge(13, 1560, 130);
  return `
  <div class="base"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3101E" stop-opacity="0"/><stop offset="1" stop-color="#E3101E" stop-opacity=".22"/></linearGradient>
      <linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A3A82"/><stop offset="1" stop-color="#0A1C4A"/></linearGradient>
      <linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E2662"/><stop offset="1" stop-color="#061336"/></linearGradient>
      <linearGradient id="r3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071A48"/><stop offset="1" stop-color="#030B24"/></linearGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
      <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030B24"/><stop offset=".45" stop-color="#030B24" stop-opacity=".6"/><stop offset="1" stop-color="#030B24" stop-opacity="0"/></linearGradient>
    </defs>
    ${stars(5, 170, 0, 1200)}
    <rect x="0" y="900" width="${W}" height="460" fill="url(#sky)"/>
    <ellipse cx="${W / 2}" cy="1330" rx="520" ry="120" fill="#E3101E" opacity=".35" filter="url(#glow)"/>
    ${mountain(back, "m1", 1000, 1700, "#1D3F8C", "#0A1A48", 120)}
    ${mountain(mid, "m2", 1150, 1700, "#10296A", "#061234", 90)}
    ${mountain(front, "m3", 1330, 1700, "#081B4C", "#030B24", 40)}
    <rect x="0" y="1690" width="${W}" height="${H - 1690}" fill="url(#fadeDown)"/>
  </svg>
  <div class="giant fill" style="top:780px">${p.role}</div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <linearGradient id="rib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B00714"/><stop offset=".45" stop-color="${RED}"/><stop offset="1" stop-color="#FF4A55"/></linearGradient>
      <filter id="rg" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
    </defs>
    <path d="${RIBBON}" fill="${RED}" opacity=".55" filter="url(#rg)"/>
    <path d="${RIBBON}" fill="url(#rib)"/>
    <path d="${RIBBON_EDGE}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linecap="round"/>
  </svg>
  ${logo(1170, 900)}
  ${idBlock(p)}
  <div class="vignette"></div>${grain}`;
}

// ---------- CTO: technology. Circuit traces (from the logo's laptop) converge on a code window ----------
function cto(p) {
  const r = rng(21);
  const win = { x: 175, y: 1110, w: 940, h: 640 };
  let traces = "";
  let nodes = "";
  const addTrace = (pts, red) => {
    const d = "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" L");
    if (red) {
      traces += `<path d="${d}" stroke="${RED}" stroke-width="14" fill="none" opacity=".35" filter="url(#tg)" stroke-linejoin="round"/>`;
      traces += `<path d="${d}" stroke="${RED}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    } else {
      traces += `<path d="${d}" stroke="#7FA2FF" stroke-opacity=".22" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    }
    const [ex, ey] = pts[0];
    nodes += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${red ? 15 : 9}" fill="#000C2C" stroke="${red ? RED : "rgba(127,162,255,.4)"}" stroke-width="${red ? 6 : 3}"/>`;
  };
  // left side: start inside the left margin, step right with a 45° bend, enter the window's left edge
  for (let i = 0; i < 7; i++) {
    const ty = win.y + 70 + i * 82;
    const sx = 40 + r() * 70, sy = ty + (r() - 0.5) * 300;
    const bx = win.x - 60 - r() * 30;
    addTrace([[sx, sy], [bx - Math.abs(sy - ty), sy], [bx, ty], [win.x, ty]], i % 3 === 1);
  }
  for (let i = 0; i < 7; i++) {
    const ty = win.y + 70 + i * 82;
    const sx = W - 40 - r() * 70, sy = ty + (r() - 0.5) * 300;
    const bx = win.x + win.w + 60 + r() * 30;
    addTrace([[sx, sy], [bx + Math.abs(sy - ty), sy], [bx, ty], [win.x + win.w, ty]], i % 3 === 2);
  }
  // from above: a few traces fall from the dark sky into the top edge
  for (let i = 0; i < 6; i++) {
    const tx = win.x + 110 + i * 145;
    const sy = 880 + r() * 90;
    addTrace([[tx + (i - 2.5) * 40, sy], [tx + (i - 2.5) * 40, win.y - 70], [tx, win.y - 30], [tx, win.y]], i === 1 || i === 4);
  }
  // dot grid
  let dots = "";
  for (let y = 40; y < H; y += 46) for (let x = 25; x < W; x += 46) dots += `<circle cx="${x}" cy="${y}" r="1.8"/>`;
  return `
  <div class="base"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <filter id="tg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
      <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity="1"/><stop offset=".75" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="m"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
    </defs>
    <g fill="#8FB0FF" opacity=".10" mask="url(#m)">${dots}</g>
    ${traces}${nodes}
  </svg>
  <div class="giant" style="top:760px;font-family:'JetBrains Mono';font-weight:800;letter-spacing:0">${p.role}</div>
  <div class="abs" style="left:${win.x}px;top:${win.y}px;width:${win.w}px;height:${win.h}px;border-radius:56px;overflow:hidden;
      box-shadow:0 70px 140px rgba(0,0,0,.55), 0 0 0 14px rgba(255,255,255,.04), 0 40px 160px rgba(227,16,30,.22), inset 0 2px 0 rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.32);background:linear-gradient(160deg, rgba(120,160,255,.16), rgba(255,255,255,.03) 60%);backdrop-filter:blur(26px)">
    <div style="height:104px;background:rgba(255,255,255,.07);display:flex;align-items:center;padding:0 44px;gap:20px;border-bottom:2px solid rgba(255,255,255,.12)">
      <span style="width:26px;height:26px;border-radius:50%;background:${RED};box-shadow:0 0 18px rgba(227,16,30,.8)"></span>
      <span style="width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.55)"></span>
      <span style="width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.28)"></span>
      <span style="flex:1;text-align:center;font-family:'JetBrains Mono';font-weight:500;font-size:32px;color:rgba(255,255,255,.62);letter-spacing:1px;margin-right:110px">~/hellowokil</span>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font-family:'JetBrains Mono';font-weight:700;font-size:30px;color:rgba(255,255,255,.62)">&gt; build --for nepal<span style="display:inline-block;width:18px;height:34px;background:${RED};margin-left:10px;vertical-align:-6px;box-shadow:0 0 14px rgba(227,16,30,.9)"></span></div>
  </div>
  ${logo(win.y + 118, 700)}
  ${idBlock(p)}
  <div class="vignette"></div>${grain}`;
}

// ---------- COO: operations. Nepal (official map) with every city routed into HelloWokil ----------
function coo(p) {
  const mapW = 1150, k = mapW / nepal.w, mapX = 70, mapY = 840;
  const lonlat = (lon, lat) => [
    mapX + ((lon - 80.0306) / (88.1703 - 80.0306)) * nepal.w * k,
    mapY + ((30.4169 - lat) / (30.4169 - 26.3441)) * nepal.h * k,
  ];
  const lg = { w: 600, y: 1440 };
  const hub = lonlat(85.324, 27.7172); // Kathmandu
  const cities = [
    ["Dhangadhi", 80.5937, 28.6852], ["Mahendranagar", 80.18, 28.96], ["Nepalgunj", 81.616, 28.05], ["Surkhet", 81.633, 28.6],
    ["Jumla", 82.18, 29.27], ["Butwal", 83.448, 27.7], ["Pokhara", 83.9856, 28.2096], ["Birgunj", 84.877, 27.0104],
    ["Janakpur", 85.926, 26.7288], ["Dharan", 87.283, 26.812], ["Biratnagar", 87.2718, 26.4525], ["Ilam", 87.93, 26.91],
    ["Bhadrapur", 88.09, 26.55], ["Dhankuta", 87.34, 26.98],
  ].map(([n, lo, la]) => [n, ...lonlat(lo, la)]);
  let routes = "", pins = "";
  for (const [, x, y] of cities) {
    const mx = (x + hub[0]) / 2, my = Math.min(y, hub[1]) - 120 - Math.abs(x - hub[0]) * 0.12;
    const d = `M${x.toFixed(1)},${y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${hub[0].toFixed(1)},${hub[1].toFixed(1)}`;
    routes += `<path d="${d}" stroke="${RED}" stroke-width="12" opacity=".28" fill="none" filter="url(#cg)"/>`;
    routes += `<path d="${d}" stroke="url(#rt)" stroke-width="4.5" fill="none" stroke-dasharray="2 14" stroke-linecap="round"/>`;
    pins += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="34" fill="none" stroke="${RED}" stroke-opacity=".28" stroke-width="3"/>`;
    pins += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="20" fill="none" stroke="${RED}" stroke-opacity=".55" stroke-width="3"/>`;
    pins += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="${RED}"/>`;
  }
  // the hub hands everything down into HelloWokil
  const link = `M${hub[0].toFixed(1)},${hub[1].toFixed(1)} C${hub[0].toFixed(1)},${(hub[1] + 90).toFixed(1)} ${W / 2},${lg.y - 120} ${W / 2},${lg.y + 30}`;
  routes += `<path d="${link}" stroke="${RED}" stroke-width="22" opacity=".35" fill="none" filter="url(#cg)"/><path d="${link}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  pins += `<circle cx="${hub[0]}" cy="${hub[1]}" r="60" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/><circle cx="${hub[0]}" cy="${hub[1]}" r="36" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><circle cx="${hub[0]}" cy="${hub[1]}" r="17" fill="#fff"/>`;
  const named = { Kathmandu: hub, Pokhara: null, Biratnagar: null, Nepalgunj: null, Dhangadhi: null };
  for (const [n, x, y] of cities) if (n in named) named[n] = [x, y];
  const off = { Kathmandu: [0, -80], Pokhara: [0, -54], Biratnagar: [0, 64], Nepalgunj: [0, 62], Dhangadhi: [14, 66] };
  const labels = Object.entries(named).map(([n, q]) => `<text x="${(q[0] + off[n][0]).toFixed(1)}" y="${(q[1] + off[n][1]).toFixed(1)}" text-anchor="middle" font-family="Manrope" font-weight="${n === "Kathmandu" ? 800 : 600}" font-size="${n === "Kathmandu" ? 34 : 26}" letter-spacing="2" stroke="#061436" stroke-width="12" stroke-linejoin="round" paint-order="stroke" fill="#fff" fill-opacity="${n === "Kathmandu" ? 0.95 : 0.62}">${n.toUpperCase()}</text>`).join("");
  let dots = "";
  for (let y = 0; y < nepal.h * k + 20; y += 18) for (let x = mapX; x < mapX + mapW; x += 18) dots += `<circle cx="${x}" cy="${y}" r="3.2"/>`;
  const outline = `<g transform="translate(${mapX} ${mapY}) scale(${k})"><path d="${nepal.path}"/><path d="${nepal.claim}"/></g>`;
  return `
  <div class="base"></div>
  <svg class="abs" style="left:0;top:0" width="${W}" height="${H}">
    <defs>
      <clipPath id="np">${outline}</clipPath>
      <filter id="cg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="mg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="22"/></filter>
      <linearGradient id="rt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF5A64"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
    </defs>
    ${stars(9, 120, 0, 900)}
    <g fill="#2E62D9" opacity=".55" filter="url(#mg)">${outline}</g>
    <g fill="#0B2560">${outline}</g>
    <g clip-path="url(#np)"><g transform="translate(0 ${mapY})" fill="#9DB8FF" opacity=".22">${dots}</g></g>
    <g fill="none" stroke="#C9D8FF" stroke-opacity=".7" stroke-width="${(3 / k).toFixed(2)}" stroke-linejoin="round">${outline.replace(/<path /g, '<path vector-effect="non-scaling-stroke" ')}</g>
    ${routes}${pins}${labels}
  </svg>
  <div class="giant fill" style="top:600px;opacity:.7">${p.role}</div>
  ${logo(lg.y, lg.w)}
  ${idBlock(p, 1872)}
  <div class="vignette"></div>${grain}`;
}

const BUILD = { ceo, cto, coo };
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;

// preview: the three wallpapers in phone frames with a sample lock-screen clock
function previewPage(files) {
  const phone = (f, i) => `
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
    @font-face{font-family:Mukta;font-weight:500;src:url(${FONTS}/mukta-devanagari-500-normal.woff2) format('woff2');}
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
