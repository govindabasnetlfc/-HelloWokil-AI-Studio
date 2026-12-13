import React from "react";
import { C, rand } from "./theme";
import { KtmView, mixC } from "./CharKtm";
import { poly, Proj } from "./CharOfficeSet";
import { Backpack, Helmet, Pillow } from "./CharProps";
import { smooth } from "./RigFace";

// His bedroom before sunrise (centimetres, same projector as the office): a bed with its foot toward
// the camera, the headboard against the back wall, a nightstand each side (warm lamp left, helmet
// right), a window with the Kathmandu view above the right nightstand, a wall calendar.
// u: left/right, v: depth from the bed's foot (away from camera), h: height.

export const BED = { u0: -70, u1: 50, v1: 203, top: 52, mat: 22 };
export const WALL_B = 212;
const WIN = { u0: 30, u1: 110, h0: 100, h1: 182 };
type V3 = [number, number, number];

// draw the faces of an axis-aligned box that face the eye
const box = (P: Proj, eye: V3, b: { u: [number, number]; v: [number, number]; h: [number, number] }, fills: { front: string; top: string; side: string }, key: string) => {
  const [u0, u1] = b.u, [v0, v1] = b.v, [h0, h1] = b.h;
  const out: React.ReactNode[] = [];
  if (eye[0] < u0) out.push(<path key={`${key}l`} d={poly(P, [[u0, v0, h0], [u0, v1, h0], [u0, v1, h1], [u0, v0, h1]])} fill={fills.side} />);
  if (eye[0] > u1) out.push(<path key={`${key}r`} d={poly(P, [[u1, v0, h0], [u1, v1, h0], [u1, v1, h1], [u1, v0, h1]])} fill={fills.side} />);
  if (eye[2] > h1) out.push(<path key={`${key}t`} d={poly(P, [[u0, v0, h1], [u1, v0, h1], [u1, v1, h1], [u0, v1, h1]])} fill={fills.top} />);
  if (eye[1] < v0) out.push(<path key={`${key}f`} d={poly(P, [[u0, v0, h0], [u1, v0, h0], [u1, v0, h1], [u0, v0, h1]])} fill={fills.front} />);
  return out;
};

const sprite = (P: Proj, at: V3, size: number, node: React.ReactNode, key: string, extra = "") => {
  const [x, y, k] = P(at[0], at[1], at[2]);
  return (
    <g key={key} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * size).toFixed(4)}) ${extra}`}>
      {node}
    </g>
  );
};

// ---------- back: wall, window, headboard, nightstands, floor ----------
export const BedroomBack: React.FC<{ P: Proj; eye: V3; dawn: number; f: number; id: string; lamp: number; grade?: string }> = ({ P, eye, dawn, f, id, lamp, grade }) => {
  const near = Math.max(-150, eye[1] + 22); // nothing behind the camera
  const gf = grade ? `url(#${grade})` : undefined;
  const g = (n: string) => `${id}-${n}`;
  const W = WALL_B;
  const [wx0, wy0] = P(WIN.u0, W, WIN.h1);
  const [wx1, wy1] = P(WIN.u1, W, WIN.h0);
  const winPoly = poly(P, [[WIN.u0, W, WIN.h0], [WIN.u1, W, WIN.h0], [WIN.u1, W, WIN.h1], [WIN.u0, W, WIN.h1]]);
  const wallTop = mixC("#262c44", "#3c3a52", dawn);
  const wallLo = mixC("#3a4260", "#5a5470", dawn);
  const wood = "#4a3226", woodHi = "#6b4a37", woodSh = "#2f1f18";
  const lampAt = P(-104, 189, 55);
  const winC = P((WIN.u0 + WIN.u1) / 2, W, (WIN.h0 + WIN.h1) / 2);
  // floor boards running into depth
  const boards: React.ReactNode[] = [];
  for (let u = -300; u <= 300; u += 16) {
    const a = P(u, Math.max(-120, near), 0), b = P(u, W, 0);
    boards.push(<line key={`b${u}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#1d1714" strokeWidth={1.3} opacity={0.45} />);
    for (let k = 0; k < 4; k++) {
      const v = -120 + ((k * 89 + rand(u * 1.3) * 120) % 330);
      if (v < near) continue;
      const c0 = P(u, v, 0), c1 = P(u + 16, v, 0);
      boards.push(<line key={`j${u}-${k}`} x1={c0[0]} y1={c0[1]} x2={c1[0]} y2={c1[1]} stroke="#1d1714" strokeWidth={1.1} opacity={0.4} />);
    }
  }
  return (
    <g>
      <defs>
        <linearGradient id={g("wall")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={wallTop} />
          <stop offset="1" stopColor={wallLo} />
        </linearGradient>
        <radialGradient id={g("winwash")}>
          <stop offset="0" stopColor={mixC("#8fa2d6", "#ffcfb0", dawn)} stopOpacity={0.5} />
          <stop offset="1" stopColor={mixC("#8fa2d6", "#ffcfb0", dawn)} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={g("lampwash")}>
          <stop offset="0" stopColor="#ffc879" stopOpacity={0.55} />
          <stop offset="0.5" stopColor="#ff9f4a" stopOpacity={0.16} />
          <stop offset="1" stopColor="#ff9f4a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={g("floor")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#4a3a30" />
          <stop offset="1" stopColor="#6a5242" />
        </linearGradient>
        <linearGradient id={g("hb")} x1={0} x2={1}>
          <stop offset="0" stopColor={woodSh} />
          <stop offset="0.5" stopColor={wood} />
          <stop offset="1" stopColor={woodHi} />
        </linearGradient>
        <linearGradient id={g("curtain")} x1={0} x2={1}>
          <stop offset="0" stopColor="#d9d2c6" stopOpacity={0.55} />
          <stop offset="0.5" stopColor="#f1ebe0" stopOpacity={0.75} />
          <stop offset="1" stopColor="#cfc7ba" stopOpacity={0.55} />
        </linearGradient>
        <clipPath id={g("win")}>
          <path d={winPoly} />
        </clipPath>
        <filter id={g("vblur")} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={2} />
        </filter>
      </defs>
      <g filter={gf}>
      {/* wall */}
      <path d={poly(P, [[-500, W, 0], [500, W, 0], [500, W, 320], [-500, W, 320]])} fill={`url(#${g("wall")})`} />
      <ellipse cx={winC[0]} cy={winC[1] + 40} rx={(wx1 - wx0) * 1.5} ry={(wy1 - wy0) * 1.3} fill={`url(#${g("winwash")})`} />
      <ellipse cx={lampAt[0]} cy={lampAt[1] - 60} rx={420 * lampAt[2] / 4.4} ry={380 * lampAt[2] / 4.4} fill={`url(#${g("lampwash")})`} opacity={lamp} />
      {/* floor */}
      <path d={poly(P, [[-500, near, 0], [500, near, 0], [500, W, 0], [-500, W, 0]])} fill={`url(#${g("floor")})`} />
      {boards}
      <path d={poly(P, [[-500, W, 0], [500, W, 0], [500, W - 1, 8], [-500, W - 1, 8]])} fill="#2a2a38" />

      </g>
      {/* window: the view, frame, sill, sheer curtains */}
      <g clipPath={`url(#${g("win")})`}>
        <rect x={wx0 - 40} y={wy0 - 40} width={wx1 - wx0 + 80} height={wy1 - wy0 + 80} fill="#22335c" />
        <g filter={`url(#${g("vblur")})`} transform={`translate(${wx0 - (wx1 - wx0) * 0.55} ${wy0 - (wy1 - wy0) * 0.3}) scale(${((wx1 - wx0) * 2.1) / 1400})`}>
          <KtmView dawn={dawn} f={f} id={g("ktm")} lights={1 - dawn * 0.5} />
        </g>
        <path d={`M ${wx0} ${wy0} L ${wx0 + (wx1 - wx0) * 0.4} ${wy0} L ${wx0 + (wx1 - wx0) * 0.12} ${wy1} L ${wx0 - 30} ${wy1} Z`} fill="#ffffff" opacity={0.05} />
      </g>
      <g filter={gf}>
      {(
        [
          [WIN.u0 - 4, WIN.u0, WIN.h0 - 4, WIN.h1 + 4],
          [WIN.u1, WIN.u1 + 4, WIN.h0 - 4, WIN.h1 + 4],
          [WIN.u0 - 4, WIN.u1 + 4, WIN.h1, WIN.h1 + 4],
          [(WIN.u0 + WIN.u1) / 2 - 1.6, (WIN.u0 + WIN.u1) / 2 + 1.6, WIN.h0, WIN.h1],
          [WIN.u0, WIN.u1, 150, 152.5],
        ] as [number, number, number, number][]
      ).map(([a, b, c, d], i) => (
        <path key={i} d={poly(P, [[a, W - 1, c], [b, W - 1, c], [b, W - 1, d], [a, W - 1, d]])} fill="#e6e1d8" opacity={0.9} />
      ))}
      {/* window grille (common on Kathmandu houses) */}
      {[0.2, 0.4, 0.6, 0.8].map((t) => {
        const u = WIN.u0 + (WIN.u1 - WIN.u0) * t;
        return <path key={`gr${t}`} d={poly(P, [[u - 0.5, W - 2, WIN.h0], [u + 0.5, W - 2, WIN.h0], [u + 0.5, W - 2, WIN.h1], [u - 0.5, W - 2, WIN.h1]])} fill="#1b2030" opacity={0.75} />;
      })}
      <path d={poly(P, [[WIN.u0 - 10, W - 10, WIN.h0 - 4], [WIN.u1 + 10, W - 10, WIN.h0 - 4], [WIN.u1 + 10, W, WIN.h0 - 4], [WIN.u0 - 10, W, WIN.h0 - 4]])} fill="#d8d2c6" />
      <path d={poly(P, [[WIN.u0 - 10, W - 10, WIN.h0 - 8], [WIN.u1 + 10, W - 10, WIN.h0 - 8], [WIN.u1 + 10, W - 10, WIN.h0 - 4], [WIN.u0 - 10, W - 10, WIN.h0 - 4]])} fill="#9c968a" />
      {/* curtain rod + sheer curtains bunched each side, swaying a touch */}
      <path d={poly(P, [[WIN.u0 - 22, W - 6, WIN.h1 + 12], [WIN.u1 + 22, W - 6, WIN.h1 + 12], [WIN.u1 + 22, W - 6, WIN.h1 + 14], [WIN.u0 - 22, W - 6, WIN.h1 + 14]])} fill="#c9a25e" />
      {[
        [WIN.u0 - 20, WIN.u0 + 8],
        [WIN.u1 - 8, WIN.u1 + 20],
      ].map(([a, b], i) => {
        const sw = Math.sin(f / 22 + i * 2) * 1.2;
        const t0 = P(a, W - 7, WIN.h1 + 12), t1 = P(b, W - 7, WIN.h1 + 12);
        const b0 = P(a + sw, W - 9, 76), b1 = P(b + sw * 1.4, W - 9, 76);
        const folds = [0.2, 0.42, 0.62, 0.82];
        return (
          <g key={`c${i}`}>
            <path d={`M ${t0[0]} ${t0[1]} L ${t1[0]} ${t1[1]} L ${b1[0]} ${b1[1]} Q ${(b0[0] + b1[0]) / 2} ${b1[1] + 8} ${b0[0]} ${b0[1]} Z`} fill={`url(#${g("curtain")})`} />
            {folds.map((t) => (
              <path key={t} d={`M ${t0[0] + (t1[0] - t0[0]) * t} ${t0[1]} L ${b0[0] + (b1[0] - b0[0]) * t} ${b0[1] + 3}`} stroke="#a69d90" strokeWidth={1.6} opacity={0.35} />
            ))}
          </g>
        );
      })}

      {/* wall calendar (red header, a grid of days) + a switchboard */}
      {(() => {
        const a = P(-132, W - 1, 168), b = P(-100, W - 1, 122);
        const w = b[0] - a[0], h = b[1] - a[1];
        return (
          <g>
            <rect x={a[0] - 1} y={a[1] - 7} width={2} height={8} fill="#1c1d24" />
            <rect x={a[0]} y={a[1]} width={w} height={h} fill="#e8e2d6" opacity={0.92} />
            <rect x={a[0]} y={a[1]} width={w} height={h * 0.34} fill="#b0342c" opacity={0.9} />
            <rect x={a[0] + w * 0.2} y={a[1] + h * 0.08} width={w * 0.6} height={h * 0.18} rx={3} fill="#e8c56b" opacity={0.55} />
            {Array.from({ length: 20 }).map((_, i) => (
              <rect key={i} x={a[0] + w * (0.1 + (i % 5) * 0.17)} y={a[1] + h * (0.42 + Math.floor(i / 5) * 0.13)} width={w * 0.11} height={h * 0.07} fill={i === 13 ? "#b0342c" : "#7d7a73"} opacity={0.6} />
            ))}
          </g>
        );
      })()}
      <path d={poly(P, [[-84, W - 1, 92], [-76, W - 1, 92], [-76, W - 1, 104], [-84, W - 1, 104]])} fill="#d9d5cb" opacity={0.75} />

      {/* headboard */}
      {box(P, eye, { u: [-76, 56], v: [205, 211], h: [0, 104] }, { front: `url(#${g("hb")})`, top: woodHi, side: woodSh }, "hb")}
      {[[-68, -12], [-4, 48]].map(([a, b], i) => (
        <path key={`hp${i}`} d={poly(P, [[a, 204.9, 62], [b, 204.9, 62], [b, 204.9, 96], [a, 204.9, 96]])} fill="none" stroke={woodSh} strokeWidth={2} opacity={0.7} />
      ))}
      <path d={poly(P, [[-76, 204.8, 103], [56, 204.8, 103], [56, 204.8, 104], [-76, 204.8, 104]])} fill="#8a6650" opacity={0.7} />

      {/* nightstands */}
      {box(P, eye, { u: [-126, -84], v: [170, 210], h: [0, 55] }, { front: "#5a4030", top: "#7a5a44", side: "#3d2b21" }, "nl")}
      <path d={poly(P, [[-123, 169.9, 36], [-87, 169.9, 36], [-87, 169.9, 37.2], [-123, 169.9, 37.2]])} fill="#2c1f18" />
      <circle cx={P(-105, 169.9, 44)[0]} cy={P(-105, 169.9, 44)[1]} r={P(-105, 170, 44)[2] * 1.2} fill="#c9a25e" />
      {box(P, eye, { u: [62, 104], v: [170, 210], h: [0, 55] }, { front: "#5a4030", top: "#7a5a44", side: "#3d2b21" }, "nr")}
      <path d={poly(P, [[65, 169.9, 36], [101, 169.9, 36], [101, 169.9, 37.2], [65, 169.9, 37.2]])} fill="#2c1f18" />
      <circle cx={P(83, 169.9, 44)[0]} cy={P(83, 169.9, 44)[1]} r={P(83, 170, 44)[2] * 1.2} fill="#c9a25e" />

      {/* left: bedside lamp (on, warm) + a glass of water */}
      <BedLamp P={P} at={[-104, 189, 55]} on={lamp} id={g("lamp")} />
      {(() => {
        const [x, y, k] = P(-92, 176, 55);
        return (
          <g transform={`translate(${x} ${y}) scale(${k})`}>
            <path d="M -3 0 L -3.6 -10 L 3.6 -10 L 3 0 Z" fill="#c9d6e8" opacity={0.45} />
            <path d="M -3.2 -1 L -3.5 -6 L 3.5 -6 L 3.2 -1 Z" fill="#9fb6d6" opacity={0.5} />
            <path d="M -3.6 -10 L 3.6 -10" stroke="#eef4ff" strokeWidth={0.5} opacity={0.7} />
          </g>
        );
      })()}
      {/* right: the white helmet on the nightstand, a charger cable, the backpack against it */}
      {sprite(P, [84, 190, 55], 0.17, <Helmet id={g("hel")} />, "hel", "scale(-1 1)")}
      {(() => {
        const a = P(66, 178, 55), b = P(66, 172, 30), c = P(70, 168, 0);
        return <path d={`M ${a[0]} ${a[1]} C ${a[0] - 6} ${a[1] + 20} ${b[0] - 4} ${b[1]} ${c[0]} ${c[1]}`} fill="none" stroke="#e8e8ea" strokeWidth={1.6} opacity={0.6} />;
      })()}
      {sprite(P, [88, 150, 0], 0.2, <Backpack id={g("bp")} slump={1} />, "bp")}
      </g>
    </g>
  );
};

const BedLamp: React.FC<{ P: Proj; at: V3; on: number; id: string }> = ({ P, at, on, id }) => {
  const [x, y, k] = P(at[0], at[1], at[2]);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <defs>
        <linearGradient id={`${id}-sh`} x1={0} x2={1}>
          <stop offset="0" stopColor={mixC("#8a7860", "#ffd79a", on)} />
          <stop offset="0.5" stopColor={mixC("#b3a080", "#fff0cf", on)} />
          <stop offset="1" stopColor={mixC("#7a6a54", "#f3c27c", on)} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={8} ry={1.6} fill="#000" opacity={0.35} />
      <path d="M -5 0 C -6 -6 -7 -12 -4 -17 C -2 -19 2 -19 4 -17 C 7 -12 6 -6 5 0 Z" fill="#c4b49a" />
      <path d="M -1 -18 L -1 -24 L 1 -24 L 1 -18 Z" fill="#8f8270" />
      <path d="M -9 -24 L 9 -24 L 6.5 -40 L -6.5 -40 Z" fill={`url(#${id}-sh)`} />
      <path d="M -9 -24 L 9 -24" stroke="#fff4dc" strokeWidth={0.8} opacity={0.6 * on} />
    </g>
  );
};

// ---------- the bed (drawn after the back layer, before the character) ----------
export const Bed: React.FC<{ P: Proj; eye: V3; id: string; dent: [number, number] }> = ({ P, eye, id, dent }) => {
  const g = (n: string) => `${id}-${n}`;
  const { u0, u1, v1, top, mat } = BED;
  const sheet = "#c3cadd", sheetSh = "#8f98b4", sheetLo = "#a9b1c9";
  // the duvet: thrown back toward the pillows, a rumpled heap across the bed
  const duvet = (() => {
    const near = 70, far = 160;
    const pts: [number, number][] = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const u = u0 - 4 + ((u1 - u0 + 8) * i) / n;
      const bump = 6 + Math.sin(i * 1.7) * 1.6 + Math.sin(i * 0.6 + 1) * 2.4;
      const [x, y] = P(u, near + Math.sin(i * 1.3) * 6, top + bump);
      pts.push([x, y]);
    }
    const back: [number, number][] = [];
    for (let i = n; i >= 0; i--) {
      const u = u0 - 4 + ((u1 - u0 + 8) * i) / n;
      const [x, y] = P(u, far, top + 8 + Math.sin(i * 0.9) * 3);
      back.push([x, y]);
    }
    const sideL = P(u0 - 5, (near + far) / 2, top - 14);
    const sideR = P(u1 + 5, (near + far) / 2, top - 14);
    return { pts, back, sideL, sideR };
  })();
  const dPath = (() => {
    const { pts, back } = duvet;
    return smooth([...pts, [duvet.sideR[0], duvet.sideR[1]], ...back, [duvet.sideL[0], duvet.sideL[1]]]);
  })();
  const [dx, dy, dk] = P(dent[0], dent[1], top);
  return (
    <g>
      <defs>
        <linearGradient id={g("top")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={sheetSh} />
          <stop offset="1" stopColor={sheet} />
        </linearGradient>
        <linearGradient id={g("front")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={sheetLo} />
          <stop offset="1" stopColor="#6f7896" />
        </linearGradient>
        <linearGradient id={g("duvet")} x1={0} x2={0.3} y1={0} y2={1}>
          <stop offset="0" stopColor="#b36a52" />
          <stop offset="0.6" stopColor="#8e4a39" />
          <stop offset="1" stopColor="#6d3729" />
        </linearGradient>
        <radialGradient id={g("dent")}>
          <stop offset="0" stopColor="#1a2036" stopOpacity={0.55} />
          <stop offset="1" stopColor="#1a2036" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* frame + legs */}
      {box(P, eye, { u: [u0 - 2, u1 + 2], v: [-1, v1 + 2], h: [12, top - mat] }, { front: "#3d2a20", top: "#4a3226", side: "#2d1f18" }, "fr")}
      {[u0 + 2, u1 - 6].map((u, i) => (
        <g key={`leg${i}`}>{box(P, eye, { u: [u, u + 4], v: [1, 5], h: [0, 12] }, { front: "#2a1c15", top: "#2a1c15", side: "#1f150f" }, `lg${i}`)}</g>
      ))}
      {/* mattress with the fitted sheet */}
      {box(P, eye, { u: [u0, u1], v: [0, v1], h: [top - mat, top] }, { front: `url(#${g("front")})`, top: `url(#${g("top")})`, side: sheetSh }, "mt")}
      <path d={poly(P, [[u0, -0.1, top - 1.5], [u1, -0.1, top - 1.5], [u1, -0.1, top - 0.5], [u0, -0.1, top - 0.5]])} fill="#e2e7f2" opacity={0.6} />
      <path d={poly(P, [[u0, -0.1, top - mat + 1], [u1, -0.1, top - mat + 1], [u1, -0.1, top - mat + 3], [u0, -0.1, top - mat + 3]])} fill="#59617c" opacity={0.6} />
      {/* sheet wrinkles radiating from where he sits */}
      {[-40, -20, 12, 30].map((u, i) => {
        const a = P(dent[0] + u * 0.2, dent[1] + 8, top), b = P(dent[0] + u, dent[1] + 40 + i * 6, top);
        return <path key={`w${i}`} d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 + 6} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`} fill="none" stroke={sheetSh} strokeWidth={2} opacity={0.5} />;
      })}
      {/* pillows against the headboard, a Dhaka-weave cushion leaning on them */}
      {sprite(P, [-36, 186, top], 0.25, <Pillow id={g("p1")} dent={0.4} />, "p1")}
      {sprite(P, [18, 188, top], 0.25, <Pillow id={g("p2")} dent={0.7} />, "p2", "rotate(3)")}
      {sprite(P, [-8, 172, top], 0.2, <DhakaCushion id={g("dk")} />, "dk", "rotate(-6)")}
      {/* duvet */}
      <path d={dPath} fill={`url(#${g("duvet")})`} />
      {duvet.pts.slice(2, -2).map(([x, y], i) => (i % 3 === 1 ? <path key={`df${i}`} d={`M ${x} ${y + 10} q ${10} ${22} ${-2} ${44}`} fill="none" stroke="#5a2c21" strokeWidth={2.2} opacity={0.4} /> : null))}
      <path d={duvet.pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${(y + 3).toFixed(1)}`).join(" ")} fill="none" stroke="#d48a6e" strokeWidth={2} opacity={0.35} />
      {/* where he sits: the mattress gives under him */}
      <ellipse cx={dx} cy={dy + 4 * dk} rx={34 * dk} ry={7 * dk} fill={`url(#${g("dent")})`} />
      {/* a phone charger trailing off the bed */}
      {(() => {
        const a = P(u1 - 6, 30, top), b = P(u1 + 1, 24, top - 6), c = P(u1 + 3, 20, top - 30);
        return <path d={`M ${a[0]} ${a[1]} Q ${b[0]} ${b[1]} ${c[0]} ${c[1]}`} fill="none" stroke="#e8e8ea" strokeWidth={1.6} opacity={0.55} />;
      })()}
    </g>
  );
};

// A cushion covered in Dhaka weave (red ground, black/white geometric bands), origin at its base.
const DhakaCushion: React.FC<{ id: string }> = ({ id }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <clipPath id={g("c")}>
          <path d="M -60 -4 C -64 -40 -62 -84 -56 -116 C -20 -122 20 -122 56 -116 C 62 -84 64 -40 60 -4 C 20 2 -20 2 -60 -4 Z" />
        </clipPath>
        <radialGradient id={g("sh")} cx={0.45} cy={0.4} r={0.7}>
          <stop offset="0.5" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={64} ry={8} fill="#000" opacity={0.3} />
      <g clipPath={`url(#${g("c")})`}>
        <rect x={-70} y={-130} width={140} height={140} fill="#a3262a" />
        {[-104, -72, -40, -8].map((y, r) => (
          <g key={y}>
            <rect x={-70} y={y} width={140} height={6} fill="#1b1416" />
            {Array.from({ length: 8 }).map((_, i) => {
              const x = -70 + i * 20 + (r % 2) * 10;
              return <path key={i} d={`M ${x} ${y + 18} l 8 -9 l 8 9 l -8 9 Z`} fill={i % 2 ? "#f1e6d2" : "#1b1416"} opacity={0.9} />;
            })}
          </g>
        ))}
        <rect x={-70} y={-130} width={140} height={140} fill={`url(#${g("sh")})`} />
      </g>
      <path d="M -60 -4 C -64 -40 -62 -84 -56 -116 C -20 -122 20 -122 56 -116" fill="none" stroke="#e0a090" strokeWidth={1.6} opacity={0.35} />
    </g>
  );
};

// a rug in front of the bed, under his feet
export const Rug: React.FC<{ P: Proj; near: number }> = ({ P, near }) => {
  const n = Math.max(-95, near);
  if (n > -12) return null;
  return (
    <g>
      <path d={poly(P, [[-62, n, 0.3], [44, n, 0.3], [44, -8, 0.3], [-62, -8, 0.3]])} fill="#2f3a5a" />
      <path d={poly(P, [[-58, Math.max(-91, n), 0.4], [40, Math.max(-91, n), 0.4], [40, -12, 0.4], [-58, -12, 0.4]])} fill="none" stroke={C.goldDeep} strokeWidth={2} opacity={0.6} />
    </g>
  );
};
