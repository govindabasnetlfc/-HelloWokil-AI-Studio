import React from "react";
import { C, rand } from "./theme";
import { KtmView, mixC } from "./CharKtm";

// A small 3D office (centimetres) projected through a virtual camera, so the same room can be drawn
// from a floor-level angle (sleeping under the desk) and a desk-level angle (working) and stay
// consistent. u: left/right, v: depth from the desk's front edge (away from camera), h: height.

export type Cam = { F: number; h: number; d: number; pitch: number; cx: number; cy: number; u?: number };
export type Proj = (u: number, v: number, h: number) => [number, number, number];

export const projector = (cam: Cam): Proj => {
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  return (u, v, h) => {
    const dy = v + cam.d, dz = h - cam.h, dx = u - (cam.u ?? 0);
    const fwd = dy * cp - dz * sp;
    const up = dy * sp + dz * cp;
    return [cam.cx + (cam.F * dx) / fwd, cam.cy - (cam.F * up) / fwd, cam.F / fwd];
  };
};
export const poly = (P: Proj, pts: [number, number, number][]) =>
  pts.map((p, i) => {
    const [x, y] = P(p[0], p[1], p[2]);
    return `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ") + " Z";

export const DESK = { u0: -82, u1: 82, v0: 0, v1: 76, top: 73, th: 3.2 };
export const WALL_V = 250;
export const WIN = { u0: -150, u1: 150, h0: 92, h1: 248 };

// ---------- back wall, window with the Kathmandu view, ceiling, floor ----------
export const Room: React.FC<{ P: Proj; dawn: number; f: number; id: string; viewShift: [number, number]; near: number; grade?: string }> = ({ P, dawn, f, id, viewShift, near, grade }) => {
  const gf = grade ? `url(#${grade})` : undefined;
  const g = (n: string) => `${id}-${n}`;
  const W = WALL_V;
  const [wx0, wy0] = P(WIN.u0, W, WIN.h1);
  const [wx1, wy1] = P(WIN.u1, W, WIN.h0);
  const wallCol = mixC("#3b465f", "#6e6170", dawn);
  const winPoly = poly(P, [[WIN.u0, W, WIN.h0], [WIN.u1, W, WIN.h0], [WIN.u1, W, WIN.h1], [WIN.u0, W, WIN.h1]]);
  // floor planks
  const planks: React.ReactNode[] = [];
  for (let u = -420; u <= 420; u += 19) {
    const a = P(u, near, 0), b = P(u, W, 0);
    planks.push(<line key={`p${u}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#2a2420" strokeWidth={1.4} opacity={0.5} />);
    for (let k = 0; k < 6; k++) {
      const v = -250 + ((k * 97 + rand(u) * 90) % 500);
      if (v > W || v < near) continue;
      const c0 = P(u, v, 0), c1 = P(u + 19, v, 0);
      planks.push(<line key={`j${u}-${k}`} x1={c0[0]} y1={c0[1]} x2={c1[0]} y2={c1[1]} stroke="#2a2420" strokeWidth={1.2} opacity={0.45} />);
    }
  }
  return (
    <g>
      <defs>
        <linearGradient id={g("wall")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={mixC("#2c3549", "#5b5262", dawn)} />
          <stop offset="1" stopColor={wallCol} />
        </linearGradient>
        <linearGradient id={g("floor")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#8a6e58" />
          <stop offset="1" stopColor="#6e5646" />
        </linearGradient>
        <linearGradient id={g("ceil")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#11172a" />
          <stop offset="1" stopColor={mixC("#2a3248", "#4a4452", dawn)} />
        </linearGradient>
        <clipPath id={g("win")}>
          <path d={winPoly} />
        </clipPath>
        <filter id={g("blur")} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={2.2} />
        </filter>
        <linearGradient id={g("blind")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#cfc4b0" />
          <stop offset="1" stopColor="#b3a68f" />
        </linearGradient>
      </defs>
      <g filter={gf}>
      {/* ceiling + wall */}
      <path d={poly(P, [[-600, near, 285], [600, near, 285], [600, W, 285], [-600, W, 285]])} fill={`url(#${g("ceil")})`} />
      <path d={poly(P, [[-420, W, 0], [420, W, 0], [420, W, 285], [-420, W, 285]])} fill={`url(#${g("wall")})`} />
      {/* ceiling light panel (off) and an AC unit above the window */}
      <path d={poly(P, [[-45, 60, 284], [45, 60, 284], [45, 120, 284], [-45, 120, 284]])} fill="#3a4257" stroke="#4b5470" strokeWidth={2} />
      <path d={poly(P, [[60, W - 1, 262], [150, W - 1, 262], [150, W - 1, 280], [60, W - 1, 280]])} fill="#dcdfe4" opacity={0.85} />
      <path d={poly(P, [[64, W - 2, 264], [146, W - 2, 264], [146, W - 2, 267], [64, W - 2, 267]])} fill="#8f96a3" opacity={0.8} />
      </g>
      {/* the view */}
      <g clipPath={`url(#${g("win")})`}>
        <rect x={wx0 - 50} y={wy0 - 50} width={wx1 - wx0 + 100} height={wy1 - wy0 + 100} fill="#203057" />
        <g filter={`url(#${g("blur")})`} transform={`translate(${wx0 + viewShift[0]} ${wy0 - 30 + viewShift[1]}) scale(${(wx1 - wx0) / 1200})`}>
          <g transform="translate(-100 -150)">
            <KtmView dawn={dawn} f={f} id={g("ktm")} />
          </g>
        </g>
        {/* glass reflection */}
        <path d={`M ${wx0} ${wy0} L ${wx0 + (wx1 - wx0) * 0.35} ${wy0} L ${wx0 + (wx1 - wx0) * 0.15} ${wy1} L ${wx0 - 40} ${wy1} Z`} fill="#ffffff" opacity={0.05} />
      </g>
      <g filter={gf}>
      {/* roller blind pulled part of the way down */}
      <path d={poly(P, [[WIN.u0 + 4, W - 3, WIN.h1 - 2], [WIN.u1 - 4, W - 3, WIN.h1 - 2], [WIN.u1 - 4, W - 3, 230], [WIN.u0 + 4, W - 3, 230]])} fill={`url(#${g("blind")})`} opacity={0.92} />
      <path d={poly(P, [[WIN.u0 + 4, W - 4, 232], [WIN.u1 - 4, W - 4, 232], [WIN.u1 - 4, W - 4, 229], [WIN.u0 + 4, W - 4, 229]])} fill="#8f826d" />
      {/* frame: outer, sliding sashes, transom */}
      {(
        [
          [WIN.u0 - 6, WIN.u0, WIN.h0 - 6, WIN.h1 + 6],
          [WIN.u1, WIN.u1 + 6, WIN.h0 - 6, WIN.h1 + 6],
          [WIN.u0 - 6, WIN.u1 + 6, WIN.h1, WIN.h1 + 6],
          [WIN.u0 - 6, WIN.u1 + 6, WIN.h0 - 6, WIN.h0],
          [-3, 3, WIN.h0, WIN.h1],
          [WIN.u0, WIN.u1, 196, 200],
        ] as [number, number, number, number][]
      ).map(([a, b, c, d], i) => (
        <path key={i} d={poly(P, [[a, W - 2, c], [b, W - 2, c], [b, W - 2, d], [a, W - 2, d]])} fill="#1e2535" />
      ))}
      {/* sill */}
      <path d={poly(P, [[WIN.u0 - 14, W - 14, WIN.h0 - 6], [WIN.u1 + 14, W - 14, WIN.h0 - 6], [WIN.u1 + 14, W, WIN.h0 - 6], [WIN.u0 - 14, W, WIN.h0 - 6]])} fill="#d6d2c8" />
      <path d={poly(P, [[WIN.u0 - 14, W - 14, WIN.h0 - 10], [WIN.u1 + 14, W - 14, WIN.h0 - 10], [WIN.u1 + 14, W - 14, WIN.h0 - 6], [WIN.u0 - 14, W - 14, WIN.h0 - 6]])} fill="#a9a497" />
      {/* a potted plant on the sill */}
      <PlantOnSill P={P} f={f} />
      {/* skirting + floor */}
      <path d={poly(P, [[-420, W, 0], [420, W, 0], [420, W, 9], [-420, W, 9]])} fill="#2b3242" />
      <path d={poly(P, [[-420, near, 0], [420, near, 0], [420, W, 0], [-420, W, 0]])} fill={`url(#${g("floor")})`} />
      {planks}
      </g>
    </g>
  );
};

const PlantOnSill: React.FC<{ P: Proj; f: number }> = ({ P, f }) => {
  const [x, y, k] = P(-112, WALL_V - 7, WIN.h0 - 6);
  const s = k * 0.55;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -16 0 L -19 -26 L 19 -26 L 16 0 Z" fill="#b5653f" />
      <rect x={-21} y={-30} width={42} height={6} rx={2} fill="#c8774f" />
      {[-60, -35, -10, 15, 40, 62].map((a, i) => {
        const sw = Math.sin(f / 25 + i) * 2;
        return (
          <path
            key={i}
            d={`M 0 -28 Q ${Math.sin(((a + sw) * Math.PI) / 180) * 24} ${-60} ${Math.sin(((a + sw) * Math.PI) / 180) * 40} ${-70 - (i % 2) * 14}`}
            fill="none"
            stroke={i % 2 ? C.leaf : C.leafDark}
            strokeWidth={7}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

// ---------- the desk ----------
export const Desk: React.FC<{ P: Proj; id: string; shake: number; part: "back" | "top" | "front"; below?: boolean }> = ({ P, id, shake, part, below = false }) => {
  const g = (n: string) => `${id}-${n}`;
  const D = DESK;
  const dh = shake;
  const leg = (u: number, v: number) => (
    <g key={`${u}-${v}`}>
      <path d={poly(P, [[u - 2.5, v, 0], [u + 2.5, v, 0], [u + 2.5, v, D.top - D.th + dh], [u - 2.5, v, D.top - D.th + dh]])} fill={`url(#${g("leg")})`} />
      <path d={poly(P, [[u - 4, v - 2, 0], [u + 4, v - 2, 0], [u + 4, v + 2, 0], [u - 4, v + 2, 0]])} fill="#1a1d24" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g("leg")} x1={0} x2={1}>
          <stop offset="0" stopColor="#3c4250" />
          <stop offset="0.5" stopColor="#8a92a3" />
          <stop offset="1" stopColor="#4a5160" />
        </linearGradient>
        <linearGradient id={g("top")} x1={0} x2={0.3} y1={0} y2={1}>
          <stop offset="0" stopColor="#b48a62" />
          <stop offset="1" stopColor="#d2a87c" />
        </linearGradient>
        <linearGradient id={g("under")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#3a3029" />
          <stop offset="1" stopColor="#5a4636" />
        </linearGradient>
      </defs>
      {part === "back" && (
        <g>
          {leg(D.u0 + 5, D.v1 - 5)}
          {leg(D.u1 - 5, D.v1 - 5)}
          {/* modesty bar between the back legs */}
          <path d={poly(P, [[D.u0 + 5, D.v1 - 5, 50 + dh], [D.u1 - 5, D.v1 - 5, 50 + dh], [D.u1 - 5, D.v1 - 5, 54 + dh], [D.u0 + 5, D.v1 - 5, 54 + dh]])} fill="#5b6272" />
          {/* a power strip and its cable on the floor */}
          <path d={poly(P, [[30, 66, 0], [58, 66, 0], [58, 72, 0], [30, 72, 0]])} fill="#e6e6e2" />
          <path d={(() => { const a = P(44, 70, 1), b = P(60, 80, 30), c = P(52, 74, 60); return `M ${a[0]} ${a[1]} Q ${b[0]} ${b[1]} ${c[0]} ${c[1]}`; })()} fill="none" stroke="#15171c" strokeWidth={3} />
        </g>
      )}
      {part === "top" && (
        <g>
          {below ? (
            <path d={poly(P, [[D.u0, D.v0, D.top - D.th + dh], [D.u1, D.v0, D.top - D.th + dh], [D.u1, D.v1, D.top - D.th + dh], [D.u0, D.v1, D.top - D.th + dh]])} fill={`url(#${g("under")})`} />
          ) : (
            <path d={poly(P, [[D.u0, D.v0, D.top + dh], [D.u1, D.v0, D.top + dh], [D.u1, D.v1, D.top + dh], [D.u0, D.v1, D.top + dh]])} fill={`url(#${g("top")})`} />
          )}
          <path d={poly(P, [[D.u0, D.v0, D.top - D.th + dh], [D.u1, D.v0, D.top - D.th + dh], [D.u1, D.v0, D.top + dh], [D.u0, D.v0, D.top + dh]])} fill="#8a6446" />
          <path d={poly(P, [[D.u0, D.v0, D.top - 0.6 + dh], [D.u1, D.v0, D.top - 0.6 + dh], [D.u1, D.v0, D.top + dh], [D.u0, D.v0, D.top + dh]])} fill="#e2bd93" />
        </g>
      )}
      {part === "front" && (
        <g>
          {leg(D.u0 + 5, D.v0 + 5)}
          {leg(D.u1 - 5, D.v0 + 5)}
        </g>
      )}
    </g>
  );
};

// ---------- laptop on the desk (u, v = centre of the base; rot = yaw in degrees) ----------
export const Laptop: React.FC<{ P: Proj; u: number; v: number; rot: number; dh: number; screen: number; id: string; f: number; part: "base" | "lid" }> = ({ P, u, v, rot, dh, screen, id, f, part }) => {
  const g = (n: string) => `${id}-${n}`;
  const a = (rot * Math.PI) / 180;
  const ca = Math.cos(a), sa = Math.sin(a);
  // local x: along the hinge, local y: toward the user; hinge at y = -11
  const L = (x: number, y: number, h: number): [number, number, number] => [u + x * ca - y * sa, v - (x * sa + y * ca), DESK.top + dh + h];
  const lidTilt = (105 * Math.PI) / 180;
  const lid = (x: number, t: number): [number, number, number] => {
    const yy = -11 - Math.cos(Math.PI - lidTilt) * 21 * t;
    return L(x, yy, 1.6 + Math.sin(lidTilt) * 21 * t);
  };
  if (part === "base") {
    return (
      <g>
        <defs>
          <linearGradient id={g("al")} x1={0} x2={1}>
            <stop offset="0" stopColor="#8d95a5" />
            <stop offset="1" stopColor="#c3c9d4" />
          </linearGradient>
        </defs>
        <path d={poly(P, [L(-16, -11, 0), L(16, -11, 0), L(16, 11, 0), L(-16, 11, 0)])} fill="#000" opacity={0.25} transform="translate(3 4)" />
        <path d={poly(P, [L(-16, -11, 1.6), L(16, -11, 1.6), L(16, 11, 1.6), L(-16, 11, 1.6)])} fill={`url(#${g("al")})`} />
        <path d={poly(P, [L(-16, 11, 0), L(16, 11, 0), L(16, 11, 1.6), L(-16, 11, 1.6)])} fill="#6c7383" />
        <path d={poly(P, [L(-14, -9.5, 1.7), L(14, -9.5, 1.7), L(14, 1.5, 1.7), L(-14, 1.5, 1.7)])} fill="#262b36" />
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 12 }).map((__, k) => {
            const x0 = -13.4 + k * 2.3, y0 = -9 + r * 2.15;
            const lit = (Math.floor(f / 2) * 7 + r * 13 + k * 5) % 37 === 0;
            return <path key={`${r}-${k}`} d={poly(P, [L(x0, y0, 1.8), L(x0 + 1.9, y0, 1.8), L(x0 + 1.9, y0 + 1.75, 1.8), L(x0, y0 + 1.75, 1.8)])} fill={lit ? "#5b6478" : "#3a404d"} />;
          }),
        )}
        <path d={poly(P, [L(-5, 4, 1.7), L(5, 4, 1.7), L(5, 9, 1.7), L(-5, 9, 1.7)])} fill="#9aa2b2" />
      </g>
    );
  }
  const quad = (x0: number, x1: number, t0: number, t1: number) => poly(P, [lid(x0, t0), lid(x1, t0), lid(x1, t1), lid(x0, t1)]);
  const pts = [lid(-16, 0), lid(16, 0), lid(16, 1)].map((q) => P(q[0], q[1], q[2]));
  const area = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[0][0]);
  const faceUser = area < 0; // we can see the screen side
  return (
    <g>
      <path d={quad(-16, 16, 0, 1)} fill={faceUser ? "#14181f" : "#a3abba"} />
      {faceUser ? (
        <g opacity={0.35 + 0.65 * screen}>
          <path d={quad(-15, 15, 0.06, 0.95)} fill="#eef3fa" />
          <path d={quad(-15, 15, 0.84, 0.95)} fill={C.ink700} />
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <path key={r} d={quad(-13.5, -13.5 + 9 + ((r * 7) % 11), 0.72 - r * 0.1, 0.77 - r * 0.1)} fill={r === 2 ? C.gold : "#b9c6da"} />
          ))}
          <path d={quad(3, 13.5, 0.2, 0.7)} fill="#dfe7f2" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={quad(4.5 + k * 2.4, 6 + k * 2.4, 0.24, 0.3 + ((k * 5 + 3) % 7) * 0.05)} fill={k === 3 ? C.gold : C.ink600} />
          ))}
        </g>
      ) : (
        <path d={quad(-3, 3, 0.45, 0.55)} fill="#c3c9d4" opacity={0.6} />
      )}
      <path d={quad(-16, 16, 0.97, 1)} fill={faceUser ? "#2a2f3a" : "#c7cdd8"} />
    </g>
  );
};

// ---------- desk lamp (architect lamp) on the desk at (u, v) ----------
export const Lamp: React.FC<{ P: Proj; u: number; v: number; dh: number; sway: number }> = ({ P, u, v, dh, sway }) => {
  const b = P(u, v, DESK.top + dh);
  const k = b[2];
  return (
    <g transform={`translate(${b[0]} ${b[1]}) scale(${k * 0.9})`}>
      <ellipse cx={0} cy={0} rx={16} ry={4} fill="#1b1e25" />
      <g transform={`rotate(${-8 + sway})`}>
        <path d="M 0 -2 L -6 -44" stroke="#2a2f3a" strokeWidth={2.6} strokeLinecap="round" />
        <circle cx={-6} cy={-44} r={2.4} fill="#3b4150" />
        <g transform={`translate(-6 -44) rotate(${50 + sway * 1.5})`}>
          <path d="M 0 0 L 0 -38" stroke="#2a2f3a" strokeWidth={2.6} strokeLinecap="round" />
          <g transform={`translate(0 -38) rotate(${-150 - sway})`}>
            <path d="M -2 -4 L 14 -10 L 20 6 L 4 8 Z" fill="#1f2430" />
            <path d="M 14 -10 L 26 -14 L 30 12 L 20 6 Z" fill="#2c3240" />
            <ellipse cx={26} cy={0} rx={4} ry={13} transform="rotate(-14 26 0)" fill="#ffe3a8" />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------- office chair (mesh back), seat centre at (u, v), turned by rot ----------
export const Chair: React.FC<{ P: Proj; u: number; v: number; rot: number; part: "base" | "back" }> = ({ P, u, v, rot, part }) => {
  const a = (rot * Math.PI) / 180;
  const L = (x: number, y: number, h: number): [number, number, number] => [u + x * Math.cos(a) - y * Math.sin(a), v + x * Math.sin(a) + y * Math.cos(a), h];
  if (part === "base") {
    const c = P(u, v, 8);
    return (
      <g>
        {[0, 72, 144, 216, 288].map((d) => {
          const r = ((d + rot) * Math.PI) / 180;
          const e = P(u + Math.cos(r) * 32, v + Math.sin(r) * 32, 6);
          const w = P(u + Math.cos(r) * 32, v + Math.sin(r) * 32, 2.5);
          return (
            <g key={d}>
              <line x1={c[0]} y1={c[1]} x2={e[0]} y2={e[1]} stroke="#1c1f26" strokeWidth={7 * c[2] * 0.5} strokeLinecap="round" />
              <circle cx={w[0]} cy={w[1]} r={3 * w[2]} fill="#0f1116" />
            </g>
          );
        })}
        {(() => {
          const t = P(u, v, 44);
          return <line x1={c[0]} y1={c[1]} x2={t[0]} y2={t[1]} stroke="#9aa1ae" strokeWidth={4.5 * c[2] * 0.6} />;
        })()}
        <path d={poly(P, [L(-24, -22, 46), L(24, -22, 46), L(24, 22, 46), L(-24, 22, 46)])} fill="#20242e" />
        <path d={poly(P, [L(-24, -22, 46), L(24, -22, 46), L(24, -22, 52), L(-24, -22, 52)])} fill="#2c313d" />
      </g>
    );
  }
  return (
    <g>
      <path d={poly(P, [L(-22, 20, 56), L(22, 20, 56), L(24, 26, 112), L(-24, 26, 112)])} fill="#1b1f29" />
      <path d={poly(P, [L(-19, 20.5, 60), L(19, 20.5, 60), L(21, 25.5, 108), L(-21, 25.5, 108)])} fill="#2d3444" opacity={0.9} />
      {Array.from({ length: 9 }).map((_, i) => {
        const t = (i + 1) / 10;
        const p0 = P(...L(-19 - 2 * t, 20.5 + 5 * t, 60 + 48 * t));
        const p1 = P(...L(19 + 2 * t, 20.5 + 5 * t, 60 + 48 * t));
        return <line key={i} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke="#3c4559" strokeWidth={1} opacity={0.7} />;
      })}
    </g>
  );
};

// ---------- external keyboard (flat on the desk), centre (u, v) ----------
export const Keyboard: React.FC<{ P: Proj; u: number; v: number; f: number }> = ({ P, u, v, f }) => {
  const h = DESK.top;
  const q = (u0: number, u1: number, v0: number, v1: number, hh: number) => poly(P, [[u0, v0, hh], [u1, v0, hh], [u1, v1, hh], [u0, v1, hh]]);
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < 15; k++) {
      const u0 = u - 20.5 + k * 2.75 + (r % 2) * 0.6, v0 = v + 5.4 - r * 2.5;
      const lit = (Math.floor(f / 2) * 5 + r * 17 + k * 7) % 29 === 0;
      keys.push(<path key={`${r}-${k}`} d={q(u0, u0 + 2.3, v0 - 2.1, v0, h + 1.9)} fill={lit ? "#c9ced8" : "#e9ecf1"} />);
    }
  }
  return (
    <g>
      <path d={q(u - 22, u + 22, v - 7, v + 7, h)} fill="#000" opacity={0.25} transform="translate(2 4)" />
      <path d={q(u - 22, u + 22, v - 7, v + 7, h + 1.4)} fill="#b9bfca" />
      <path d={poly(P, [[u - 22, v - 7, h], [u + 22, v - 7, h], [u + 22, v - 7, h + 1.4], [u - 22, v - 7, h + 1.4]])} fill="#8d94a2" />
      {keys}
    </g>
  );
};
