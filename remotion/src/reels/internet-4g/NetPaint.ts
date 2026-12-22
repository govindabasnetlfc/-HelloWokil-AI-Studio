// 4G reel, network scenes: canvas painter for the tol. Uses the traffic-jam engine's projection and
// prisms; the engine's own SVG props (temple, trees, vehicles) are painted through `paintNode`, so
// everything shares one depth order, one dusk light and one bloom pass.
import React from "react";
import { type Proj, type Pt } from "../traffic-jam/CityProj";
import { rand } from "../traffic-jam/theme";
import { FAR_K, FAR_TOWER, HEAD_Z, horizonY, MAST_H, SHELTER, winCols, type House, type NCam, type RGB, type V3 } from "./NetWorld";

export type Ctx = CanvasRenderingContext2D;
export type Env = {
  sun: number; // sunset strength
  amb: number; // ambient strength
  haze: RGB;
  power: (wave: number, seed: number) => number; // 1 lit … 0 dark
  phone: (h: House) => number; // 0..1 phone glow
};
export type G = { c: Ctx; e: Ctx; P: Proj; cam: NCam; f: number; env: Env };

export const css = (c: RGB, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
export const mixC = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mul = (a: RGB, k: number): RGB => [Math.min(255, a[0] * k), Math.min(255, a[1] * k), Math.min(255, a[2] * k)];
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sm = (x: number) => {
  const t = cl(x);
  return t * t * (3 - 2 * t);
};

// ---------- sprites ----------
const sprites = new Map<string, HTMLCanvasElement>();
export const glow = (rgb: RGB, hard = 0.18): HTMLCanvasElement => {
  const key = `${rgb.join(",")}|${hard}`;
  const hit = sprites.get(key);
  if (hit) return hit;
  const s = document.createElement("canvas");
  s.width = s.height = 128;
  const x = s.getContext("2d", { willReadFrequently: true })!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, css(rgb, 0.999));
  g.addColorStop(hard, css(rgb, 0.62));
  g.addColorStop(0.45, css(rgb, 0.18));
  g.addColorStop(1, css(rgb, 0.0001));
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  sprites.set(key, s);
  return s;
};
export const spot = (c: Ctx, rgb: RGB, x: number, y: number, r: number, a: number, ry = r) => {
  if (a <= 0.004 || r < 0.4) return;
  const o = c.globalCompositeOperation;
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = Math.min(1, a);
  c.drawImage(glow(rgb), x - r, y - ry, r * 2, ry * 2);
  c.globalAlpha = 1;
  c.globalCompositeOperation = o;
};

export const trace = (c: Ctx, ps: Pt[], close = true) => {
  c.beginPath();
  c.moveTo(ps[0][0], ps[0][1]);
  for (let i = 1; i < ps.length; i++) c.lineTo(ps[i][0], ps[i][1]);
  if (close) c.closePath();
};
export const poly = (c: Ctx, ps: Pt[], fill: string | CanvasGradient) => {
  trace(c, ps);
  c.fillStyle = fill;
  c.fill();
};

// ---------- light ----------
const S: V3 = (() => {
  const v: V3 = [-0.88, 0.16, 0.45];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();
export const tone = (g: G, base: RGB, n: V3, depth: number, extra = 0): RGB => {
  const { sun, amb } = g.env;
  const k = Math.max(0, n[0] * S[0] + n[1] * S[1] + n[2] * S[2]) * sun;
  const up = Math.max(0, n[2]);
  const r = base[0] * (0.36 * amb + 0.8 * k + 0.1 * up * amb + extra);
  const gg = base[1] * (0.375 * amb + 0.47 * k + 0.13 * up * amb + extra * 0.8);
  const b = base[2] * (0.6 * amb + 0.36 * k + 0.24 * up * amb + extra * 0.55);
  return hazed(g, [Math.min(255, r), Math.min(255, gg), Math.min(255, b)], depth);
};
export const hazeT = (depth: number) => 0.8 * (1 - Math.exp(-Math.pow(Math.max(0, depth - 1000) / 3300, 1.2)));
export const hazed = (g: G, c: RGB, depth: number): RGB => mixC(c, g.env.haze, hazeT(depth));

// ---------- the engine's SVG nodes on canvas ----------
export type NodeTone = { key: string; f: (c: RGB) => RGB };
const toneCache = new Map<string, string>();
const colorOf = (s: string, T: NodeTone): string => {
  if (s[0] !== "#") return s;
  const k = T.key + s;
  const hit = toneCache.get(k);
  if (hit) return hit;
  const h = s.length === 4 ? s.slice(1).split("").map((x) => x + x).join("") : s.slice(1);
  const out = css(T.f([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]));
  if (toneCache.size > 20000) toneCache.clear();
  toneCache.set(k, out);
  return out;
};
const URLS: Record<string, RGB> = { headPool: [255, 236, 190], headGlow: [255, 243, 205], tailGlow: [255, 48, 36], lampPool: [255, 196, 110], lampGlow: [255, 214, 140] };
export const paintNode = (c: Ctx, node: React.ReactNode, T: NodeTone, alpha = 1): void => {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const n of node) paintNode(c, n, T, alpha);
    return;
  }
  if (!React.isValidElement(node)) return;
  const el = node as React.ReactElement<Record<string, unknown>>;
  const p = el.props;
  const a = alpha * (p.opacity === undefined ? 1 : Number(p.opacity));
  if (a <= 0.01) return;
  const tr = p.transform as string | undefined;
  if (tr) {
    c.save();
    for (const m of tr.matchAll(/(matrix|translate)\(([^)]*)\)/g)) {
      const v = m[2].split(/[\s,]+/).map(Number);
      if (m[1] === "matrix") c.transform(v[0], v[1], v[2], v[3], v[4], v[5]);
      else c.translate(v[0], v[1] ?? 0);
    }
  }
  if (el.type === "g" || typeof el.type === "symbol") paintNode(c, p.children as React.ReactNode, T, a);
  else {
    const num = (k: string) => Number(p[k] ?? 0);
    const fill = p.fill as string | undefined;
    const url = fill?.startsWith("url(") ? fill.slice(5, -1) : null;
    if (url) {
      const rx = p.rx !== undefined ? num("rx") : num("r"), ry = p.ry !== undefined ? num("ry") : num("r");
      spot(c, URLS[url] ?? [255, 255, 255], num("cx"), num("cy"), rx, a * (url === "headPool" ? 0.35 : 0.8), ry);
    } else {
      let path: Path2D | null = null;
      if (el.type === "path") path = new Path2D(p.d as string);
      else c.beginPath();
      if (el.type === "line") {
        c.moveTo(num("x1"), num("y1"));
        c.lineTo(num("x2"), num("y2"));
      } else if (el.type === "circle") c.arc(num("cx"), num("cy"), Math.max(0, num("r")), 0, 7);
      else if (el.type === "ellipse") c.ellipse(num("cx"), num("cy"), Math.max(0, num("rx")), Math.max(0, num("ry")), 0, 0, 7);
      else if (el.type === "rect") c.roundRect(num("x"), num("y"), Math.max(0, num("width")), Math.max(0, num("height")), num("rx"));
      if (fill !== "none" && el.type !== "line") {
        c.globalAlpha = a;
        c.fillStyle = colorOf(fill ?? "#000000", T);
        if (path) c.fill(path);
        else c.fill();
      }
      if (p.stroke) {
        c.globalAlpha = a * (p.strokeOpacity === undefined ? 1 : Number(p.strokeOpacity));
        c.strokeStyle = colorOf(p.stroke as string, T);
        c.lineWidth = p.strokeWidth === undefined ? 1 : Number(p.strokeWidth);
        c.lineCap = (p.strokeLinecap as CanvasLineCap) ?? "butt";
        if (path) c.stroke(path);
        else c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
  if (tr) c.restore();
};

// ---------- sky, Himalaya, rim hills ----------
const ridge = (a: number, s: number, rough: number) => {
  // a in radians (world azimuth): a few octaves of value noise
  let v = 0, k = 1, w = 0;
  for (let o = 0; o < 5; o++) {
    const x = (a + 20) * rough * Math.pow(2.1, o) + s * 13.7 * (o + 1);
    const i = Math.floor(x), t = x - i;
    const u = t * t * (3 - 2 * t);
    v += k * (rand(i + s * 101) * (1 - u) + rand(i + 1 + s * 101) * u);
    w += k;
    k *= 0.5;
  }
  return v / w;
};
export const paintSky = (g: G) => {
  const { c, cam, P, env } = g;
  const hy = horizonY(cam);
  const top = hy - 1150;
  const d = env.sun;
  const s = c.createLinearGradient(0, top, 0, hy + 10);
  s.addColorStop(0, css(mixC([5, 11, 30], [10, 21, 56], d)));
  s.addColorStop(0.45, css(mixC([11, 22, 58], [27, 42, 102], d)));
  s.addColorStop(0.74, css(mixC([27, 38, 86], [78, 66, 134], d)));
  s.addColorStop(0.9, css(mixC([52, 56, 110], [176, 98, 126], d)));
  s.addColorStop(1, css(mixC([78, 70, 116], [240, 152, 112], d)));
  c.fillStyle = s;
  c.fillRect(0, 0, 1080, Math.max(0, Math.min(1920, hy + 12)));
  if (hy < 4) return;
  const far = (az: number, R: number, z: number): Pt => P.p(P.camX + Math.cos(az) * R, P.camY + Math.sin(az) * R, z);
  const fwd = Math.atan2(-Math.cos(cam.yaw), -Math.sin(cam.yaw));
  // stars
  for (let i = 0; i < 70; i++) {
    const az = -Math.PI / 2 + (rand(i * 3.1) - 0.5) * 2.4;
    if (Math.abs(az - fwd) > 0.75) continue;
    const q = far(az, 9000, 2200 + rand(i * 5.3) * 6800);
    const tw = 0.45 + 0.4 * Math.sin(g.f * 0.13 + i * 2);
    c.fillStyle = `rgba(226,236,255,${(tw * (0.75 - 0.4 * d)).toFixed(3)})`;
    const r = 1 + rand(i) * 1.5;
    c.beginPath();
    c.arc(q[0], q[1], r, 0, 7);
    c.fill();
  }
  // sunset glow (north-west, screen left)
  const sg = far(-Math.PI / 2 - 0.62, 9000, 200);
  spot(c, [255, 150, 92], sg[0], sg[1], 620, 0.62 * d, 260);
  spot(c, [255, 196, 130], sg[0], sg[1] + 10, 300, 0.55 * d, 90);
  // long clouds, lit from below
  for (let i = 0; i < 9; i++) {
    const az = -Math.PI / 2 + (rand(i * 7.7) - 0.5) * 1.9 + g.f * 0.00012 * (0.6 + rand(i));
    const q = far(az, 9000, 1150 + rand(i * 2.9) * 2600);
    const w = 150 + rand(i * 4.1) * 240, h = 9 + rand(i * 6.1) * 13;
    c.globalAlpha = 0.2 + 0.2 * d;
    c.fillStyle = css(mixC([58, 66, 120], [214, 128, 138], d * (0.35 + rand(i) * 0.6)));
    c.beginPath();
    c.ellipse(q[0], q[1], w, h, 0, 0, 7);
    c.ellipse(q[0] + w * 0.4, q[1] - h * 0.8, w * 0.5, h * 0.8, 0, 0, 7);
    c.ellipse(q[0] - w * 0.35, q[1] + h * 0.7, w * 0.6, h * 0.6, 0, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  }
  const layer = (R: number, seed: number, lo: number, hi: number, rough: number, col: RGB, pow = 1, lit?: RGB) => {
    const st = 0.007;
    const ps: Pt[] = [];
    for (let a = Math.floor((fwd - 0.72) / st) * st; a < fwd + 0.72; a += st) ps.push(far(a, R, lo + (hi - lo) * Math.pow(ridge(a, seed, rough), pow)));
    const base = far(fwd, R, -200)[1];
    ps.push([1200, base], [-120, base]);
    const gr = c.createLinearGradient(0, far(fwd, R, hi)[1], 0, far(fwd, R, 0)[1]);
    gr.addColorStop(0, css(lit ?? col));
    gr.addColorStop(1, css(mixC(col, env.haze, 0.8)));
    poly(c, ps, gr);
  };
  // the Himalaya, last light on the snow; then the valley's rim hills, the nearest just behind the town
  layer(60000, 4, 1500, 14500, 7.5, mixC([70, 76, 132], [150, 112, 158], d), 1.9, mixC([112, 124, 176], [255, 196, 178], d));
  layer(16000, 9, 700, 2300, 3.2, mixC([42, 50, 100], [92, 72, 126], d));
  layer(10500, 14, 330, 1150, 4.1, mixC([33, 42, 88], [68, 60, 112], d));
  layer(7000, 21, 160, 640, 5.2, mixC([28, 38, 80], [54, 54, 100], d));
  // villages on the hills keep a few lights: only this tol loses power
  for (let i = 0; i < 70; i++) {
    const az = -Math.PI / 2 + (rand(i * 9.7) - 0.5) * 2.2;
    if (Math.abs(az - fwd) > 0.7) continue;
    const q = far(az, 7000, 10 + rand(i * 3.7) * 170);
    spot(c, [255, 206, 130], q[0], q[1], 3 + rand(i) * 3, 0.75);
  }
};

// ---------- a house ----------
const onFace = (c: Ctx, P: Proj, A: Pt, B: Pt, h: number, draw: (len: number, h: number) => void) => {
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, mz = h / 2;
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len;
  const q = len * 0.3, r = h * 0.3;
  const p1 = P.p(mx + ux * q, my + uy * q, mz), p0 = P.p(mx - ux * q, my - uy * q, mz);
  const v1 = P.p(mx, my, mz + r), v0 = P.p(mx, my, mz - r), m = P.p(mx, my, mz);
  const a = (p1[0] - p0[0]) / (2 * q), b = (p1[1] - p0[1]) / (2 * q);
  const vx = (v1[0] - v0[0]) / (2 * r), vy = (v1[1] - v0[1]) / (2 * r);
  c.save();
  // local units: x along the wall, y downward from the roof line (0) to the ground (h)
  c.transform(a, b, -vx, -vy, m[0] - (a * len) / 2 + (vx * h) / 2, m[1] - (b * len) / 2 + (vy * h) / 2);
  draw(len, h);
  c.restore();
};
const rects = (c: Ctx, r: number[], fill: string, a = 1) => {
  if (!r.length || a <= 0.01) return;
  c.globalAlpha = a;
  c.fillStyle = fill;
  if (r.length === 4) c.fillRect(r[0], r[1], r[2], r[3]);
  else {
    c.beginPath();
    for (let i = 0; i < r.length; i += 4) c.rect(r[i], r[i + 1], r[i + 2], r[i + 3]);
    c.fill();
  }
  c.globalAlpha = 1;
};
const WARM: RGB[] = [[255, 200, 104], [255, 214, 136], [255, 184, 88], [236, 240, 255]];

export const paintHouse = (g: G, h: House) => {
  const { c, e, P, env } = g;
  const mid = P.p3(h.x, h.y, h.h * 0.5);
  if (mid[2] < 150) return;
  const sc = P.scaleAt(h.x, h.y, h.h * 0.5);
  const m = 90 * sc;
  if (mid[0] < -m || mid[0] > 1080 + m || mid[1] < -m * 1.6 || mid[1] > 1920 + m * 1.6) return;
  const D = mid[2];
  const lod = sc > 1.35 ? 2 : sc > 0.6 ? 1 : 0;
  const lite = sc < 1; // distant houses: fewer strokes
  const pw = env.power(h.wave, h.seed);
  const ph = env.phone(h);
  const hw = h.w / 2, hd = h.d / 2;
  const NW: Pt = [h.x - hw, h.y - hd], NE: Pt = [h.x + hw, h.y - hd], SE: Pt = [h.x + hw, h.y + hd], SW: Pt = [h.x - hw, h.y + hd];
  const H = h.h, top = h.kind === "newari" ? H : H + 7;
  const faces: { a: Pt; b: Pt; n: V3; id: number }[] = [
    { a: SW, b: SE, n: [0, 1, 0], id: 0 }, { a: NW, b: SW, n: [-1, 0, 0], id: 1 }, { a: SE, b: NE, n: [1, 0, 0], id: 2 },
  ];
  const vis = (n: V3, q: Pt) => n[0] * (P.camX - q[0]) + n[1] * (P.camY - q[1]) > 0;
  for (const F of faces) {
    if (!vis(F.n, F.a)) continue;
    const q = [P.p(F.a[0], F.a[1], 0), P.p(F.b[0], F.b[1], 0), P.p(F.b[0], F.b[1], top), P.p(F.a[0], F.a[1], top)] as Pt[];
    if (sc > 0.5) poly(e, q, "#000");
    const col = tone(g, h.wall, F.n, D);
    if (!lite) {
      // darker at street level, warm bounce there while the street is lit
      const gr = c.createLinearGradient(q[3][0], q[3][1], q[0][0], q[0][1]);
      gr.addColorStop(0, css(mul(col, 1.1)));
      gr.addColorStop(0.55, css(col));
      gr.addColorStop(1, css(mixC(mul(col, 0.62), [255, 176, 96], 0.2 * pw)));
      poly(c, q, gr);
    } else {
      poly(c, q, css(mul(col, 0.95)));
    }
    const len = Math.hypot(F.b[0] - F.a[0], F.b[1] - F.a[1]);
    const cols = winCols(len);
    const cw = len / cols;
    if (lod === 0) {
      // far houses: a few lit dots
      for (let j = 0; j < h.fl; j++) {
        const r = rand(h.seed * 3 + F.id * 31 + j * 7);
        if (pw < 0.05 || r > 0.7) continue;
        const t = 0.15 + rand(h.seed + j * 3 + F.id) * 0.7;
        const w = P.p(F.a[0] + (F.b[0] - F.a[0]) * t, F.a[1] + (F.b[1] - F.a[1]) * t, j * 30 + 17);
        const ww = Math.max(1.3, sc * 9), wh = Math.max(1.5, sc * 12);
        c.fillStyle = css(mixC(WARM[Math.floor(r * 5.6)], env.haze, hazeT(D) * 0.55), pw);
        c.fillRect(w[0] - ww / 2, w[1] - wh / 2, ww, wh);
        e.fillStyle = css(WARM[Math.floor(r * 5.6)], pw * 0.8);
        e.fillRect(w[0] - ww / 2, w[1] - wh / 2, ww, wh);
      }
      continue;
    }
    const trim = css(tone(g, h.kind === "rcc" ? mixC(h.wall, [250, 244, 232], 0.55) : h.trim, F.n, D));
    const dark = css(mul(col, 0.7));
    const wood = css(tone(g, [96, 58, 38], F.n, D));
    const glassA = css(hazed(g, mixC([30, 40, 78], [70, 62, 104], env.sun * (F.id === 1 ? 1 : 0.4)), D));
    const glassB = css(hazed(g, [15, 22, 48], D));
    // floors hidden behind the next house (seen from the camera) are skipped
    const nb = h.nb[F.id];
    let hide = 0;
    if (nb[0] > 0) {
      const dn = Math.max(60, Math.abs(F.n[0] * (P.camX - h.x) + F.n[1] * (P.camY - h.y)));
      hide = nb[0] - (nb[1] * Math.max(0, P.camZ - nb[0])) / dn - 4;
    }
    const j0 = Math.max(0, Math.floor(hide / 30));
    if (j0 >= h.fl) continue;
    const nw = h.kind === "newari";
    const woody = nw || h.kind === "brick";
    const ww = nw ? 9 : 10.5, wh = nw ? 13 : 14.5;
    const frames: number[] = [], glass: number[] = [], sheen: number[] = [], bars: number[] = [], sills: number[] = [];
    const warm: number[][] = [[], [], [], []];
    const curtains: number[] = [], bright: number[] = [], room: number[] = [], roomDim: number[] = [];
    const phones: [number, number, boolean][] = [];
    const shutters: number[] = [], open: number[] = [], signs: number[] = [], shelf: number[] = [];
    const balc: number[] = [];
    for (let j = j0; j < h.fl; j++) {
      const yTop = top - (j + 1) * 30;
      if (F.id === 0 && h.balcony === j && j > 0) balc.push(yTop);
      for (let w = 0; w < cols; w++) {
        const r = rand(h.seed * 3 + F.id * 31 + j * 7 + w * 1.7);
        const cx = (w + 0.5) * cw;
        const on = pw > 0.02 && r < 0.72;
        if (j === 0 && h.shop && F.id < 2) {
          (r < 0.55 ? open : shutters).push(cx - cw * 0.42, yTop + 11, cw * 0.84, 19);
          signs.push(cx - cw * 0.46, yTop + 4.5, cw * 0.92, 6);
          if (lod > 1) shelf.push(cx - cw * 0.4, yTop + 14, cw * 0.8, 1, cx - cw * 0.4, yTop + 19, cw * 0.8, 1, cx - cw * 0.4, yTop + 24, cw * 0.8, 1);
          continue;
        }
        const x = cx - ww / 2, y = yTop + 8;
        frames.push(x - 1.3, y - 1.3, ww + 2.6, wh + 2.8);
        if (nw && lod > 1) frames.push(x - 3.4, y - 2.6, ww + 6.8, 2, x - 3, y + wh + 0.6, ww + 6, 1.6);
        if (on) {
          warm[Math.floor(r * 5.5) % 4].push(x, y, ww, wh);
          if (lod > 1) {
            curtains.push(x, y, ww * (0.18 + r * 0.16), wh, x + ww * 0.8, y, ww * 0.2, wh);
            bright.push(x + ww * 0.42, y + 1, ww * 0.26, wh * 0.4);
          }
        } else {
          glass.push(x, y, ww, wh);
          if (lod > 1) sheen.push(x, y, ww, wh * 0.36);
        }
        if (ph > 0) {
          if (F.id === 0 && j === h.fl - 1 && w === Math.floor(rand(h.seed + 5.5) * cols)) {
            room.push(x, y, ww, wh);
            phones.push([cx, y, true]);
          } else if (rand(h.seed * 1.7 + j * 5 + w * 3 + F.id * 11) < 0.13) {
            roomDim.push(x, y, ww, wh);
            phones.push([cx, y, false]);
          }
        }
        if (!lite) bars.push(cx - 0.45, y, 0.9, wh);
        if (lod > 1) {
          bars.push(x, y + wh * 0.36, ww, 0.7);
          if (nw) for (let k = 1; k < 5; k++) bars.push(x + (ww * k) / 5, y, 0.5, wh);
          sills.push(x - 1.5, y + wh + 1.4, ww + 3, 1.3);
        }
      }
    }
    onFace(c, P, F.a, F.b, top, () => {
      // slab bands, parapet cap, damp streaks or brick courses
      const bands: number[] = [];
      if (!lite) for (let j = Math.max(1, j0); j < h.fl; j++) bands.push(0, top - j * 30 - 1.1, len, 2.2);
      rects(c, bands, trim, h.kind === "rcc" ? 0.8 : 0.45);
      if (!nw) rects(c, [0, top - H - 1.6, len, 2.6], trim);
      if (lod > 1) {
        const m: number[] = [0, top - H + 1, len, 2.2];
        if (h.kind === "rcc") {
          for (let k = 0; k < 3; k++) m.push(rand(h.seed + k + F.id) * len, top - H + 2, 0.8 + rand(k) * 1.6, 8 + rand(h.seed + k * 3) * 22);
          m.push(len - 3, top - H, 1.3, H);
        } else for (let y = top - H + 5; y < top - Math.max(0, hide); y += 5) m.push(0, y, len, 0.5);
        rects(c, m, dark, 0.5);
      }
      if (open.length || shutters.length) {
        rects(c, shutters, css(tone(g, h.shop!, F.n, D)));
        rects(c, open, pw > 0.02 ? css(mixC([70, 52, 44], [255, 214, 140], pw)) : css(tone(g, [70, 52, 44], F.n, D)));
        rects(c, shelf, "rgba(70,36,26,.42)");
        rects(c, signs, css(tone(g, mixC(h.shop!, [255, 255, 255], 0.2), F.n, D, 0.35 * pw)));
      }
      rects(c, frames, woody ? wood : trim);
      rects(c, glass, glassB);
      rects(c, sheen, glassA);
      for (let k = 0; k < 4; k++)
        if (warm[k].length) {
          rects(c, warm[k], pw < 1 ? glassB : "#000");
          rects(c, warm[k], css(mixC(WARM[k], env.haze, hazeT(D) * 0.5)), pw * 0.96);
        }
      rects(c, curtains, "rgb(196,92,48)", 0.4 * pw);
      rects(c, bright, "rgb(255,246,214)", 0.45 * pw);
      if (phones.length) {
        rects(c, room, "rgb(70,128,232)", 0.6 * ph);
        rects(c, roomDim, "rgb(86,140,236)", 0.38 * ph);
        c.fillStyle = "rgba(16,28,66,.85)";
        c.beginPath(); // head and shoulders, soft and dark against the screen light
        for (const [cx, y, big] of phones)
          if (big) {
            c.moveTo(cx + 1.1, y + 6.4);
            c.arc(cx - 1.2, y + 6.4, 2.3, 0, 7);
            c.moveTo(cx - 5.7, y + wh);
            c.ellipse(cx - 1.6, y + wh, 4.1, 5.2, 0, Math.PI, 0);
          }
        c.fill();
        rects(c, phones.flatMap(([cx, y, big]) => (big ? [cx + 1, y + 6.8, 2.7, 4.4] : [cx - 1.2, y + 7, 2.4, 3.8])), "rgb(236,246,255)", ph);
      }
      rects(c, bars, woody ? wood : trim);
      rects(c, sills, dark, 0.55);
      for (const yTop of balc) {
        // cantilevered balcony: slab, railing, a plant or two
        rects(c, [2, yTop + 30, len - 4, 2.4], dark);
        const m = [1, yTop + 27.6, len - 2, 2.8, 1, yTop + 17.6, len - 2, 1.2];
        if (lod > 1) for (let k = 2; k < len - 2; k += 2.8) m.push(k, yTop + 18, 0.6, 10);
        rects(c, m, trim);
        if (lod > 1) rects(c, [0, 1, 2].flatMap((k) => [5 + rand(h.seed + k) * (len - 12), yTop + 14.6, 3.4, 3.6]), css(tone(g, [92, 148, 84], F.n, D)));
        else rects(c, [1, yTop + 18, len - 2, 10], trim, 0.35);
      }
    });
    if (pw > 0.02 || phones.length)
      onFace(e, P, F.a, F.b, top, () => {
        rects(e, open, "rgb(255,190,104)", 0.85 * pw);
        for (let k = 0; k < 4; k++) rects(e, warm[k], css(WARM[k]), 0.72 * pw);
        rects(e, room, "rgb(90,160,255)", 0.95 * ph);
        rects(e, roomDim, "rgb(90,160,255)", 0.5 * ph);
      });
  }
  // ---- roof ----
  const zc = top;
  const rim = [NW, NE, SE, SW].map((q) => P.p(q[0], q[1], zc)) as Pt[];
  if (sc > 0.5) poly(e, rim, "#000");
  if (h.kind === "newari") {
    // deep eaves and a tiled hip roof
    const o = 8;
    const E0: Pt[] = [[h.x - hw - o, h.y - hd - o], [h.x + hw + o, h.y - hd - o], [h.x + hw + o, h.y + hd + o], [h.x - hw - o, h.y + hd + o]];
    const long = h.w > h.d;
    const R0: Pt = long ? [h.x - hw * 0.5, h.y] : [h.x, h.y - hd * 0.5], R1: Pt = long ? [h.x + hw * 0.5, h.y] : [h.x, h.y + hd * 0.5];
    const z0 = H - 3, z1 = H + 21;
    const tiles: RGB = [150, 78, 56];
    const side = (a: Pt, b: Pt, r1: Pt, r0: Pt, n: V3) => {
      const ps = [P.p(a[0], a[1], z0), P.p(b[0], b[1], z0), P.p(r1[0], r1[1], z1), P.p(r0[0], r0[1], z1)];
      const nn: V3 = [n[0] * 0.55, n[1] * 0.55, 0.83];
      if (nn[0] * (P.camX - a[0]) + nn[1] * (P.camY - a[1]) + nn[2] * (P.camZ - z0) < 0) return;
      const col = tone(g, tiles, nn, D);
      poly(c, ps, css(col));
      poly(e, ps, "#000");
      if (lod > 0) {
        c.strokeStyle = css(mul(col, 0.72));
        c.lineWidth = Math.max(0.5, sc * 0.7);
        c.beginPath();
        for (let t = 1; t < 7; t++) {
          const k = t / 7;
          c.moveTo(ps[0][0] + (ps[3][0] - ps[0][0]) * k, ps[0][1] + (ps[3][1] - ps[0][1]) * k);
          c.lineTo(ps[1][0] + (ps[2][0] - ps[1][0]) * k, ps[1][1] + (ps[2][1] - ps[1][1]) * k);
        }
        c.stroke();
        c.strokeStyle = css(tone(g, [206, 150, 96], n, D));
        c.lineWidth = Math.max(0.7, sc * 1.6);
        trace(c, [ps[0], ps[1]], false);
        c.stroke();
      }
    };
    side(E0[1], E0[0], long ? R0 : R0, long ? R1 : R0, [0, -1, 0]);
    side(E0[2], E0[1], long ? R1 : R0, long ? R1 : R1, [1, 0, 0]);
    side(E0[0], E0[3], long ? R0 : R1, long ? R0 : R0, [-1, 0, 0]);
    side(E0[3], E0[2], long ? R1 : R1, long ? R0 : R1, [0, 1, 0]);
    return;
  }
  const floorC: RGB = h.kind === "brick" ? [178, 160, 142] : mixC([190, 184, 176], h.wall, 0.18);
  poly(c, rim, css(tone(g, mixC(h.wall, [236, 230, 220], 0.6), [0, 0, 1], D)));
  if (lod === 0) return;
  const ins = 3;
  const I: Pt[] = [[h.x - hw + ins, h.y - hd + ins], [h.x + hw - ins, h.y - hd + ins], [h.x + hw - ins, h.y + hd - ins], [h.x - hw + ins, h.y + hd - ins]];
  const It = I.map((q) => P.p(q[0], q[1], zc)) as Pt[], Ib = I.map((q) => P.p(q[0], q[1], H)) as Pt[];
  const fl0 = tone(g, floorC, [0, 0, 1], D);
  poly(c, It, css(mul(fl0, 0.84)));
  // inner sides of the far parapets (triangles at the sides, so nothing spills over the near rim)
  poly(c, [It[0], It[1], Ib[1], Ib[0]], css(tone(g, h.wall, [0, 1, 0], D)));
  if (!lite) {
    if (P.camX > h.x) poly(c, [It[1], It[2], [Ib[1][0], Ib[1][1]]], css(tone(g, h.wall, [-1, 0, 0], D)));
    else poly(c, [It[0], It[3], [Ib[0][0], Ib[0][1]]], css(tone(g, h.wall, [1, 0, 0], D)));
    poly(c, [Ib[0], Ib[1], [(It[2][0] + Ib[2][0]) / 2, It[2][1]], [(It[3][0] + Ib[3][0]) / 2, It[3][1]]], css(mul(fl0, 0.93)));
  }
  // rooftop things, back to front
  const box = (x: number, y: number, w: number, d: number, z0: number, z1: number, col: RGB) => {
    const q = (px: number, py: number, z: number) => P.p(px, py, z);
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2;
    if (P.camX < x) poly(c, [q(x0, y0, z0), q(x0, y1, z0), q(x0, y1, z1), q(x0, y0, z1)], css(tone(g, col, [-1, 0, 0], D)));
    else poly(c, [q(x1, y0, z0), q(x1, y1, z0), q(x1, y1, z1), q(x1, y0, z1)], css(tone(g, col, [1, 0, 0], D)));
    poly(c, [q(x0, y1, z0), q(x1, y1, z0), q(x1, y1, z1), q(x0, y1, z1)], css(tone(g, col, [0, 1, 0], D)));
    poly(c, [q(x0, y0, z1), q(x1, y0, z1), q(x1, y1, z1), q(x0, y1, z1)], css(tone(g, col, [0, 0, 1], D)));
  };
  const s0 = h.seed;
  if (h.roof.stair) {
    const sx = h.x - hw + 14, sy = h.y - hd + 13;
    box(sx, sy, 20, 18, H, H + 24, mixC(h.wall, [230, 224, 214], 0.25));
    box(sx, sy, 24, 22, H + 24, H + 26.5, [214, 206, 194]);
    if (lod > 1) {
      const d0 = P.p(sx - 3, sy + 9.2, H), d1 = P.p(sx + 5, sy + 9.2, H), d2 = P.p(sx + 5, sy + 9.2, H + 18), d3 = P.p(sx - 3, sy + 9.2, H + 18);
      poly(c, [d0, d1, d2, d3], css(tone(g, [70, 86, 120], [0, 1, 0], D)));
    }
  }
  for (let k = 0; k < h.roof.tank; k++) {
    const tx = h.x + hw - 12 - k * 17, ty = h.y - hd + 12 + k * 2;
    const blue = rand(s0 + k * 3 + 0.5) < 0.42;
    const col: RGB = blue ? [58, 120, 214] : [52, 56, 70];
    const z0 = H + 5, z1 = H + 21, r = 6.6;
    if (lod > 1) for (const [dx, dy] of [[-5, 5], [5, 5], [-5, -5]]) box(tx + dx, ty + dy, 1.8, 1.8, H, z0, [150, 144, 138]);
    const a = P.p(tx, ty, z0), b = P.p(tx, ty, z1);
    const s1 = P.scaleAt(tx, ty, z1);
    const rx = r * s1, ry = rx * Math.cos(g.cam.pitch) * 1.0;
    const lg = c.createLinearGradient(a[0] - rx, 0, a[0] + rx, 0);
    lg.addColorStop(0, css(tone(g, mixC(col, [255, 255, 255], 0.2), [-0.9, 0.3, 0.2], D)));
    lg.addColorStop(0.45, css(tone(g, col, [-0.4, 0.9, 0.1], D)));
    lg.addColorStop(1, css(mul(tone(g, col, [0.8, 0.5, 0], D), 0.6)));
    c.fillStyle = lg;
    c.beginPath();
    c.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI);
    c.ellipse(b[0], b[1], rx, ry, 0, Math.PI, 0);
    c.closePath();
    c.fill();
    c.fillStyle = css(tone(g, mixC(col, [255, 255, 255], 0.12), [0, 0, 1], D));
    c.beginPath();
    c.ellipse(b[0], b[1], rx, ry, 0, 0, 7);
    c.fill();
    c.fillStyle = css(tone(g, mul(col, 0.7), [0, 0, 1], D));
    c.beginPath();
    c.ellipse(b[0], b[1] - s1 * 1.6, rx * 0.4, ry * 0.4, 0, 0, 7);
    c.fill();
    if (lod > 1) {
      c.strokeStyle = "rgba(0,0,0,.25)";
      c.lineWidth = Math.max(0.6, s1 * 0.6);
      for (const t of [0.35, 0.68]) {
        c.beginPath();
        c.ellipse(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, rx, ry, 0, 0, Math.PI);
        c.stroke();
      }
    }
  }
  if (h.roof.heater) {
    // solar water heater: tilted dark tubes under a silver drum
    const x0 = h.x - 6, y0 = h.y + 2;
    const p = [P.p(x0, y0 + 12, H + 2), P.p(x0 + 17, y0 + 12, H + 2), P.p(x0 + 17, y0, H + 13), P.p(x0, y0, H + 13)] as Pt[];
    poly(c, p, css(tone(g, [44, 60, 104], [-0.2, 0.5, 0.8], D)));
    if (lod > 1) {
      c.strokeStyle = css(tone(g, [130, 150, 196], [0, 0, 1], D));
      c.lineWidth = Math.max(0.5, sc * 0.5);
      c.beginPath();
      for (let k = 1; k < 7; k++) {
        const t = k / 7;
        c.moveTo(p[0][0] + (p[1][0] - p[0][0]) * t, p[0][1] + (p[1][1] - p[0][1]) * t);
        c.lineTo(p[3][0] + (p[2][0] - p[3][0]) * t, p[3][1] + (p[2][1] - p[3][1]) * t);
      }
      c.stroke();
    }
    c.strokeStyle = css(tone(g, [196, 206, 222], [-0.2, 0.5, 0.6], D));
    c.lineCap = "round";
    c.lineWidth = Math.max(1, sc * 5);
    trace(c, [P.p(x0, y0 - 1, H + 15), P.p(x0 + 17, y0 - 1, H + 15)], false);
    c.stroke();
    c.lineCap = "butt";
  }
  if (h.roof.wash && lod > 0) {
    const y1 = h.y + hd - 12;
    const a = P.p(h.x - hw + 6, y1, H + 17), b = P.p(h.x + hw - 6, y1, H + 17);
    c.strokeStyle = css(tone(g, [190, 190, 200], [0, 0, 1], D));
    c.lineWidth = Math.max(0.5, sc * 0.5);
    trace(c, [a, b], false);
    c.stroke();
    const cc: RGB[] = [[222, 92, 88], [240, 236, 228], [92, 142, 220], [240, 196, 92], [122, 186, 150]];
    for (let k = 0; k < 5; k++) {
      const x = h.x - hw + 10 + ((h.w - 24) * k) / 5;
      const sway = Math.sin(g.f * 0.09 + k + s0) * 0.9;
      const wd = 6 + rand(s0 + k) * 2, ln = 8 + rand(s0 + k * 2) * 4;
      poly(c, [P.p(x, y1, H + 17), P.p(x + wd, y1, H + 17), P.p(x + wd + sway, y1, H + 17 - ln), P.p(x + sway, y1, H + 17 - ln)], css(tone(g, cc[(k + s0) % 5], [0, 1, 0], D, 0.12)));
    }
  }
  if (h.roof.plants) {
    c.fillStyle = css(tone(g, [92, 148, 84], [-0.3, 0.3, 0.8], D));
    for (let k = 0; k < 4; k++) {
      const q = P.p(h.x - hw + 5 + rand(s0 + k * 7) * (h.w - 10), h.y + hd - 5, H + 9);
      c.beginPath();
      c.arc(q[0], q[1], (2.4 + rand(s0 + k) * 1.6) * sc, 0, 7);
      c.fill();
    }
  }
  if (h.roof.dish) {
    const q = P.p(h.x + 8, h.y + hd - 9, H + 9);
    c.fillStyle = css(tone(g, [198, 206, 222], [-0.15, 0.6, 0.6], D));
    c.beginPath();
    c.ellipse(q[0], q[1], 5.4 * sc, 4.6 * sc, -0.5, 0, 7);
    c.fill();
    c.strokeStyle = css(tone(g, [120, 124, 140], [0, 1, 0], D));
    c.lineWidth = Math.max(0.6, sc * 0.8);
    trace(c, [q, [q[0] + 3 * sc, q[1] - 4.4 * sc]], false);
    c.stroke();
  }
  if (h.roof.rebar) {
    c.strokeStyle = css(tone(g, [168, 98, 70], [-0.7, 0.5, 0.3], D));
    c.lineWidth = Math.max(0.6, sc * 0.75);
    c.beginPath();
    for (const [dx, dy] of [[-1, 1], [1, 1], [1, -1]] as Pt[])
      for (let k = 0; k < 3; k++) {
        const x = h.x + dx * (hw - 3) + (k - 1) * 1.6, y = h.y + dy * (hd - 3);
        const a = P.p(x, y, zc), b = P.p(x + (k - 1) * 0.6, y, zc + 13 + k * 2);
        c.moveTo(a[0], a[1]);
        c.lineTo(b[0], b[1]);
      }
    c.stroke();
  }
};

// ---------- the telecom tower ----------
const hwAt = (z: number) => (z < 430 ? 25 - (17 * z) / 430 : 8 - (1.6 * (z - 430)) / 130);
const LEVELS = (() => {
  const o = [6];
  while (o[o.length - 1] < MAST_H - 8) o.push(Math.min(MAST_H, o[o.length - 1] + Math.max(13, hwAt(o[o.length - 1]) * 1.5)));
  return o;
})();
const DARKSIDE: V3 = [0.6, 0.6, 0.1], LITSIDE: V3 = [-0.75, 0.55, 0.3];

export const paintTower = (g: G, o: { on: number; lamp: number; led: number; k?: number }, at: V3 = [0, 0, 0], small = false) => {
  const { c, e, P } = g;
  const K = o.k ?? 1;
  const D = P.depth(at[0], at[1], 200);
  const pr = (x: number, y: number, z: number) => P.p(at[0] + x * K, at[1] + y * K, at[2] + z * K);
  const sc = P.scaleAt(at[0], at[1], 250) * K;
  const red: RGB = [226, 74, 66], white: RGB = [236, 238, 244];
  const band = (z: number) => (Math.floor(z / 70) % 2 === 0 ? red : white);
  const F4: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  const nor: V3[] = [[0, 1, 0], [1, 0, 0], [0, -1, 0], [-1, 0, 0]];
  const isNear = (i: number) => nor[i][0] * (P.camX - at[0]) + nor[i][1] * (P.camY - at[1]) > 0;
  const seg = (ctx: Ctx, a: Pt, b: Pt) => {
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
  };
  const faceLines = (i: number, near: boolean) => {
    const A = F4[i], B = F4[(i + 1) % 4];
    for (let L = 0; L + 1 < LEVELS.length; L++) {
      const z0 = LEVELS[L], z1 = LEVELS[L + 1], w0 = hwAt(z0), w1 = hwAt(z1);
      const a0 = pr(A[0] * w0, A[1] * w0, z0), b0 = pr(B[0] * w0, B[1] * w0, z0), a1 = pr(A[0] * w1, A[1] * w1, z1), b1 = pr(B[0] * w1, B[1] * w1, z1);
      const col = tone(g, band(z0), near ? (i === 3 || i === 0 ? LITSIDE : DARKSIDE) : DARKSIDE, D, near ? 0.16 : 0);
      c.strokeStyle = css(near ? col : mul(col, 0.58));
      c.lineWidth = Math.max(near ? 1 : 0.7, sc * (near ? 1.15 : 0.9));
      c.beginPath();
      seg(c, a0, b1);
      seg(c, b0, a1);
      seg(c, a1, b1);
      c.stroke();
    }
  };
  c.lineCap = "round";
  c.lineJoin = "round";
  // concrete footing
  if (!small) {
    const w = 34;
    const q = [[-w, -w], [w, -w], [w, w], [-w, w]].map((v) => pr(v[0], v[1], 5)) as Pt[];
    const b = [[-w, -w], [w, -w], [w, w], [-w, w]].map((v) => pr(v[0], v[1], 0)) as Pt[];
    poly(c, [b[3], b[2], q[2], q[3]], css(tone(g, [176, 170, 162], [0, 1, 0], D)));
    poly(c, [b[0], b[3], q[3], q[0]], css(tone(g, [176, 170, 162], [-1, 0, 0], D)));
    poly(c, q, css(tone(g, [186, 180, 172], [0, 0, 1], D)));
  }
  const back = [0, 1, 2, 3].filter((i) => !isNear(i)), front = [0, 1, 2, 3].filter(isNear);
  // sector antennas: three faces of the head frame, panels at two heights
  type Pan = { d: number; draw: () => void };
  const pans: Pan[] = [];
  const tiers = small ? [[HEAD_Z, 1]] : [[HEAD_Z, 1], [HEAD_Z + 46, 0.72]];
  for (const [hz, k] of tiers)
    for (let s = 0; s < 3; s++) {
      const az = Math.PI * 0.5 + 0.35 + (s * Math.PI * 2) / 3 + (k < 1 ? 0.5 : 0);
      const ux = Math.cos(az), uy = Math.sin(az), vx = -uy, vy = ux;
      const R = 19 * k;
      const d = P.depth(at[0] + ux * R, at[1] + uy * R, hz);
      pans.push({
        d,
        draw: () => {
          c.strokeStyle = css(tone(g, [150, 156, 172], LITSIDE, D));
          c.lineWidth = Math.max(0.8, sc * 1.3);
          c.beginPath();
          for (const dz of [-9, 9]) {
            seg(c, pr(ux * (R - 3) - vx * 15 * k, uy * (R - 3) - vy * 15 * k, hz + dz * k), pr(ux * (R - 3) + vx * 15 * k, uy * (R - 3) + vy * 15 * k, hz + dz * k));
            seg(c, pr(0, 0, hz + dz * k), pr(ux * (R - 3), uy * (R - 3), hz + dz * k));
          }
          c.stroke();
          const face = ux * (P.camX - at[0]) + uy * (P.camY - at[1]) > 0;
          for (const t of small ? [-0.6, 0.6] : [-1, 0, 1]) {
            const cx = ux * R + vx * 11.5 * k * t, cy = uy * R + vy * 11.5 * k * t;
            const hw = 3.6 * k, hh = 17 * k, dp = 2.4;
            const q = (a: number, b: number, z: number) => pr(cx + vx * a + ux * b, cy + vy * a + uy * b, z);
            const col = tone(g, [240, 243, 250], face ? [ux * 0.8, uy * 0.8, 0.4] : DARKSIDE, D, 0.2);
            const sideA = (vx * (P.camX - at[0]) + vy * (P.camY - at[1]) > 0 ? 1 : -1) * hw;
            poly(c, [q(sideA, -dp, hz - hh), q(sideA, dp, hz - hh), q(sideA, dp, hz + hh), q(sideA, -dp, hz + hh)], css(mul(col, 0.66)));
            const b = face ? dp : -dp;
            const f4 = [q(-hw, b, hz - hh), q(hw, b, hz - hh), q(hw, b, hz + hh), q(-hw, b, hz + hh)] as Pt[];
            const lg = c.createLinearGradient(f4[3][0], f4[3][1], f4[0][0], f4[0][1]);
            lg.addColorStop(0, css(mul(col, 1.08)));
            lg.addColorStop(1, css(mul(col, 0.8)));
            poly(c, f4, lg);
            poly(c, [q(-hw, -dp, hz + hh), q(hw, -dp, hz + hh), q(hw, dp, hz + hh), q(-hw, dp, hz + hh)], css(mul(col, 1.15)));
            if (o.led > 0.02 && face) {
              const l = q(0, dp, hz - hh + 3);
              spot(c, [80, 255, 190], l[0], l[1], Math.max(3, sc * 3.4), 0.9 * o.led);
              spot(e, [80, 255, 190], l[0], l[1], Math.max(4, sc * 5), 0.5 * o.led);
            }
          }
        },
      });
    }
  pans.sort((a, b) => b.d - a.d);
  const midD = P.depth(at[0], at[1], HEAD_Z);
  back.forEach((i) => faceLines(i, false));
  pans.filter((p) => p.d > midD).forEach((p) => p.draw());
  if (!small) {
    // cable ladder up the middle
    c.strokeStyle = css(tone(g, [58, 64, 84], LITSIDE, D));
    c.lineWidth = Math.max(1, sc * 3.4);
    c.beginPath();
    seg(c, pr(0, 0, 4), pr(0, 0, HEAD_Z));
    c.stroke();
  }
  front.forEach((i) => faceLines(i, true));
  // legs
  F4.map((q, i) => ({ q, i, d: P.depth(at[0] + q[0] * 20, at[1] + q[1] * 20, 0) }))
    .sort((a, b) => b.d - a.d)
    .forEach(({ q }, n) => {
      for (let L = 0; L + 1 < LEVELS.length; L++) {
        const z0 = LEVELS[L], z1 = LEVELS[L + 1];
        const col = tone(g, band(z0), n > 1 ? LITSIDE : DARKSIDE, D, n > 1 ? 0.24 : 0.05);
        c.strokeStyle = css(n === 0 ? mul(col, 0.7) : col);
        c.lineWidth = Math.max(1.4, sc * (2.7 - (z0 / MAST_H) * 1.1));
        c.beginPath();
        seg(c, pr(q[0] * hwAt(z0), q[1] * hwAt(z0), z0), pr(q[0] * hwAt(z1), q[1] * hwAt(z1), z1));
        c.stroke();
      }
    });
  // microwave drums
  if (!small)
    for (const [dx, dy, z, r] of [[-12, 12, 404, 8.4], [13, 10, 372, 6.6], [-13, 9, 336, 6]] as const) {
      const q = pr(dx, dy, z);
      const s = P.scaleAt(dx, dy, z);
      c.fillStyle = css(mul(tone(g, [226, 230, 240], DARKSIDE, D), 0.8));
      c.beginPath();
      c.ellipse(q[0] + r * s * 0.22, q[1] + s * 0.6, r * s * 0.9, r * s, 0, 0, 7);
      c.fill();
      c.fillStyle = css(tone(g, [240, 243, 250], LITSIDE, D, 0.14));
      c.beginPath();
      c.ellipse(q[0], q[1], r * s * 0.86, r * s * 0.96, 0, 0, 7);
      c.fill();
      c.strokeStyle = "rgba(20,30,60,.35)";
      c.lineWidth = Math.max(0.6, s * 0.7);
      c.stroke();
    }
  pans.filter((p) => p.d <= midD).forEach((p) => p.draw());
  // lightning rod and the red obstruction lamp
  c.strokeStyle = css(tone(g, [214, 218, 228], LITSIDE, D));
  c.lineWidth = Math.max(1, sc * 1.1);
  c.beginPath();
  seg(c, pr(0, 0, MAST_H), pr(0, 0, MAST_H + 26));
  c.stroke();
  const l = pr(4, 4, MAST_H + 5);
  const lr = Math.max(2.4, sc * 3);
  c.fillStyle = o.lamp > 0.05 ? "#ff4a42" : css(tone(g, [120, 40, 44], LITSIDE, D));
  c.beginPath();
  c.arc(l[0], l[1], lr, 0, 7);
  c.fill();
  if (o.lamp > 0.02) {
    spot(c, [255, 60, 50], l[0], l[1], lr * (7 + 5 * o.lamp), 0.95 * o.lamp);
    spot(c, [255, 235, 225], l[0], l[1], lr * 1.6, o.lamp);
    spot(e, [255, 50, 44], l[0], l[1], lr * 12, 0.9 * o.lamp);
  }
  c.lineCap = "butt";
};

// Equipment shelter, fence and the grid line at the tower's foot.
export const paintCompound = (g: G, led: number, back: boolean) => {
  const { c, e, P } = g;
  const D = P.depth(0, 60, 0);
  const sc = P.scaleAt(0, 60, 10);
  const X = 108, Y0 = -82, Y1 = 84;
  const post = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 18));
    c.strokeStyle = css(tone(g, [190, 198, 214], LITSIDE, D));
    c.lineWidth = Math.max(0.7, sc * 0.9);
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      const a = P.p(x, y, 0), b = P.p(x, y, 20);
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
    }
    for (const z of [7, 13.5, 20]) {
      const a = P.p(x0, y0, z), b = P.p(x1, y1, z);
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
    }
    c.stroke();
    c.globalAlpha = 0.16;
    poly(c, [P.p(x0, y0, 0), P.p(x1, y1, 0), P.p(x1, y1, 20), P.p(x0, y0, 20)], css(tone(g, [190, 198, 214], LITSIDE, D)));
    c.globalAlpha = 1;
  };
  if (back) {
    post(-X, Y0, X, Y0);
    post(P.camX < 0 ? X : -X, Y0, P.camX < 0 ? X : -X, Y1);
    return;
  }
  const { x, y, w, d, h } = SHELTER;
  const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2;
  const q = (px: number, py: number, z: number) => P.p(px, py, z);
  const wall: RGB = [232, 236, 242];
  const west = P.camX < x;
  const sideP = west ? [q(x0, y0, 2), q(x0, y1, 2), q(x0, y1, h), q(x0, y0, h)] : [q(x1, y1, 2), q(x1, y0, 2), q(x1, y0, h), q(x1, y1, h)];
  poly(c, sideP as Pt[], css(tone(g, wall, west ? [-1, 0, 0] : [1, 0, 0], D)));
  poly(c, [q(x0, y1, 2), q(x1, y1, 2), q(x1, y1, h), q(x0, y1, h)], css(tone(g, wall, [0, 1, 0], D, 0.1)));
  onFace(c, P, [x0, y1], [x1, y1], h, (len, hh) => {
    c.fillStyle = css(tone(g, [49, 110, 196], [0, 1, 0], D, 0.1));
    c.fillRect(0, 3, len, 3);
    c.fillStyle = css(tone(g, [150, 160, 180], [0, 1, 0], D));
    c.fillRect(6, 9, 13, hh - 11);
    c.fillStyle = css(tone(g, [206, 212, 224], [0, 1, 0], D));
    c.fillRect(7, 10, 11, hh - 12);
    c.fillStyle = css(tone(g, [120, 130, 152], [0, 1, 0], D));
    for (let i = 0; i < 6; i++) c.fillRect(26, 11 + i * 2.4, 18, 1.2);
    c.fillStyle = css([90, 255, 190], 0.25 + 0.7 * led);
    c.fillRect(21, 12, 1.6, 1.6);
  });
  poly(c, [q(x0 - 3, y0 - 3, h), q(x1 + 3, y0 - 3, h), q(x1 + 3, y1 + 3, h), q(x0 - 3, y1 + 3, h)], css(tone(g, [206, 212, 222], [0, 0, 1], D)));
  if (led > 0.02) {
    const s = q(x0 + 22, y1 + 1, h - 13);
    spot(c, [80, 255, 190], s[0], s[1], sc * 9, 0.8 * led);
    spot(e, [80, 255, 190], s[0], s[1], sc * 12, 0.35 * led);
  }
  // cable tray from the shelter to the mast
  c.strokeStyle = css(tone(g, [96, 104, 128], LITSIDE, D));
  c.lineWidth = Math.max(1.4, sc * 2.6);
  trace(c, [q(x0 + 8, y0 + 8, h - 5), q(20, 14, h - 5), q(4, 4, h + 10)], false);
  c.stroke();
  post(P.camX < 0 ? -X : X, Y0, P.camX < 0 ? -X : X, Y1);
  post(-X, Y1, -22, Y1);
  post(22, Y1, X, Y1);
};

export const farTowerHead = (P: Proj): Pt => P.p(FAR_TOWER[0], FAR_TOWER[1], HEAD_Z * FAR_K);
