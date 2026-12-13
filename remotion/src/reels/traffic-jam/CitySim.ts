// Traffic-jam reel, city animation: a small deterministic traffic micro-simulation.
// Vehicles follow each other with the Intelligent Driver Model on fixed lane paths (left-hand
// traffic), give way before joining the clockwise chowk ring and leave on another arm. The ring
// has two circulating lanes: kerb lanes feed the outer one, inner lanes the inner one (their
// paths cross the outer lane, so they also give way there). Wherever two paths meet, the
// vehicle about to use the shared spot is projected into the other lane's queue a little early,
// so both sides follow one another; hard clamps keep every vehicle behind whatever is ahead of
// it in every queue it belongs to, so nothing ever overlaps.
// The whole run is computed once per scenario (a pure function of the cue numbers) and then
// read frame by frame.
import { pathAt } from "./CityProj";
import { entryPhi, exitPhi, normPos, R_FAR, ringAt, ringPosOf, world } from "./CityWorld";
import { rand } from "./theme";

export type VKind = "bike" | "bike2" | "scooter" | "kid" | "car" | "suv" | "micro" | "bus" | "school" | "tempo";
type Spec = { len: number; wid: number; v0: number; a: number; b: number; T: number; s0: number };
export const VSPEC: Record<VKind, Spec> = {
  bike: { len: 20, wid: 8, v0: 5.2, a: 0.07, b: 0.1, T: 4, s0: 3 },
  bike2: { len: 22, wid: 20, v0: 5.0, a: 0.065, b: 0.1, T: 4, s0: 3 }, // two bikes side by side
  scooter: { len: 18, wid: 8, v0: 4.7, a: 0.06, b: 0.1, T: 5, s0: 3 },
  kid: { len: 19, wid: 8, v0: 4.3, a: 0.055, b: 0.09, T: 6, s0: 4 },
  car: { len: 40, wid: 17, v0: 4.9, a: 0.05, b: 0.08, T: 7, s0: 5 },
  suv: { len: 45, wid: 18, v0: 4.9, a: 0.048, b: 0.08, T: 7, s0: 5 },
  micro: { len: 50, wid: 19, v0: 4.5, a: 0.04, b: 0.07, T: 9, s0: 6 },
  tempo: { len: 30, wid: 14, v0: 3.6, a: 0.035, b: 0.07, T: 9, s0: 5 },
  bus: { len: 100, wid: 25, v0: 3.9, a: 0.03, b: 0.06, T: 11, s0: 7 },
  school: { len: 84, wid: 24, v0: 3.9, a: 0.03, b: 0.06, T: 11, s0: 7 },
};
// where vehicles enter each inbound lane (radius), just outside the chowk view
export const SPAWN_R = [1000, 470, 650, 650, 470];
const BIG = new Set<VKind>(["bus", "school", "micro", "tempo"]);

export type VSnap = {
  id: number; kind: VKind; x: number; y: number; h: number; v: number; lat: number;
  brake: boolean; arm: number; out: boolean; tint: number; born: number; fade: number; ring: boolean;
};
export type ArmStat = { n: number; v: number; q: number }; // vehicles in view, mean speed, stopped
export type Snap = { vs: VSnap[]; inS: ArmStat[]; outS: ArmStat[]; ringN: number; ringV: number };

export type Scenario = {
  key: string;
  frames: number; // frames to keep (0..frames-1)
  pre: number; // hidden warm-up frames before frame 0
  seed: number;
  // vehicles per frame entering inbound lane (arm, k) at frame f (f may be negative in warm-up)
  rate: (arm: number, k: number, f: number) => number;
  mix: (arm: number, f: number, r: number) => VKind;
  ringV: (f: number) => number;
  outV: (f: number) => number; // free speed on departure lanes (downstream congestion)
  exitPick?: (arm: number, r: number) => number;
  seedOut?: number; // initial spacing of vehicles on outbound lanes (0 = none)
  seedOutMix?: (arm: number, r: number) => VKind;
  push?: (f: number) => number; // 0..1 how hard drivers force their way into the ring (gridlock)
  outStop?: (f: number) => number; // departure traffic is held this far from the ring (jam downstream)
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
  return Math.max(-sp.b * 3, sp.a * (free - (sStar / g) * (sStar / g)));
};

const cache = new Map<string, Snap[]>();

export const simulate = (sc: Scenario): Snap[] => {
  const hit = cache.get(sc.key);
  if (hit) return hit;
  const W = world();
  const inL: Veh[][][] = W.inLanes.map(() => [[], []]); // front (largest s) first
  const outL: Veh[][][] = W.outLanes.map(() => [[], []]);
  const ring: Veh[][] = [[], []]; // circulating lanes: 0 outer, 1 inner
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
    const small = sp.len < 22 && kind !== "bike2";
    return {
      id, kind, sp, seg: 0, arm, k, s: 0, v: sp.v0 * 0.85, acc: 0, exitArm, ringLeft: 0, cleared: false,
      lat: small ? (rand(id * 1.7 + 0.3) - 0.5) * 14 : (rand(id * 1.7 + 0.3) - 0.5) * 3,
      tint: rand(id * 9.1 + sc.seed), born, wait: 0,
    };
  };

  if (sc.seedOut) {
    for (let a = 0; a < 5; a++)
      for (let k = 0; k < 2; k++) {
        const L = W.outLanes[a][k].path.len;
        let s = 90 + rand(a * 11 + k) * 30;
        const lane: Veh[] = [];
        while (s < L - 40) {
          const r = rand(sc.seed + a * 97 + k * 13 + s * 0.31);
          let kind = sc.seedOutMix ? sc.seedOutMix(a, r) : "bike";
          if (k === 1 && BIG.has(kind)) kind = "car";
          const vh = mk(kind, a, k, -sc.pre);
          vh.seg = 2;
          vh.arm = a;
          vh.s = s;
          vh.v = 3;
          lane.unshift(vh);
          s += vh.sp.len + sc.seedOut * (0.7 + rand(s * 0.37 + a) * 0.8);
        }
        outL[a][k] = lane;
      }
  }

  const entryBase = (a: number, k: number) => ringPosOf(entryPhi(a, k), k);
  const exitBase = (a: number, k: number) => ringPosOf(exitPhi(a, k), k);

  // queue entries: 0 circulating, 1 merging in, 2 departing (still on the ring), 3 crossing over
  type Ent = { pos: number; v: Veh; t: number };
  const ALL = 15, RING = 1, MERGE_SEES = 1 | 2 | 4, MERGE_YIELDS = 1 | 2; // bit (1 << t)
  const PROJ = 38; // a vehicle joins another lane's queue this far before the shared spot
  const XCLR = 22; // ...and stays in it until its tail is this far past the spot
  // queue of circulating lane q: its own vehicles, merging vehicles, departing vehicles still on
  // the ring, and inner-lane vehicles crossing it
  const laneList = (q: number): Ent[] => {
    const es: Ent[] = [];
    for (const v of ring[q]) es.push({ pos: normPos(v.s, q), v, t: 0 });
    for (let a = 0; a < 5; a++) {
      const Li = W.inLanes[a][q], L = Li.path.len;
      for (const v of inL[a][q]) if (v.cleared && L - v.s < PROJ) es.push({ pos: normPos(entryBase(a, q) - (L - v.s), q), v, t: 1 });
      for (const v of outL[a][q]) if (v.s < 30) es.push({ pos: normPos(exitBase(a, q) + v.s, q), v, t: 2 });
      if (q === 0) {
        const ci = W.inLanes[a][1].cross!, co = W.outLanes[a][1].cross!;
        for (const v of inL[a][1])
          if (v.cleared && ci.s - v.s < PROJ && v.s - ci.s < v.sp.len / 2 + XCLR) es.push({ pos: normPos(ci.pos - (ci.s - v.s), 0), v, t: 3 });
        for (const v of outL[a][1]) if (v.s - co.s < v.sp.len / 2 + XCLR) es.push({ pos: normPos(co.pos - (co.s - v.s), 0), v, t: 3 });
      }
    }
    return es;
  };
  // nearest queue entry (of the kinds in `mask`) ahead of / behind a lane position. Looking
  // behind (who is coming), skip ring vehicles that leave before they get here.
  const nearest = (es: Ent[], q: number, pos: number, self: Veh, ahead: boolean, mask = ALL) => {
    let best: Ent | null = null, bd = Infinity;
    for (const e of es) {
      if (e.v === self || !((1 << e.t) & mask)) continue;
      const d = ahead ? normPos(e.pos - pos, q) : normPos(pos - e.pos, q);
      if (!ahead && (e.v.seg === 2 || (e.v.seg === 1 && e.v.k === q && e.v.ringLeft < d))) continue;
      if (d > 0.001 && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best ? { e: best, d: bd } : null;
  };
  // is there room to use spot `pos` of lane q, arriving in tArr frames?
  const roomAt = (es: Ent[], q: number, pos: number, v: Veh, tArr: number, force: number, sees: number, yields: number) => {
    const ah = nearest(es, q, pos, v, true, sees);
    const bh = nearest(es, q, pos, v, false, yields);
    const need = (o: Veh) => (o.sp.len + v.sp.len) / 2 + v.sp.s0 + 3;
    const impatience = Math.min(1, v.wait / 70);
    const okA = !ah || ah.d + ah.e.v.v * tArr * 0.5 - need(ah.e.v) > 2;
    const okB = !bh || bh.d - bh.e.v.v * tArr * (0.85 - impatience * 0.4) * (1 - force * 0.85) - need(bh.e.v) > 2;
    return okA && okB;
  };
  // tighten a vehicle's gap with the queue entry ahead of its projected position
  const gapIn = (es: Ent[], q: number, pos: number, v: Veh, skip: Veh | undefined, gap: number, dv: number, mask: number) => {
    const ah = nearest(es, q, pos, v, true, mask);
    if (ah && ah.e.v !== skip) {
      const g = ah.d - (ah.e.v.sp.len + v.sp.len) / 2;
      if (g < gap) return { gap: g, dv: v.v - ah.e.v.v };
    }
    return { gap, dv };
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
          if (k === 1 && BIG.has(kind)) kind = rand(step + a) < 0.5 ? "car" : "bike2";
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

    const rv = sc.ringV(f);
    const ov = sc.outV(f);
    const force = sc.push ? sc.push(f) : 0;
    const stopAt = sc.outStop ? sc.outStop(f) : Infinity;
    for (let sub = 0; sub < SUB; sub++) {
      const es = [laneList(0), laneList(1)];
      const lim = new Map<Veh, number>();
      const setLim = (v: Veh, l: number) => lim.set(v, Math.min(lim.get(v) ?? Infinity, Math.max(0, l)));
      const vm = Math.min(4.6, rv + 1.5); // speed through the merge zone

      // inbound
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) {
          const lane = inL[a][k];
          const Ln = W.inLanes[a][k];
          const L = Ln.path.len;
          const X = Ln.cross;
          for (let i = 0; i < lane.length; i++) {
            const v = lane[i];
            const inMerge = v.s > Ln.yieldS - 30;
            // far up the road (small on screen) traffic hurries in, so queues build on cue
            const far = Math.min(1, Math.max(0, (Ln.yieldS - v.s - 160) / 380));
            const v0 = inMerge ? Math.min(v.sp.v0, vm) : v.sp.v0 * (1 + 0.65 * far);
            let gap = Infinity, dv = 0;
            const ld = lane[i - 1];
            if (ld) {
              gap = ld.s - v.s - (ld.sp.len + v.sp.len) / 2;
              dv = v.v - ld.v;
            }
            if (!v.cleared) {
              const dYield = Ln.yieldS - v.s;
              if (dYield < 34 && (!ld || ld.cleared)) {
                // will there be room where we join (and where we cross the outer lane)?
                let ok = roomAt(es[k], k, entryBase(a, k), v, (L - v.s) / Math.max(0.8, vm), force, MERGE_SEES, MERGE_YIELDS);
                if (ok && X) ok = roomAt(es[0], 0, X.pos, v, Math.max(0, X.s - v.s) / Math.max(0.8, vm), force, RING, RING);
                if (ok) v.cleared = true;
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
              if (L - v.s < PROJ + 30) ({ gap, dv } = gapIn(es[k], k, normPos(entryBase(a, k) - (L - v.s), k), v, ld, gap, dv, MERGE_SEES));
              if (X && X.s - v.s < PROJ + 30 && v.s - X.s < v.sp.len / 2 + XCLR)
                ({ gap, dv } = gapIn(es[0], 0, normPos(X.pos - (X.s - v.s), 0), v, ld, gap, dv, RING));
            }
            v.acc = idm(v.sp, v.v, v0, gap, dv);
            setLim(v, gap - 1.5);
            if (v.v < 0.3) v.wait += dt;
            else v.wait = Math.max(0, v.wait - dt);
          }
        }
      // circulating
      for (let q = 0; q < 2; q++)
        for (const v of ring[q]) {
          const pos = normPos(v.s, q);
          const ah = nearest(es[q], q, pos, v, true);
          let gap = Infinity, dv = 0;
          if (ah) {
            gap = ah.d - (ah.e.v.sp.len + v.sp.len) / 2;
            dv = v.v - ah.e.v.v;
          }
          const lane = outL[v.exitArm][q];
          const last = lane[lane.length - 1];
          const blocked = last && last.s - last.sp.len / 2 - v.sp.len / 2 - v.sp.s0 < 2;
          if (blocked && v.ringLeft < gap) {
            gap = v.ringLeft;
            dv = v.v;
          }
          v.acc = idm(v.sp, v.v, Math.min(v.sp.v0, rv), gap, dv);
          setLim(v, gap - 1.5);
          if (v.v < 0.3) v.wait += dt;
          else v.wait = Math.max(0, v.wait - dt);
        }
      // outbound
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) {
          const lane = outL[a][k];
          const X = W.outLanes[a][k].cross;
          for (let i = 0; i < lane.length; i++) {
            const v = lane[i];
            const ld = lane[i - 1];
            let gap = Infinity, dv = 0;
            if (ld) {
              gap = ld.s - v.s - (ld.sp.len + v.sp.len) / 2;
              dv = v.v - ld.v;
            }
            if (X && v.s - X.s < v.sp.len / 2 + XCLR) ({ gap, dv } = gapIn(es[0], 0, normPos(X.pos - (X.s - v.s), 0), v, ld, gap, dv, RING));
            const v0 = v.s < 70 ? Math.min(v.sp.v0, rv + 0.8) : Math.min(v.sp.v0, ov * (v.sp.v0 / 4.8));
            const toStop = stopAt - v.s - v.sp.len / 2;
            if (toStop > -2 && toStop < gap) {
              gap = Math.max(0, toStop);
              dv = v.v;
            }
            v.acc = idm(v.sp, v.v, v0, gap, dv);
            setLim(v, gap - 1.5);
          }
        }

      // ---- integrate (never past the allowed gap) ----
      const adv = (v: Veh) => {
        const nv = Math.max(0, v.v + v.acc * dt);
        let ds = ((v.v + nv) / 2) * dt;
        const l = lim.get(v) ?? Infinity;
        if (ds > l) {
          ds = l;
          v.v = Math.min(nv, l / dt);
        } else v.v = nv;
        return ds;
      };
      for (let a = 0; a < 5; a++)
        for (let k = 0; k < 2; k++) for (const v of inL[a][k]) v.s += adv(v);
      for (let q = 0; q < 2; q++)
        for (const v of ring[q]) {
          const ds = Math.min(adv(v), Math.max(0, v.ringLeft));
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
            const over = v.s - L;
            v.s = entryBase(a, k) + over;
            v.ringLeft = normPos(exitBase(v.exitArm, k) - entryBase(a, k), k) - over;
            v.wait = 0;
            ring[k].push(v);
          }
        }
      const es0 = laneList(0);
      for (let q = 0; q < 2; q++)
        for (let i = ring[q].length - 1; i >= 0; i--) {
          const v = ring[q][i];
          if (v.ringLeft > 0.01) continue;
          const lane = outL[v.exitArm][q];
          const last = lane[lane.length - 1];
          let ok = !last || last.s - last.sp.len / 2 - v.sp.len / 2 - v.sp.s0 >= 2;
          const X = W.outLanes[v.exitArm][q].cross;
          // inner-lane leavers cross the outer lane: give way to it
          if (ok && X) ok = roomAt(es0, 0, normPos(X.pos - X.s, 0), v, X.s / Math.max(0.8, rv + 0.8), force, RING, RING);
          if (ok) {
            ring[q].splice(i, 1);
            v.seg = 2;
            v.arm = v.exitArm;
            v.s = 0;
            lane.push(v);
          } else {
            v.ringLeft = 0;
            v.v = 0;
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
    const push = (v: Veh, P: { x: number; y: number; h: number }, outFlag: boolean, fade: number) => {
      vs.push({
        id: v.id, kind: v.kind, x: P.x - Math.sin(P.h) * v.lat, y: P.y + Math.cos(P.h) * v.lat, h: P.h, v: v.v, lat: v.lat,
        brake: v.acc < -0.012 || v.v < 0.25, arm: v.arm, out: outFlag, tint: v.tint, born: v.born, fade, ring: v.seg === 1,
      });
    };
    for (let a = 0; a < 5; a++)
      for (let k = 0; k < 2; k++) {
        for (const v of inL[a][k]) push(v, pathAt(W.inLanes[a][k].path, v.s), false, Math.min(1, (v.s - (R_FAR - SPAWN_R[a])) / 90));
        const Lo = W.outLanes[a][k].path.len;
        for (const v of outL[a][k]) push(v, pathAt(W.outLanes[a][k].path, v.s), true, Math.min(1, (Lo - v.s) / 90));
      }
    let rn = 0, rsv = 0;
    for (let q = 0; q < 2; q++)
      for (const v of ring[q]) {
        push(v, ringAt(normPos(v.s, q), q), false, 1);
        rn++;
        rsv += v.v;
      }
    const stat = (isOut: boolean) =>
      [0, 1, 2, 3, 4].map((a) => {
        let n = 0, sv = 0, q = 0;
        for (const v of vs) {
          if (v.arm !== a || v.out !== isOut || v.ring) continue;
          const r = Math.hypot(v.x, v.y);
          if (r < 200 || r > 760) continue;
          n++;
          sv += v.v;
          if (v.v < 0.5) q++;
        }
        return { n, v: n ? sv / n : 5, q };
      });
    out.push({ vs, inS: stat(false), outS: stat(true), ringN: rn, ringV: rn ? rsv / rn : 3 });
  }
  cache.set(sc.key, out);
  return out;
};
