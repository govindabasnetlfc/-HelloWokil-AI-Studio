// Traffic-jam reel, city animation: a small deterministic traffic micro-simulation.
// Vehicles follow each other with the Intelligent Driver Model on fixed lane paths (left-hand
// traffic), give way before joining a clockwise roundabout, and leave on another arm. Hard clamps
// keep every vehicle behind its leader, so nothing ever overlaps. The whole run is computed once
// per scenario (pure function of the cue numbers) and then read frame by frame.
import { pathAt, type Path } from "./CityProj";
import {
  entryPhi, exitPhi, normPos, R_FAR, ringAt, ringPosOf, world, type Lane,
} from "./CityWorld";
import { rand } from "./theme";

export type VKind = "bike" | "scooter" | "kid" | "car" | "suv" | "micro" | "bus" | "school" | "tempo";
type Spec = { len: number; wid: number; v0: number; a: number; b: number; T: number; s0: number };
export const VSPEC: Record<VKind, Spec> = {
  bike: { len: 20, wid: 8, v0: 5.2, a: 0.07, b: 0.1, T: 6, s0: 3 },
  scooter: { len: 18, wid: 8, v0: 4.7, a: 0.06, b: 0.1, T: 7, s0: 3 },
  kid: { len: 19, wid: 8, v0: 4.3, a: 0.055, b: 0.09, T: 8, s0: 4 },
  car: { len: 40, wid: 17, v0: 4.9, a: 0.05, b: 0.08, T: 10, s0: 5 },
  suv: { len: 45, wid: 18, v0: 4.9, a: 0.048, b: 0.08, T: 10, s0: 5 },
  micro: { len: 50, wid: 19, v0: 4.5, a: 0.04, b: 0.07, T: 12, s0: 6 },
  tempo: { len: 30, wid: 14, v0: 3.6, a: 0.035, b: 0.07, T: 12, s0: 5 },
  bus: { len: 100, wid: 25, v0: 3.9, a: 0.03, b: 0.06, T: 15, s0: 7 },
  school: { len: 84, wid: 24, v0: 3.9, a: 0.03, b: 0.06, T: 15, s0: 7 },
};
// where vehicles enter each inbound lane (radius), just outside the chowk view
export const SPAWN_R = [1320, 1000, 930, 930, 1000];
const BIG = new Set<VKind>(["bus", "school", "micro", "tempo"]);

export type VSnap = {
  id: number; kind: VKind; x: number; y: number; h: number; v: number; lat: number;
  brake: boolean; arm: number; out: boolean; tint: number; born: number; fade: number;
};
export type ArmStat = { n: number; v: number; q: number }; // vehicles in view, mean speed, stopped
export type Snap = { vs: VSnap[]; inS: ArmStat[]; outS: ArmStat[] };

export type Scenario = {
  key: string;
  frames: number; // frames to keep (0..frames-1)
  pre: number; // hidden warm-up frames before frame 0
  seed: number;
  // vehicles per frame entering inbound lane (arm, k) at frame f (f may be negative in warm-up)
  rate: (arm: number, k: number, f: number) => number;
  mix: (arm: number, f: number, r: number) => VKind;
  ringV: (f: number) => number;
  outV: (f: number) => number;
  inV?: (arm: number, f: number) => number; // speed factor on approach
  exitPick?: (arm: number, r: number) => number;
  seedOut?: number; // initial spacing of vehicles on outbound lanes (0 = none)
  seedOutMix?: (arm: number, r: number) => VKind;
};

type Veh = {
  id: number; kind: VKind; sp: Spec; seg: 0 | 1 | 2; // 0 inbound, 1 ring, 2 outbound
  arm: number; k: number; s: number; v: number; acc: number;
  exitArm: number; ringLeft: number; cleared: boolean; lat: number; tint: number; born: number; wait: number;
};

const idm = (sp: Spec, v: number, v0: number, gap: number, dv: number) => {
  const sStar = sp.s0 + Math.max(0, v * sp.T + (v * dv) / (2 * Math.sqrt(sp.a * sp.b)));
  const free = 1 - Math.pow(Math.max(0, v) / Math.max(0.05, v0), 4);
  const g = Math.max(0.5, gap);
  return sp.a * (free - (sStar / g) * (sStar / g));
};

const cache = new Map<string, Snap[]>();

export const simulate = (sc: Scenario): Snap[] => {
  const hit = cache.get(sc.key);
  if (hit) return hit;
  const W = world();
  const inL: Veh[][][] = W.inLanes.map(() => [[], []]);
  const outL: Veh[][][] = W.outLanes.map(() => [[], []]);
  const ring: Veh[] = [];
  const credit = W.inLanes.map(() => [0, 0]);
  let nextId = 1;
  const out: Snap[] = [];
  const SUB = 2;
  const dt = 1 / SUB;

  const mk = (kind: VKind, arm: number, k: number, born: number): Veh => {
    const id = nextId++;
    const r = rand(sc.seed * 7.13 + id * 3.71);
    let exitArm = sc.exitPick ? sc.exitPick(arm, r) : (arm + 1 + Math.floor(r * 4)) % 5;
    if (exitArm === arm) exitArm = (arm + 2) % 5;
    const sp = VSPEC[kind];
    const isBike = sp.len < 22;
    return {
      id, kind, sp, seg: 0, arm, k, s: 0, v: sp.v0 * 0.8, acc: 0, exitArm, ringLeft: 0, cleared: false,
      lat: isBike ? (rand(id * 1.7 + 0.3) - 0.5) * 16 : (rand(id * 1.7 + 0.3) - 0.5) * 3,
      tint: rand(id * 9.1 + sc.seed), born, wait: 0,
    };
  };

  // seed outbound lanes (evening scenario)
  if (sc.seedOut) {
    for (let a = 0; a < 5; a++)
      for (let k = 0; k < 2; k++) {
        const L = W.outLanes[a][k].path.len;
        let s = 70 + rand(a * 11 + k) * 30;
        const lane: Veh[] = [];
        while (s < L - 40) {
          const r = rand(sc.seed + a * 97 + k * 13 + s);
          let kind = sc.seedOutMix ? sc.seedOutMix(a, r) : "bike";
          if (k === 1 && BIG.has(kind)) kind = "car";
          const vh = mk(kind, a, k, -sc.pre);
          vh.seg = 2;
          vh.s = s;
          vh.v = 2;
          vh.cleared = true;
          lane.unshift(vh);
          s += vh.sp.len + sc.seedOut * (0.7 + rand(s * 0.37 + a) * 0.8);
        }
        outL[a][k] = lane; // front (largest s) first
      }
  }

  const ringBase = (a: number, k: number) => ringPosOf(entryPhi(a, k));
  const exitBase = (a: number, k: number) => ringPosOf(exitPhi(a, k));

  type Ent = { pos: number; v: Veh; real: boolean };
  const ringList = (): Ent[] => {
    const es: Ent[] = [];
    for (const v of ring) es.push({ pos: normPos(v.s), v, real: true });
    for (let a = 0; a < 5; a++)
      for (let k = 0; k < 2; k++) {
        const lane = W.inLanes[a][k];
        for (const v of inL[a][k]) if (v.cleared) es.push({ pos: normPos(ringBase(a, k) - (lane.path.len - v.s)), v, real: false });
        for (const v of outL[a][k]) if (v.s < 46) es.push({ pos: normPos(exitBase(a, k) + v.s), v, real: false });
      }
    es.sort((p, q) => p.pos - q.pos);
    return es;
  };
  const aheadIn = (es: Ent[], pos: number, self: Veh | null) => {
    // first entry strictly ahead of pos (cyclic), skipping self
    let best: Ent | null = null, bd = Infinity;
    for (const e of es) {
      if (e.v === self) continue;
      const d = normPos(e.pos - pos);
      if (d > 0.001 && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best ? { e: best, d: bd } : null;
  };
  const behindIn = (es: Ent[], pos: number, self: Veh | null) => {
    let best: Ent | null = null, bd = Infinity;
    for (const e of es) {
      if (e.v === self) continue;
      const d = normPos(pos - e.pos);
      if (d > 0.001 && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best ? { e: best, d: bd } : null;
  };

  const total = sc.pre + sc.frames;
  for (let step = 0; step < total; step++) {
    const f = step - sc.pre;
    // ---- spawn ----
    for (let a = 0; a < 5; a++)
      for (let k = 0; k < 2; k++) {
        credit[a][k] += sc.rate(a, k, f) * (0.55 + 0.9 * rand(sc.seed + step * 1.31 + a * 7.7 + k * 3.3));
        credit[a][k] = Math.min(credit[a][k], 2.5);
        if (credit[a][k] >= 1) {
          const r = rand(sc.seed * 3 + step * 0.77 + a * 5.1 + k * 2.9);
          let kind = sc.mix(a, f, r);
          if (k === 1 && BIG.has(kind)) kind = rand(step + a) < 0.5 ? "car" : "bike";
          const sp = VSPEC[kind];
          const lane = inL[a][k];
          const last = lane[lane.length - 1];
          const s0 = R_FAR - SPAWN_R[a];
          const room = last ? last.s - s0 - last.sp.len / 2 - sp.len / 2 - sp.s0 - 4 : Infinity;
          if (room > 0) {
            const vh = mk(kind, a, k, f);
            vh.s = s0;
            vh.v = last ? Math.min(sp.v0 * 0.85, last.v + room / 20) : sp.v0 * 0.85;
            lane.push(vh);
            credit[a][k] -= 1;
          }
        }
      }

    for (let sub = 0; sub < SUB; sub++) {
      const es = ringList();
      const rv = sc.ringV(f);
      const ov = sc.outV(f);
      // ---- accelerations ----
      const moves = new Map<Veh, number>(); // max allowed travel this substep
      const setLim = (v: Veh, lim: number) => moves.set(v, Math.min(moves.get(v) ?? Infinity, Math.max(0, lim)));

      // inbound
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) {
          const lane = inL[a][k];
          const Ln: Lane = W.inLanes[a][k];
          const L = Ln.path.len;
          const inF = sc.inV ? sc.inV(a, f) : 1;
          for (let i = 0; i < lane.length; i++) {
            const v = lane[i];
            const inMerge = v.s > Ln.yieldS - 4;
            const v0 = inMerge ? Math.min(v.sp.v0, rv + 0.4) : v.sp.v0 * inF;
            let gap = Infinity, dv = 0;
            const ld = lane[i - 1];
            if (ld) {
              gap = ld.s - v.s - (ld.sp.len + v.sp.len) / 2;
              dv = v.v - ld.v;
            } else {
              // front of the lane: its leader is on the ring
              gap = Infinity;
            }
            if (!v.cleared) {
              // try to get a slot on the ring when close to the give-way line
              const dYield = Ln.yieldS - v.s;
              const leaderClear = !ld || ld.cleared;
              if (dYield < 46 && leaderClear) {
                const pv = normPos(ringBase(a, k) - (L - v.s));
                const ah = aheadIn(es, pv, v);
                const bh = behindIn(es, pv, v);
                const need = (o: Veh) => (o.sp.len + v.sp.len) / 2 + v.sp.s0 + 4;
                const okA = !ah || ah.d - need(ah.e.v) > 6;
                const impatience = Math.min(1, v.wait / 90);
                const okB = !bh || bh.d - need(bh.e.v) > bh.e.v.v * (16 - impatience * 10) + 6;
                if (okA && okB) v.cleared = true;
              }
              if (!v.cleared) {
                const g2 = dYield - v.sp.len / 2 - 1;
                if (g2 < gap) {
                  gap = g2;
                  dv = v.v;
                }
              }
            }
            if (v.cleared) {
              const pv = normPos(ringBase(a, k) - (L - v.s));
              const ah = aheadIn(es, pv, v);
              if (ah && ah.e.v !== ld) {
                const g3 = ah.d - (ah.e.v.sp.len + v.sp.len) / 2;
                if (g3 < gap) {
                  gap = g3;
                  dv = v.v - ah.e.v.v;
                }
              }
            }
            v.acc = idm(v.sp, v.v, v0, gap, dv);
            setLim(v, gap - 1.5);
            if (v.v < 0.2) v.wait += dt;
          }
        }
      // ring
      for (const v of ring) {
        const pos = normPos(v.s);
        const ah = aheadIn(es, pos, v);
        let gap = Infinity, dv = 0;
        if (ah) {
          gap = ah.d - (ah.e.v.sp.len + v.sp.len) / 2;
          dv = v.v - ah.e.v.v;
        }
        // exit blocked? stop at the exit point
        const lane = outL[v.exitArm][v.k];
        const last = lane[lane.length - 1];
        const blocked = last && last.s - last.sp.len / 2 - v.sp.len / 2 - v.sp.s0 < 2;
        if (blocked && v.ringLeft < gap) {
          gap = v.ringLeft;
          dv = v.v;
        }
        v.acc = idm(v.sp, v.v, Math.min(v.sp.v0, rv), gap, dv);
        setLim(v, gap - 1.5);
      }
      // outbound
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) {
          const lane = outL[a][k];
          for (let i = 0; i < lane.length; i++) {
            const v = lane[i];
            const ld = lane[i - 1];
            let gap = Infinity, dv = 0;
            if (ld) {
              gap = ld.s - v.s - (ld.sp.len + v.sp.len) / 2;
              dv = v.v - ld.v;
            }
            const v0 = v.s < 60 ? Math.min(v.sp.v0, rv + 0.6) : Math.min(v.sp.v0, ov * (v.sp.v0 / 4.8));
            v.acc = idm(v.sp, v.v, v0, gap, dv);
            setLim(v, gap - 1.5);
          }
        }

      // ---- integrate ----
      const adv = (v: Veh) => {
        const nv = Math.max(0, v.v + v.acc * dt);
        let ds = ((v.v + nv) / 2) * dt;
        const lim = moves.get(v) ?? Infinity;
        if (ds > lim) {
          ds = lim;
        }
        v.v = ds < ((v.v + nv) / 2) * dt - 1e-6 ? Math.min(nv, lim / dt) : nv;
        return ds;
      };
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) for (const v of inL[a][k]) v.s += adv(v);
      for (const v of ring) {
        const ds = Math.min(adv(v), Math.max(0, v.ringLeft + 0));
        v.s += ds;
        v.ringLeft -= ds;
      }
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) for (const v of outL[a][k]) v.s += adv(v);

      // ---- transfers ----
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) {
          const lane = inL[a][k];
          const L = W.inLanes[a][k].path.len;
          while (lane.length && lane[0].s >= L) {
            const v = lane.shift()!;
            v.seg = 1;
            v.s = ringBase(a, k) + (v.s - L);
            v.ringLeft = normPos(exitBase(v.exitArm, k) - ringBase(a, k)) - (v.s - ringBase(a, k));
            ring.push(v);
          }
        }
      for (let i = ring.length - 1; i >= 0; i--) {
        const v = ring[i];
        if (v.ringLeft <= 0.01) {
          const lane = outL[v.exitArm][v.k];
          const last = lane[lane.length - 1];
          const ok = !last || last.s - last.sp.len / 2 - v.sp.len / 2 - v.sp.s0 >= 2;
          if (ok) {
            ring.splice(i, 1);
            v.seg = 2;
            v.arm = v.exitArm;
            v.s = 0;
            lane.push(v);
          } else {
            v.ringLeft = 0;
            v.v = 0;
          }
        }
      }
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) {
          const lane = outL[a][k];
          while (lane.length && lane[0].s >= W.outLanes[a][k].path.len - 2) lane.shift();
        }
    }

    if (f < 0) continue;
    // ---- snapshot ----
    const vs: VSnap[] = [];
    const push = (v: Veh, P: { x: number; y: number; h: number }, outFlag: boolean, fade = 1) => {
      vs.push({ fade,
        id: v.id, kind: v.kind, x: P.x - Math.sin(P.h) * v.lat, y: P.y + Math.cos(P.h) * v.lat, h: P.h, v: v.v, lat: v.lat,
        brake: v.acc < -0.012 || v.v < 0.25, arm: v.arm, out: outFlag, tint: v.tint, born: v.born,
      });
    };
    const fromPath = (P: Path, s: number) => pathAt(P, s);
    for (let a = 0; a < 5; a++)
      for (let k = 0; k < 2; k++) {
        for (const v of inL[a][k]) push(v, fromPath(W.inLanes[a][k].path, v.s), false, Math.min(1, (v.s - (R_FAR - SPAWN_R[a])) / 90));
        const Lo = W.outLanes[a][k].path.len;
        for (const v of outL[a][k]) push(v, fromPath(W.outLanes[a][k].path, v.s), true, Math.min(1, (Lo - v.s) / 90));
      }
    for (const v of ring) push(v, ringAt(normPos(v.s)), false);
    const stat = (isOut: boolean) =>
      [0, 1, 2, 3, 4].map((a) => {
        let n = 0, sv = 0, q = 0;
        for (const v of vs) {
          if (v.arm !== a || v.out !== isOut) continue;
          const r = Math.hypot(v.x, v.y);
          if (r < 175 || r > 760) continue;
          n++;
          sv += v.v;
          if (v.v < 0.5) q++;
        }
        return { n, v: n ? sv / n : 5, q };
      });
    out.push({ vs, inS: stat(false), outS: stat(true) });
  }
  cache.set(sc.key, out);
  return out;
};
