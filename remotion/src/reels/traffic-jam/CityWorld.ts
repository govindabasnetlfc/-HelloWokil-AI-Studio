// Traffic-jam reel, city animation: the static Kathmandu-inspired world (no real places).
// A five-arm roundabout chowk at the origin, arms running out to a ring-road loop, a river to the
// north, side streets, a temple square, and brick/plaster building lots. Built once, deterministic.
import { bezier, deg, makePath, type Path, type Pt } from "./CityProj";
import { rand } from "./theme";

export const LANE_W = 34;
export const HALF = 72; // carriageway half width (2 lanes each way + median)
export const WALK = 26; // footpath width
export const R_PLAZA = 176; // asphalt disc of the chowk
export const R_ISLAND = 56; // central island
export const R_ZEBRA = [180, 206]; // zebra crossing band on each arm
export const R_YIELD = 214; // give-way line on each arm
export const R_RING = 118; // middle of the circulating carriageway (lane divider)
export const R_RINGS = [141, 95]; // circulating lanes: outer (fed by kerb lanes), inner (clockwise)
export const R_FAR = 1500; // lanes start/end this far out (off screen in the chowk view)
export const LANE_OFF = [55, 21]; // kerb lane, inner lane (distance from the arm axis)
const ENTRY_DEG = [27, 15];

// Arms clockwise from north (y-down angles). Groups: which road each group comes in on.
export const ARM_DEG = [-90, -18, 54, 126, 198];
export type GroupKey = "govt" | "it" | "school" | "parents" | "private";
export const ARM_GROUP: GroupKey[] = ["govt", "it", "school", "parents", "private"];
export const armOf = (g: GroupKey) => ARM_GROUP.indexOf(g);

export type Arm = { t: number; ux: number; uy: number; nx: number; ny: number }; // n = inbound side (clockwise)
export const ARMS: Arm[] = ARM_DEG.map((d) => {
  const t = deg(d);
  return { t, ux: Math.cos(t), uy: Math.sin(t), nx: -Math.sin(t), ny: Math.cos(t) };
});

// point on arm a at radius r and signed side offset (+ = inbound side)
export const armPt = (a: number, r: number, off = 0): Pt => {
  const A = ARMS[a];
  return [A.ux * r + A.nx * off, A.uy * r + A.ny * off];
};
const ringPt = (phi: number, r: number): Pt => [Math.cos(phi) * r, Math.sin(phi) * r];

export const entryPhi = (a: number, k: number) => ARMS[a].t + deg(ENTRY_DEG[k]);
export const exitPhi = (a: number, k: number) => ARMS[a].t - deg(ENTRY_DEG[k]);
// positions on circulating lane k are arc lengths along that lane's circle
export const RING_CS = R_RINGS.map((r) => 2 * Math.PI * r);
export const normPos = (p: number, k: number) => ((p % RING_CS[k]) + RING_CS[k]) % RING_CS[k];
export const ringPosOf = (phi: number, k: number) => normPos(phi * R_RINGS[k], k);
export const ringAt = (pos: number, k: number) => {
  const phi = pos / R_RINGS[k];
  return { x: Math.cos(phi) * R_RINGS[k], y: Math.sin(phi) * R_RINGS[k], h: phi + Math.PI / 2 };
};

// Inbound lane (left-hand traffic: clockwise side of the arm): far end -> give-way line, then a
// left-turning merge curve onto the clockwise ring.
// Inner-lane paths cross the outer circulating lane: `cross` is where (path s, outer-lane pos).
export type Lane = { path: Path; yieldS: number; arm: number; k: number; cross?: { s: number; pos: number } };
const crossOuter = (path: Path, inbound: boolean) => {
  const R = R_RINGS[0];
  for (let i = 1; i < path.xs.length; i++) {
    const r0 = Math.hypot(path.xs[i - 1], path.ys[i - 1]), r1 = Math.hypot(path.xs[i], path.ys[i]);
    if (inbound ? r0 >= R && r1 < R : r0 <= R && r1 > R) {
      const t = (R - r0) / (r1 - r0);
      const x = path.xs[i - 1] + (path.xs[i] - path.xs[i - 1]) * t, y = path.ys[i - 1] + (path.ys[i] - path.ys[i - 1]) * t;
      return { s: path.cum[i - 1] + (path.cum[i] - path.cum[i - 1]) * t, pos: ringPosOf(Math.atan2(y, x), 0) };
    }
  }
  return undefined;
};
const mkIn = (a: number, k: number): Lane => {
  const A = ARMS[a];
  const off = LANE_OFF[k];
  const y0 = armPt(a, R_YIELD, off);
  const phi = entryPhi(a, k);
  const end = ringPt(phi, R_RINGS[k]);
  const tan: Pt = [-Math.sin(phi), Math.cos(phi)];
  const c1: Pt = [y0[0] - A.ux * 40, y0[1] - A.uy * 40];
  const c2: Pt = [end[0] - tan[0] * 30, end[1] - tan[1] * 30];
  const straight: Pt[] = [];
  for (let i = 0; i <= 24; i++) straight.push(armPt(a, R_FAR + ((R_YIELD - R_FAR) * i) / 24, off));
  const curve = bezier(y0, c1, c2, end, 14).slice(1);
  const path = makePath([...straight, ...curve]);
  return { path, yieldS: R_FAR - R_YIELD, arm: a, k, cross: k === 1 ? crossOuter(path, true) : undefined };
};
// Outbound lane: leaves the ring with a left turn, runs out on the counter-clockwise side.
const mkOut = (a: number, k: number): Lane => {
  const A = ARMS[a];
  const off = -LANE_OFF[k];
  const phi = exitPhi(a, k);
  const st = ringPt(phi, R_RINGS[k]);
  const tan: Pt = [-Math.sin(phi), Math.cos(phi)];
  const y0 = armPt(a, R_YIELD, off);
  const c1: Pt = [st[0] + tan[0] * 30, st[1] + tan[1] * 30];
  const c2: Pt = [y0[0] - A.ux * 40, y0[1] - A.uy * 40];
  const curve = bezier(st, c1, c2, y0, 14);
  const straight: Pt[] = [];
  for (let i = 1; i <= 24; i++) straight.push(armPt(a, R_YIELD + ((R_FAR - R_YIELD) * i) / 24, off));
  const path = makePath([...curve, ...straight]);
  return { path, yieldS: 0, arm: a, k, cross: k === 1 ? crossOuter(path, false) : undefined };
};

// ---------- static scenery ----------
export type Building = {
  id: number;
  cx: number; cy: number; w: number; d: number; rot: number; // footprint centre/size/rotation
  h: number; floors: number;
  wall: string; trim: string; brick: boolean;
  roof: "flat" | "tank" | "rebar" | "terrace" | "solar";
  shops: string | null; near: boolean; seed: number;
};
export type Tree = { x: number; y: number; r: number; h: number; tone: number; big?: boolean };
export type Pole = { x: number; y: number; side: Pt };
export type Street = { a: Pt; b: Pt; half: number };

export const RIVER: Pt[] = [
  [-2800, -930], [-2200, -820], [-1700, -760], [-1250, -930], [-800, -900], [-380, -760], [0, -720],
  [380, -790], [800, -930], [1250, -880], [1700, -720], [2200, -860], [2800, -960],
];
export const RIVER_HALF = 46;
export const RING_ROAD_R = 1240;
export const TEMPLE = { x: 0, y: 330 };

const distSeg = (p: Pt, a: Pt, b: Pt) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
};
const distPoly = (p: Pt, ps: Pt[]) => {
  let m = Infinity;
  for (let i = 1; i < ps.length; i++) m = Math.min(m, distSeg(p, ps[i - 1], ps[i]));
  return m;
};

const WALLS = ["#e9dcc4", "#e6b897", "#d98f74", "#ead9a0", "#b9c4cc", "#c9d3b4", "#dca9a9", "#efe9df", "#d9a25f", "#cfd8d3"];
const SHUTTERS = ["#3f6fa8", "#4f8a6b", "#b04a3a", "#8a8f96", "#c9a13b", "#5a5f8f"];

export type World = {
  inLanes: Lane[][]; // [arm][k]
  outLanes: Lane[][];
  streets: Street[];
  buildings: Building[];
  trees: Tree[];
  poles: Pole[];
};

let cached: World | null = null;
export const world = (): World => {
  if (cached) return cached;
  const inLanes = ARMS.map((_, a) => [0, 1].map((k) => mkIn(a, k)));
  const outLanes = ARMS.map((_, a) => [0, 1].map((k) => mkOut(a, k)));

  const streets: Street[] = [];
  ARMS.forEach((A, a) => {
    const b = A.t + deg(36);
    const dir: Pt = [Math.cos(b), Math.sin(b)];
    const r0 = a === 2 ? 520 : 380;
    streets.push({ a: [dir[0] * r0, dir[1] * r0], b: [dir[0] * 2600, dir[1] * 2600], half: 24 });
    const cr = 760 + (a % 2) * 140;
    const c: Pt = [dir[0] * cr, dir[1] * cr];
    const span = cr * Math.tan(deg(36)) - 110;
    const px = -dir[1], py = dir[0];
    streets.push({ a: [c[0] - px * span, c[1] - py * span], b: [c[0] + px * span, c[1] + py * span], half: 20 });
  });

  const roadDist = (p: Pt) => {
    let m = Infinity;
    for (let a = 0; a < 5; a++) m = Math.min(m, distSeg(p, [0, 0], armPt(a, 3000)) - HALF - WALK);
    m = Math.min(m, Math.abs(Math.hypot(p[0], p[1]) - RING_ROAD_R) - 56 - 18);
    for (const s of streets) m = Math.min(m, distSeg(p, s.a, s.b) - s.half - 10);
    m = Math.min(m, distPoly(p, RIVER) - RIVER_HALF - 22);
    return m;
  };

  const buildings: Building[] = [];
  const trees: Tree[] = [];
  const S = 84;
  let id = 0;
  for (let gx = -30; gx <= 30; gx++) {
    for (let gy = -30; gy <= 30; gy++) {
      const seed = gx * 131 + gy * 17 + 7;
      const x = gx * S + (rand(seed) - 0.5) * 18;
      const y = gy * S + (rand(seed + 1) - 0.5) * 18;
      const r = Math.hypot(x, y);
      if (r < R_PLAZA + 60 || r > 2500) continue;
      if (Math.hypot(x - TEMPLE.x, y - TEMPLE.y) < 175) continue;
      // park in the north-east sector
      if (Math.hypot(x - 520, y - 860) < 150) {
        if (rand(seed + 9) < 0.8) trees.push({ x, y, r: 26 + rand(seed + 3) * 14, h: 46 + rand(seed + 4) * 20, tone: rand(seed + 5) });
        continue;
      }
      const w = 54 + rand(seed + 2) * 22;
      const d = 54 + rand(seed + 3) * 22;
      const rd = roadDist([x, y]);
      if (rd < Math.max(w, d) * 0.62) continue;
      // align with the nearest arm (buildings face the streets)
      let best = 0, bd = Infinity;
      for (let a = 0; a < 5; a++) {
        const dd = distSeg([x, y], [0, 0], armPt(a, 3000));
        if (dd < bd) {
          bd = dd;
          best = a;
        }
      }
      const rot = ARMS[best].t + (rand(seed + 4) - 0.5) * 0.06;
      // heights: dense mid-rise, lower toward the camera (south) so the chowk stays visible
      const south = y > 120 && r < 900;
      const fMax = south ? 3 : r < 700 ? 6 : 5;
      const fMin = south ? 2 : 3;
      const floors = Math.round(fMin + rand(seed + 5) * (fMax - fMin));
      const brick = rand(seed + 6) < 0.22;
      const rr = rand(seed + 7);
      const roof: Building["roof"] = rr < 0.3 ? "tank" : rr < 0.48 ? "rebar" : rr < 0.64 ? "terrace" : rr < 0.8 ? "solar" : "flat";
      buildings.push({
        id: id++, cx: x, cy: y, w, d, rot, floors, h: floors * 30 + 6,
        wall: brick ? "#a2543a" : WALLS[Math.floor(rand(seed + 8) * WALLS.length)],
        trim: brick ? "#6f3423" : "#8f8578",
        brick, roof,
        shops: rd < 70 ? SHUTTERS[Math.floor(rand(seed + 10) * SHUTTERS.length)] : null,
        near: r < 760, seed,
      });
      if (rd > 40 && rand(seed + 11) < 0.07) trees.push({ x: x + 30, y: y + 30, r: 20, h: 40, tone: rand(seed + 12) });
    }
  }
  // street trees and lamp poles along the arms
  const poles: Pole[] = [];
  for (let a = 0; a < 5; a++) {
    for (let r = 260; r < 1700; r += 150) {
      for (const sgn of [1, -1]) {
        const p = armPt(a, r + (sgn > 0 ? 0 : 75), sgn * (HALF + 10));
        poles.push({ x: p[0], y: p[1], side: [ARMS[a].nx * -sgn, ARMS[a].ny * -sgn] });
        const q = armPt(a, r + 40 + (sgn > 0 ? 0 : 75), sgn * (HALF + WALK - 6));
        const seed = a * 1000 + r + (sgn > 0 ? 0 : 7);
        if (rand(seed) < 0.55 && !(a >= 2 && a <= 3 && r < 420)) trees.push({ x: q[0], y: q[1], r: 16 + rand(seed + 1) * 8, h: 38 + rand(seed + 2) * 10, tone: rand(seed + 3) });
      }
    }
  }
  // the old pipal tree of the temple square
  trees.push({ x: TEMPLE.x + 118, y: TEMPLE.y + 40, r: 46, h: 70, tone: 0.2, big: true });
  trees.push({ x: TEMPLE.x - 120, y: TEMPLE.y + 70, r: 26, h: 48, tone: 0.6 });
  cached = { inLanes, outLanes, streets, buildings, trees, poles };
  return cached;
};
