// 4G reel, network scenes: the live tol. One canvas painted per frame as a pure function of the
// absolute frame, shared by Hood and Battery so the camera and the traffic run on across the cut.
import React, { useLayoutEffect, useRef } from "react";
import { type Pt } from "../traffic-jam/CityProj";
import { drawTemple, drawTree, newLayers } from "../traffic-jam/CityDraw";
import { drawVehicle } from "../traffic-jam/VehTopDown";
import { VSPEC, type VKind, type VSnap } from "../traffic-jam/CitySim";
import { rand } from "../traffic-jam/theme";
import { cl, css, farTowerHead, hazeT, mixC, mul, paintCompound, paintHouse, paintNode, paintSky, paintTower, poly, sm, spot, tone, trace, type Ctx, type Env, type G, type NodeTone } from "./NetPaint";
import { at3, FAR_K, FAR_TOWER, HALF_ST, HEAD_Z, horizonY, lerpNCam, projOf, ribbons, slots, streams, TEMPLE_AT, town, waveOf, winCols, wrapProj, X_ST, Y_ST, type House, type NCam, type RGB, type Ribbon, type Slot, type Stream, type V3 } from "./NetWorld";
import { netCues } from "./NetCues";

const rad = (d: number) => (d * Math.PI) / 180;
const io = (t: number) => {
  const x = cl(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const outC = (t: number) => 1 - Math.pow(1 - cl(t), 3);
const rp = (f: number, a: number, b: number) => cl((f - a) / (b - a));

// ---------- camera ----------
const hero = () => town().houses.find((h) => h.hero)!;
export const heroWindow = (): { c: V3; w: number; h: number } => {
  const h = hero();
  const m = winCols(h.w);
  return { c: [h.x - h.w / 2 + (1.5 / m) * h.w, h.y + h.d / 2, 60 + 14.7 + 0.05], w: 10.5, h: 14.5 };
};
type Key = { f: number; cam: NCam; e?: (t: number) => number };
let KEYS: Key[] | null = null;
const keys = (): Key[] => {
  if (KEYS) return KEYS;
  const q = netCues();
  const w = heroWindow();
  const k = (tx: number, ty: number, tz: number, yaw: number, pitch: number, dist: number, zoom: number, sx: number, sy: number): NCam => ({ tx, ty, tz, yaw: rad(yaw), pitch: rad(pitch), dist, zoom, sx, sy });
  KEYS = [
    { f: q.start, cam: k(w.c[0], w.c[1], w.c[2], -10, 77, 620, 74, 540, 1000) },
    { f: q.akhir + 7, cam: k(w.c[0], w.c[1], w.c[2], -11, 77, 620, 54, 540, 1000), e: (t) => t },
    { f: q.whyEnd - 4, cam: k(-26, 40, 0, -32, 68, 1520, 1.36, 600, 1330), e: (t) => 1 - Math.pow(1 - t, 2.6) },
    { f: q.band + 8, cam: k(-34, 50, 0, -25, 66.5, 1440, 1.46, 600, 1350), e: (t) => t },
    { f: q.tower - 2, cam: k(-24, 50, 0, -21, 67, 1380, 1.53, 600, 1370), e: (t) => t },
    { f: q.uhi + 4, cam: k(0, 0, 262, -17, 71, 1150, 1.78, 640, 925), e: io },
    { f: q.swoop + 2, cam: k(0, 0, 270, -11, 70, 1120, 1.88, 640, 925), e: (t) => t },
    { f: q.network - 3, cam: k(26, 500, 190, 9, 61, 660, 2.35, 545, 1500), e: io },
    { f: q.jam + 9, cam: k(20, 480, 200, 3, 60, 620, 2.72, 540, 1575), e: (t) => t },
    { f: q.bTower + 3, cam: k(0, 0, 210, -15, 72, 1180, 1.6, 566, 1052), e: io },
    { f: q.end + 2, cam: k(0, 0, 214, -21, 72, 1160, 1.65, 566, 1056), e: (t) => t },
  ];
  return KEYS;
};
export const camAt = (f: number): NCam => {
  const K = keys();
  let i = 1;
  while (i < K.length - 1 && f > K[i].f) i++;
  const a = K[i - 1], b = K[i];
  return lerpNCam(a.cam, b.cam, (b.e ?? io)(rp(f, a.f, b.f)));
};

// ---------- state ----------
export const loadAt = (f: number) => {
  // how full the tower is, 0..1 (a picture of load, never a number)
  const q = netCues();
  let v = 0.16 + 0.02 * Math.sin(f * 0.2);
  v += 0.32 * sm(rp(f, q.phones + 8, q.tower));
  v += 0.14 * sm(rp(f, q.chalaune, q.ekkasi));
  v += 0.38 * sm(rp(f, q.ekkasi, q.dherai + 4));
  return v * (1 - sm(rp(f, q.dead, q.dead + 10)));
};
export const loadColor = (v: number): RGB => (v < 0.45 ? mixC([55, 233, 176], [255, 212, 71], cl((v - 0.22) / 0.23)) : mixC([255, 212, 71], [255, 65, 77], cl((v - 0.58) / 0.26)));
const flick = (k: number, seed: number) => {
  // a house going dark: a stutter over a few frames
  if (k < 0) return 1;
  const s = [0.35, 0.9, 0.15, 0.55, 0.1, 0];
  return s[Math.min(5, Math.floor(k + (seed % 3)))];
};
export const powerAt = (f: number, wave: number, seed: number) => wave > 5 ? 1 : flick(f - (netCues().out + wave * 15), seed);
export const phoneAt = (f: number, seed: number) => {
  const q = netCues();
  const on = q.phones + rand(seed + 21) * (q.ma - q.phones + 4);
  const more = q.users + rand(seed + 22) * 34;
  const t = rand(seed + 23) < 0.62 ? on : more;
  return sm(rp(f, t, t + 5)) * (0.86 + 0.14 * Math.sin(f * 0.31 + seed));
};
export const towerOn = (f: number) => {
  const q = netCues();
  if (f < q.dead - 14) return 1;
  if (f < q.dead) return 0.55 + 0.45 * Math.abs(Math.sin(f * 1.9));
  return [0.9, 0.2, 0.75, 0.1, 0.35, 0][Math.min(5, f - q.dead)];
};

// packets of one phone's stream: a closed-form queue in front of the antenna
type Packet = { s: number; stuck: number; i: number };
const GAP = 25;
const packetsOf = (S: Stream, f: number): Packet[] => {
  const q = netCues();
  const out: Packet[] = [];
  const v = 17;
  const t1 = q.all - 4 + rand(S.seed + 31) * (q.tower - q.all + 8); // this phone switches to mobile data
  const start = S.early ? q.start - 80 : t1;
  if (f < start) return out;
  const iv = (t: number) => (t < q.phones ? 26 : 6);
  // births
  const births: number[] = [];
  for (let t = start; t <= f; t += iv(t) * (0.85 + 0.3 * rand(S.seed + t))) if (!(S.early && t > q.out + 6 && t < t1)) births.push(t);
  const fq = q.uhi - 6 + rand(S.seed + 32) * 10; // from here the tower takes only so many
  const arr = (t: number) => t + S.len / v;
  let inBy = 0;
  for (const b of births) if (arr(b) <= fq) inBy++;
  const slow = Math.max(0, f - fq) / 26;
  const rel = f < fq ? 1e9 : inBy + Math.floor(slow) + sm((slow % 1) * 3.4);
  births.forEach((b, i) => {
    const free = (f - b) * v;
    if (rel > 1e8) {
      if (free < S.len) out.push({ s: free, stuck: 0, i });
      return;
    }
    if (i < rel - 1) return;
    const w = i - rel;
    const hold = w < 0 ? S.len - 78 * (1 + w) : S.len - 78 - GAP * w;
    if (hold < 34) return;
    const s = Math.min(free, hold);
    if (s >= S.len) return;
    out.push({ s, stuck: free > hold ? cl((free - hold) / 240 + 0.35) : 0, i });
  });
  return out;
};

const along = (S: Stream, s: number): V3 => {
  const t = cl(s, 0, S.len);
  let i = 1;
  while (i < S.cum.length - 1 && S.cum[i] < t) i++;
  const k = (t - S.cum[i - 1]) / (S.cum[i] - S.cum[i - 1] || 1);
  const A = S.pts[i - 1], B = S.pts[i];
  return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
};

// ---------- painters ----------
const rawDepth = (g: G, x: number, y: number, z: number) => {
  const c = g.cam;
  const y1 = (x - c.tx) * Math.sin(c.yaw) + (y - c.ty) * Math.cos(c.yaw);
  return c.dist - y1 * Math.sin(c.pitch) - (z - c.tz) * Math.cos(c.pitch);
};
// polygon on the ground, clipped against a near plane
const groundPoly = (g: G, ps: Pt[], z = 0): Pt[] | null => {
  const NEAR = 170;
  const out: Pt[] = [];
  for (let i = 0; i < ps.length; i++) {
    const A = ps[i], B = ps[(i + 1) % ps.length];
    const da = rawDepth(g, A[0], A[1], z), db = rawDepth(g, B[0], B[1], z);
    if (da > NEAR) out.push(g.P.p(A[0], A[1], z));
    if (da > NEAR !== db > NEAR) {
      const t = (NEAR - da) / (db - da);
      out.push(g.P.p(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, z));
    }
  }
  if (out.length < 3) return null;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const q of out) {
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
  }
  return x1 < -20 || x0 > 1100 || y1 < -20 || y0 > 1940 ? null : out;
};
const UP: V3 = [0, 0, 1];
const rect = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const paintGround = (g: G) => {
  const { c, P, cam } = g;
  const hy = horizonY(cam);
  const foot = P.p(P.camX - Math.sin(cam.yaw) * 6900, P.camY - Math.cos(cam.yaw) * 6900, 0)[1];
  const D = (y: number) => {
    // depth of the ground at a screen row (centre column)
    const k = (y - hy) / (cam.dist * cam.zoom);
    return k <= 0 ? 1e6 : (P.camZ / Math.sin(cam.pitch)) / Math.max(1e-4, k);
  };
  const gr = c.createLinearGradient(0, Math.max(-200, foot), 0, 1920);
  for (let i = 0; i <= 8; i++) {
    const y = Math.max(-200, foot) + ((1920 - Math.max(-200, foot)) * (i / 8) ** 1.7);
    gr.addColorStop((i / 8) ** 1.7, css(tone(g, [92, 94, 108], UP, Math.min(60000, D(y)))));
  }
  c.fillStyle = gr;
  c.fillRect(0, Math.max(0, foot), 1080, 1920);
  // blocks: pavement edge, then yards
  for (let i = 0; i + 1 < X_ST.length; i++)
    for (let j = 0; j + 1 < Y_ST.length; j++) {
      const a = X_ST[i] + HALF_ST, b = X_ST[i + 1] - HALF_ST, u = Y_ST[j] + HALF_ST, v = Y_ST[j + 1] - HALF_ST;
      const d = Math.max(200, rawDepth(g, (a + b) / 2, (u + v) / 2, 0));
      const q = groundPoly(g, rect(a, u, b, v));
      if (!q) continue;
      poly(c, q, css(tone(g, [150, 146, 146], UP, d)));
      if (d < 2600) {
        const k = groundPoly(g, rect(a + 5, u + 5, b - 5, v - 5));
        if (k) poly(c, k, css(tone(g, [106, 112, 96], UP, d)));
      }
    }
  // the chowk: brick paving in rings, and the tower's gravel yard
  const D0 = Math.max(200, rawDepth(g, 0, 240, 0));
  const ch = groundPoly(g, [[-255, 98], [255, 98], [255, 384], [-255, 384]]);
  if (ch) poly(c, ch, css(tone(g, [188, 112, 84], UP, D0)));
  c.lineWidth = Math.max(0.8, P.scaleAt(0, 240, 0) * 1.4);
  c.strokeStyle = css(tone(g, [214, 150, 116], UP, D0));
  for (let r = 1; r < 7; r++) {
    const q = groundPoly(g, rect(-255 + r * 36, 98 + r * 20, 255 - r * 36, 384 - r * 20));
    if (!q) continue;
    trace(c, q);
    c.stroke();
  }
  const yard = groundPoly(g, rect(-110, -86, 110, 88));
  if (yard) poly(c, yard, css(tone(g, [150, 150, 152], UP, D0)));
  // centre dashes on the streets
  c.fillStyle = css(tone(g, [226, 222, 206], UP, D0), 0.55);
  for (const y of [90, 390, 680, -180])
    for (let x = -900; x < 900; x += 34) {
      if (y === 90 && Math.abs(x) < 262) continue;
      if (rawDepth(g, x, y, 0) < 260) continue;
      const a = P.p(x, y - 0.8), b = P.p(x + 15, y - 0.8), d = P.p(x + 15, y + 0.8), e = P.p(x, y + 0.8);
      if (a[0] < -30 || a[0] > 1110 || a[1] > 1950) continue;
      trace(c, [a, b, d, e]);
      c.fill();
    }
};

const kindTone = (g: G, d: number, k = 1): NodeTone => {
  const { sun, amb, haze } = g.env;
  const t = Math.round(hazeT(d) * 14) / 14;
  const A = Math.round(amb * 20) / 20, S = Math.round(sun * 20) / 20;
  return {
    key: `${t}|${A}|${S}|${k}|`,
    f: (c) => mixC([Math.min(255, c[0] * k * (0.46 * A + 0.34 * S)), Math.min(255, c[1] * k * (0.48 * A + 0.2 * S)), Math.min(255, c[2] * k * (0.68 * A + 0.2 * S))], haze, t * 0.95),
  };
};

const paintRibbon = (g: G, R: Ribbon, grow: number, road: number, hot: number, dim: number) => {
  if (grow <= 0.01 || dim <= 0.01) return;
  const { c, e, P } = g;
  const s0 = R.len * (1 - grow);
  type E = { l: Pt; r: Pt; s: number };
  const rows: E[] = [];
  const edge = (s: number, off: number, z = 0): Pt | null => {
    const q = at3(R, s);
    const x = q.p[0] - Math.sin(q.h) * off, y = q.p[1] + Math.cos(q.h) * off;
    return rawDepth(g, x, y, q.p[2] + z) < 120 ? null : P.p(x, y, q.p[2] + z);
  };
  const strip = (o0: number, o1: number, z = 0, a = s0, b = R.len): Pt[] | null => {
    const L: Pt[] = [], Q: Pt[] = [];
    const n = Math.max(2, Math.ceil((b - a) / 26));
    for (let i = 0; i <= n; i++) {
      const s = a + ((b - a) * i) / n;
      const l = edge(s, o0, z), r = edge(s, o1, z);
      if (l && r) {
        L.push(l);
        Q.push(r);
      }
    }
    return L.length > 1 ? [...L, ...Q.reverse()] : null;
  };
  for (let s = s0; s <= R.len; s += 40) {
    const l = edge(s, -R.half), r = edge(s, R.half);
    if (l && r) rows.push({ l, r, s });
  }
  if (rows.length < 2) return;
  const near = rows[0], far = rows[rows.length - 1];
  const nx = (near.l[0] + near.r[0]) / 2, ny = (near.l[1] + near.r[1]) / 2, fx = (far.l[0] + far.r[0]) / 2, fy = (far.l[1] + far.r[1]) / 2;
  const under = strip(-R.half - 2, R.half + 2, -7);
  c.globalAlpha = dim;
  if (under) poly(c, under, css([8, 14, 38], 0.75 * road + 0.12));
  const top = strip(-R.half, R.half)!;
  const gr = c.createLinearGradient(nx, ny, fx, fy);
  const blue: RGB = [34, 84, 190];
  const lane = (red: number): string => css(mixC(mixC(blue, [44, 50, 72], road), [112, 30, 46], red * hot * 0.62), 0.4 + 0.56 * road);
  gr.addColorStop(0, lane(0.12));
  gr.addColorStop(0.45, lane(0.45));
  gr.addColorStop(1, lane(0.95));
  poly(c, top, gr);
  poly(e, top, css(mixC([10, 26, 70], [30, 6, 14], Math.max(hot, road)), 0.9 * dim));
  // lane dashes
  c.fillStyle = css(mixC([150, 196, 255], [240, 238, 226], road), 0.85);
  const L = R.lanes;
  for (let k = 0; k + 1 < L.length; k++) {
    const o = (L[k] + L[k + 1]) / 2;
    for (let s = s0 + 8; s < R.len - 10; s += 40) {
      const q = strip(o - 0.9, o + 0.9, 0.3, s, s + 20);
      if (q) {
        trace(c, q);
        c.fill();
      }
    }
  }
  // luminous kerbs
  const kerb = mixC([90, 170, 255], [255, 96, 84], hot * 0.85);
  for (const sg of [-1, 1]) {
    const q = strip(sg * R.half - 1.6, sg * R.half + 1.6, 1.5);
    if (!q) continue;
    poly(c, q, css(mixC(kerb, [255, 255, 255], 0.25)));
    poly(e, q, css(kerb, dim));
    const glowS = strip(sg * (R.half + 1) - 7, sg * (R.half + 1) + 7, 1.5);
    if (glowS) poly(e, glowS, css(kerb, 0.45 * dim));
  }
  c.globalAlpha = 1;
};

const RED: RGB = [255, 65, 77], YEL: RGB = [255, 212, 71], BLU: RGB = [74, 156, 255];
const stuckCol = (k: number) => (k < 0.5 ? mixC(BLU, YEL, k / 0.5) : mixC(YEL, RED, (k - 0.5) / 0.5));
const streak = (g: G, a: Pt, b: Pt, w: number, col: RGB, al: number, calm = 0) => {
  const { c, e } = g;
  c.lineCap = "round";
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = css(col, (0.34 - 0.24 * calm) * al);
  c.lineWidth = w * 2.6;
  trace(c, [a, b], false);
  c.stroke();
  c.globalCompositeOperation = "source-over";
  c.strokeStyle = css(mixC(col, [255, 255, 255], 0.5 - 0.22 * calm), al);
  c.lineWidth = w;
  c.stroke();
  e.lineCap = "round";
  e.strokeStyle = css(col, (0.7 - 0.5 * calm) * al);
  e.lineWidth = w * 1.5;
  trace(e, [a, b], false);
  e.stroke();
  c.lineCap = "butt";
};

const SMALL = new Set<VKind>(["bike", "scooter", "kid"]);
const laneAdvance = (f: number, back: number) => {
  // stop-and-go: a few hops that run down the queue as a wave
  const q = netCues();
  let a = 0;
  for (let j = 0; j < 3; j++) a += 9 * sm(rp(f, q.network - 2 + j * 17 + back * 0.018, q.network + 6 + j * 17 + back * 0.018));
  return a;
};

const paintLanes = (g: G) => {
  const { c, e, P, f } = g;
  const q = netCues();
  if (f < q.swoop - 2) return;
  const grow = outC(rp(f, q.swoop + 2, q.network - 4));
  const road = sm(rp(f, q.suru, q.network - 4)) * (1 - 0.8 * sm(rp(f, q.battery - 4, q.tyasmathi + 12)));
  const hot = sm(rp(f, q.suru + 8, q.traffic)) * (1 - 0.5 * sm(rp(f, q.battery, q.battery + 20)));
  const gone = 1 - sm(rp(f, q.tyasmathi + 8, q.bTower + 4));
  if (gone <= 0.01) return;
  const RB = ribbons();
  [1, 2, 0].forEach((r) => paintRibbon(g, RB[r], grow, road, hot, gone));
  const list: { s: Slot; d: number; draw: () => void }[] = [];
  const SS = streams();
  for (const s of slots()) {
    const R = RB[s.r];
    const adv = laneAdvance(f, s.back);
    const adv2 = laneAdvance(f + 1, s.back);
    const pos = R.len - s.back + adv;
    if (pos > R.len + 4) continue;
    const w = at3(R, pos);
    const lx = w.p[0] - Math.sin(w.h) * s.off, ly = w.p[1] + Math.cos(w.h) * s.off, lz = w.p[2];
    const t0 = q.swoop + s.delay * 11 + (1 - s.back / R.len) * 5;
    const m = io(rp(f, t0, t0 + 19));
    // birth of the vehicle: a wave from the camera up to the tower
    const tv = q.suru + 14 + (1 - s.back / R.len) * 9 + s.delay * 5;
    const vi = rp(f, tv, tv + 8);
    const to = q.jam + 3 + (s.back / R.len) * 8 + s.delay * 4;
    const vo = rp(f, to, to + 7);
    const S = SS[s.stream];
    let x = lx, y = ly, z = lz;
    if (m < 1) {
      // from its place in the arc's queue down to its lane
      const src = along(S, S.len - GAP * (s.k + 1) - 70);
      x = src[0] + (lx - src[0]) * m;
      y = src[1] + (ly - src[1]) * m;
      z = src[2] + (lz - src[2]) * m + Math.sin(m * Math.PI) * 34;
    }
    const rd = rawDepth(g, x, y, z);
    if (rd < 150) continue;
    const at = P.p(x, y, z);
    if (at[0] < -120 || at[0] > 1200 || at[1] < -100 || at[1] > 2050) continue;
    const vs = vi <= 0 ? 0 : (vi < 0.6 ? 1.16 * outC(vi / 0.6) : 1.16 - 0.16 * sm((vi - 0.6) / 0.4)) * (1 - io(vo));
    const box = (1 - cl(vi * 2.2)) * (m > 0.25 ? 1 : 0) + io(rp(vo, 0.3, 1));
    const ch = Math.cos(w.h), sh = Math.sin(w.h);
    const wrap = (k: number, lift = 0) =>
      wrapProj(P, (px, py, pz) => {
        const dx = (px - x) * k, dy = (py - y) * k;
        return [x + dx, y + dy, z + lift + (dx * ch + dy * sh) * w.sl * cl(m * 1.6 - 0.6) + pz * k];
      }, [P.camX, P.camY, P.camZ - z]);
    const sp = VSPEC[s.kind];
    const brake = Math.abs(adv2 - adv) < 0.12;
    list.push({
      s,
      d: rd,
      draw: () => {
        if (m < 1) {
          const b = along(S, S.len - GAP * (s.k + 1) - 86);
          const w2 = at3(R, pos - 16);
          const bx = b[0] + (w2.p[0] - Math.sin(w2.h) * s.off - b[0]) * m, by = b[1] + (w2.p[1] + Math.cos(w2.h) * s.off - b[1]) * m, bz = b[2] + (w2.p[2] - b[2]) * m + Math.sin(m * Math.PI) * 34;
          streak(g, P.p(bx, by, bz), at, Math.max(3, P.scaleAt(x, y, z) * (4.6 + 3 * m)), mixC(stuckCol(0.62 + 0.3 * s.delay), BLU, m * 0.3), 1, 0.9);
        }
        if (box > 0.02) {
          // the packet as a small glowing block, same footprint as the vehicle it becomes
          const W = wrap(0.55 + 0.45 * box * m);
          const L2 = sp.len / 2 - 2, W2 = Math.max(4.5, sp.wid / 2 - 1);
          const pt = (a: number, b: number, zz: number) => W.p(x + a * ch - b * sh, y + a * sh + b * ch, zz);
          const col = vo > 0 ? RED : mixC(YEL, RED, 0.5 + 0.5 * s.delay);
          const H = 9;
          const tp = [pt(-L2, -W2, H), pt(L2, -W2, H), pt(L2, W2, H), pt(-L2, W2, H)];
          c.globalAlpha = cl(box) * gone;
          poly(c, [pt(-L2, -W2, 0), pt(-L2, W2, 0), pt(-L2, W2, H), pt(-L2, -W2, H)], css(mul(col, 0.78)));
          const sd = (P.camX - x) * -sh + (P.camY - y) * ch > 0 ? W2 : -W2;
          poly(c, [pt(-L2, sd, 0), pt(L2, sd, 0), pt(L2, sd, H), pt(-L2, sd, H)], css(mul(col, 0.56)));
          poly(c, tp, css(mixC(col, [255, 255, 255], 0.14)));
          poly(e, tp, css(col, 0.55 * cl(box) * gone));
          c.strokeStyle = css(mixC(col, [255, 255, 255], 0.75), 0.9);
          c.lineWidth = Math.max(0.8, W.scaleAt(x, y, 5) * 0.8);
          trace(c, tp);
          c.stroke();
          c.globalAlpha = 1;
        }
        if (vs > 0.05) {
          const W = wrap(vs, (1 - vs) * 6);
          const v: VSnap = { id: s.id, kind: s.kind, x, y, h: w.h, v: brake ? 0 : 1.2, lat: 0, brake, arm: 0, out: false, tint: s.tint, born: 0, fade: 1, ring: false };
          const Ls = newLayers();
          drawVehicle(W, v, f, 0.85, Ls, 1);
          const T = kindTone(g, 600, 1.34);
          c.globalAlpha = 1;
          paintNode(c, Ls.shadow.map((n) => (React.isValidElement(n) ? React.cloneElement(n as React.ReactElement<{ fill?: string; opacity?: number }>, { fill: "#02040c", opacity: 0.4 }) : n)), T);
          paintNode(c, Ls.props.map((n) => n.el), T);
          paintNode(c, Ls.light, T, 0.45);
          // brake lights glare toward us
          const bk = sp.len / 2 - 1;
          const side = SMALL.has(s.kind) ? [0] : [-sp.wid / 2 + 2.6, sp.wid / 2 - 2.6];
          for (const o of side) {
            const b = W.p(x - bk * ch - o * sh, y - bk * sh + o * ch, 7);
            const r = W.scaleAt(x, y, 7) * (brake ? 9 : 5);
            spot(c, [255, 44, 34], b[0], b[1], r, brake ? 0.8 : 0.35);
            spot(e, [255, 40, 30], b[0], b[1], r, brake ? 0.26 : 0.1);
          }
        }
        // pop of light as it turns into a vehicle / back
        const fl = vi > 0 && vi < 1 ? Math.sin(vi * Math.PI) : vo > 0 && vo < 1 ? Math.sin(vo * Math.PI) * 0.8 : 0;
        if (fl > 0.02) spot(c, vo > 0 ? [255, 120, 110] : [255, 226, 160], at[0], at[1], P.scaleAt(x, y, z) * 26, 0.36 * fl);
      },
    });
  }
  list.sort((a, b) => b.d - a.d).forEach((l) => l.draw());
  // horns: short arcs that jump up from stopped vehicles
  const hornOn = sm(rp(f, q.network - 4, q.network + 4)) * (1 - sm(rp(f, q.jam + 2, q.jam + 8)));
  if (hornOn > 0.02)
    for (const l of list) {
      if (l.s.id % 9 !== 0) continue;
      const per = 24, ph = (f + l.s.id * 7) % per;
      if (ph > 13) continue;
      const R = RB[l.s.r];
      const w = at3(R, R.len - l.s.back + laneAdvance(f, l.s.back));
      const x = w.p[0] - Math.sin(w.h) * l.s.off, y = w.p[1] + Math.cos(w.h) * l.s.off;
      const o = P.p(x, y, w.p[2] + 14);
      if (o[1] < 640 || o[1] > 1540) continue;
      const s = P.scaleAt(x, y, w.p[2]);
      c.lineCap = "round";
      for (const d of [0, 0.3, 0.6]) {
        const k = ph / 13 - d * 0.6;
        if (k < 0 || k > 1) continue;
        c.strokeStyle = css(YEL, hornOn * (1 - k));
        c.lineWidth = Math.max(2, s * 1.7);
        for (const sg of [-1, 1]) {
          c.beginPath();
          c.arc(o[0], o[1], s * (9 + k * 20), sg < 0 ? Math.PI * 0.86 : -Math.PI * 0.2, sg < 0 ? Math.PI * 1.2 : Math.PI * 0.14);
          c.stroke();
        }
      }
      c.lineCap = "butt";
    }
};

const paintStreams = (g: G) => {
  const { c, P, f } = g;
  const q = netCues();
  const fade = 1 - sm(rp(f, q.swoop + 4, q.network - 8));
  const back = sm(rp(f, q.tyasmathi + 8, q.bTower + 6)) * (1 - sm(rp(f, q.dead - 1, q.dead + 6))) * 0.5;
  const k0 = Math.max(fade, back);
  if (k0 <= 0.01) return;
  for (const S of streams()) {
    const list = packetsOf(S, f);
    if (!list.length) continue;
    const sc = P.scaleAt(S.pts[13][0], S.pts[13][1], S.pts[13][2]);
    // the arc itself
    const ps = S.pts.map((p) => P.p(p[0], p[1], p[2]));
    c.globalCompositeOperation = "lighter";
    c.strokeStyle = css(BLU, (f < q.phones ? 0.22 : 0.17) * k0);
    c.lineWidth = Math.max(1, sc * 0.9);
    trace(c, ps, false);
    c.stroke();
    c.globalCompositeOperation = "source-over";
    for (const p of list) {
      const a = along(S, p.s - 13), b = along(S, p.s);
      const w = Math.max(2.4, P.scaleAt(b[0], b[1], b[2]) * 3.3);
      const inn = sm(p.s / 40);
      const col = p.stuck > 0 ? stuckCol(cl(p.stuck * loadAt(f) * 1.15)) : BLU;
      const pulse = p.stuck > 0 ? 0.8 + 0.2 * Math.sin(f * 0.5 + p.i) : 1;
      streak(g, P.p(a[0], a[1], a[2]), P.p(b[0], b[1], b[2]), w, col, inn * k0 * pulse, p.stuck > 0 ? 1 : sm((loadAt(f) - 0.5) / 0.3) * 0.7);
    }
  }
};

const paintWaves = (g: G, on: number) => {
  if (on < 0.03) return;
  const { c, e, P, f } = g;
  for (let i = 0; i < 4; i++) {
    const k = ((f * 0.022 + i / 4) % 1 + 1) % 1;
    const r = 24 + k * 230;
    const a = on * Math.sin(k * Math.PI) ** 0.8 * 0.5;
    const ps: Pt[] = [];
    for (let j = 0; j <= 48; j++) {
      const t = (j / 48) * Math.PI * 2;
      ps.push(P.p(Math.cos(t) * r, Math.sin(t) * r, HEAD_Z + 6));
    }
    c.strokeStyle = css([120, 190, 255], a);
    c.lineWidth = 3.2 * (1 - k * 0.5);
    trace(c, ps);
    c.stroke();
    e.strokeStyle = css([60, 130, 255], a * 0.8);
    e.lineWidth = 8;
    trace(e, ps);
    e.stroke();
  }
};

// The load ring round the antenna head: how full the tower is, without any number.
const paintRing = (g: G, a: number) => {
  if (a <= 0.01) return;
  const { c, e, P, f } = g;
  const v = loadAt(f);
  const h = P.p(0, 0, HEAD_Z + 8);
  const s = P.scaleAt(0, 0, HEAD_Z);
  const R = cl(s * 72, 96, 178);
  const col = loadColor(v);
  const N = 44;
  const over = v > 0.9 ? 0.5 + 0.5 * Math.sin(f * 0.7) : 0;
  c.save();
  c.translate(h[0], h[1]);
  for (let i = 0; i < N; i++) {
    const t0 = -Math.PI * 0.5 + (i / N) * Math.PI * 2 + 0.022, t1 = t0 + (Math.PI * 2) / N - 0.05;
    const lit = i / N < v;
    c.beginPath();
    c.arc(0, 0, R, t0, t1);
    c.strokeStyle = lit ? css(mixC(col, [255, 255, 255], 0.12 + 0.3 * over), a) : css([150, 184, 236], 0.24 * a);
    c.lineWidth = lit ? 15 + 4 * over : 9;
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, R + 17, 0, 7);
  c.strokeStyle = css([200, 222, 255], 0.22 * a);
  c.lineWidth = 1.6;
  c.stroke();
  c.restore();
  e.beginPath();
  e.arc(h[0], h[1], R, -Math.PI * 0.5, -Math.PI * 0.5 + v * Math.PI * 2);
  e.strokeStyle = css(col, 0.75 * a);
  e.lineWidth = 18;
  e.stroke();
};

// The capacity pipe: a glass duct on the mast that carries the same few packets, whatever happens.
export const pipeGeom = (P: ReturnType<typeof projOf>) => {
  const top = P.p(-52, 22, HEAD_Z - 60), bot = P.p(-60, 26, 52);
  return { top, bot, r: P.scaleAt(-50, 24, 250) * 11, mid: [(top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2] as Pt };
};
const paintPipe = (g: G) => {
  const { c, e, P, f } = g;
  const q = netCues();
  const inn = outC(rp(f, q.tower, q.capacity)) * (1 - sm(rp(f, q.swoop + 4, q.swoop + 16)));
  if (inn <= 0.01) return;
  const { top, bot, r } = pipeGeom(P);
  const B: Pt = [top[0] + (bot[0] - top[0]) * inn, top[1] + (bot[1] - top[1]) * inn];
  const ang = Math.atan2(B[1] - top[1], B[0] - top[0]);
  const len = Math.hypot(B[0] - top[0], B[1] - top[1]);
  c.save();
  c.translate(top[0], top[1]);
  c.rotate(ang);
  c.globalAlpha = Math.min(1, inn * 2);
  const lg = c.createLinearGradient(0, -r, 0, r);
  lg.addColorStop(0, "rgba(190,220,255,.62)");
  lg.addColorStop(0.18, "rgba(40,86,170,.62)");
  lg.addColorStop(0.55, "rgba(12,30,74,.82)");
  lg.addColorStop(0.85, "rgba(50,104,200,.62)");
  lg.addColorStop(1, "rgba(160,204,255,.62)");
  c.fillStyle = lg;
  c.beginPath();
  c.roundRect(0, -r, len, r * 2, r * 0.7);
  c.fill();
  c.strokeStyle = "rgba(206,230,255,.95)";
  c.lineWidth = 2.6;
  c.stroke();
  // evenly spaced packets, one after the other: the rate never changes
  const step = r * 4.6;
  for (let x = (f * 3.1) % step; x < len - r; x += step) {
    const w = r * 1.7;
    if (x < r * 0.4) continue;
    c.fillStyle = "#dff1ff";
    c.beginPath();
    c.roundRect(x, -r * 0.42, w, r * 0.84, r * 0.4);
    c.fill();
    spot(c, [74, 156, 255], x + w / 2, 0, r * 2.4, 0.7, r * 1.5);
  }
  c.fillStyle = "rgba(255,255,255,.34)";
  c.fillRect(r * 0.4, -r * 0.66, Math.max(0, len - r), r * 0.2);
  // collars
  for (const x of [0, len * 0.24, len * 0.76, len]) {
    c.fillStyle = "#c9d6ea";
    c.fillRect(x - 4, -r - 4, 9, r * 2 + 8);
    c.fillStyle = "rgba(20,36,76,.4)";
    c.fillRect(x + 1, -r - 4, 4, r * 2 + 8);
  }
  // the clamp that fixes the bore on "Capacity उही"
  const k = cl(rp(f, q.capacity, q.capacity + 7));
  if (k > 0) {
    const gap = (1 - outC(k)) * 120;
    const x = len * 0.5;
    const hit = 1 - rp(f, q.capacity + 6, q.capacity + 16);
    for (const sg of [-1, 1]) {
      c.save();
      c.translate(x, sg * (r + gap));
      c.scale(1, sg);
      c.fillStyle = "#37E9B0";
      c.beginPath();
      c.roundRect(-30, 0, 60, 13, 4);
      c.fill();
      c.fillRect(-6, 12, 12, 20);
      c.beginPath();
      c.roundRect(-18, 28, 36, 9, 4);
      c.fill();
      c.fillStyle = "rgba(6,40,36,.3)";
      c.fillRect(-30, 8, 60, 5);
      c.restore();
    }
    if (k >= 1 && hit > 0) spot(c, [90, 255, 200], x, 0, 150, 0.6 * hit);
  }
  c.restore();
  e.save();
  e.translate(top[0], top[1]);
  e.rotate(ang);
  e.fillStyle = "rgba(50,120,255,.42)";
  e.fillRect(0, -r, len, r * 2);
  e.restore();
};

const paintWifi = (g: G) => {
  const { c, e, P, f } = g;
  const q = netCues();
  const show = sm(rp(f, q.kina + 8, q.kina + 22));
  if (show <= 0 || f > q.all + 14) return;
  for (const h of town().houses) {
    if (h.wifi < 0) continue;
    const p = P.p3(h.x, h.y, h.h + 34);
    if (p[2] < 300 || p[0] < 20 || p[0] > 1060 || p[1] < 300 || p[1] > 1600) continue;
    const s = cl(P.scaleAt(h.x, h.y, h.h) * 33, 24, 66);
    const off = q.wifi - 1 + h.wifi * (q.band - q.wifi - 2);
    const k = f - off;
    const weak = f > q.out + h.wave * 15;
    const bob = Math.sin(f * 0.09 + h.id) * 3;
    const y = p[1] + bob;
    if (k < 5) {
      const br = k > 0 ? k / 5 : 0;
      const col: RGB = k > 0 ? [255, 90, 90] : weak ? [255, 190, 80] : [55, 233, 176];
      const flk = weak && k <= 0 ? 0.45 + 0.4 * Math.abs(Math.sin(f * 1.3 + h.id)) : 1;
      c.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const wave = weak ? 1 : 0.55 + 0.45 * Math.sin(f * 0.28 - i * 1.1 + h.id);
        const a = show * flk * wave * (1 - br);
        const r = s * (0.24 + i * 0.27) * (1 + br * 0.7);
        c.strokeStyle = css(mixC(col, [255, 255, 255], 0.18), a);
        c.fillStyle = c.strokeStyle;
        c.lineWidth = Math.max(2.4, s * 0.135);
        c.beginPath();
        if (i === 0) {
          c.arc(p[0], y, s * 0.12, 0, 7);
          c.fill();
        } else {
          c.arc(p[0], y, r, -Math.PI * 0.76, -Math.PI * 0.24);
          c.stroke();
        }
      }
      c.lineCap = "butt";
      spot(e, col, p[0], y - s * 0.4, s * 1.5, 0.35 * show * flk * (1 - br));
    }
    if (k >= 1) {
      // router-off badge
      const inn = outC(rp(k, 1, 6)), out = 1 - sm(rp(f, q.all, q.all + 12));
      const R = s * 0.74 * (inn < 1 ? 0.5 + inn * 0.62 : 1.04) * out;
      if (R < 1) continue;
      const by = y - s * 0.3;
      c.save();
      c.translate(p[0], by);
      c.globalAlpha = Math.min(1, inn * 1.4) * out;
      c.fillStyle = "rgba(14,16,34,.86)";
      c.strokeStyle = "#ff5a62";
      c.lineWidth = Math.max(2, R * 0.13);
      c.beginPath();
      c.arc(0, 0, R, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = "#d9dfec";
      c.beginPath();
      c.roundRect(-R * 0.52, R * 0.08, R * 1.04, R * 0.36, R * 0.1);
      c.fill();
      c.fillRect(-R * 0.38, -R * 0.42, R * 0.09, R * 0.52);
      c.fillRect(R * 0.29, -R * 0.42, R * 0.09, R * 0.52);
      c.fillStyle = "#ff414d";
      for (const dx of [-0.26, 0, 0.26]) c.fillRect(R * dx - R * 0.05, R * 0.2, R * 0.1, R * 0.1);
      c.lineCap = "round";
      c.strokeStyle = "#ff414d";
      c.lineWidth = R * 0.17;
      c.beginPath();
      c.moveTo(-R * 0.58, -R * 0.52);
      c.lineTo(R * 0.58, R * 0.6);
      c.stroke();
      c.restore();
    }
  }
};

// The lit window the scene opens on: a desk, a lamp, a router with its lights on.
const paintHeroWindow = (g: G) => {
  const { c, P, f } = g;
  const h = hero(), w = heroWindow();
  const sc = P.scaleAt(w.c[0], w.c[1], w.c[2]);
  if (sc < 5) return;
  const pw = powerAt(f, h.wave, h.seed);
  const o = P.p(w.c[0] - w.w / 2, w.c[1], w.c[2] + w.h / 2), a = P.p(w.c[0] + w.w / 2, w.c[1], w.c[2] + w.h / 2), b = P.p(w.c[0] - w.w / 2, w.c[1], w.c[2] - w.h / 2);
  c.save();
  c.transform((a[0] - o[0]) / 105, (a[1] - o[1]) / 105, (b[0] - o[0]) / 145, (b[1] - o[1]) / 145, o[0], o[1]); // 105 x 145 cm window
  const bg = c.createLinearGradient(0, 0, 0, 145);
  bg.addColorStop(0, "#b9692f");
  bg.addColorStop(0.5, "#e59a4b");
  bg.addColorStop(1, "#8a4a26");
  c.fillStyle = bg;
  c.fillRect(0, 0, 105, 145);
  const lg = c.createRadialGradient(74, 46, 2, 74, 46, 84);
  lg.addColorStop(0, "rgba(255,244,206,.98)");
  lg.addColorStop(0.25, "rgba(255,214,130,.75)");
  lg.addColorStop(1, "rgba(255,180,90,0)");
  c.fillStyle = lg;
  c.fillRect(0, 0, 105, 145);
  // framed picture (a mountain) and a hanging lamp
  c.fillStyle = "#6d3a1f";
  c.fillRect(14, 30, 30, 23);
  c.fillStyle = "#9fc3e0";
  c.fillRect(16, 32, 26, 19);
  c.fillStyle = "#f6f3ea";
  c.beginPath();
  c.moveTo(16, 51); c.lineTo(25, 37); c.lineTo(31, 45); c.lineTo(35, 40); c.lineTo(42, 51);
  c.fill();
  c.strokeStyle = "#4a2a18";
  c.lineWidth = 1;
  c.beginPath(); c.moveTo(74, 0); c.lineTo(74, 32); c.stroke();
  c.fillStyle = "#fff3cf";
  c.beginPath(); c.moveTo(62, 46); c.lineTo(86, 46); c.lineTo(80, 32); c.lineTo(68, 32); c.closePath(); c.fill();
  c.fillStyle = "#d8812f"; c.fillRect(62, 45.4, 24, 1.8);
  // desk with books, a plant and the router
  c.fillStyle = "#5b3019"; c.fillRect(0, 118, 105, 27);
  c.fillStyle = "#8a4d28"; c.fillRect(0, 116, 105, 4);
  const books: [number, number, string][] = [[70, 22, "#2f62a8"], [75, 26, "#c8372d"], [80, 20, "#e2b23a"], [85, 24, "#2f8a5a"]];
  for (const [x, hh, col] of books) { c.fillStyle = col; c.fillRect(x, 116 - hh, 4.4, hh); }
  c.fillStyle = "#b5613a"; c.beginPath(); c.moveTo(92, 104); c.lineTo(102, 104); c.lineTo(100, 116); c.lineTo(94, 116); c.fill();
  c.fillStyle = "#4f8a4b";
  for (const [x, y, r] of [[97, 97, 6], [93, 100, 4], [101, 100, 4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.fillStyle = "#f3f6fb"; c.beginPath(); c.roundRect(24, 104, 38, 11, 3); c.fill();
  c.fillStyle = "#c6cedd"; c.fillRect(26, 113, 34, 2);
  c.fillStyle = "#e7ecf5"; c.fillRect(28, 82, 2.6, 23); c.fillRect(55.4, 82, 2.6, 23);
  for (let i = 0; i < 4; i++) {
    const on = i === 0 || Math.sin(f * (0.9 + i * 0.37) + i) > -0.3;
    c.fillStyle = on && pw > 0.3 ? "#16c98d" : "#7f8ba3";
    c.beginPath(); c.arc(33 + i * 6, 109, 1.3, 0, 7); c.fill();
    if (on) spot(c, [55, 233, 176], 33 + i * 6, 109, 5, 0.8);
  }
  // Wi-Fi arcs above the router
  c.lineCap = "round";
  for (let i = 1; i < 4; i++) {
    const wv = 0.35 + 0.65 * Math.max(0, Math.sin(f * 0.34 - i * 1.1));
    c.strokeStyle = `rgba(20,190,140,${wv.toFixed(2)})`;
    c.lineWidth = 3;
    c.beginPath(); c.arc(43, 80, i * 7, -Math.PI * 0.76, -Math.PI * 0.24); c.stroke();
  }
  c.lineCap = "butt";
  // curtains
  const sway = Math.sin(f * 0.07) * 1.2;
  for (const [x0, wd] of [[0, 15 + sway], [92 - sway * 0.6, 13 + sway * 0.6]]) {
    c.fillStyle = "#a83f34"; c.fillRect(x0, 0, wd, 145);
    c.fillStyle = "rgba(255,170,120,.28)";
    for (let k = 0; k < 3; k++) c.fillRect(x0 + 1.5 + (k * wd) / 3, 0, wd * 0.12, 145);
    c.fillStyle = "rgba(60,10,16,.3)";
    for (let k = 0; k < 3; k++) c.fillRect(x0 + 4 + (k * wd) / 3, 0, wd * 0.12, 145);
  }
  // mullion, grille, sill
  c.fillStyle = "#f3eadb"; c.fillRect(50.4, 0, 4.2, 145);
  c.fillStyle = "rgba(60,36,30,.85)"; for (const y of [26, 58, 90]) c.fillRect(0, y, 105, 1.2);
  c.fillStyle = "#f3eadb"; c.fillRect(-13, -13, 131, 13); c.fillRect(-13, 145, 131, 13); c.fillRect(-13, -13, 13, 171); c.fillRect(105, -13, 13, 171);
  c.fillStyle = "rgba(90,50,60,.35)"; c.fillRect(0, 0, 105, 3); c.fillRect(0, 0, 3, 145); c.fillRect(-13, 155, 131, 3);
  c.fillStyle = "#d9cbb6"; c.fillRect(-18, 156, 141, 8);
  c.restore();
  if (pw > 0.02) spot(c, [255, 190, 110], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, sc * 13, 0.3 * pw);
};

// ---------- the frame ----------
let layer: { e: HTMLCanvasElement; b: HTMLCanvasElement } | null = null;
const EK = 0.25;

export const paintTown = (c: Ctx, f: number) => {
  const q = netCues();
  const cam = camAt(f);
  const P = projOf(cam);
  if (!layer) {
    const mk = (w: number, h: number) => {
      const s = document.createElement("canvas");
      s.width = w;
      s.height = h;
      return s;
    };
    layer = { e: mk(1080 * EK, 1920 * EK), b: mk(135, 240) };
  }
  const e = layer.e.getContext("2d", { willReadFrequently: true })!;
  e.setTransform(1, 0, 0, 1, 0, 0);
  e.globalCompositeOperation = "source-over";
  e.globalAlpha = 1;
  e.fillStyle = "#000";
  e.fillRect(0, 0, 1080, 1920);
  e.setTransform(EK, 0, 0, EK, 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  const dk = sm(rp(f, q.out + 2, q.out + 26));
  const dd = sm(rp(f, q.dead, q.dead + 8));
  const env: Env = {
    sun: 1 - 0.52 * dk - 0.18 * dd,
    amb: 1 + 0.02 * dk - 0.13 * dd,
    haze: mixC(mixC([124, 92, 140], [62, 72, 132], dk), [34, 40, 84], dd * 0.6),
    power: (w, s) => powerAt(f, w, s),
    phone: (h: House) => (Math.hypot(h.x, h.y) < 900 ? phoneAt(f, h.seed) * (1 - 0.72 * dd) : 0),
  };
  const g: G = { c, e, P, cam, f, env };
  const T = town();
  paintSky(g);
  paintGround(g);

  // street light pools (they die with the wave)
  for (const l of T.lamps) {
    const pw = powerAt(f, waveOf(l.x, l.y), l.s);
    if (pw < 0.02 || rawDepth(g, l.x, l.y, 0) < 260) continue;
    const p = P.p(l.x + l.sx * 14, l.y + l.sy * 14, 0);
    if (p[0] < -200 || p[0] > 1280 || p[1] < 0 || p[1] > 2100) continue;
    const s = P.scaleAt(l.x, l.y, 0);
    spot(c, [255, 178, 92], p[0], p[1], s * 62, 0.62 * pw, s * 62 * Math.cos(cam.pitch) * 1.15);
  }

  // ---- depth-sorted props ----
  const items: { d: number; draw: () => void }[] = [];
  const seen = (x: number, y: number, m = 160) => {
    if (rawDepth(g, x, y, 0) < 200) return false;
    const p = P.p(x, y, 0);
    return p[0] > -m && p[0] < 1080 + m && p[1] > -m && p[1] < 1920 + m * 2.4;
  };
  for (const h of T.houses) {
    const d = rawDepth(g, h.x, h.y, 0);
    if (d < 240 || d > 7400) continue;
    const at = P.p(h.x, h.y, h.h), mg = 70 * P.scaleAt(h.x, h.y, h.h);
    if (at[0] < -mg || at[0] > 1080 + mg || at[1] < -mg || at[1] > 1920 + mg) continue;
    items.push({ d, draw: () => paintHouse(g, h) });
  }
  T.trees.forEach((t, i) => {
    if (!seen(t.x, t.y)) return;
    const d = rawDepth(g, t.x, t.y, 0);
    if (d > 3600) return;
    items.push({
      d,
      draw: () => {
        const L = newLayers();
        drawTree(P, t, i, 1, L, () => true);
        paintNode(c, L.props[0]?.el, kindTone(g, d, 0.92));
        const p = P.p(t.x, t.y, t.h);
        e.fillStyle = "#000";
        e.beginPath();
        e.arc(p[0], p[1], t.r * P.scaleAt(t.x, t.y, t.h), 0, 7);
        e.fill();
      },
    });
  });
  if (seen(TEMPLE_AT[0], TEMPLE_AT[1], 260)) {
    const d = rawDepth(g, TEMPLE_AT[0], TEMPLE_AT[1], 0);
    items.push({
      d,
      draw: () => {
        const L = newLayers();
        drawTemple(P, TEMPLE_AT[0], TEMPLE_AT[1], 1, 0, f, L);
        paintNode(c, L.props[0].el, kindTone(g, d, 1.12));
        const pw = powerAt(f, waveOf(TEMPLE_AT[0], TEMPLE_AT[1]), 2);
        const l = P.p(TEMPLE_AT[0] - 10, TEMPLE_AT[1] + 30, 34);
        const s = P.scaleAt(TEMPLE_AT[0], TEMPLE_AT[1], 30);
        spot(c, [255, 190, 100], l[0], l[1], s * 62, 0.6 * pw);
        // butter lamps on the plinth stay lit
        for (let i = 0; i < 7; i++) {
          const b = P.p(TEMPLE_AT[0] - 52 + i * 9, TEMPLE_AT[1] + 12 + i * 8.6, 7);
          spot(c, [255, 190, 90], b[0], b[1], s * (4 + Math.sin(f * 0.6 + i) * 0.6), 0.95);
          spot(e, [255, 170, 80], b[0], b[1], s * 6, 0.5);
        }
      },
    });
  }
  // street lamps
  for (const l of T.lamps) {
    if (!seen(l.x, l.y, 60)) continue;
    const s = P.scaleAt(l.x, l.y, 0);
    if (s < 0.5) continue;
    const d = rawDepth(g, l.x, l.y, 0);
    items.push({
      d,
      draw: () => {
        const pw = powerAt(f, waveOf(l.x, l.y), l.s);
        const a = P.p(l.x, l.y, 0), b = P.p(l.x, l.y, 62), h = P.p(l.x + l.sx * 13, l.y + l.sy * 13, 64);
        c.strokeStyle = css(tone(g, [120, 126, 146], [-0.7, 0.6, 0.2], d));
        c.lineWidth = Math.max(0.9, s * 1.7);
        trace(c, [a, b, h], false);
        c.stroke();
        c.fillStyle = pw > 0.1 ? css([255, 236, 196]) : css(tone(g, [150, 154, 168], UP, d));
        c.beginPath();
        c.ellipse(h[0], h[1], s * 3.4, s * 1.8, 0, 0, 7);
        c.fill();
        spot(c, [255, 200, 120], h[0], h[1], s * 20, 0.85 * pw);
        spot(e, [255, 190, 104], h[0], h[1], s * 14, 0.7 * pw);
      },
    });
  }
  // utility poles (one carries the transformer that goes with a spark)
  for (const p of T.poles) {
    if (!seen(p.x, p.y, 60)) continue;
    const s = P.scaleAt(p.x, p.y, 0);
    if (s < 0.45) continue;
    const d = rawDepth(g, p.x, p.y, 0);
    items.push({
      d,
      draw: () => {
        const a = P.p(p.x, p.y, 0), b = P.p(p.x, p.y, 88);
        c.strokeStyle = css(tone(g, [126, 116, 112], [-0.7, 0.6, 0.2], d));
        c.lineWidth = Math.max(1, s * 2.6);
        trace(c, [a, b], false);
        c.stroke();
        c.lineWidth = Math.max(0.9, s * 1.5);
        for (const z of [80, 72]) {
          trace(c, [P.p(p.x - 12, p.y, z), P.p(p.x + 12, p.y, z)], false);
          c.stroke();
        }
        if (p.tf) {
          const t = P.p(p.x + 7, p.y + 2, 56), u = P.p(p.x + 7, p.y + 2, 40);
          c.fillStyle = css(tone(g, [150, 160, 176], [-0.5, 0.7, 0.3], d));
          c.fillRect(t[0] - 6 * s, t[1], 12 * s, u[1] - t[1]);
          c.fillStyle = css(tone(g, [96, 104, 122], [-0.5, 0.7, 0.3], d));
          for (let i = 0; i < 4; i++) c.fillRect(t[0] - 5 * s + i * 3 * s, t[1] + 2 * s, 1.1 * s, u[1] - t[1] - 4 * s);
          const k = f - q.out;
          if (k >= -2 && k < 12) {
            const a0 = [0.6, 1, 0.5, 1, 0.7, 0.9, 0.4, 0.6, 0.3, 0.4, 0.2, 0.1, 0.05, 0][Math.min(13, k + 2)];
            spot(c, [190, 226, 255], t[0], t[1], 150, a0);
            spot(c, [255, 255, 255], t[0], t[1], 40, a0);
            spot(e, [170, 210, 255], t[0], t[1], 210, 0.8 * a0);
            c.strokeStyle = css([255, 224, 150], a0);
            c.lineWidth = 2.4;
            c.beginPath();
            for (let i = 0; i < 16; i++) {
              const an = rand(i * 3.3) * Math.PI * 2, v = 10 + rand(i * 7.1) * 16;
              const x = t[0] + Math.cos(an) * v * (k + 3) * 0.7, y = t[1] + Math.sin(an) * v * (k + 3) * 0.5 + (k + 2) ** 2 * 0.9;
              c.moveTo(x, y);
              c.lineTo(x - Math.cos(an) * 9, y - Math.sin(an) * 7 - k * 0.8);
            }
            c.stroke();
          }
        }
      },
    });
  }
  // tower compound
  items.push({ d: rawDepth(g, 0, -90, 0), draw: () => paintCompound(g, towerOn(f), true) });
  items.push({
    d: rawDepth(g, 0, 0, 0),
    draw: () => {
      const on = towerOn(f);
      const blink = 0.55 + 0.45 * Math.max(0, Math.sin(f * 0.22));
      paintTower(g, { on, lamp: on * blink, led: on });
    },
  });
  items.push({ d: rawDepth(g, 40, 60, 0), draw: () => paintCompound(g, towerOn(f), false) });
  items.push({
    d: rawDepth(g, FAR_TOWER[0], FAR_TOWER[1], 0),
    draw: () => paintTower(g, { on: 1, lamp: 0.55 + 0.45 * Math.max(0, Math.sin(f * 0.17 + 1)), led: 0, k: FAR_K }, FAR_TOWER, true),
  });
  // a little life in the streets
  const drive = (id: number, kind: VKind, x: number, y: number, h: number, tint: number) => {
    if (!seen(x, y, 60)) return;
    const d = rawDepth(g, x, y, 0);
    items.push({
      d,
      draw: () => {
        const L = newLayers();
        drawVehicle(P, { id, kind, x, y, h, v: 2, lat: 0, brake: false, arm: 0, out: false, tint, born: 0, fade: 1, ring: false }, f, 0.9, L, 1);
        const tn = kindTone(g, d, 1.05);
        paintNode(c, L.props.map((n) => n.el), tn);
        paintNode(c, L.light, tn);
      },
    });
  };
  const span = (v: number, lo: number, hi: number) => lo + ((((v - lo) % (hi - lo)) + (hi - lo)) % (hi - lo));
  drive(2001, "car", span(-420 + (f - 1100) * 2.4, -900, 900), 397, 0, 0.31);
  drive(2002, "bike", span(-700 + (f - 1100) * 3.4, -900, 900), 396, 0, 0.7);
  drive(2003, "micro", span(500 - (f - 1100) * 2.1, -900, 900), 383, Math.PI, 0.1);
  drive(2004, "scooter", span(760 - (f - 1100) * 3, -900, 900), 382, Math.PI, 0.45);
  drive(2005, "car", -272, span(200 + (f - 1100) * 2.2, -700, 900), Math.PI / 2, 0.55);
  drive(2006, "bike", -258, span(700 - (f - 1100) * 3.1, -700, 900), -Math.PI / 2, 0.2);
  drive(2007, "suv", 282, span(640 - (f - 1100) * 2.3, -700, 900), -Math.PI / 2, 0.4);
  drive(2008, "car", span(-820 + (f - 1100) * 2, -900, 900), 687, 0, 0.62);

  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.draw();

  // wires from pole to pole across the chowk
  c.lineWidth = 1;
  for (let i = 0; i + 1 < T.poles.length; i++) {
    const a = T.poles[i], b = T.poles[i + 1];
    const L = Math.hypot(a.x - b.x, a.y - b.y);
    if (L > 330 || !seen(a.x, a.y, 200) || !seen(b.x, b.y, 200)) continue;
    const s = P.scaleAt(a.x, a.y, 80);
    if (s < 0.7) continue;
    for (let k = 0; k < 5; k++) {
      const o = -10 + k * 5;
      const pa = P.p(a.x + o, a.y, 80 - (k % 2) * 8), pb = P.p(b.x + o, b.y, 80 - (k % 2) * 8), pm = P.p((a.x + b.x) / 2 + o, (a.y + b.y) / 2, 70 - L * 0.05 - k * 1.6);
      c.strokeStyle = `rgba(12,16,34,${0.62 - k * 0.07})`;
      c.lineWidth = Math.max(0.7, s * 0.62);
      c.beginPath();
      c.moveTo(pa[0], pa[1]);
      c.quadraticCurveTo(2 * pm[0] - (pa[0] + pb[0]) / 2, 2 * pm[1] - (pa[1] + pb[1]) / 2, pb[0], pb[1]);
      c.stroke();
    }
  }

  paintWaves(g, towerOn(f) * sm(rp(f, q.kina, q.whyEnd)) * (1 - 0.65 * sm(rp(f, q.swoop, q.network))));
  paintStreams(g);
  const ringA = sm(rp(f, q.whyEnd - 10, q.whyEnd + 6));
  paintPipe(g);
  paintLanes(g);
  paintRing(g, ringA * (0.25 + 0.75 * towerOn(f)));
  paintWifi(g);
  // weak hops toward the far tower once this one is dead
  if (f >= q.dead + 4) {
    const F = farTowerHead(P);
    const a = sm(rp(f, q.dead + 4, q.dead + 12));
    const pl = 0.6 + 0.4 * Math.sin(f * 0.35);
    spot(c, [110, 180, 255], F[0], F[1], 74, 0.6 * a * pl);
    streams().forEach((S, i) => {
      if (i % 4 !== 2) return;
      const p = P.p(S.from[0], S.from[1], S.from[2] + 20);
      const ctl: Pt = [(p[0] + F[0]) / 2, Math.min(p[1], F[1]) - 60];
      c.setLineDash([7, 14]);
      c.lineDashOffset = -f * 1.4;
      c.strokeStyle = css([164, 200, 255], 0.62 * a);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(p[0], p[1]);
      c.quadraticCurveTo(ctl[0], ctl[1], F[0], F[1]);
      c.stroke();
      c.setLineDash([]);
      // a packet that rarely makes it
      const t = (f * 0.03 + rand(i)) % 1, u = 1 - t;
      const die = t > 0.62 ? 1 - (t - 0.62) / 0.12 : 1;
      if (die > 0) spot(c, [150, 196, 255], u * u * p[0] + 2 * u * t * ctl[0] + t * t * F[0], u * u * p[1] + 2 * u * t * ctl[1] + t * t * F[1], 11, 0.8 * a * die);
    });
  }
  paintHeroWindow(g);

  // ---- bloom: the quarter-size light layer plus its blur, added once ----
  const b = layer.b.getContext("2d", { willReadFrequently: true })!;
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.globalCompositeOperation = "copy";
  b.filter = "blur(5px)";
  b.drawImage(layer.e, 0, 0, 135, 240);
  b.filter = "none";
  e.setTransform(1, 0, 0, 1, 0, 0);
  e.globalAlpha = 1;
  e.globalCompositeOperation = "source-over";
  e.fillStyle = "rgba(0,0,0,.66)";
  e.fillRect(0, 0, 270, 480);
  e.globalCompositeOperation = "lighter";
  e.globalAlpha = 0.62;
  e.drawImage(layer.b, 0, 0, 270, 480);
  e.globalAlpha = 1;
  e.globalCompositeOperation = "source-over";
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "low";
  c.globalCompositeOperation = "lighter";
  c.drawImage(layer.e, 0, 0, 1080, 1920);
  c.globalCompositeOperation = "source-over";
};

export const Town: React.FC<{ f: number; style?: React.CSSProperties }> = ({ f, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    const c = cv?.getContext("2d", { willReadFrequently: true });
    if (!c) return;
    paintTown(c, f);
  }, [f]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }} />;
};
