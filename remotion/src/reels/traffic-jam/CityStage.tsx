// Traffic-jam reel, city animation: the 2.5D stage. Draws the ground (land, river, roads,
// markings), the congestion overlay and flow chevrons, then every prop (buildings, trees, lamp
// posts, temple, island, vehicles) back-to-front, then haze, dusk grading and a light layer.
import React from "react";
import { makeProj, mix, pathD, type Cam, type Proj, type Pt } from "./CityProj";
import { drawBuilding, drawIsland, drawPole, drawTemple, drawTree, newLayers, type Layers } from "./CityDraw";
import {
  armPt, HALF, LANE_OFF, R_ISLAND, R_PLAZA, R_RING, R_YIELD, R_ZEBRA, RING_ROAD_R, RIVER, RIVER_HALF, TEMPLE, WALK, world,
} from "./CityWorld";
import { type Snap } from "./CitySim";
import { drawVehicle } from "./VehTopDown";
import { C } from "./theme";
import { rand } from "./theme";

export type StageProps = {
  cam: Cam;
  frame: number;
  snap?: Snap | null;
  extra?: { snap: Snap; alpha: number } | null; // a second traffic layer (cross-fades)
  dusk?: number;
  growR?: number; // city build-up wave radius (world units)
  roadsIn?: number; // 0..1 roads/markings fade-in
  cong?: number[]; // per-arm inbound congestion 0..1
  congOut?: number[];
  overlay?: number;
  flowOut?: boolean; // chevrons point outward (evening)
  flowSpeed?: number[]; // per-arm chevron speed factor
  highlight?: { arm: number; amt: number; col: string } | null;
  bounds?: [number, number, number, number];
  vehAlpha?: number;
  horns?: number;
  haze?: number;
  jam?: number;
  laneFlow?: number; // extra glow streaks (time-lapse) 0..1
  idp?: string; // SVG id prefix, so two stages on one page keep their own gradients
  groundExtra?: (P: Proj) => React.ReactNode; // drawn on the road, under every prop
  propsExtra?: (P: Proj, L: Layers) => void; // extra depth-sorted props (people, signs)
};

const LAND = "#b7ab95";
const FOG = "#15213d";
const WALKC = "#cbc3b3";
const ASPH = "#41454d";
const MARK = "#f2f0e6";

export const congColor = (c: number) =>
  c < 0.5 ? mix(C.flow, C.slow, c / 0.5) : mix(C.slow, C.jam, (c - 0.5) / 0.5);

const circlePts = (P: Proj, r: number, n = 64, z = 0, cx = 0, cy = 0): Pt[] => {
  const o: Pt[] = [];
  for (let i = 0; i < n; i++) o.push(P.p(cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r, z));
  return o;
};
const strip = (P: Proj, a: Pt, b: Pt, half: number, n = 8): Pt[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l;
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = a[0] + dx * t, y = a[1] + dy * t;
    L.push(P.p(x + nx * half, y + ny * half));
    R.push(P.p(x - nx * half, y - ny * half));
  }
  return [...L, ...R.reverse()];
};
// band along a polyline
const band = (P: Proj, ps: Pt[], h0: number, h1: number): Pt[] => {
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i < ps.length; i++) {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    L.push(P.p(ps[i][0] + nx * h0, ps[i][1] + ny * h0));
    R.push(P.p(ps[i][0] + nx * h1, ps[i][1] + ny * h1));
  }
  return [...L, ...R.reverse()];
};
// world quad on arm a: radius r0..r1, side offsets o0..o1
const armQuad = (P: Proj, a: number, r0: number, r1: number, o0: number, o1: number, z = 0): Pt[] => {
  const q = [armPt(a, r0, o0), armPt(a, r1, o0), armPt(a, r1, o1), armPt(a, r0, o1)];
  return q.map((w) => P.p(w[0], w[1], z));
};

export const Stage: React.FC<StageProps> = (props) => {
  const {
    cam, frame, snap, dusk = 0, growR = 1e9, roadsIn = 1, cong, congOut, overlay = 0,
    highlight = null, vehAlpha = 1, horns = 0, haze = 1, jam = 0, laneFlow = 0,
  } = props;
  const bounds = props.bounds ?? [0, 0, 1080, 1920];
  const P = makeProj(cam);
  const Wd = world();
  const M = 160;
  const cull = (q: Pt) => q[0] > bounds[0] - M && q[0] < bounds[2] + M && q[1] > bounds[1] - M * 1.6 && q[1] < bounds[3] + M;
  const zs = P.scaleAt(cam.tx, cam.ty, 0);

  // ---------------- ground ----------------
  const ground: React.ReactNode[] = [];
  // the city sits on a land disc that dissolves into navy fog at its rim
  ground.push(<path key="land" d={pathD(circlePts(P, 3900, 96))} fill={LAND} />);
  // river with stone embankments and drifting ripples
  ground.push(<path key="rvE" d={pathD(band(P, RIVER, -RIVER_HALF - 16, RIVER_HALF + 16))} fill="#a59d8d" />);
  ground.push(<path key="rv" d={pathD(band(P, RIVER, -RIVER_HALF, RIVER_HALF))} fill="#5f8ea6" />);
  ground.push(<path key="rv2" d={pathD(band(P, RIVER, -RIVER_HALF * 0.45, RIVER_HALF * 0.3))} fill="#6c9cb3" opacity={0.7} />);
  for (let i = 0; i < 26; i++) {
    const seg = Math.floor(rand(i * 3.3) * (RIVER.length - 1));
    const a = RIVER[seg], b = RIVER[seg + 1];
    const t = (rand(i * 7.1) + frame * 0.002) % 1;
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + (rand(i) - 0.5) * RIVER_HALF;
    const dx = (b[0] - a[0]) * 0.05, dy = (b[1] - a[1]) * 0.05;
    const p0 = P.p(x - dx, y - dy), p1 = P.p(x + dx, y + dy);
    if (!cull(p0)) continue;
    ground.push(<line key={`rp${i}`} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke="#d6ecf5" strokeOpacity={0.45} strokeWidth={Math.max(0.6, zs * 1.2)} strokeLinecap="round" />);
  }
  // footpaths
  const walkEls: React.ReactNode[] = [];
  const asphEls: React.ReactNode[] = [];
  for (let a = 0; a < 5; a++) {
    walkEls.push(<path key={`aw${a}`} d={pathD(strip(P, [0, 0], armPt(a, 2900), HALF + WALK, 12))} />);
    asphEls.push(<path key={`aa${a}`} d={pathD(strip(P, [0, 0], armPt(a, 2900), HALF, 12))} />);
  }
  const ringRoad = (half: number) => {
    const o = circlePts(P, RING_ROAD_R + half, 120), i = circlePts(P, RING_ROAD_R - half, 120).reverse();
    return pathD(o) + pathD(i);
  };
  walkEls.push(<path key="rrw" d={ringRoad(56 + 16)} fillRule="evenodd" />);
  asphEls.push(<path key="rra" d={ringRoad(56)} fillRule="evenodd" />);
  Wd.streets.forEach((s, i) => {
    walkEls.push(<path key={`sw${i}`} d={pathD(strip(P, s.a, s.b, s.half + 9, 10))} />);
    asphEls.push(<path key={`sa${i}`} d={pathD(strip(P, s.a, s.b, s.half, 10))} />);
  });
  walkEls.push(<path key="pw" d={pathD(circlePts(P, R_PLAZA + 24, 72))} />);
  asphEls.push(<path key="pa" d={pathD(circlePts(P, R_PLAZA, 72))} />);
  // temple square (brick paving)
  walkEls.push(<path key="tq" d={pathD(circlePts(P, 150, 40, 0, TEMPLE.x, TEMPLE.y))} fill="#b5694f" />);
  ground.push(<g key="walk" fill={WALKC}>{walkEls}</g>);
  ground.push(<g key="asph" fill={ASPH}>{asphEls}</g>);
  ground.push(<path key="tq2" d={pathD(circlePts(P, 128, 40, 0, TEMPLE.x, TEMPLE.y))} fill="none" stroke="#9c5540" strokeWidth={Math.max(0.5, zs * 2)} strokeDasharray={`${zs * 6} ${zs * 6}`} />);
  // bridges over the river (parapets)
  for (let a = 0; a < 5; a++) {
    for (let r = 300; r < 2400; r += 10) {
      const p = armPt(a, r);
      let near = false;
      for (let i = 1; i < RIVER.length && !near; i++) {
        const A = RIVER[i - 1], B = RIVER[i];
        const dx = B[0] - A[0], dy = B[1] - A[1];
        const t = Math.max(0, Math.min(1, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / (dx * dx + dy * dy)));
        if (Math.hypot(p[0] - A[0] - dx * t, p[1] - A[1] - dy * t) < 4) near = true;
      }
      if (near) {
        for (const sg of [1, -1]) {
          const q = armQuad(P, a, r - RIVER_HALF - 30, r + RIVER_HALF + 30, sg * (HALF + 2), sg * (HALF + 8), 0);
          ground.push(<path key={`br${a}-${r}-${sg}`} d={pathD(q)} fill="#d9d3c6" />);
        }
        break;
      }
    }
  }
  // asphalt wear: darker tyre tracks along lanes + a few patches
  const wear: React.ReactNode[] = [];
  for (let a = 0; a < 5; a++)
    for (const off of [...LANE_OFF, ...LANE_OFF.map((x) => -x)]) {
      const q = armQuad(P, a, R_PLAZA + 10, 1600, off - 7, off + 7);
      wear.push(<path key={`wr${a}${off}`} d={pathD(q)} />);
    }
  ground.push(<g key="wear" fill="#2f3238" opacity={0.35 * roadsIn}>{wear}</g>);
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(rand(i * 5.5) * 5), r = 200 + rand(i * 2.7) * 900, off = (rand(i * 3.9) - 0.5) * 120;
    const c = armPt(a, r, off);
    const s = 8 + rand(i) * 18;
    const pp: Pt[] = [];
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + rand(i + k);
      const rr = s * (0.7 + rand(i * 9 + k) * 0.5);
      pp.push(P.p(c[0] + Math.cos(ang) * rr, c[1] + Math.sin(ang) * rr * 0.7));
    }
    if (!cull(pp[0])) continue;
    ground.push(<path key={`pt${i}`} d={pathD(pp)} fill={i % 3 ? "#363a41" : "#4b4f57"} opacity={0.6 * roadsIn} />);
  }

  // ---------------- markings ----------------
  const marks: React.ReactNode[] = [];
  for (let a = 0; a < 5; a++) {
    // median island
    marks.push(<path key={`md${a}`} d={pathD(armQuad(P, a, R_PLAZA + 34, 2800, -5, 5))} fill="#d6d1c5" stroke="#8a857b" strokeWidth={0.6} />);
    // edge lines
    for (const sg of [1, -1]) marks.push(<path key={`ed${a}${sg}`} d={pathD(armQuad(P, a, R_PLAZA + 8, 2800, sg * (HALF - 4), sg * (HALF - 6.5)))} fill={MARK} opacity={0.75} />);
    // lane dividers (dashes foreshorten with the perspective)
    for (let r = R_YIELD + 80; r < 1500; r += 46) {
      for (const sg of [1, -1]) {
        const q = armQuad(P, a, r, r + 22, sg * 36.5, sg * 39.5);
        if (!cull(q[0])) continue;
        marks.push(<path key={`ld${a}-${r}-${sg}`} d={pathD(q)} fill={MARK} opacity={0.85} />);
      }
    }
    // zebra crossing
    for (let k = -HALF + 6; k < HALF - 6; k += 12) {
      marks.push(<path key={`zb${a}-${k}`} d={pathD(armQuad(P, a, R_ZEBRA[0], R_ZEBRA[1], k, k + 6.5))} fill={MARK} opacity={0.9} />);
    }
    // give-way dashes + triangles on the inbound side
    for (let k = 6; k < HALF - 4; k += 10) {
      marks.push(<path key={`gw${a}-${k}`} d={pathD(armQuad(P, a, R_YIELD - 1, R_YIELD + 3, k, k + 6))} fill={MARK} />);
    }
    for (const off of LANE_OFF) {
      const tip = armPt(a, R_YIELD + 10, off), l = armPt(a, R_YIELD + 26, off - 7), rr = armPt(a, R_YIELD + 26, off + 7);
      marks.push(<path key={`tr${a}-${off}`} d={pathD([P.p(tip[0], tip[1]), P.p(l[0], l[1]), P.p(rr[0], rr[1])])} fill={MARK} opacity={0.8} />);
    }
  }
  // circulating lane divider + island apron
  const dashC: React.ReactNode[] = [];
  for (let i = 0; i < 36; i++) {
    const a0 = (i / 36) * Math.PI * 2, a1 = a0 + 0.08;
    const r0 = R_RING - 1.5, r1 = R_RING + 1.5;
    const q: Pt[] = [P.p(Math.cos(a0) * r0, Math.sin(a0) * r0), P.p(Math.cos(a1) * r0, Math.sin(a1) * r0), P.p(Math.cos(a1) * r1, Math.sin(a1) * r1), P.p(Math.cos(a0) * r1, Math.sin(a0) * r1)];
    dashC.push(<path key={`rc${i}`} d={pathD(q)} />);
  }
  marks.push(<g key="rcd" fill={MARK} opacity={0.7}>{dashC}</g>);
  marks.push(<path key="apr" d={pathD(circlePts(P, R_ISLAND + 9, 56))} fill="#5a5e66" />);
  // ring-road centre line
  const rr: React.ReactNode[] = [];
  for (let i = 0; i < 160; i += 2) {
    const a0 = (i / 160) * Math.PI * 2, a1 = ((i + 1) / 160) * Math.PI * 2;
    const p0 = P.p(Math.cos(a0) * RING_ROAD_R, Math.sin(a0) * RING_ROAD_R), p1 = P.p(Math.cos(a1) * RING_ROAD_R, Math.sin(a1) * RING_ROAD_R);
    rr.push(<line key={`rr${i}`} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} />);
  }
  marks.push(<g key="rrc" stroke="#e8c45a" strokeWidth={Math.max(0.6, zs * 2)} opacity={0.8}>{rr}</g>);

  // ---------------- congestion overlay + flow chevrons ----------------
  const ov: React.ReactNode[] = [];
  const defs: React.ReactNode[] = [];
  if (overlay > 0.01) {
    for (let a = 0; a < 5; a++) {
      const lists: [number[] | undefined, number, boolean][] = [[cong, 1, false], [congOut, -1, true]];
      for (const [arr, sg, isOut] of lists) {
        if (!arr) continue;
        const c = arr[a];
        if (c < 0) continue;
        const col = congColor(c);
        const near = armPt(a, R_YIELD + 4, sg * 38), far = armPt(a, 1150, sg * 38);
        const pn = P.p(near[0], near[1]), pf = P.p(far[0], far[1]);
        const gid = `${props.idp ?? ""}cg${a}${isOut ? "o" : "i"}`;
        defs.push(
          <linearGradient key={gid} id={gid} gradientUnits="userSpaceOnUse" x1={pn[0]} y1={pn[1]} x2={pf[0]} y2={pf[1]}>
            <stop offset="0" stopColor={col} stopOpacity={0.62} />
            <stop offset="0.55" stopColor={col} stopOpacity={0.4} />
            <stop offset="1" stopColor={col} stopOpacity={0} />
          </linearGradient>,
        );
        ov.push(<path key={`ov${a}${isOut}`} d={pathD(armQuad(P, a, R_YIELD + 4, 1150, sg * 6, sg * (HALF - 3)))} fill={`url(#${gid})`} />);
        // chevrons
        const speed = (props.flowSpeed?.[a] ?? 1) * (1 - Math.min(1, c) * 0.92);
        const phase = (frame * 2.4 * speed) % 70;
        for (let j = 0; j < 12; j++) {
          const r = R_YIELD + 70 + j * 70 + (isOut ? phase : 70 - phase);
          if (r > 1000) continue;
          const fadeK = Math.min(1, (1000 - r) / 300);
          const tipR = isOut ? r + 16 : r - 16;
          const tip = armPt(a, tipR, sg * 38), l = armPt(a, r, sg * 38 - 20), rgt = armPt(a, r, sg * 38 + 20);
          const tip2 = armPt(a, tipR + (isOut ? -9 : 9), sg * 38), l2 = armPt(a, r + (isOut ? -9 : 9), sg * 38 - 20), r2 = armPt(a, r + (isOut ? -9 : 9), sg * 38 + 20);
          const poly = [l, tip, rgt, r2, tip2, l2].map((w) => P.p(w[0], w[1], 0.5));
          ov.push(<path key={`ch${a}${isOut}${j}`} d={pathD(poly)} fill={mix(col, "#ffffff", 0.35)} opacity={0.55 * fadeK} />);
        }
      }
    }
  }
  if (highlight && highlight.amt > 0.01) {
    const a = highlight.arm;
    const pulse = 0.75 + 0.25 * Math.sin(frame * 0.2);
    ov.push(<path key="hl" d={pathD(armQuad(P, a, R_PLAZA, 1200, -HALF - 6, HALF + 6))} fill="none" stroke={highlight.col} strokeWidth={Math.max(2, zs * 5)} opacity={highlight.amt * pulse} strokeLinejoin="round" />);
    ov.push(<path key="hl2" d={pathD(armQuad(P, a, R_PLAZA, 1200, -HALF, HALF))} fill={highlight.col} opacity={highlight.amt * 0.16 * pulse} />);
  }

  // ---------------- props ----------------
  const L = newLayers();
  const growOf = (x: number, y: number) => {
    const r = Math.hypot(x, y);
    const t = Math.max(0, Math.min(1, (growR - r) / 320));
    return 1 - Math.pow(1 - t, 3);
  };
  Wd.buildings.forEach((b) => drawBuilding(P, b, growOf(b.cx, b.cy), dusk, L, cull));
  Wd.trees.forEach((t, i) => drawTree(P, t, i, growOf(t.x, t.y), L, cull));
  if (roadsIn > 0.6) Wd.poles.forEach((p, i) => drawPole(P, p, i, dusk, L, cull));
  drawTemple(P, TEMPLE.x, TEMPLE.y, growOf(TEMPLE.x, TEMPLE.y), dusk, frame, L);
  drawIsland(P, frame, jam, L, R_ISLAND);
  if (props.propsExtra) props.propsExtra(P, L);
  const layers: { snap: Snap; alpha: number }[] = [];
  if (snap && vehAlpha > 0.01) layers.push({ snap, alpha: vehAlpha });
  if (props.extra && props.extra.alpha > 0.01) layers.push(props.extra);
  for (const ly of layers) {
    for (const v of ly.snap.vs) {
      const q = P.p(v.x, v.y, 0);
      if (!cull(q)) continue;
      if (P.scaleAt(v.x, v.y, 0) < 0.22) continue;
      drawVehicle(P, v, frame, dusk, L, ly.alpha);
    }
  }
  L.props.sort((p, q) => q.d - p.d);

  // horn pulses at stopped queues
  const hornEls: React.ReactNode[] = [];
  if (snap && horns > 0.01) {
    let n = 0;
    for (const v of snap.vs) {
      if (n > 7) break;
      if (v.v > 0.3 || v.id % 7 !== 0) continue;
      const per = 34 + (v.id % 5) * 6;
      const ph = (frame + v.id * 13) % per;
      if (ph > 16) continue;
      const q = P.p(v.x, v.y, 14);
      if (!cull(q) || q[1] < 680 || q[1] > 1540) continue;
      const k = ph / 16;
      const s = P.scaleAt(v.x, v.y, 0);
      n++;
      for (const d of [0, 0.35]) {
        const kk = k - d;
        if (kk < 0) continue;
        hornEls.push(
          <ellipse key={`hn${v.id}-${d}`} cx={q[0]} cy={q[1]} rx={s * (10 + kk * 36)} ry={s * (6 + kk * 24)} fill="none" stroke="#FFE2A0" strokeWidth={2.2} opacity={horns * (1 - kk) * 0.9} />,
        );
      }
    }
  }

  // overhead cables between lamp posts (very Kathmandu)
  const cables: React.ReactNode[] = [];
  if (roadsIn > 0.6 && zs > 0.5) {
    const poles = Wd.poles;
    for (let i = 0; i + 2 < poles.length; i++) {
      const p = poles[i], q = poles[i + 2];
      if (Math.hypot(p.x - q.x, p.y - q.y) > 200) continue;
      const a = P.p(p.x, p.y, 76), b = P.p(q.x, q.y, 76);
      if (!cull(a) && !cull(b)) continue;
      const s = P.scaleAt(p.x, p.y, 0);
      for (let k = 0; k < 3; k++) {
        const sag = s * (10 + k * 5);
        cables.push(
          <path key={`cb${i}-${k}`} d={`M${a[0]} ${a[1] + k * s}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag} ${b[0]} ${b[1] + k * s}`} stroke="#1d2027" strokeOpacity={0.45 - k * 0.1} strokeWidth={Math.max(0.5, s * 0.8)} fill="none" />,
        );
      }
    }
  }

  // time-lapse light streaks along every lane
  const streaks: React.ReactNode[] = [];
  if (laneFlow > 0.01) {
    for (let a = 0; a < 5; a++)
      for (const [lanes, col] of [[Wd.inLanes[a], "#fff3d6"], [Wd.outLanes[a], "#ff4b3e"]] as const) {
        for (const ln of lanes) {
          const P0 = ln.path;
          const ps: Pt[] = [];
          for (let s = 0; s <= P0.len; s += 30) {
            const i = Math.min(P0.cum.length - 1, Math.round((s / P0.len) * (P0.cum.length - 1)));
            ps.push(P.p(P0.xs[i], P0.ys[i], 6));
          }
          const d = "M" + ps.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L");
          streaks.push(<path key={`sk${a}${col}${ln.k}`} d={d} stroke={col} strokeWidth={Math.max(1, zs * 3.2)} strokeDasharray={`${zs * 46} ${zs * 150}`} strokeDashoffset={-frame * zs * 30 * (col === "#ff4b3e" ? -1 : 1)} fill="none" opacity={laneFlow * 0.7} strokeLinecap="round" />);
        }
      }
  }

  const fogTop = mix("#1a2c4f", "#ef9a62", dusk * 0.6);
  // congestion strips again in the screen-blended light layer, so at dusk they glow
  const ovGlow = ov.filter((e) => React.isValidElement(e) && String(e.key ?? "").startsWith("ov")).map((e) =>
    React.cloneElement(e as React.ReactElement, { key: `g${(e as React.ReactElement).key}` }),
  );
  // rim fog: stacked rings in navy (each from its inner radius out past the land) so the far edge
  // of the city melts away without seams
  const rimFog: React.ReactNode[] = [];
  let prev = 0;
  for (let i = 0; i < 14; i++) {
    const t = (i + 1) / 14;
    const cum = i === 13 ? 1 : t * t * (3 - 2 * t);
    const o = 1 - (1 - cum) / (1 - prev);
    prev = cum;
    const d = pathD(circlePts(P, 3980, 96)) + pathD(circlePts(P, 2280 + i * 55, 96).reverse());
    rimFog.push(<path key={`rf${i}`} d={d} fill={FOG} fillRule="evenodd" opacity={o} />);
  }
  return (
    <>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          {defs}
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={fogTop} stopOpacity={0.92} />
            <stop offset="0.2" stopColor={fogTop} stopOpacity={0.55} />
            <stop offset="0.42" stopColor={fogTop} stopOpacity={0.1} />
            <stop offset="0.6" stopColor={fogTop} stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill={FOG} />
        <g opacity={Math.min(1, roadsIn * 1.5)}>{ground}</g>
        <g opacity={roadsIn}>{marks}</g>
        <g fill="#1b2030" opacity={0.3 * (1 - dusk * 0.5)}>{L.shadow}</g>
        <g>{ov}</g>
        {props.groundExtra ? <g>{props.groundExtra(P)}</g> : null}
        <g>{rimFog}</g>
        <g>{L.props.map((p) => p.el)}</g>
        <g>{cables}</g>
        <g>{hornEls}</g>
        <rect width={1080} height={1920} fill="url(#haze)" opacity={haze} />
      </svg>
      {dusk > 0.01 ? (
        <div
          style={{
            position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: dusk,
            background: "linear-gradient(180deg, #e9a47e 0%, #c79aa8 24%, #8d92c4 50%, #6d76b0 100%)",
          }}
        />
      ) : null}
      {(dusk > 0.01 || L.light.length > 0 || laneFlow > 0.01) ? (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
          <defs>
            <radialGradient id="headPool">
              <stop offset="0" stopColor="#fff4d0" stopOpacity={0.32} />
              <stop offset="1" stopColor="#fff4d0" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="headGlow">
              <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
              <stop offset="0.25" stopColor="#fff1c2" stopOpacity={0.7} />
              <stop offset="1" stopColor="#ffe39a" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="tailGlow">
              <stop offset="0" stopColor="#ffd0c8" stopOpacity={1} />
              <stop offset="0.25" stopColor="#ff3b2f" stopOpacity={0.75} />
              <stop offset="1" stopColor="#ff1a10" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="lampPool">
              <stop offset="0" stopColor="#ffc96b" stopOpacity={0.45} />
              <stop offset="1" stopColor="#ffc96b" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="lampGlow">
              <stop offset="0" stopColor="#fff6d8" stopOpacity={0.95} />
              <stop offset="0.3" stopColor="#ffcf7a" stopOpacity={0.5} />
              <stop offset="1" stopColor="#ffb347" stopOpacity={0} />
            </radialGradient>
          </defs>
          {dusk > 0.01 ? <g opacity={dusk * 0.5}>{ovGlow}</g> : null}
          <g>{L.light}</g>
          <g>{streaks}</g>
        </svg>
      ) : null}
    </>
  );
};
