// Traffic-jam reel, city animation: top-down 2.5D vehicles (motorbikes and scooters, cars, SUVs,
// microbuses, public and school buses, Safa tempos). Bodies are real projected boxes, riders and
// roof details are drawn at their own heights so the tilt reads as depth.
import React from "react";
import { hull, pathD, shade, type Proj, type Pt } from "./CityProj";
import { faceCol, prism, quad, type Layers } from "./CityDraw";
import { SHADOW_VEC } from "./CityDraw";
import { VSPEC, type VSnap } from "./CitySim";

const CAR_COLS = ["#f1f1ee", "#c9ccd1", "#c0392b", "#2b2f36", "#2d5b9a", "#7a2a33", "#d9c9a3", "#8a9099", "#f4f3ee", "#e6e2d6", "#3c6e71"];
const SUV_COLS = ["#2b2f36", "#f1f1ee", "#6b7078", "#7a2a33", "#24364f"];
const JACKETS = ["#1f2530", "#2d3e63", "#7a2a33", "#4f5b3a", "#5a5f6b", "#b0423a", "#3b6e8f", "#8a6a3f", "#c9b48a"];
const HELMETS = ["#f4f4f0", "#1d1f24", "#c8372d", "#e2b23a", "#2f62a8", "#b9bec4", "#4f8a6b", "#f4f4f0"];
const BIKE_COLS = ["#1d1f24", "#c8372d", "#2f62a8", "#3a3d44", "#8a9099", "#7a2a33", "#e2e2dc"];
const pick = <T,>(arr: T[], t: number) => arr[Math.floor(t * arr.length) % arr.length];

const cham = (x0: number, x1: number, hw: number, c: number, hwFront = hw): Pt[] => [
  [x1 - c, -hwFront], [x1, -hwFront + c], [x1, hwFront - c], [x1 - c, hwFront],
  [x0 + c, hw], [x0, hw - c], [x0, -hw + c], [x0 + c, -hw],
];
// edges of cham(): 0 front-left, 1 front, 2 front-right, 3 right side, 4 rear-right, 5 rear, 6 rear-left, 7 left side

export const drawVehicle = (P: Proj, v: VSnap, frame: number, dusk: number, L: Layers, alpha: number) => {
  const sp = VSPEC[v.kind];
  const isBike = sp.len < 22 || v.kind === "bike2";
  const sway = isBike ? Math.sin(frame * 0.21 + v.id * 1.3) * 0.04 * Math.min(1, v.v / 1.2) : 0;
  const h = v.h + sway;
  const ch = Math.cos(h), sh = Math.sin(h);
  const lp = (lx: number, ly: number): Pt => [v.x + lx * ch - ly * sh, v.y + lx * sh + ly * ch];
  const L2 = sp.len / 2, W2 = sp.wid / 2;
  const sc = P.scaleAt(v.x, v.y, 0);
  const op = alpha * v.fade;
  if (op <= 0.01) return;
  const key = `v${v.id}`;
  const els: React.ReactNode[] = [];
  const brakeOn = v.brake;
  const lightsOn = dusk > 0.05;

  // ground shadow (soft, offset with the sun)
  const shH = isBike ? 10 : v.kind === "bus" || v.kind === "school" ? 26 : v.kind === "micro" ? 18 : 10;
  const shFoot = cham(-L2, L2, W2, 2).map(([a, b]) => lp(a, b));
  const shAll = [...shFoot, ...shFoot.map((q) => [q[0] + SHADOW_VEC[0] * shH, q[1] + SHADOW_VEC[1] * shH] as Pt)];
  L.shadow.push(<path key={key} opacity={op} d={pathD(hull(shAll).map((q) => P.p(q[0], q[1], 0.2)))} />);

  const lamp = (lx: number, ly: number, z: number, col: string, r: number, k: string) => {
    const q = lp(lx, ly);
    const s = P.p(q[0], q[1], z);
    els.push(<circle key={k} cx={s[0]} cy={s[1]} r={Math.max(0.6, r * sc)} fill={col} />);
    return s;
  };

  if (isBike) {
    // one bike, or two riding side by side (bike2), slightly staggered
    const riders = v.kind === "bike2"
      ? [
          { dx: 2, dy: -5.2, tint: v.tint, kind: "bike" as const, k: "a" },
          { dx: -2.5, dy: 5.2, tint: (v.tint * 5.31 + 0.37) % 1, kind: (v.tint * 5.31 + 0.37) % 1 > 0.5 ? ("scooter" as const) : ("bike" as const), k: "b" },
        ]
      : [{ dx: 0, dy: 0, tint: v.tint, kind: v.kind, k: "a" }];
    const BL2 = 10;
    for (const rd of riders) {
      const c = lp(rd.dx, rd.dy);
      const tint = rd.tint;
      const body = pick(BIKE_COLS, tint);
      const jacket = pick(JACKETS, (tint * 7.3) % 1);
      const helmet = pick(HELMETS, (tint * 13.7) % 1);
      const A0 = P.affine(c[0], c[1], h, 1);
      const A1 = P.affine(c[0], c[1], h, 7);
      const A2 = P.affine(c[0], c[1], h, 12);
      const A3 = P.affine(c[0], c[1], h, 16.5);
      const scooter = rd.kind !== "bike";
      const k = rd.k;
      els.push(
        <g key={`t${k}`} transform={A0}>
          <rect x={BL2 - 7} y={-1.3} width={7} height={2.6} rx={1.2} fill="#15161a" />
          <rect x={-BL2} y={-1.4} width={7} height={2.8} rx={1.2} fill="#15161a" />
        </g>,
      );
      els.push(
        <g key={`b${k}`} transform={A1}>
          {scooter ? (
            <path d={`M${-BL2 + 2} -3.6 L${BL2 - 6} -2.6 Q${BL2 - 1} -2 ${BL2 - 1} 0 Q${BL2 - 1} 2 ${BL2 - 6} 2.6 L${-BL2 + 2} 3.6 Q${-BL2} 3.6 ${-BL2} 0 Q${-BL2} -3.6 ${-BL2 + 2} -3.6Z`} fill={body} />
          ) : (
            <>
              <path d={`M${-BL2 + 3} -2.4 L${BL2 - 3} -2 Q${BL2} 0 ${BL2 - 3} 2 L${-BL2 + 3} 2.4Z`} fill={shade(body, -0.25)} />
              <ellipse cx={2.5} cy={0} rx={4.6} ry={3} fill={body} />
              <ellipse cx={1.5} cy={-1} rx={2.4} ry={1} fill="#fff" opacity={0.35} />
            </>
          )}
          <rect x={-8.5} y={-2.7} width={7} height={5.4} rx={2} fill="#1d1d20" />
          <line x1={BL2 - 4.5} y1={-5.6} x2={BL2 - 4.5} y2={5.6} stroke="#26272b" strokeWidth={1.1} strokeLinecap="round" />
        </g>,
      );
      // pillion / child
      if (rd.kind === "scooter" && tint > 0.55) {
        const jk2 = pick(JACKETS, (tint * 3.1) % 1);
        els.push(
          <g key={`p${k}`} transform={A2}>
            <ellipse cx={-7.5} cy={0} rx={3.6} ry={5} fill={jk2} />
          </g>,
        );
        els.push(
          <g key={`ph${k}`} transform={P.affine(c[0], c[1], h, 15.5)}>
            <circle cx={-7.5} cy={0} r={3.2} fill={pick(HELMETS, (tint * 5.7) % 1)} />
          </g>,
        );
      }
      els.push(
        <g key={`r${k}`} transform={A2}>
          <line x1={-1} y1={-4.6} x2={BL2 - 4.5} y2={-5.2} stroke={jacket} strokeWidth={2.2} strokeLinecap="round" />
          <line x1={-1} y1={4.6} x2={BL2 - 4.5} y2={5.2} stroke={jacket} strokeWidth={2.2} strokeLinecap="round" />
          <ellipse cx={-2.6} cy={0} rx={4.4} ry={5.8} fill={jacket} />
          <ellipse cx={-3.6} cy={-1.8} rx={2.2} ry={2.4} fill="#fff" opacity={0.12} />
        </g>,
      );
      if (rd.kind === "kid") {
        // child standing in front of the parent, small helmet + school-bag colour
        els.push(
          <g key={`k${k}`} transform={P.affine(c[0], c[1], h, 13)}>
            <ellipse cx={3.2} cy={0} rx={2.6} ry={3.4} fill="#2f62a8" />
            <circle cx={3.4} cy={0} r={2.4} fill={pick(["#e2b23a", "#c8372d", "#f4f4f0"], tint)} />
          </g>,
        );
      }
      els.push(
        <g key={`h${k}`} transform={A3}>
          <circle cx={-1.8} cy={0} r={3.6} fill={helmet} />
          <path d="M0.2 -2.6 Q2.4 0 0.2 2.6" stroke="#20252d" strokeWidth={1.3} fill="none" />
          <circle cx={-2.8} cy={-1.3} r={1.2} fill="#fff" opacity={0.45} />
        </g>,
      );
      // lamps
      const head = lamp(rd.dx + BL2 - 1, rd.dy, 8, lightsOn ? "#fff7d8" : "#dfe6ea", 1.1, `hl${k}`);
      const tail = lamp(rd.dx - BL2 + 0.5, rd.dy, 8, brakeOn ? "#ff2a2a" : "#9a1f1f", brakeOn ? 1.2 : 0.8, `tl${k}`);
      if (lightsOn) {
        L.light.push(<ellipse key={`${key}hp${k}`} cx={0} cy={0} rx={26} ry={9} transform={`${P.affine(c[0], c[1], h, 0.3)} translate(${BL2 + 18} 0)`} fill="url(#headPool)" opacity={dusk * 0.9 * op} />);
        L.light.push(<circle key={`${key}hg${k}`} cx={head[0]} cy={head[1]} r={sc * 7} fill="url(#headGlow)" opacity={dusk * op} />);
        L.light.push(<circle key={`${key}tg${k}`} cx={tail[0]} cy={tail[1]} r={sc * (brakeOn ? 7 : 5)} fill="url(#tailGlow)" opacity={(dusk * 0.9 + (brakeOn ? 0.2 : 0)) * op} />);
      } else if (brakeOn) {
        L.light.push(<circle key={`${key}tg${k}`} cx={tail[0]} cy={tail[1]} r={sc * 4} fill="url(#tailGlow)" opacity={0.55 * op} />);
      }
    }
    L.props.push({ d: P.depth(v.x, v.y, 0), el: <g key={key} opacity={op}>{els}</g> });
    return;
  }

  // ---------- four-wheelers ----------
  type Look = { body: string; roof: string; z0: number; z1: number; glassBand?: [number, number]; stripe?: [number, number, string]; cabin?: boolean; cz?: number };
  let look: Look;
  let foot = cham(-L2, L2, W2, 3);
  let top = cham(-L2 + 1, L2 - 1.5, W2 - 0.8, 3.5);
  switch (v.kind) {
    case "bus": {
      const sajha = v.tint < 0.5;
      look = { body: sajha ? "#2f8a5a" : "#2f62a8", roof: sajha ? "#ecebe4" : "#3b72bd", z0: 3, z1: 31, glassBand: [17, 27], stripe: [12, 15, sajha ? "#f3e6b0" : "#f4f4f0"] };
      top = cham(-L2 + 0.5, L2 - 0.5, W2 - 0.5, 3);
      break;
    }
    case "school":
      look = { body: "#f2b705", roof: "#f6c623", z0: 3, z1: 28, glassBand: [16, 25], stripe: [11, 13.5, "#1d1f24"] };
      top = cham(-L2 + 0.5, L2 - 0.5, W2 - 0.5, 3);
      break;
    case "micro": {
      const st = pick(["#c8372d", "#2f62a8", "#2f8a5a", "#e2b23a"], v.tint);
      look = { body: "#efeee8", roof: "#f4f3ee", z0: 2, z1: 21, glassBand: [13, 19.5], stripe: [9, 11, st] };
      top = cham(-L2 + 0.8, L2 - 7, W2 - 1, 3);
      break;
    }
    case "tempo":
      look = { body: "#eef1ec", roof: "#e9ece6", z0: 2, z1: 19, glassBand: [12, 17], stripe: [8, 10, "#2f8a5a"] };
      foot = cham(-L2, L2, W2, 3, W2 * 0.62);
      top = cham(-L2 + 1, L2 - 6, W2 - 1, 3, W2 * 0.55);
      break;
    case "suv":
      look = { body: pick(SUV_COLS, v.tint), roof: "", z0: 2.5, z1: 11, cabin: true, cz: 18.5 };
      break;
    default:
      look = { body: pick(CAR_COLS, v.tint), roof: "", z0: 2, z1: 9, cabin: true, cz: 14.5 };
  }
  const fw = foot.map(([a, b]) => lp(a, b));
  const tw = top.map(([a, b]) => lp(a, b));
  const pr = prism(P, fw, look.z0, look.z1, tw);
  pr.faces.forEach((F) => {
    els.push(<path key={`f${F.idx}`} d={pathD(F.pts)} fill={faceCol(look.body, F.lit)} />);
    if (look.stripe) els.push(<path key={`s${F.idx}`} d={pathD(quad(P, F.a, F.b, 0, 1, look.stripe[0], look.stripe[1]))} fill={faceCol(look.stripe[2], F.lit)} />);
    if (look.glassBand) {
      const side = F.idx === 3 || F.idx === 7;
      const front = F.idx === 1;
      const rear = F.idx === 5;
      if (side) {
        const n = v.kind === "bus" ? 6 : v.kind === "school" ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const t0 = 0.05 + (i * 0.9) / n, t1 = t0 + 0.9 / n - 0.025;
          els.push(<path key={`g${F.idx}-${i}`} d={pathD(quad(P, F.a, F.b, t0, t1, look.glassBand[0], look.glassBand[1]))} fill={faceCol("#2a3542", F.lit)} />);
        }
      } else if (front) {
        els.push(<path key={`ws`} d={pathD(quad(P, F.a, F.b, 0.06, 0.94, look.glassBand[0] - 5, look.z1 - 1.5))} fill={faceCol("#33475c", F.lit + 0.2)} />);
      } else if (rear) {
        els.push(<path key={`rw`} d={pathD(quad(P, F.a, F.b, 0.12, 0.88, look.glassBand[0], look.glassBand[1]))} fill={faceCol("#2a3542", F.lit)} />);
      }
    }
  });
  if (look.cabin) {
    els.push(<path key="tp" d={pathD(pr.top)} fill={shade(look.body, 0.1)} />);
    const cz = look.cz!;
    const cb = cham(-L2 * 0.62, L2 * 0.3, W2 - 1.2, 3).map(([a, b]) => lp(a, b));
    const ct = cham(-L2 * 0.46, L2 * 0.1, W2 - 2.8, 2.5).map(([a, b]) => lp(a, b));
    const cp = prism(P, cb, look.z1, cz, ct);
    cp.faces.forEach((F) => {
      const isWind = F.idx === 1;
      els.push(<path key={`c${F.idx}`} d={pathD(F.pts)} fill={faceCol(isWind ? "#3d5671" : "#26313d", F.lit + (isWind ? 0.25 : 0))} />);
    });
    els.push(<path key="rf" d={pathD(cp.top)} fill={shade(look.body, 0.16)} />);
    // roof highlight
    const hl = cham(-L2 * 0.4, L2 * 0.02, W2 - 4.5, 2).map(([a, b]) => lp(a, b)).map((q) => P.p(q[0], q[1], cz + 0.1));
    els.push(<path key="rh" d={pathD(hl)} fill="#fff" opacity={0.13} />);
  } else {
    els.push(<path key="tp" d={pathD(pr.top)} fill={look.roof} />);
    const z = look.z1 + 0.2;
    if (v.kind === "bus" || v.kind === "school") {
      // roof hatches / AC
      const A = P.affine(v.x, v.y, h, z);
      els.push(
        <g key="rd" transform={A}>
          <rect x={-L2 + 10} y={-W2 + 4} width={sp.len - 20} height={sp.wid - 8} rx={3} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={1} />
          <rect x={-8} y={-5} width={16} height={10} rx={2} fill="#cfd3d6" />
          <rect x={-L2 + 14} y={-4} width={10} height={8} rx={1.5} fill="#bfc3c6" />
          {v.kind === "school" ? (
            <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily="Manrope, sans-serif" fontWeight={800} fontSize={7.6} fill="#1d1f24" transform="translate(-14 0)">SCHOOL BUS</text>
          ) : null}
        </g>,
      );
    } else {
      const A = P.affine(v.x, v.y, h, z);
      els.push(
        <g key="rd" transform={A}>
          <rect x={-L2 + 6} y={-W2 + 3} width={sp.len - 18} height={sp.wid - 6} rx={2} fill="#000" opacity={0.06} />
          <rect x={-L2 + 9} y={-W2 + 3.5} width={sp.len - 24} height={1.4} fill="#9aa0a6" opacity={0.6} />
          <rect x={-L2 + 9} y={W2 - 4.9} width={sp.len - 24} height={1.4} fill="#9aa0a6" opacity={0.6} />
        </g>,
      );
    }
  }
  // lamps on the front/rear faces
  const zl = look.z0 + (look.z1 - look.z0) * (look.cabin ? 0.72 : 0.3);
  const hl1 = lamp(L2 - 0.4, -W2 + 3, zl, lightsOn ? "#fff7d8" : "#e7ecef", 1.6, "h1");
  const hl2 = lamp(L2 - 0.4, W2 - 3, zl, lightsOn ? "#fff7d8" : "#e7ecef", 1.6, "h2");
  const tc = brakeOn ? "#ff2a2a" : "#8f1d1d";
  const t1 = lamp(-L2 + 0.3, -W2 + 2.6, zl, tc, brakeOn ? 1.8 : 1.3, "t1");
  const t2 = lamp(-L2 + 0.3, W2 - 2.6, zl, tc, brakeOn ? 1.8 : 1.3, "t2");
  if (lightsOn) {
    L.light.push(<ellipse key={`${key}hp`} cx={0} cy={0} rx={44} ry={17} transform={`${P.affine(v.x, v.y, h, 0.3)} translate(${L2 + 30} 0)`} fill="url(#headPool)" opacity={dusk * 0.9 * op} />);
    [hl1, hl2].forEach((q, i) => L.light.push(<circle key={`${key}hg${i}`} cx={q[0]} cy={q[1]} r={sc * 9} fill="url(#headGlow)" opacity={dusk * op} />));
  }
  if (lightsOn || brakeOn) {
    [t1, t2].forEach((q, i) =>
      L.light.push(<circle key={`${key}tg${i}`} cx={q[0]} cy={q[1]} r={sc * (brakeOn ? 8 : 5.5)} fill="url(#tailGlow)" opacity={(lightsOn ? dusk * 0.85 : 0) + (brakeOn ? 0.45 : 0)} />),
    );
  }
  L.props.push({ d: P.depth(v.x, v.y, 0), el: <g key={key} opacity={op}>{els}</g> });
};
