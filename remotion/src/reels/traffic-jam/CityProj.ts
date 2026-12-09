// Traffic-jam reel, city animation: a small perspective camera for the 2.5D map.
// World units are decimetres on a flat ground (x east, y south, z up). Everything is projected
// in JS so the SVG stays crisp at any zoom and occlusion is under our control (painter's order).

export type Cam = {
  tx: number; // world point the camera looks at
  ty: number;
  yaw: number; // radians, rotates the map on screen
  pitch: number; // radians from straight down
  dist: number; // camera distance (perspective strength)
  zoom: number; // px per world unit at the target
  sx: number; // screen point of the target
  sy: number;
};

export type Pt = [number, number];
export type Proj = ReturnType<typeof makeProj>;

export const deg = (d: number) => (d * Math.PI) / 180;

export const lerpCam = (a: Cam, b: Cam, t: number): Cam => {
  const l = (x: number, y: number) => x + (y - x) * t;
  // zoom in log space so dives feel even
  const zoom = Math.exp(l(Math.log(a.zoom), Math.log(b.zoom)));
  return {
    tx: l(a.tx, b.tx), ty: l(a.ty, b.ty), yaw: l(a.yaw, b.yaw), pitch: l(a.pitch, b.pitch),
    dist: l(a.dist, b.dist), zoom, sx: l(a.sx, b.sx), sy: l(a.sy, b.sy),
  };
};

export const makeProj = (c: Cam) => {
  const cyw = Math.cos(c.yaw), syw = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  const f = c.dist * c.zoom;
  // returns screen x, y and depth (bigger = farther)
  const p3 = (x: number, y: number, z = 0): [number, number, number] => {
    const dx = x - c.tx, dy = y - c.ty;
    const x1 = dx * cyw - dy * syw;
    const y1 = dx * syw + dy * cyw;
    const depth = Math.max(40, c.dist - y1 * sp - z * cp);
    const k = f / depth;
    return [c.sx + x1 * k, c.sy + (y1 * cp - z * sp) * k, depth];
  };
  const p = (x: number, y: number, z = 0): Pt => {
    const r = p3(x, y, z);
    return [r[0], r[1]];
  };
  const depth = (x: number, y: number, z = 0) => p3(x, y, z)[2];
  // px per world unit near a point (for line widths, culling)
  const scaleAt = (x: number, y: number, z = 0) => f / depth(x, y, z);
  // affine matrix for drawing a small local shape (x along heading h, y to its right) at height z
  const affine = (x: number, y: number, h: number, z = 0) => {
    const ch = Math.cos(h), sh = Math.sin(h);
    const o = p(x, y, z);
    const a = p(x + ch * 10, y + sh * 10, z);
    const b = p(x - sh * 10, y + ch * 10, z);
    return `matrix(${((a[0] - o[0]) / 10).toFixed(4)},${((a[1] - o[1]) / 10).toFixed(4)},${((b[0] - o[0]) / 10).toFixed(4)},${((b[1] - o[1]) / 10).toFixed(4)},${o[0].toFixed(2)},${o[1].toFixed(2)})`;
  };
  // screen-space vector of one world unit straight up at a point
  const up = (x: number, y: number, z = 0): Pt => {
    const a = p(x, y, z), b = p(x, y, z + 1);
    return [b[0] - a[0], b[1] - a[1]];
  };
  // camera position on the ground plane and its height (for face visibility)
  const camX = c.tx + c.dist * sp * syw, camY = c.ty + c.dist * sp * cyw, camZ = c.dist * cp;
  return { p, p3, depth, scaleAt, affine, up, cam: c, camX, camY, camZ };
};

export const pts = (ps: Pt[]) => ps.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");

export const pathD = (ps: Pt[], close = true) =>
  ps.length ? "M" + ps.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L") + (close ? "Z" : "") : "";

// signed area (screen coords, y down): > 0 means clockwise on screen
export const area2 = (ps: Pt[]) => {
  let s = 0;
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
};

export const hull = (input: Pt[]): Pt[] => {
  const ps = [...input].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (ps.length < 3) return ps;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of ps) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const hi: Pt[] = [];
  for (let i = ps.length - 1; i >= 0; i--) {
    const q = ps[i];
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop();
    hi.push(q);
  }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
};

// ---- colours ----
const hex = (c: string) => {
  const h = c.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
export const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  const k = Math.max(0, Math.min(1, t));
  const c = x.map((v, i) => Math.round(v + (y[i] - v) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
export const shade = (c: string, k: number) => (k >= 0 ? mix(c, "#ffffff", k) : mix(c, "#000000", -k));

// ---- polyline paths with arc length ----
export type Path = { xs: number[]; ys: number[]; cum: number[]; len: number };
export const makePath = (ps: Pt[]): Path => {
  const xs: number[] = [], ys: number[] = [], cum: number[] = [];
  let acc = 0;
  ps.forEach((q, i) => {
    if (i > 0) acc += Math.hypot(q[0] - ps[i - 1][0], q[1] - ps[i - 1][1]);
    xs.push(q[0]);
    ys.push(q[1]);
    cum.push(acc);
  });
  return { xs, ys, cum, len: acc };
};
export const pathAt = (P: Path, s: number) => {
  const t = Math.max(0, Math.min(P.len, s));
  let lo = 0, hi = P.cum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (P.cum[m] <= t) lo = m;
    else hi = m;
  }
  const seg = P.cum[hi] - P.cum[lo] || 1;
  const k = (t - P.cum[lo]) / seg;
  const x = P.xs[lo] + (P.xs[hi] - P.xs[lo]) * k;
  const y = P.ys[lo] + (P.ys[hi] - P.ys[lo]) * k;
  const h = Math.atan2(P.ys[hi] - P.ys[lo], P.xs[hi] - P.xs[lo]);
  return { x, y, h };
};
export const bezier = (a: Pt, b: Pt, c: Pt, d: Pt, n = 16): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ]);
  }
  return out;
};
// points between s0 and s1 along a path, offset sideways by `off` (right of travel is +)
export const pathSlice = (P: Path, s0: number, s1: number, off = 0, step = 14): Pt[] => {
  const out: Pt[] = [];
  const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / step));
  for (let i = 0; i <= n; i++) {
    const q = pathAt(P, s0 + ((s1 - s0) * i) / n);
    out.push([q.x - Math.sin(q.h) * off, q.y + Math.cos(q.h) * off]);
  }
  return out;
};
