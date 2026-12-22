// 4G reel, network scenes: the static world. A dense Kathmandu-like tol (no real place) around one
// telecom tower at the origin, in the traffic-jam engine's units (decimetres; x east, y south, z up),
// plus the camera wrapper (3D target), the packet arcs and the elevated "network lanes".
// Everything is built once and is deterministic.
import { makeProj, type Cam, type Proj, type Pt } from "../traffic-jam/CityProj";
import { rand } from "../traffic-jam/theme";
import { VSPEC, type VKind } from "../traffic-jam/CitySim";

export type V3 = [number, number, number];
export type RGB = [number, number, number];
export type NCam = Cam & { tz: number };

// Re-map world points before projecting (used for the 3D camera target and for vehicles on a slope).
export const wrapProj = (B: Proj, map: (x: number, y: number, z: number) => V3, cam: V3): Proj => {
  const p3 = (x: number, y: number, z = 0) => {
    const m = map(x, y, z);
    return B.p3(m[0], m[1], m[2]);
  };
  const p = (x: number, y: number, z = 0): Pt => {
    const r = p3(x, y, z);
    return [r[0], r[1]];
  };
  const depth = (x: number, y: number, z = 0) => p3(x, y, z)[2];
  const f = B.cam.dist * B.cam.zoom;
  const scaleAt = (x: number, y: number, z = 0) => f / depth(x, y, z);
  const affine = (x: number, y: number, h: number, z = 0) => {
    const ch = Math.cos(h), sh = Math.sin(h);
    const o = p(x, y, z), a = p(x + ch * 10, y + sh * 10, z), b = p(x - sh * 10, y + ch * 10, z);
    return `matrix(${((a[0] - o[0]) / 10).toFixed(4)},${((a[1] - o[1]) / 10).toFixed(4)},${((b[0] - o[0]) / 10).toFixed(4)},${((b[1] - o[1]) / 10).toFixed(4)},${o[0].toFixed(2)},${o[1].toFixed(2)})`;
  };
  const up = (x: number, y: number, z = 0): Pt => {
    const a = p(x, y, z), b = p(x, y, z + 1);
    return [b[0] - a[0], b[1] - a[1]];
  };
  return { p, p3, depth, scaleAt, affine, up, cam: B.cam, camX: cam[0], camY: cam[1], camZ: cam[2] };
};
export const projOf = (c: NCam): Proj => {
  const B = makeProj(c);
  return wrapProj(B, (x, y, z) => [x, y, z - c.tz], [B.camX, B.camY, B.camZ + c.tz]);
};
export const horizonY = (c: NCam) => c.sy - (c.dist * c.zoom * Math.cos(c.pitch)) / Math.sin(c.pitch);

// Zooms in log space; the target moves with 1/zoom so the subject stays framed during a crane.
export const lerpNCam = (a: NCam, b: NCam, t: number): NCam => {
  const l = (x: number, y: number, k = t) => x + (y - x) * k;
  const zoom = Math.exp(l(Math.log(a.zoom), Math.log(b.zoom)));
  const r = Math.abs(1 / b.zoom - 1 / a.zoom);
  const q = r * Math.min(a.zoom, b.zoom) < 0.08 ? t : (1 / zoom - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom);
  return {
    tx: l(a.tx, b.tx, q), ty: l(a.ty, b.ty, q), tz: l(a.tz, b.tz, q),
    yaw: l(a.yaw, b.yaw), pitch: l(a.pitch, b.pitch), dist: l(a.dist, b.dist), zoom,
    sx: l(a.sx, b.sx), sy: l(a.sy, b.sy),
  };
};

// ---------- the tol ----------
export type House = {
  id: number; x: number; y: number; w: number; d: number; fl: number; h: number;
  kind: "rcc" | "brick" | "newari"; wall: RGB; trim: RGB; shop: RGB | null;
  roof: { tank: number; stair: boolean; rebar: boolean; heater: boolean; wash: boolean; plants: boolean; dish: boolean };
  balcony: number; seed: number; hero?: boolean;
  wave: number; // 0..1, order in which the power dies
  nb: [number, number][]; // neighbour in front of the south, west, east walls: [height, gap]
  wifi: number; // -1 none, else order in which the Wi-Fi snaps off
};
export const hexRgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const PAINT = ["#e39aa8", "#9fd0b6", "#ecd488", "#9cc3ea", "#eee6d2", "#eda97a", "#c6b2e0", "#a9dbd0", "#f0c3a8", "#d4e08d", "#f3efe4", "#e7d3b0"].map(hexRgb);
const BRICKS = ["#b25a3c", "#a34f35", "#bd6a48"].map(hexRgb);
const SHOPS = ["#3f6fa8", "#4f8a6b", "#b04a3a", "#8a8f96", "#c9a13b", "#5a5f8f"].map(hexRgb);

export const X_ST = [-3400, -3040, -2690, -2360, -2040, -1730, -1420, -1120, -830, -545, -265, 0, 275, 560, 850, 1150, 1450, 1760, 2080, 2400, 2740, 3080, 3420];
export const Y_ST = [-5200, -4800, -4400, -4020, -3660, -3300, -2960, -2620, -2290, -1960, -1640, -1330, -1030, -740, -455, -180, 90, 390, 680, 970, 1260];
export const HALF_ST = 15;
export const TEMPLE_AT: Pt = [205, 268];
export const PIPAL: Pt = [-196, 300];
export const HERO: Pt = [-405, 340]; // house whose window opens the scene
export const SHELTER = { x: 62, y: 34, w: 52, d: 34, h: 30 };
export const FAR_TOWER: V3 = [1440, -2050, 0];
export const FAR_K = 0.84;
export const HEAD_Z = 492; // antenna head of the hero tower
export const MAST_H = 560;

export type Tree3 = { x: number; y: number; r: number; h: number; tone: number; big?: boolean };
export type World4 = { houses: House[]; trees: Tree3[]; lamps: { x: number; y: number; sx: number; sy: number; s: number }[]; poles: { x: number; y: number; tf?: boolean }[] };

// windows per wall of length `len`, and the window a stream's phone sits in (top floor, south wall)
export const winCols = (len: number) => Math.max(1, Math.floor((len - 5) / 18));
// 0..1: how far the blackout front has to run to reach a point (0 = first to go dark)
export const waveOf = (x: number, y: number) => Math.min(1, Math.max(0, (Math.hypot(x - 900, y + 900) - 200) / 2000));

let W4: World4 | null = null;
export const town = (): World4 => {
  if (W4) return W4;
  const houses: House[] = [];
  const trees: Tree3[] = [];
  let id = 0;
  for (let i = 0; i + 1 < X_ST.length; i++)
    for (let j = 0; j + 1 < Y_ST.length; j++) {
      const x0 = X_ST[i] + HALF_ST + 5, x1 = X_ST[i + 1] - HALF_ST - 5, y0 = Y_ST[j] + HALF_ST + 5, y1 = Y_ST[j + 1] - HALF_ST - 5;
      const nx = 4, ny = 4;
      const cw = (x1 - x0) / nx, cd = (y1 - y0) / ny;
      for (let a = 0; a < nx; a++)
        for (let b = 0; b < ny; b++) {
          const seed = i * 977 + j * 131 + a * 17 + b * 5 + 3;
          const x = x0 + cw * (a + 0.5), y = y0 + cd * (b + 0.5);
          if (Math.abs(x) < 118 && y > -92 && y < 92) continue; // tower compound
          if (Math.abs(x) < 262 && y > 86 && y < 392) continue; // chowk with the temple
          const inner = a > 0 && a < nx - 1 && b > 0 && b < ny - 1;
          if (rand(seed + 40) < (inner ? 0.3 : 0.05)) {
            if (rand(seed + 41) < 0.75) trees.push({ x, y, r: 17 + rand(seed + 42) * 10, h: 34 + rand(seed + 43) * 16, tone: rand(seed + 44) });
            continue;
          }
          const w = cw - 3 - rand(seed + 1) * 9, d = cd - 3 - rand(seed + 2) * 9;
          const south = y > 380;
          const near = Math.hypot(x, y) < 420;
          let fl = 2 + Math.floor(rand(seed + 3) * (south ? 2.4 : near ? 3 : 4.4));
          if (y > 900) fl = Math.min(fl, 2);
          const front = y > HERO[1] + 30 && y < 900 && x > HERO[0] - 130 && x < HERO[0] + 50; // keep the hero window in sight
          if (front) fl = Math.min(fl, 2);
          const kr = rand(seed + 4);
          const kind: House["kind"] = kr < 0.13 && fl <= 4 ? "newari" : kr < 0.32 ? "brick" : "rcc";
          const wall = kind === "rcc" ? PAINT[Math.floor(rand(seed + 5) * PAINT.length)] : BRICKS[Math.floor(rand(seed + 5) * BRICKS.length)];
          const r = (k: number) => rand(seed + 50 + k);
          houses.push({
            id: id++, x: x + (rand(seed + 6) - 0.5) * 3, y: y + (rand(seed + 7) - 0.5) * 3, w, d, fl, h: fl * 30 + 3,
            kind, wall, trim: kind === "rcc" ? [236, 230, 216] : [214, 190, 160],
            shop: (a === 0 || a === nx - 1 || b === 0 || b === ny - 1) && rand(seed + 8) < 0.6 ? SHOPS[Math.floor(rand(seed + 9) * SHOPS.length)] : null,
            roof: { tank: r(0) < 0.62 ? (r(1) < 0.62 ? 1 : 2) : 0, stair: r(2) < 0.55, rebar: r(3) < 0.42, heater: r(4) < 0.3, wash: r(5) < 0.26, plants: r(6) < 0.4, dish: r(7) < 0.3 },
            balcony: r(8) < 0.55 ? 1 + Math.floor(r(9) * Math.max(1, fl - 1)) : 0,
            seed, wave: 0, wifi: -1, nb: [[0, 0], [0, 0], [0, 0]],
          });
        }
    }
  // the hero house: the nearest lot to HERO, always three storeys, pink, brightly lit
  let best = houses[0], bd = 1e9;
  for (const h of houses) {
    const q = Math.hypot(h.x - HERO[0], h.y - HERO[1]);
    if (q < bd) {
      bd = q;
      best = h;
    }
  }
  Object.assign(best, { hero: true, kind: "rcc", fl: 4, h: 123, wall: hexRgb("#ea9f9b"), balcony: 0, shop: null, w: 60, d: 58 });
  for (const h of houses) if (h.y > HERO[1] + 30 && h.y < 900 && h.x > HERO[0] - 130 && h.x < HERO[0] + 50) h.roof = { ...h.roof, rebar: false, stair: false, wash: false, tank: 0 };
  best.roof = { tank: 1, stair: true, rebar: false, heater: false, wash: true, plants: true, dish: false };
  // power dies as a front running from the far right toward the camera; the hero house goes last
  for (const h of houses) h.wave = h.hero ? 1 : h.y < -2150 - rand(h.seed + 3.3) * 500 ? 9 : waveOf(h.x, h.y); // 9: another feeder, far across the valley, keeps its lights
  // the house in front of each wall (to skip what it hides)
  const cell = new Map<string, House[]>();
  const ck = (x: number, y: number) => `${Math.floor(x / 90)},${Math.floor(y / 90)}`;
  for (const h of houses) {
    const k = ck(h.x, h.y);
    const l = cell.get(k);
    if (l) l.push(h);
    else cell.set(k, [h]);
  }
  for (const h of houses)
    for (let ax = -1; ax <= 1; ax++)
      for (let ay = -1; ay <= 1; ay++)
        for (const o of cell.get(ck(h.x + ax * 90, h.y + ay * 90)) ?? []) {
          if (o === h) continue;
          const dx = o.x - h.x, dy = o.y - h.y;
          const gx = Math.abs(dx) - (o.w + h.w) / 2, gy = Math.abs(dy) - (o.d + h.d) / 2;
          if (dy > 0 && gy >= -1 && gy < 26 && Math.abs(dx) < h.w * 0.3) h.nb[0] = [o.h, Math.max(1, gy)];
          if (dx < 0 && gx >= -1 && gx < 26 && Math.abs(dy) < h.d * 0.3) h.nb[1] = [o.h, Math.max(1, gx)];
          if (dx > 0 && gx >= -1 && gx < 26 && Math.abs(dy) < h.d * 0.3) h.nb[2] = [o.h, Math.max(1, gx)];
        }
  // Wi-Fi symbols on a spread of roofs that the wide view sees well
  const cand = houses.filter((h) => !h.hero && h.y > -330 && h.y < 660 && Math.abs(h.x + 60) < 640 && h.kind !== "newari");
  const picked: House[] = [best];
  for (const h of cand.sort((p, q) => rand(p.seed + 77) - rand(q.seed + 77))) {
    if (picked.length >= 24) break;
    if (picked.every((p) => Math.hypot(p.x - h.x, p.y - h.y) > 118)) picked.push(h);
  }
  picked.sort((p, q) => rand(p.seed + 78) - rand(q.seed + 78)).forEach((h, i) => (h.wifi = i / (picked.length - 1)));

  const lamps: World4["lamps"] = [];
  const poles: World4["poles"] = [];
  Y_ST.forEach((sy, j) => {
    if (sy < -1100) return;
    for (let x = -1100; x <= 1100; x += 120) {
      const o = (j % 2) * 60;
      if (Math.abs(x + o) < 150 && sy === 90) continue;
      if (rand(x + sy * 3) < 0.7) lamps.push({ x: x + o, y: sy - HALF_ST - 1, sx: 0, sy: 1, s: x + sy });
      if (Math.abs(sy) < 1000 && rand(x * 2 + sy) < 0.5) poles.push({ x: x + o + 40, y: sy + HALF_ST + 2 });
    }
  });
  X_ST.forEach((sx, i) => {
    if (Math.abs(sx) > 1200) return;
    for (let y = -1000; y <= 1200; y += 130) {
      if (sx === 0 && y < 400 && y > -190) continue;
      if (rand(sx + y * 7) < 0.7) lamps.push({ x: sx - HALF_ST - 1, y: y + (i % 2) * 60, sx: 1, sy: 0, s: sx * 2 + y });
    }
  });
  lamps.push({ x: -120, y: 120, sx: 0.7, sy: 0.7, s: 3 }, { x: 128, y: 120, sx: -0.7, sy: 0.7, s: 4 }, { x: -110, y: 372, sx: 0.6, sy: -0.8, s: 5 }, { x: 100, y: 376, sx: -0.6, sy: -0.8, s: 6 });
  poles.push({ x: 150, y: 108, tf: true }, { x: 240, y: 120 }, { x: -140, y: 108 }, { x: -240, y: 112 }, { x: -246, y: 372 }, { x: 246, y: 380 });
  trees.push({ x: PIPAL[0], y: PIPAL[1], r: 34, h: 62, tone: 0.25, big: true }, { x: 130, y: 356, r: 20, h: 38, tone: 0.6 }, { x: 250, y: 176, r: 19, h: 40, tone: 0.4 }, { x: -100, y: -100, r: 20, h: 40, tone: 0.5 }, { x: 112, y: -98, r: 18, h: 36, tone: 0.7 });
  W4 = { houses, trees, lamps, poles };
  return W4;
};

// ---------- packet arcs: one phone (a dark window) -> the antenna head ----------
export type Stream = { house: House; from: V3; to: V3; c: V3; pts: V3[]; cum: number[]; len: number; t0: number; early: boolean; seed: number; col: number };
let ST: Stream[] | null = null;
export const streams = (): Stream[] => {
  if (ST) return ST;
  const hs = town().houses.filter((h) => h.y > -520 && h.y < 700 && Math.abs(h.x) < 760 && Math.hypot(h.x, h.y) > 150);
  const picked: House[] = [];
  for (const h of hs.sort((p, q) => rand(p.seed + 91) - rand(q.seed + 91))) {
    if (picked.length >= 52) break;
    if (picked.every((p) => Math.hypot(p.x - h.x, p.y - h.y) > 88)) picked.push(h);
  }
  ST = picked.map((h, i) => {
    const r = rand(h.seed + 5.5);
    const m = winCols(h.w);
    const col = Math.floor(r * m);
    const from: V3 = [h.x - h.w / 2 + ((col + 0.5) / m) * h.w, h.y + h.d / 2 + 1, h.fl * 30 - 14];
    const az = Math.atan2(h.y, h.x) + (rand(h.seed + 6.1) - 0.5) * 0.3;
    const to: V3 = [Math.cos(az) * 13, Math.sin(az) * 13, HEAD_Z - 8 + rand(h.seed + 8) * 22];
    const dist = Math.hypot(h.x, h.y);
    const c: V3 = [from[0] * 0.55, from[1] * 0.55, Math.max(HEAD_Z + 40 + dist * 0.18, 560) + rand(h.seed + 9) * 60];
    const pts: V3[] = [];
    const cum: number[] = [];
    let acc = 0;
    const N = 26;
    for (let k = 0; k <= N; k++) {
      const t = k / N, u = 1 - t;
      const p: V3 = [0, 1, 2].map((q) => u * u * from[q] + 2 * u * t * c[q] + t * t * to[q]) as V3;
      if (k > 0) acc += Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1], p[2] - pts[k - 1][2]);
      pts.push(p);
      cum.push(acc);
    }
    return { house: h, from, to, c, pts, cum, len: acc, t0: rand(h.seed + 10), early: i % 6 === 0, seed: h.seed, col };
  });
  return ST;
};

export type Path3 = { pts: V3[]; cum: number[]; len: number };
export const at3 = (P: Path3, s: number): { p: V3; h: number; sl: number } => {
  const t = Math.max(0, Math.min(P.len, s));
  let lo = 0, hi = P.cum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (P.cum[m] <= t) lo = m;
    else hi = m;
  }
  const A = P.pts[lo], B = P.pts[hi];
  const k = (s - P.cum[lo]) / (P.cum[hi] - P.cum[lo] || 1);
  const p: V3 = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
  const dx = B[0] - A[0], dy = B[1] - A[1];
  return { p, h: Math.atan2(dy, dx), sl: (B[2] - A[2]) / (Math.hypot(dx, dy) || 1) };
};

// ---------- the network lanes: glowing ramps that climb to the antenna head ----------
export type Ribbon = Path3 & { lanes: number[]; half: number; id: number };
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const spline = (k: V3[], n = 12): Path3 => {
  const pts: V3[] = [];
  for (let i = 0; i + 1 < k.length; i++) {
    const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)];
    for (let j = 0; j < n; j++) pts.push([0, 1, 2].map((q) => cr(a[q], b[q], c[q], d[q], j / n)) as V3);
  }
  pts.push(k[k.length - 1]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return { pts, cum, len: cum[cum.length - 1] };
};
let RB: Ribbon[] | null = null;
export const ribbons = (): Ribbon[] => {
  if (RB) return RB;
  // from far (near the camera) to the tower head
  RB = [
    { ...spline([[70, 1000, 62], [62, 820, 86], [40, 640, 134], [18, 460, 214], [6, 300, 312], [0, 170, 400], [0, 62, 462]]), lanes: [-52, -17.5, 17.5, 52], half: 74, id: 0 },
    { ...spline([[-640, 560, 70], [-520, 470, 104], [-390, 360, 168], [-268, 250, 256], [-160, 150, 356], [-54, 50, 458]]), lanes: [-15, 16], half: 33, id: 1 },
    { ...spline([[640, 520, 70], [530, 430, 104], [400, 330, 168], [276, 230, 256], [164, 138, 356], [54, 46, 458]]), lanes: [-16, 15], half: 33, id: 2 },
  ];
  return RB;
};

// Bumper-to-bumper slots on every lane (index 0 waits at the tower).
export type Slot = { id: number; r: number; off: number; back: number; kind: VKind; tint: number; stream: number; k: number; delay: number };
let SL: Slot[] | null = null;
export const slots = (): Slot[] => {
  if (SL) return SL;
  const out: Slot[] = [];
  let id = 1;
  ribbons().forEach((R, r) => {
    R.lanes.forEach((off, l) => {
      let back = 10 + rand(r * 9 + l) * 14;
      let n = 0;
      while (back < R.len - 30) {
        const q = rand(id * 3.17 + r * 5 + l);
        let kind: VKind = q < 0.3 ? "bike" : q < 0.44 ? "scooter" : q < 0.72 ? "car" : q < 0.84 ? "suv" : q < 0.95 ? "micro" : "tempo";
        if (r > 0 && kind === "micro" && l === 0) kind = "car";
        const sp = VSPEC[kind];
        back += sp.len / 2;
        const small = sp.len < 22;
        out.push({ id, r, off: off + (small ? (rand(id * 1.9) - 0.5) * 12 : (rand(id * 1.9) - 0.5) * 3), back, kind, tint: rand(id * 9.1 + 4), stream: 0, k: n, delay: rand(id * 2.3) });
        if (small && rand(id * 4.4) < 0.6) out.push({ id: id + 500, r, off: off + (out[out.length - 1].off > off ? -8 : 8), back: back + 4, kind: "bike", tint: rand(id * 5.1), stream: 0, k: n, delay: rand(id * 7.3) });
        back += sp.len / 2 + 5 + rand(id * 6.1) * 4;
        id++;
        n++;
      }
    });
  });
  // bikes filtering between the lanes of the main ramp (very Kathmandu)
  for (let i = 0; i < 14; i++) out.push({ id: 900 + i, r: 0, off: [0, 35, -35][i % 3] + (rand(i * 3.3) - 0.5) * 3, back: 60 + i * 74 + rand(i) * 30, kind: rand(i * 8.8) < 0.5 ? "bike" : "scooter", tint: rand(i * 6.6 + 2), stream: 0, k: i, delay: rand(i * 1.1) });
  const S = streams().length;
  out.forEach((s, i) => {
    s.stream = (i * 7 + s.r * 3) % S;
    s.k = Math.floor(i / S) + (i % 3);
  });
  SL = out;
  return out;
};
