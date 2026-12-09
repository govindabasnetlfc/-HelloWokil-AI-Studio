// Traffic-jam reel, S6 "random parking" + "bus stopped mid-road": one continuous 2.5D road shot in
// the city style (illustration, no text). The camera glides out along the west road of the chowk.
// Parked cars, a jeep and motorbikes eat the left (kerb) lane, so traffic squeezes into one lane;
// at `parking` the lost lane pulses red; at `bus` a blue public bus stops in the running lane, a
// little past its bus-stop sign; at `passenger` people walk out between the parked cars and board,
// and the queue behind it compresses to red. Left-hand traffic; deterministic per frame.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { deg, pathD, type Cam, type Proj, type Pt } from "./CityProj";
import { onWall, type Layers } from "./CityDraw";
import { VSPEC, type Snap, type VKind, type VSnap } from "./CitySim";
import { congColor, Stage } from "./CityStage";
import { ARMS, armPt, HALF, LANE_OFF } from "./CityWorld";
import { C, clamp, ease, ramp, rand } from "./theme";

export type ProblemCues = { parking: number; bus: number; passenger: number; end: number };

const A = 4; // the west road
const T = ARMS[A].t; // outbound heading
// outbound (away from the chowk) lanes sit on the negative side of the arm: kerb 55, inner 21
const at = (r: number, off: number): Pt => armPt(A, r, -off);

// ---- the street furniture of this shot (world radii along the road) ----
const R_SPAWN = 120;
const P0 = 440; // rear of the first parked vehicle: the left lane is lost from here on
const BUS_C = 600; // where the bus stops (centre); its front door is near BUS_C + 34
const DOOR_R = BUS_C + 33;
const SIGN_R = 488; // the bus-stop sign, visibly behind where the bus stops
type Parked = { kind: VKind; r: number; off: number; yaw: number; tint: number };
const PARKED: Parked[] = (() => {
  const seq: [VKind, number, number, number][] = [
    // kind, gap before it, extra kerb offset (+ = onto the footpath), yaw
    ["car", 0, 3, 0.06],
    ["bike", 12, 9, 0.5],
    ["bike", 6, 10, 0.42],
    ["suv", 13, 2, -0.05],
    ["car", 40, 4, 0.09], // gap before it: the passengers' way out to the bus
    ["bike", 6, 8, -0.55],
    ["car", 6, 1, -0.04],
    ["micro", 9, 3, 0.03],
    ["bike", 7, 10, 0.6],
  ];
  const out: Parked[] = [];
  let r = P0;
  seq.forEach(([kind, gap, dOff, yaw], i) => {
    r += gap;
    const len = VSPEC[kind].len;
    out.push({ kind, r: r + len / 2, off: LANE_OFF[0] + dOff, yaw, tint: rand(i * 4.7 + 1.3) });
    r += len;
  });
  return out;
})();
const P1 = PARKED[PARKED.length - 1].r + 16;
// the walkway gap between parked vehicles that the passengers use
const GAP_R = (() => {
  const i = PARKED.findIndex((p) => p.kind === "car" && p.r > DOOR_R - 10);
  const a = PARKED[i - 1], b = PARKED[i];
  return (a.r + VSPEC[a.kind].len / 2 + b.r - VSPEC[b.kind].len / 2) / 2;
})();

// ---- a small deterministic traffic run for the two outbound lanes ----
type Car = {
  id: number; kind: VKind; r: number; v: number; acc: number; lane: 0 | 1; t0: number; tint: number; bus: boolean;
};
type Frame = { cars: { id: number; kind: VKind; r: number; v: number; off: number; dOff: number; brake: boolean; tint: number; bus: boolean }[] };
const MIX: [VKind, number][] = [["bike", 0.3], ["bike2", 0.14], ["scooter", 0.12], ["car", 0.26], ["suv", 0.07], ["micro", 0.07], ["tempo", 0.04]];
const pick = (r: number): VKind => {
  let acc = 0;
  for (const [k, w] of MIX) {
    acc += w;
    if (r < acc) return k;
  }
  return "car";
};
const idm = (kind: VKind, v: number, v0: number, gap: number, dv: number) => {
  const sp = VSPEC[kind];
  const sStar = sp.s0 + Math.max(0, v * sp.T * 0.8 + (v * dv) / (2 * Math.sqrt(sp.a * sp.b)));
  const free = 1 - Math.pow(Math.max(0, v) / Math.max(0.05, v0), 4);
  const g = Math.max(0.5, gap);
  return Math.max(-sp.b * 3, sp.a * (free - (sStar / g) * (sStar / g)));
};
const MERGE_LEN = 22; // frames for a lane change
const offOf = (c: Car, f: number) => {
  if (c.t0 < 0) return LANE_OFF[c.lane];
  const k = ease.inOut(clamp01((f - c.t0) / MERGE_LEN));
  return LANE_OFF[0] + (LANE_OFF[1] - LANE_OFF[0]) * k;
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const cache = new Map<string, Frame[]>();
const runRoad = (c: ProblemCues): Frame[] => {
  const key = `${c.parking},${c.bus},${c.passenger},${c.end}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const PRE = 260;
  const VB = 2.6; // bus speed before it pulls up
  const STOP = 26; // frames from `bus` to standstill
  const rBusCue = BUS_C - (VB * STOP) / 2;
  const busR = (f: number) => {
    if (f <= c.bus) return rBusCue - VB * (c.bus - f);
    const t = Math.min(STOP, f - c.bus);
    return rBusCue + VB * t - (VB / (2 * STOP)) * t * t;
  };
  const busV = (f: number) => (f <= c.bus ? VB : Math.max(0, VB * (1 - (f - c.bus) / STOP)));
  const fIns = Math.ceil(c.bus - (rBusCue - R_SPAWN) / VB);

  const cars: Car[] = [];
  let nextId = 1;
  const credit = [0, 0];
  const out: Frame[] = [];
  for (let f = -PRE; f <= c.end + 2; f++) {
    // spawn (the bus joins the running lane at its scripted moment, with a clear gap ahead)
    if (f === fIns) cars.push({ id: 999, kind: "bus", r: busR(f), v: VB, acc: 0, lane: 1, t0: -1, tint: 0.8, bus: true });
    for (const lane of [0, 1] as const) {
      credit[lane] += (lane === 1 ? 0.05 : 0.026) * (0.5 + rand(f * 1.37 + lane * 9.1));
      if (credit[lane] < 1) continue;
      if (lane === 1 && f > fIns - 30 && f <= fIns + 4) continue;
      let kind = pick(rand(f * 0.71 + lane * 3.3 + 5));
      if (kind === "micro" && lane === 0) kind = "car";
      const tail = cars.filter((q) => (lane === 1 ? q.lane === 1 : q.lane === 0 || q.t0 >= 0 && f - q.t0 < MERGE_LEN)).reduce<Car | null>((m, q) => (!m || q.r < m.r ? q : m), null);
      const room = tail ? tail.r - R_SPAWN - (VSPEC[tail.kind].len + VSPEC[kind].len) / 2 - 8 : Infinity;
      if (room < 0) continue;
      credit[lane] -= 1;
      const id = nextId++;
      cars.push({ id, kind, r: R_SPAWN, v: tail ? Math.min(3.4, tail.v + room / 30) : 3.4, acc: 0, lane, t0: -1, tint: rand(id * 3.9 + 0.7), bus: false });
    }
    // car following (left-lane traffic also keeps behind cars still changing lanes, and stops
    // short of the first parked car)
    const lim = new Map<Car, number>();
    for (const q of cars) {
      if (q.bus) continue;
      const len = VSPEC[q.kind].len;
      let gap = Infinity, dv = 0;
      for (const o of cars) {
        if (o === q || o.r <= q.r) continue;
        const shares = q.lane === 1 ? o.lane === 1 : o.lane === 0 || (o.t0 >= 0 && f - o.t0 < MERGE_LEN);
        if (!shares) continue;
        const g = o.r - q.r - (VSPEC[o.kind].len + len) / 2;
        if (g < gap) {
          gap = g;
          dv = q.v - o.v;
        }
      }
      if (q.lane === 0) {
        const g = P0 - 3 - q.r - len / 2;
        if (g < gap) {
          gap = g;
          dv = q.v;
        }
      }
      const v0 = (q.kind === "bike" || q.kind === "bike2" || q.kind === "scooter" ? 4.0 : 3.6) * (q.lane === 0 ? 0.92 : 1);
      q.acc = idm(q.kind, q.v, v0, gap, dv);
      lim.set(q, Math.max(0, gap - 1));
    }
    for (const q of cars) {
      if (q.bus) {
        q.r = busR(f);
        q.v = busV(f);
        continue;
      }
      const nv = Math.max(0, q.v + q.acc);
      let ds = (q.v + nv) / 2;
      const l = lim.get(q) ?? Infinity;
      if (ds > l) {
        ds = l;
        q.v = Math.min(nv, l);
      } else q.v = nv;
      q.r += ds;
    }
    // left-lane cars approaching the parked row look for a gap in the running lane
    for (const q of cars) {
      if (q.lane !== 0 || P0 - q.r > 130) continue;
      const len = VSPEC[q.kind].len;
      let okA = true, okB = true;
      for (const o of cars) {
        if (o === q || o.lane !== 1) continue;
        const d = o.r - q.r;
        const need = (VSPEC[o.kind].len + len) / 2 + 6;
        if (d >= 0 && d - need < 4) okA = false;
        if (d < 0 && -d - need - o.v * 7 < 4) okB = false;
      }
      if (okA && okB) {
        q.lane = 1;
        q.t0 = f;
      }
    }
    for (let i = cars.length - 1; i >= 0; i--) if (cars[i].r > 1500) cars.splice(i, 1);
    if (f < 0) continue;
    out.push({
      cars: cars.map((q) => {
        const two = q.kind === "bike" || q.kind === "scooter" || q.kind === "kid";
        const off = offOf(q, f) + (two ? (rand(q.id * 2.3 + 0.4) - 0.5) * 9 : 0);
        const dOff = q.t0 >= 0 && f - q.t0 < MERGE_LEN ? offOf(q, f + 1) - off : 0;
        return { id: q.id, kind: q.kind, r: q.r, v: q.v, off, dOff, brake: q.acc < -0.01 || q.v < 0.25, tint: q.tint, bus: q.bus };
      }),
    });
  }
  cache.set(key, out);
  return out;
};

// oncoming traffic on the far side of the median: steady, unhurried, never interacting
const oncoming = (f: number): VSnap[] => {
  const vs: VSnap[] = [];
  for (const k of [0, 1]) {
    const speed = k === 0 ? 2.9 : 3.4;
    const kinds: VKind[] = k === 0 ? ["bike", "car", "bike2", "tempo", "scooter", "micro"] : ["car", "bike", "suv", "bike", "car", "bike2"];
    const span = 1300;
    let acc = 0;
    for (let i = 0; i < 6; i++) {
      acc += 120 + rand(i * 7.7 + k * 3.1) * 140;
      const r = 1350 - ((acc + speed * f) % span);
      const kind = kinds[i];
      const p = armPt(A, r, LANE_OFF[k] + (VSPEC[kind].len < 22 ? (rand(i + k * 5) - 0.5) * 10 : 0));
      vs.push({
        id: 5000 + k * 10 + i, kind, x: p[0], y: p[1], h: T + Math.PI, v: speed, lat: 0, brake: false, arm: A, out: false,
        tint: rand(i * 2.3 + k * 1.7), born: 0, fade: Math.min(1, (1350 - r) / 120, (r - 120) / 80), ring: false,
      });
    }
  }
  return vs;
};

// ---- people and the bus-stop sign ----
const SHIRTS = ["#c8372d", "#2f62a8", "#e2b23a", "#3c6e71", "#8e3a8c", "#f4f1e8"];
const person = (P: Proj, L: Layers, key: string, x: number, y: number, h: number, walk: number, tint: number, alpha: number) => {
  if (alpha <= 0.01) return;
  const sw = Math.sin(walk);
  const leg = 3.2 * sw;
  const A0 = P.affine(x, y, h, 0.5), A1 = P.affine(x, y, h, 11 + Math.abs(sw) * 0.4), A2 = P.affine(x, y, h, 16.5);
  const shirt = SHIRTS[Math.floor(tint * SHIRTS.length) % SHIRTS.length];
  const s = P.scaleAt(x, y, 0);
  const g = P.p(x + 2, y + 2, 0);
  L.shadow.push(<ellipse key={`${key}s`} cx={g[0]} cy={g[1]} rx={s * 5} ry={s * 3.5} opacity={alpha} />);
  L.props.push({
    d: P.depth(x, y, 0),
    el: (
      <g key={key} opacity={alpha}>
        <g transform={`${A0} scale(1.15)`}>
          <ellipse cx={leg} cy={-1.8} rx={2.4} ry={1.3} fill="#22252c" />
          <ellipse cx={-leg} cy={1.8} rx={2.4} ry={1.3} fill="#22252c" />
        </g>
        <g transform={`${A1} scale(1.15)`}>
          <ellipse cx={0} cy={0} rx={3} ry={5.2} fill={shirt} stroke="#fbf7ec" strokeOpacity={0.7} strokeWidth={0.7} />
          <ellipse cx={-1.6 * sw} cy={-5} rx={1.4} ry={1.2} fill={shirt} />
          <ellipse cx={1.6 * sw} cy={5} rx={1.4} ry={1.2} fill={shirt} />
        </g>
        <g transform={`${A2} scale(1.15)`}>
          <circle cx={0.3} cy={0} r={2.7} fill="#1c1a1f" stroke="#fbf7ec" strokeOpacity={0.55} strokeWidth={0.5} />
          <circle cx={1.6} cy={0} r={1.1} fill="#b77b55" />
        </g>
      </g>
    ),
  });
};

const busSign = (P: Proj, L: Layers) => {
  const base = at(SIGN_R, HALF + 14);
  const top = P.p(base[0], base[1], 30), bot = P.p(base[0], base[1], 0);
  const s = P.scaleAt(base[0], base[1], 0);
  // board across the footpath, facing the traffic
  const a = at(SIGN_R, HALF + 4), b = at(SIGN_R, HALF + 24);
  const board = [onWall(P, a, b, 0, 21), onWall(P, a, b, 1, 21), onWall(P, a, b, 1, 38), onWall(P, a, b, 0, 38)];
  const ic = (t: number, z: number) => onWall(P, a, b, t, z);
  const icon = [ic(0.22, 26), ic(0.78, 26), ic(0.78, 34), ic(0.22, 34)];
  const sh = P.p(base[0] + 6, base[1] + 6, 0);
  L.shadow.push(<line key="sgs" x1={bot[0]} y1={bot[1]} x2={sh[0]} y2={sh[1]} stroke="#1b2030" strokeWidth={s * 2} />);
  L.props.push({
    d: P.depth(base[0], base[1], 0),
    el: (
      <g key="sign">
        <line x1={bot[0]} y1={bot[1]} x2={top[0]} y2={top[1] - s * 4} stroke="#5d636d" strokeWidth={Math.max(1.5, s * 1.8)} strokeLinecap="round" />
        <path d={pathD(board)} fill="#2f62a8" stroke="#f4f4f0" strokeWidth={Math.max(1, s * 0.9)} strokeLinejoin="round" />
        <path d={pathD(icon)} fill="#f4f4f0" />
        {[0.34, 0.66].map((t) => {
          const w = ic(t, 25.2);
          return <circle key={t} cx={w[0]} cy={w[1]} r={Math.max(0.8, s * 1.4)} fill="#f4f4f0" />;
        })}
      </g>
    ),
  });
};

export const RoadProblems: React.FC<{ cues: ProblemCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const c = cues;
  const run = runRoad(c);
  const fr = run[Math.max(0, Math.min(run.length - 1, f))];

  // camera: a slow glide out along the road, settling as the bus stops
  const glide = interpolate(f, [0, c.end], [0, 1], clamp);
  const rc = 420 + 82 * ease.out(glide);
  const look = at(rc, 40);
  const cam: Cam = {
    tx: look[0], ty: look[1], yaw: -Math.PI / 2 - T + deg(-2.5 + 3.5 * glide), pitch: deg(57 - 1.5 * glide), dist: 2600,
    zoom: 3.75 + 0.18 * glide, sx: 540, sy: 1160,
  };

  // vehicles
  const vs: VSnap[] = [];
  PARKED.forEach((p, i) => {
    const q = at(p.r, p.off);
    vs.push({ id: 7000 + i, kind: p.kind, x: q[0], y: q[1], h: T + p.yaw, v: 0, lat: 0, brake: false, arm: A, out: true, tint: p.tint, born: 0, fade: 1, ring: false });
  });
  for (const q of fr.cars) {
    const p = at(q.r, q.off);
    const lean = Math.atan2(-q.dOff, Math.max(0.6, q.v)); // heading tilts during a lane change
    vs.push({
      id: q.id, kind: q.kind, x: p[0], y: p[1], h: T + lean, v: q.v, lat: 0, brake: q.brake, arm: A, out: true,
      tint: q.tint, born: 0, fade: clamp01((q.r - R_SPAWN) / 60), ring: false,
    });
  }
  vs.push(...oncoming(f));
  const snap: Snap = { vs, inS: [], outS: [], ringN: 0, ringV: 0 };

  // overlays: the lost lane (pulsing red) and the running lane's congestion
  const lost = ramp(f, c.parking, c.parking + 10, ease.out);
  const pulse = 0.5 + 0.5 * Math.sin((f - c.parking) * 0.24);
  const cong = interpolate(f, [c.parking, c.parking + 24, c.bus, c.bus + 30, c.passenger, c.passenger + 24], [0.12, 0.42, 0.42, 0.72, 0.72, 1], clamp);
  const busRear = BUS_C - VSPEC.bus.len / 2;
  const groundExtra = (P: Proj) => {
    const strip = (r0: number, r1: number, o0: number, o1: number): Pt[] =>
      [at(r0, o0), at(r1, o0), at(r1, o1), at(r0, o1)].map((w) => P.p(w[0], w[1], 0.4));
    const g0 = P.p(...at(R_SPAWN + 40, 38)), g1 = P.p(...at(busRear + 20, 38));
    const col = congColor(cong);
    return (
      <>
        <defs>
          <linearGradient id="rpCong" gradientUnits="userSpaceOnUse" x1={g0[0]} y1={g0[1]} x2={g1[0]} y2={g1[1]}>
            <stop offset="0" stopColor={col} stopOpacity={0} />
            <stop offset="0.25" stopColor={col} stopOpacity={0.5} />
            <stop offset="1" stopColor={col} stopOpacity={0.62} />
          </linearGradient>
        </defs>
        <path d={pathD(strip(R_SPAWN + 40, f >= c.bus ? busRear + 20 : P1, 5, 38))} fill="url(#rpCong)" opacity={ramp(f, 0, 8)} />
        {lost > 0.01 ? (
          <>
            <path d={pathD(strip(P0 - 8, P1, 39, HALF - 2))} fill={C.jam} opacity={lost * (0.22 + 0.16 * pulse)} />
            <path d={pathD(strip(P0 - 8, P1, 39, HALF - 2))} fill="none" stroke={C.jam} strokeWidth={3} strokeDasharray="14 10" opacity={lost * (0.55 + 0.4 * pulse)} strokeLinejoin="round" />
            {PARKED.map((p, i) => {
              const q = at(p.r, p.off);
              const pp = P.p(q[0], q[1], 0.5);
              const s = P.scaleAt(q[0], q[1], 0);
              const len = VSPEC[p.kind].len, wid = VSPEC[p.kind].wid;
              const ax = P.p(q[0] + Math.cos(T + p.yaw), q[1] + Math.sin(T + p.yaw), 0.5);
              const ang = (Math.atan2(ax[1] - pp[1], ax[0] - pp[0]) * 180) / Math.PI;
              return (
                <ellipse key={i} cx={pp[0]} cy={pp[1]} rx={s * (len * 0.62 + 6 * pulse)} ry={s * (wid * 0.62 + 4 * pulse)}
                  transform={`rotate(${ang} ${pp[0]} ${pp[1]})`}
                  fill="none" stroke="#ff5a52" strokeWidth={2.4} opacity={lost * (0.45 + 0.45 * pulse)} />
              );
            })}
          </>
        ) : null}
      </>
    );
  };

  // passengers: waiting at the kerb by a gap in the parked row; at `passenger` they hurry out
  // through the gap to the bus door (staggered, all aboard before the end)
  const PAX = [
    { r: GAP_R + 3, off: 60, delay: 0, tint: 0.4, at: 0.42 },
    { r: GAP_R - 8, off: 70, delay: 3, tint: 0.55, at: 0.6 },
    { r: GAP_R + 9, off: 77, delay: 6, tint: 0.92, at: 0.78 },
  ];
  const span = Math.max(20, c.end - c.passenger);
  const doorOff = LANE_OFF[1] + VSPEC.bus.wid / 2 + 3;
  const propsExtra = (P: Proj, L: Layers) => {
    busSign(P, L);
    PAX.forEach((p, i) => {
      const way: [number, number][] = [[p.r, p.off], [GAP_R + 4, 47], [DOOR_R, doorOff]];
      const lens = way.slice(1).map((w, k) => Math.hypot(w[0] - way[k][0], w[1] - way[k][1]));
      const total = lens.reduce((x, y) => x + y, 0);
      const speed = Math.min(2.2, total / Math.max(8, span * p.at - p.delay));
      const t = Math.max(0, f - c.passenger - p.delay);
      const run = t * speed;
      let d = Math.min(total, run);
      let k = 0;
      while (k < lens.length - 1 && d > lens[k]) {
        d -= lens[k];
        k++;
      }
      const a = way[k], b = way[k + 1];
      const u = Math.min(1, d / lens[k]);
      const inward = Math.min(7, Math.max(0, run - total) * 0.6); // stepping up into the bus
      const rr = a[0] + (b[0] - a[0]) * u, oo = a[1] + (b[1] - a[1]) * u - inward;
      const pos = at(rr, oo);
      const moving = t > 0;
      const q0 = at(rr, oo), q1 = at(rr, oo - 10);
      const toRoad = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]); // facing the carriageway
      const dir = run < total
        ? Math.atan2(at(b[0], b[1])[1] - at(a[0], a[1])[1], at(b[0], b[1])[0] - at(a[0], a[1])[0])
        : toRoad; // into the door
      const idleDir = toRoad + (i - 1) * 0.35 + 0.12 * Math.sin(f * 0.05 + i * 2); // waiting: looking at the road
      const board = ramp(run, total + 1, total + 12);
      person(P, L, `px${i}`, pos[0], pos[1], moving ? dir : idleDir, moving ? Math.min(run, total + 4) * 0.42 : 0, p.tint, 1 - board);
    });
  };

  const horns = ramp(f, c.passenger + 4, c.passenger + 16);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink900, overflow: "hidden" }}>
      <Stage cam={cam} frame={f} snap={snap} overlay={0} haze={1.05} horns={horns} idp="rp" groundExtra={groundExtra} propsExtra={propsExtra} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 58%, rgba(0,0,0,0) 60%, rgba(4,8,20,0.4) 100%)" }} />
      {/* a calmer, darker band where the titles sit */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,20,40,0.5) 0%, rgba(11,20,40,0.42) 30%, rgba(11,20,40,0) 40%)" }} />
    </AbsoluteFill>
  );
};
