// Traffic-jam reel, city animation: drawing helpers for the 2.5D props (prisms, buildings,
// trees, lamp posts, the temple, the chowk island). Everything returns plain SVG elements that the
// stage sorts back-to-front by depth.
import React from "react";
import { hull, mix, pathD, shade, type Proj, type Pt } from "./CityProj";
import { type Building, type Pole, type Tree } from "./CityWorld";
import { rand } from "./theme";

export type Layers = {
  shadow: React.ReactNode[];
  props: { d: number; el: React.ReactNode }[];
  light: React.ReactNode[];
  top: React.ReactNode[];
};
export const newLayers = (): Layers => ({ shadow: [], props: [], light: [], top: [] });

// sun from the north-west, fairly high
const SUN = (() => {
  const v = [-0.42, -0.52, 0.82];
  const l = Math.hypot(v[0], v[1], v[2]);
  return v.map((x) => x / l);
})();
export const SHADOW_VEC: Pt = [-SUN[0] / SUN[2], -SUN[1] / SUN[2]];

export type Face = { pts: Pt[]; lit: number; a: Pt; b: Pt; z0: number; z1: number; idx: number };

// Visible side faces + top of a (possibly tapered) prism. foot/top are world points.
export const prism = (P: Proj, foot: Pt[], z0: number, z1: number, top?: Pt[]) => {
  const T = top ?? foot;
  const n = foot.length;
  let cx = 0, cy = 0;
  foot.forEach((q) => {
    cx += q[0] / n;
    cy += q[1] / n;
  });
  const faces: Face[] = [];
  for (let i = 0; i < n; i++) {
    const A = foot[i], B = foot[(i + 1) % n], A2 = T[i], B2 = T[(i + 1) % n];
    const ex = B[0] - A[0], ey = B[1] - A[1];
    const el = Math.hypot(ex, ey) || 1;
    let nx = ey / el, ny = -ex / el;
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    if (nx * (mx - cx) + ny * (my - cy) < 0) {
      nx = -nx;
      ny = -ny;
    }
    const tmx = (A2[0] + B2[0]) / 2, tmy = (A2[1] + B2[1]) / 2;
    const inset = -((tmx - mx) * nx + (tmy - my) * ny);
    const dz = z1 - z0;
    const l3 = Math.hypot(nx * dz, ny * dz, inset) || 1;
    const n3 = [(nx * dz) / l3, (ny * dz) / l3, inset / l3];
    const vis = n3[0] * (P.camX - mx) + n3[1] * (P.camY - my) + n3[2] * (P.camZ - z0) > 0;
    if (!vis) continue;
    const lit = n3[0] * SUN[0] + n3[1] * SUN[1] + n3[2] * SUN[2];
    faces.push({ pts: [P.p(A[0], A[1], z0), P.p(B[0], B[1], z0), P.p(B2[0], B2[1], z1), P.p(A2[0], A2[1], z1)], lit, a: A, b: B, z0, z1, idx: i });
  }
  const topPts = T.map((q) => P.p(q[0], q[1], z1));
  return { faces, top: topPts };
};

export const faceCol = (base: string, lit: number) => shade(base, (lit - 0.18) * 0.55);

export const shadowPoly = (P: Proj, foot: Pt[], h: number, k = 1): Pt[] => {
  const sh = foot.map((q) => [q[0] + SHADOW_VEC[0] * h * k, q[1] + SHADOW_VEC[1] * h * k] as Pt);
  return hull([...foot, ...sh]).map((q) => P.p(q[0], q[1], 0.3));
};

export const rectFoot = (cx: number, cy: number, w: number, d: number, rot: number): Pt[] => {
  const c = Math.cos(rot), s = Math.sin(rot);
  return [
    [-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2],
  ].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
};

// point on a wall: t in [0,1] along a->b at height z
export const onWall = (P: Proj, a: Pt, b: Pt, t: number, z: number) => P.p(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z);
export const quad = (P: Proj, a: Pt, b: Pt, t0: number, t1: number, z0: number, z1: number): Pt[] => [
  onWall(P, a, b, t0, z0), onWall(P, a, b, t1, z0), onWall(P, a, b, t1, z1), onWall(P, a, b, t0, z1),
];

const SIGNS = ["#c8372d", "#2f62a8", "#e2b23a", "#2f8a5a", "#f4f1e8", "#8e3a8c"];

export const drawBuilding = (
  P: Proj, b: Building, grow: number, dusk: number, L: Layers, cull: (q: Pt) => boolean,
) => {
  if (grow <= 0.001) return;
  const foot = rectFoot(b.cx, b.cy, b.w, b.d, b.rot);
  const c0 = P.p(b.cx, b.cy, 0);
  if (!cull(c0)) return;
  const h = b.h * grow;
  const sc = P.scaleAt(b.cx, b.cy, 0);
  const lod = sc > 0.9 ? 2 : sc > 0.42 ? 1 : 0;
  const key = `b${b.id}`;
  L.shadow.push(<path key={key} d={pathD(shadowPoly(P, foot, h))} />);
  const { faces, top } = prism(P, foot, 0, h);
  const els: React.ReactNode[] = [];
  faces.forEach((F, i) => {
    els.push(<path key={`f${i}`} d={pathD(F.pts)} fill={faceCol(b.wall, F.lit)} />);
    if (lod < 1) return;
    const len = Math.hypot(F.b[0] - F.a[0], F.b[1] - F.a[1]);
    const floorsShown = Math.floor(h / 30 + 0.01);
    // slab lines
    for (let j = 1; j < floorsShown; j++) {
      const z = j * 30;
      const q0 = P.p(F.a[0], F.a[1], z), q1 = P.p(F.b[0], F.b[1], z);
      els.push(
        <line key={`s${i}-${j}`} x1={q0[0]} y1={q0[1]} x2={q1[0]} y2={q1[1]} stroke={shade(b.trim, -0.1)} strokeOpacity={0.45} strokeWidth={Math.max(0.6, sc * 1.6)} />,
      );
    }
    if (lod < 2) return;
    const m = Math.max(1, Math.floor((len - 8) / 21));
    for (let j = 0; j < floorsShown; j++) {
      for (let w = 0; w < m; w++) {
        const t0 = (w + 0.28) / m, t1 = (w + 0.72) / m;
        const wr = rand(b.seed * 3 + i * 31 + j * 7 + w);
        if (j === 0) {
          if (b.shops) {
            const sq = quad(P, F.a, F.b, (w + 0.08) / m, (w + 0.92) / m, 1, 19);
            els.push(<path key={`sh${i}-${w}`} d={pathD(sq)} fill={faceCol(wr < 0.25 ? "#7d8288" : b.shops, F.lit)} />);
            const sg = quad(P, F.a, F.b, (w + 0.04) / m, (w + 0.96) / m, 20, 26);
            els.push(<path key={`sg${i}-${w}`} d={pathD(sg)} fill={SIGNS[Math.floor(wr * 7) % SIGNS.length]} />);
            if (dusk > 0.02 && wr > 0.3) L.light.push(<path key={`${key}l${i}-${w}`} d={pathD(sq)} fill="#ffcf7a" opacity={dusk * 0.75} />);
          }
          continue;
        }
        const z0 = j * 30 + 9, z1 = j * 30 + 23;
        const wq = quad(P, F.a, F.b, t0, t1, z0, z1);
        const frame = b.brick ? "#4a2c1d" : "#f3efe6";
        const fq = quad(P, F.a, F.b, t0 - 0.05 / m, t1 + 0.05 / m, z0 - 1.6, z1 + 1.6);
        els.push(<path key={`wf${i}-${j}-${w}`} d={pathD(fq)} fill={faceCol(frame, F.lit)} opacity={0.9} />);
        els.push(<path key={`w${i}-${j}-${w}`} d={pathD(wq)} fill={mix("#2b3644", "#4d6278", (F.lit + 0.3) * 0.6)} />);
        if (dusk > 0.02 && wr < 0.62) {
          const warm = wr < 0.4 ? "#ffd27a" : "#fff0c8";
          L.light.push(<path key={`${key}w${i}-${j}-${w}`} d={pathD(wq)} fill={warm} opacity={Math.min(1, dusk * 1.4) * (0.65 + wr * 0.5)} />);
        }
      }
    }
  });
  // roof
  const roofC = b.brick ? "#b9a993" : "#d3ccbf";
  els.push(<path key="roof" d={pathD(top)} fill={shade(roofC, 0.05)} />);
  if (lod >= 1 && grow > 0.98) {
    const inner = rectFoot(b.cx, b.cy, b.w - 7, b.d - 7, b.rot).map((q) => P.p(q[0], q[1], h));
    els.push(<path key="roofi" d={pathD(inner)} fill={shade(roofC, -0.08)} />);
    const c = Math.cos(b.rot), s = Math.sin(b.rot);
    const at = (lx: number, ly: number): Pt => [b.cx + lx * c - ly * s, b.cy + lx * s + ly * c];
    const box = (k: string, lx: number, ly: number, bw: number, bd: number, bh: number, col: string) => {
      const ft = rectFoot(at(lx, ly)[0], at(lx, ly)[1], bw, bd, b.rot);
      const pr = prism(P, ft, h, h + bh);
      pr.faces.forEach((F, i) => els.push(<path key={`${k}${i}`} d={pathD(F.pts)} fill={faceCol(col, F.lit)} />));
      els.push(<path key={`${k}t`} d={pathD(pr.top)} fill={shade(col, 0.06)} />);
    };
    const hw = b.w / 2, hd = b.d / 2;
    if (b.roof === "tank" || b.roof === "solar") {
      const oct: Pt[] = [];
      const tc = at(hw - 13, -hd + 13);
      for (let i = 0; i < 8; i++) oct.push([tc[0] + Math.cos((i * Math.PI) / 4) * 6.5, tc[1] + Math.sin((i * Math.PI) / 4) * 6.5]);
      const pr = prism(P, oct, h, h + 13);
      pr.faces.forEach((F, i) => els.push(<path key={`tk${i}`} d={pathD(F.pts)} fill={faceCol("#2a2c30", F.lit)} />));
      els.push(<path key="tkt" d={pathD(pr.top)} fill="#3b3e44" />);
    }
    if (b.roof === "solar") {
      const p0 = at(-hw + 10, 4), p1 = at(-hw + 30, 4), p2 = at(-hw + 30, hd - 8), p3 = at(-hw + 10, hd - 8);
      const pan = [P.p(p0[0], p0[1], h + 12), P.p(p1[0], p1[1], h + 3), P.p(p2[0], p2[1], h + 3), P.p(p3[0], p3[1], h + 12)];
      els.push(<path key="sol" d={pathD(pan)} fill="#24385a" stroke="#8fa8c8" strokeWidth={0.6} />);
    }
    if (b.roof === "terrace" || b.roof === "flat") box("st", -hw + 12, -hd + 11, 18, 16, 24, b.brick ? "#a2543a" : b.wall);
    if (b.roof === "terrace") {
      for (let i = 0; i < 4; i++) {
        const q = at(-6 + i * 9, hd - 8);
        const pp = P.p(q[0], q[1], h + 4);
        els.push(<circle key={`pl${i}`} cx={pp[0]} cy={pp[1]} r={Math.max(1, sc * 4)} fill={i % 2 ? "#4f8a4b" : "#6aa35a"} />);
      }
    }
    if (b.roof === "rebar") {
      for (let i = 0; i < 6; i++) {
        const lx = -hw + 4 + ((b.w - 8) * (i % 3)) / 2, ly = i < 3 ? -hd + 4 : hd - 4;
        const q = at(lx, ly);
        const a0 = P.p(q[0], q[1], h), a1 = P.p(q[0], q[1], h + 15);
        els.push(<line key={`rb${i}`} x1={a0[0]} y1={a0[1]} x2={a1[0]} y2={a1[1]} stroke="#7a5442" strokeWidth={Math.max(0.6, sc * 1.4)} />);
      }
      box("col", -hw + 6, -hd + 6, 6, 6, 9, "#b8b2a6");
    }
  }
  L.props.push({ d: P.depth(b.cx, b.cy, 0), el: <g key={key}>{els}</g> });
};

export const drawTree = (P: Proj, t: Tree, i: number, grow: number, L: Layers, cull: (q: Pt) => boolean) => {
  if (grow <= 0.01) return;
  const base = P.p(t.x, t.y, 0);
  if (!cull(base)) return;
  const sc = P.scaleAt(t.x, t.y, 0);
  const h = t.h * grow;
  const r = t.r * Math.min(1, grow * 1.3);
  const sp = P.p(t.x + SHADOW_VEC[0] * h * 0.8, t.y + SHADOW_VEC[1] * h * 0.8, 0.2);
  L.shadow.push(<ellipse key={`ts${i}`} cx={sp[0]} cy={sp[1]} rx={r * sc * 1.05} ry={r * sc * 0.72} />);
  const top = P.p(t.x, t.y, h);
  const tr = P.p(t.x, t.y, h * 0.55);
  const dark = mix("#2f5a33", "#3d6b37", t.tone), mid = mix("#4f8a4b", "#6b9a46", t.tone), lite = mix("#7fb06a", "#9cc178", t.tone);
  const R = r * sc;
  const blobs: [number, number, number, string][] = t.big
    ? [[0, 0, 1, dark], [0.5, 0.25, 0.62, dark], [-0.5, 0.3, 0.6, dark], [0.1, -0.5, 0.58, mid], [-0.3, -0.15, 0.62, mid], [0.35, -0.2, 0.5, mid], [-0.35, -0.4, 0.34, lite], [0.15, -0.6, 0.26, lite]]
    : [[0, 0, 1, dark], [0.32, -0.12, 0.66, mid], [-0.3, -0.2, 0.62, mid], [-0.12, -0.45, 0.42, lite]];
  L.props.push({
    d: P.depth(t.x, t.y, 0),
    el: (
      <g key={`t${i}`}>
        <line x1={base[0]} y1={base[1]} x2={tr[0]} y2={tr[1]} stroke="#5a3f2e" strokeWidth={Math.max(1, sc * (t.big ? 7 : 3.4))} strokeLinecap="round" />
        {blobs.map(([dx, dy, k, c], j) => (
          <circle key={j} cx={top[0] + dx * R} cy={top[1] + dy * R * 0.85} r={k * R} fill={c} />
        ))}
      </g>
    ),
  });
};

export const drawPole = (P: Proj, p: Pole, i: number, dusk: number, L: Layers, cull: (q: Pt) => boolean) => {
  const b = P.p(p.x, p.y, 0);
  if (!cull(b)) return;
  const sc = P.scaleAt(p.x, p.y, 0);
  if (sc < 0.45) return;
  const t = P.p(p.x, p.y, 82);
  const hx = p.x + p.side[0] * 18, hy = p.y + p.side[1] * 18;
  const hd = P.p(hx, hy, 84);
  L.props.push({
    d: P.depth(p.x, p.y, 0),
    el: (
      <g key={`p${i}`}>
        <line x1={b[0]} y1={b[1]} x2={t[0]} y2={t[1]} stroke="#4b5260" strokeWidth={Math.max(0.8, sc * 2.4)} />
        <line x1={t[0]} y1={t[1]} x2={hd[0]} y2={hd[1]} stroke="#4b5260" strokeWidth={Math.max(0.6, sc * 1.6)} />
        <ellipse cx={hd[0]} cy={hd[1]} rx={sc * 5} ry={sc * 2.6} fill={dusk > 0.05 ? mix("#d8dde3", "#fff3cf", dusk) : "#d8dde3"} />
      </g>
    ),
  });
  if (dusk > 0.02) {
    const g = P.p(hx, hy, 0);
    L.light.push(<ellipse key={`pl${i}`} cx={g[0]} cy={g[1]} rx={sc * 44} ry={sc * 30} fill="url(#lampPool)" opacity={dusk * 0.8} />);
    L.light.push(<circle key={`ph${i}`} cx={hd[0]} cy={hd[1]} r={sc * 14} fill="url(#lampGlow)" opacity={dusk} />);
  }
};

// Pagoda temple on a stepped brick plinth, with prayer flags.
export const drawTemple = (P: Proj, x: number, y: number, grow: number, dusk: number, frame: number, L: Layers) => {
  if (grow <= 0.01) return;
  const g = Math.min(1, grow);
  const els: React.ReactNode[] = [];
  const sc = P.scaleAt(x, y, 0);
  const GOLD = "#E8B954";
  // a straight-walled block, or a sloping pagoda roof (s0 at the eave -> s1 at the top)
  const block = (k: string, s0: number, s1: number, z0: number, z1: number, col: string, roof = false, rot = Math.PI / 4) => {
    const pr = prism(P, rectFoot(x, y, s0, s0, rot), z0 * g, z1 * g, rectFoot(x, y, s1, s1, rot));
    pr.faces.forEach((F, i) => {
      els.push(<path key={`${k}${i}`} d={pathD(F.pts)} fill={faceCol(col, F.lit)} />);
      if (roof) {
        // a few tile rows down the slope on the faces turned to us, gilded eave
        if (F.lit > 0.25)
          for (let r = 1; r < 6; r++) {
            const t = r / 6;
            const a = [F.pts[0][0] + (F.pts[1][0] - F.pts[0][0]) * t, F.pts[0][1] + (F.pts[1][1] - F.pts[0][1]) * t];
            const bq = [F.pts[3][0] + (F.pts[2][0] - F.pts[3][0]) * t, F.pts[3][1] + (F.pts[2][1] - F.pts[3][1]) * t];
            els.push(<line key={`${k}r${i}-${r}`} x1={a[0]} y1={a[1]} x2={bq[0]} y2={bq[1]} stroke="#1e100b" strokeOpacity={0.16} strokeWidth={Math.max(0.5, sc * 0.7)} />);
          }
        if (k.endsWith("a")) els.push(<line key={`${k}g${i}`} x1={F.pts[0][0]} y1={F.pts[0][1]} x2={F.pts[1][0]} y2={F.pts[1][1]} stroke={GOLD} strokeWidth={Math.max(0.6, sc * 1.8)} strokeLinecap="round" />);
      } else if (s0 === s1 && z1 - z0 > 14) {
        // carved wooden window on each wall
        const q = quad(P, F.a, F.b, 0.3, 0.7, z0 * g + 4, z1 * g - 4);
        els.push(<path key={`${k}d${i}`} d={pathD(q)} fill="#3a2117" />);
        const q2 = quad(P, F.a, F.b, 0.27, 0.73, z1 * g - 4, z1 * g - 1.5);
        els.push(<path key={`${k}e${i}`} d={pathD(q2)} fill="#6b3c26" />);
      }
    });
    els.push(<path key={`${k}t`} d={pathD(pr.top)} fill={shade(col, roof ? -0.05 : 0.06)} />);
  };
  L.shadow.push(<path key="tmpS" d={pathD(shadowPoly(P, rectFoot(x, y, 84, 84, Math.PI / 4), 170 * g, 0.9))} />);
  // stepped brick plinth
  block("p1", 84, 84, 0, 5, "#b0603f");
  block("p2", 72, 72, 5, 10, "#a65a3f");
  block("p3", 60, 60, 10, 15, "#9b5038");
  // three tiers, each a carved brick storey under a flared roof (the top one gilded)
  block("b1", 50, 50, 15, 52, "#8f4430");
  block("r1a", 86, 74, 52, 56, "#4a2a1d", true);
  block("r1b", 74, 40, 56, 72, "#4a2a1d", true);
  block("b2", 40, 40, 68, 98, "#8f4430");
  block("r2a", 70, 60, 98, 102, "#4a2a1d", true);
  block("r2b", 60, 30, 102, 116, "#4a2a1d", true);
  block("b3", 30, 30, 112, 138, "#8f4430");
  block("r3a", 54, 44, 138, 141, "#c9973b", true);
  block("r3b", 44, 6, 141, 158, "#c9973b", true);
  // golden pinnacle (gajur): bell, stem, finial
  block("gj1", 12, 8, 158, 164, GOLD);
  block("gj2", 5, 3, 164, 178, GOLD);
  const tip = P.p(x, y, 180 * g);
  els.push(<circle key="gjb" cx={tip[0]} cy={tip[1]} r={P.scaleAt(x, y, 150) * 3.4} fill="#FFE2A0" />);
  // small bells hanging at the eave corners
  for (const [hs, z] of [[43, 52], [35, 98], [27, 138]] as const)
    for (const [sx, sy] of [[-1.414, 0], [1.414, 0], [0, 1.414], [0, -1.414]]) {
      const b = P.p(x + sx * hs, y + sy * hs, (z - 3) * g);
      els.push(<circle key={`bl${hs}${sx}${sy}`} cx={b[0]} cy={b[1]} r={Math.max(0.6, sc * 1.6)} fill={GOLD} />);
    }
  // prayer flags from the pinnacle to two plinth corners
  if (g > 0.98) {
    const flagCols = ["#2f62a8", "#f4f1e8", "#c8372d", "#2f8a5a", "#e2b23a"];
    [[-60, 0], [60, 0]].forEach(([dx, dy], j) => {
      const a = P.p(x, y, 160), b = P.p(x + dx, y + dy, 6);
      const n = 9;
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const sag = Math.sin(t * Math.PI) * 10 * P.scaleAt(x, y, 0);
        const px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t + sag;
        const flap = Math.sin(frame * 0.25 + i + j) * 1.2;
        const s = P.scaleAt(x, y, 0) * 4;
        els.push(<path key={`fl${j}-${i}`} d={`M${px - s} ${py}L${px + s} ${py}L${px + flap} ${py + s * 1.6}Z`} fill={flagCols[(i + j) % 5]} />);
      }
      els.push(<path key={`fs${j}`} d={`M${a[0]} ${a[1]}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + 10 * P.scaleAt(x, y, 0)} ${b[0]} ${b[1]}`} stroke="#3b2a20" strokeWidth={0.6} fill="none" />);
    });
  }
  if (dusk > 0.02) {
    const q = P.p(x, y, 30);
    L.light.push(<circle key="tmpl" cx={q[0]} cy={q[1]} r={P.scaleAt(x, y, 0) * 60} fill="url(#lampGlow)" opacity={dusk * 0.7} />);
  }
  L.props.push({ d: P.depth(x, y, 0), el: <g key="temple">{els}</g> });
};

// Central island: kerb, grass, flowers and the traffic-police podium with an officer.
export const drawIsland = (P: Proj, frame: number, jam: number, L: Layers, R: number) => {
  const circ = (r: number, z: number, n = 40): Pt[] => {
    const o: Pt[] = [];
    for (let i = 0; i < n; i++) o.push(P.p(Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r, z));
    return o;
  };
  const els: React.ReactNode[] = [];
  const kerbFoot: Pt[] = [];
  for (let i = 0; i < 40; i++) kerbFoot.push([Math.cos((i / 40) * Math.PI * 2) * R, Math.sin((i / 40) * Math.PI * 2) * R]);
  const pr = prism(P, kerbFoot, 0, 4);
  // kerb stripes (black/white like Kathmandu chowks)
  pr.faces.forEach((F, i) => els.push(<path key={`k${i}`} d={pathD(F.pts)} fill={i % 2 ? "#f2f0ea" : "#24262b"} />));
  els.push(<path key="g" d={pathD(circ(R, 4))} fill="#5f9a52" />);
  els.push(<path key="g2" d={pathD(circ(R - 10, 4.2))} fill="#6fab5c" />);
  // flower ring
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const q = P.p(Math.cos(a) * (R - 6), Math.sin(a) * (R - 6), 5);
    els.push(<circle key={`fw${i}`} cx={q[0]} cy={q[1]} r={P.scaleAt(0, 0, 0) * 2.6} fill={["#f0b429", "#e85d75", "#f7f3e8"][i % 3]} />);
  }
  // podium
  const pod: Pt[] = [];
  for (let i = 0; i < 16; i++) pod.push([Math.cos((i / 16) * Math.PI * 2) * 15, Math.sin((i / 16) * Math.PI * 2) * 15]);
  const pp = prism(P, pod, 4, 13);
  pp.faces.forEach((F, i) => els.push(<path key={`pd${i}`} d={pathD(F.pts)} fill={i % 2 ? "#f4f1e8" : "#c8372d"} />));
  els.push(<path key="pdt" d={pathD(pp.top)} fill="#e9e4d8" />);
  // officer (top-down, slightly lifted): shadow, body, arms, white cap
  const s = P.scaleAt(0, 0, 13);
  const body = P.p(0, 0, 22), head = P.p(0, 0, 30);
  const wave = Math.sin(frame * (0.18 + jam * 0.12)) * (0.6 + jam * 0.5);
  const arm = (side: number, ang: number) => {
    const sh = P.p(side * 4.5, 0, 25);
    const hand = P.p(side * 4.5 + Math.cos(ang) * 9 * side, Math.sin(ang) * 9, 27);
    return <line key={`a${side}`} x1={sh[0]} y1={sh[1]} x2={hand[0]} y2={hand[1]} stroke="#1f3a66" strokeWidth={s * 2.6} strokeLinecap="round" />;
  };
  els.push(<ellipse key="os" cx={P.p(3, 3, 13)[0]} cy={P.p(3, 3, 13)[1]} rx={s * 6} ry={s * 4} fill="#000" opacity={0.25} />);
  els.push(arm(-1, 0.2));
  els.push(arm(1, -0.9 + wave));
  els.push(<ellipse key="ob" cx={body[0]} cy={body[1]} rx={s * 6} ry={s * 4.6} fill="#2b4f86" />);
  els.push(<ellipse key="ov" cx={body[0]} cy={body[1] + s * 0.6} rx={s * 5} ry={s * 3.2} fill="#d7f25a" opacity={0.85} />);
  els.push(<circle key="oh" cx={head[0]} cy={head[1]} r={s * 3.6} fill="#f6f6f2" />);
  els.push(<circle key="ohb" cx={head[0]} cy={head[1] + s * 0.4} r={s * 2.2} fill="#e3e3dc" />);
  L.props.push({ d: P.depth(0, 0, 0), el: <g key="island">{els}</g> });
};
