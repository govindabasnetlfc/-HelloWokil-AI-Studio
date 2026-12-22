import React from "react";
import { SKIN } from "./HeroFace";

// The hoodie sleeve as ONE bent tube (shoulder → rounded elbow → wrist) instead of two capsules, plus
// two purpose-drawn hands: a real phone grip (fingers wrapped round the far edge, thumb round the near
// one) and an open palm whose fingers trail the movement. All coordinates are torso-local.
type P = [number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const dirOf = (deg: number): P => [-Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];

// Centreline with a rounded elbow, evenly sampled.
const line = (S: P, E: P, W: P): P[] => {
  const d1 = Math.hypot(E[0] - S[0], E[1] - S[1]), d2 = Math.hypot(W[0] - E[0], W[1] - E[1]);
  const r1 = Math.min(58, d1 * 0.55), r2 = Math.min(58, d2 * 0.55);
  const A: P = [E[0] + ((S[0] - E[0]) * r1) / d1, E[1] + ((S[1] - E[1]) * r1) / d1];
  const B: P = [E[0] + ((W[0] - E[0]) * r2) / d2, E[1] + ((W[1] - E[1]) * r2) / d2];
  const raw: P[] = [];
  for (let i = 0; i < 8; i++) raw.push([mix(S[0], A[0], i / 8), mix(S[1], A[1], i / 8)]);
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t;
    raw.push([a * A[0] + b * E[0] + c * B[0], a * A[1] + b * E[1] + c * B[1]]);
  }
  for (let i = 1; i <= 8; i++) raw.push([mix(B[0], W[0], i / 8), mix(B[1], W[1], i / 8)]);
  return raw;
};
const cum = (p: P[]) => {
  const l = [0];
  for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return l.map((v) => v / l[l.length - 1]);
};
const normals = (p: P[]): P[] =>
  p.map((_, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
const poly = (pts: P[]) => `M ${pts.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join(" L ")} Z`;

export type Cloth = { lit?: string; base: string; hi: string; sh: string; dp: string; rib: string };
export const Sleeve: React.FC<{ id: string; S: P; E: P; W: P; light: number; c: Cloth; slide?: number; neck?: P; lift?: number }> = ({ id, S, E, W, light, c, slide = 0, neck, lift = 0 }) => {
  const fa = Math.atan2(W[1] - E[1], W[0] - E[0]);
  const F: P = [Math.cos(fa), Math.sin(fa)]; // forearm direction
  const cuff: P = [W[0] - F[0] * slide, W[1] - F[1] * slide];
  const p = line(S, E, cuff), t = cum(p), n = normals(p);
  // sharper bends make the elbow a little fuller on the outside
  const ua = Math.atan2(E[1] - S[1], E[0] - S[0]);
  let turn = fa - ua;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  const inner = turn > 0 ? 1 : -1; // +n side is the inside of the bend when it turns that way
  const bendK = Math.min(1, Math.abs(turn) / 2);
  const width = (u: number) => {
    const body = u < 0.5 ? mix(21.5, 19.5, u / 0.5) : u < 0.86 ? mix(19.5, 18, (u - 0.5) / 0.36) : mix(18, 15, (u - 0.86) / 0.14);
    return body;
  };
  const bulge = (u: number) => Math.exp(-(((u - 0.52) / 0.12) ** 2)) * 4.5 * bendK;
  const edge = (side: 1 | -1, k = 1): P[] => p.map((q, i) => { const w = (width(t[i]) + (side === inner ? 0 : bulge(t[i]))) * k * side; return [q[0] + n[i][0] * w, q[1] + n[i][1] * w]; });
  const cap: P[] = Array.from({ length: 9 }).map((_, i) => { const a = Math.atan2(-n[0][1], -n[0][0]) - ((i + 1) / 10) * Math.PI; const w = width(0); return [S[0] + Math.cos(a) * w, S[1] + Math.sin(a) * w]; });
  const L = edge(1), R = edge(-1);
  const tube = poly([...L, ...R.slice().reverse(), ...cap]);
  const lx = light > 0 ? 1 : -1;
  const back: P = [p[0][0] - p[1][0], p[0][1] - p[1][1]], bl = Math.hypot(back[0], back[1]) || 1; // run the light past the shoulder end
  const shifted = (dx: number, dy: number, k: number) => {
    const a = edge(1, k), b = edge(-1, k), ex = (q: P): P => [q[0] + (back[0] / bl) * 40, q[1] + (back[1] / bl) * 40];
    return poly([ex(a[0]), ...a, ...b.reverse(), ex(edge(-1, k)[0])].map((q): P => [q[0] + dx, q[1] + dy]));
  };
  const fade = Math.min(1, lift * 3), near = S[0] * lx > 0 ? c.lit ?? c.hi : c.base; // torso colour beside this shoulder
  // an across-the-sleeve crease at u, from the chosen edge, sagging along the arm
  const crease = (u: number, side: 1 | -1, from: number, to: number, sag: number) => {
    let i = t.findIndex((v) => v >= u);
    if (i < 1) i = 1;
    const w = width(u), q = p[i], m = n[i], d: P = [m[1], -m[0]];
    const at = (k: number, s: number) => `${(q[0] + m[0] * w * k * side + d[0] * s).toFixed(1)} ${(q[1] + m[1] * w * k * side + d[1] * s).toFixed(1)}`;
    return `M ${at(from, 0)} Q ${at((from + to) / 2, sag)} ${at(to, sag * 0.4)}`;
  };
  const last = p.length - 1;
  const m = n[last];
  const cu = (k: number, s: number) => `${(cuff[0] + m[0] * k + F[0] * s).toFixed(2)} ${(cuff[1] + m[1] * k + F[1] * s).toFixed(2)}`;
  const elbowIn: P = [p[16][0] + n[16][0] * width(0.5) * inner, p[16][1] + n[16][1] * width(0.5) * inner];
  const toOut: P = [-n[16][0] * inner, -n[16][1] * inner];
  const along: P = [n[16][1], -n[16][0]];
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}><path d={tube} /></clipPath>
        <filter id={`${id}-b`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={5} /></filter>
        {fade > 0 && (
          <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-600} y={-800} width={1200} height={1200}>
            <linearGradient id={`${id}-mg`} gradientUnits="userSpaceOnUse" x1={S[0] + (back[0] / bl) * 20} y1={S[1] + (back[1] / bl) * 20} x2={S[0] - (back[0] / bl) * 62} y2={S[1] - (back[1] / bl) * 62}><stop offset="0.12" stopColor="#fff" stopOpacity={1 - fade} /><stop offset="1" stopColor="#fff" /></linearGradient>
            <rect x={-600} y={-800} width={1200} height={1200} fill={`url(#${id}-mg)`} />
          </mask>
        )}
        {fade > 0 && <linearGradient id={`${id}-pg`} gradientUnits="userSpaceOnUse" x1={0} y1={S[1] + 12} x2={0} y2={S[1] + 58}><stop offset="0" stopColor={near} /><stop offset="1" stopColor={near} stopOpacity={0} /></linearGradient>}
        <linearGradient id={`${id}-sk`} gradientUnits="userSpaceOnUse" x1={W[0] - m[0] * 13 * lx * Math.sign(m[0] || 1)} y1={W[1]} x2={W[0] + m[0] * 13 * lx * Math.sign(m[0] || 1)} y2={W[1]}><stop offset="0" stopColor={SKIN.shade} /><stop offset="0.6" stopColor={SKIN.base} /><stop offset="1" stopColor={SKIN.light} /></linearGradient>
      </defs>
      {/* the shoulder cloth rides up to the neck when the arm goes up */}
      {neck && lift > 0.05 && (() => { const up = L[5][1] < R[5][1] ? L : R; return <path d={`M ${neck[0]} ${neck[1]} Q ${mix(neck[0], up[1][0], 0.6)} ${mix(neck[1], up[1][1], 0.6) + 3} ${up[5][0]} ${up[5][1]} L ${(up === L ? R : L)[6][0]} ${(up === L ? R : L)[6][1]} Q ${S[0] + 3 * Math.sign(S[0])} ${S[1] + 24} ${S[0] - 2 * Math.sign(S[0])} ${S[1] + 58} L ${mix(neck[0], S[0], 0.5)} ${neck[1] + 40} Z`} fill={`url(#${id}-pg)`} />; })()}
      {fade > 0 && <path d={tube} fill={near} opacity={fade} />}
      {/* bare wrist between the cuff and the hand */}
      <path d={`M ${cu(12.5, -14)} L ${cu(12.8, slide + 3)} L ${cu(-12.8, slide + 3)} L ${cu(-12.5, -14)} Z`} fill={`url(#${id}-sk)`} />
      <g mask={fade > 0 ? `url(#${id}-m)` : undefined}>
      <path d={tube} fill={c.sh} />
      <g clipPath={`url(#${id}-c)`}>
        <path d={shifted(5 * lx, -4, 0.86)} fill={c.base} filter={`url(#${id}-b)`} />
        <path d={shifted(9 * lx, -7, 0.36)} fill={c.hi} filter={`url(#${id}-b)`} opacity={0.9} />
        {/* folds gather on the inside of the elbow and fan out; the outside is pulled smooth */}
        <g fill="none" stroke={c.dp} strokeLinecap="round">
          {bendK > 0.12 && [-1, 0, 1].map((k) => (
            <path key={k} strokeWidth={k ? 2 : 2.8} opacity={(k ? 0.4 : 0.5) * Math.min(1, bendK * 1.5)}
              d={`M ${elbowIn[0] + along[0] * k * 9} ${elbowIn[1] + along[1] * k * 9} Q ${elbowIn[0] + toOut[0] * 12 + along[0] * k * 13} ${elbowIn[1] + toOut[1] * 12 + along[1] * k * 13} ${elbowIn[0] + toOut[0] * (k ? 21 : 27) + along[0] * k * 21} ${elbowIn[1] + toOut[1] * (k ? 21 : 27) + along[1] * k * 21}`} />
          ))}
          <path d={crease(0.13, inner as 1 | -1, 0.95, -0.1, 9)} strokeWidth={2} opacity={0.4} />
          <path d={crease(0.27, -inner as 1 | -1, 0.95, 0.2, -7)} strokeWidth={1.8} opacity={0.3} />
          <path d={crease(0.72, -inner as 1 | -1, 0.95, 0, 8)} strokeWidth={2} opacity={0.38} />
          <path d={crease(0.82, inner as 1 | -1, 0.95, -0.2, -7)} strokeWidth={2} opacity={0.38} />
          <path d={crease(0.9, -inner as 1 | -1, 0.95, -0.4, 6)} strokeWidth={2.2} opacity={0.45} />
        </g>
      </g>
      </g>
      {/* ribbed cuff, the sleeve blousing over it */}
      <path d={`M ${cu(15.4, -15)} Q ${cu(17, -7)} ${cu(14.4, 2)} Q ${cu(0, 6.5)} ${cu(-14.4, 2)} Q ${cu(-17, -7)} ${cu(-15.4, -15)} Q ${cu(0, -10)} ${cu(15.4, -15)} Z`} fill={c.rib} />
      {[-11, -7, -3, 1, 5, 9].map((k) => <path key={k} d={`M ${cu(k + 1, -11)} L ${cu(k + 0.6, 3)}`} stroke={c.dp} strokeWidth={1.3} opacity={0.5} />)}
    </g>
  );
};

// ---------- hands (screen-oriented: fingers up is −y) ----------
const Finger: React.FC<{ a: P; b: P; c: P; w: number; lx: number; pale?: boolean; crease?: boolean }> = ({ a, b, c, w, lx, pale, crease }) => {
  const d = `M ${a[0]} ${a[1]} Q ${b[0]} ${b[1]} ${c[0]} ${c[1]}`;
  const q = (t: number): P => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]];
  const mark = (t: number) => { const p = q(t), p2 = q(t + 0.04), l = Math.hypot(p2[0] - p[0], p2[1] - p[1]) || 1, nx = -(p2[1] - p[1]) / l, ny = (p2[0] - p[0]) / l; return `M ${p[0] + nx * w * 0.36} ${p[1] + ny * w * 0.36} L ${p[0] - nx * w * 0.36} ${p[1] - ny * w * 0.36}`; };
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={SKIN.deep} strokeWidth={w + 1.8} opacity={0.55} />
      <path d={d} stroke={pale ? "#d3a07d" : SKIN.base} strokeWidth={w} />
      <path d={d} stroke={pale ? "#e6bd9e" : SKIN.light} strokeWidth={w * 0.36} opacity={0.75} transform={`translate(${1.5 * lx} -1.3)`} />
      {crease && <path d={`${mark(0.4)} ${mark(0.7)}`} stroke={SKIN.deep} strokeWidth={1} opacity={0.4} />}
    </g>
  );
};

// His hand from behind, holding the phone up: the palm sits behind the lower corner, four fingers run
// diagonally across the back and hook over the far edge, the thumb goes round to the screen.
export const PhoneGrip: React.FC<{ id: string; light?: number; glow?: number; flex?: number; tap?: number; tilt?: number }> = ({ id, light = 1, glow = 1, flex = 0, tap = 0, tilt = -5 }) => {
  const lx = light > 0 ? 1 : -1;
  const F: [P, P, P, number][] = [
    [[1, 45], [-13, 35 - flex], [-27.5, 34 - flex], 8.8],
    [[6, 33], [-12, 18 - flex], [-29.5, 17 - flex * 0.6], 10],
    [[12, 21], [-8, 1 - flex], [-30, -1], 10.6],
    [[19, 11], [0, -14 - flex - tap * 2], [-28.5 + tap * 5, -21 - tap * 6], 10.2],
  ];
  return (
    <g transform="rotate(180) translate(-24 -84)">
      <defs>
        <linearGradient id={`${id}-pb`} x1={0} x2={1} y1={1} y2={0}><stop offset="0" stopColor="#151b2d" /><stop offset="0.55" stopColor="#27304a" /><stop offset="1" stopColor="#46536f" /></linearGradient>
        <linearGradient id={`${id}-pm`} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0}><stop offset="0" stopColor={SKIN.shade} /><stop offset="0.5" stopColor={SKIN.base} /><stop offset="1" stopColor={SKIN.light} /></linearGradient>
      </defs>
      {/* thumb, on the screen side: only its outside shows past the edge */}
      <Finger a={[33, 52]} b={[42, 24]} c={[27, 2 + tap * 7]} w={12.6} lx={lx} />
      <g transform={`rotate(${tilt})`}>
        {glow > 0 && <rect x={-33} y={-59} width={66} height={118} rx={17} fill="#8fc0ff" opacity={0.2 * glow} />}
        <rect x={-26} y={-52} width={52} height={104} rx={10} fill={`url(#${id}-pb)`} stroke="#8a97b6" strokeWidth={1.5} />
        <path d="M 14 -51 L -25 4 V -30 Q -25 -51 -12 -51 Z" fill="#fff" opacity={0.07} />
        <rect x={-21} y={-47} width={20} height={22} rx={6} fill="#0e1322" stroke="#6b789a" strokeWidth={0.9} />
        {([[-15.6, -41], [-7, -41], [-11.3, -31.5]] as P[]).map(([x, y]) => <circle key={x} cx={x} cy={y} r={3.3} fill="#05070d" stroke="#8b99b9" strokeWidth={0.9} />)}
      </g>
      {/* soft contact shadow of the fingers on the phone */}
      <g clipPath={undefined} opacity={0.35} fill="none" stroke="#02050d" strokeLinecap="round">{F.map(([a, b, c, w], i) => <path key={i} d={`M ${a[0]} ${a[1] + 4} Q ${b[0]} ${b[1] + 4} ${Math.max(-23, c[0])} ${c[1] + 4}`} strokeWidth={w} />)}</g>
      <path d="M 11 86 C 6 74 -5 60 -4 47 C -3 38 6 30 12 20 C 15 12 21 6 27 12 C 33 19 38 32 39 46 C 40 60 38 74 37 86 Z" fill={SKIN.deep} opacity={0.5} />
      {F.map(([a, b, c, w], i) => <Finger key={i} a={a} b={b} c={c} w={w} lx={lx} />)}
      <path d="M 11.5 86 C 7 74 -3.5 60 -2.6 48 C -2 39 7 31 12.6 21 C 15.5 13.5 21 8 26.4 13 C 32 20 37 32 38 46 C 39 60 37 74 36.5 86 Z" fill={`url(#${id}-pm)`} />
      {/* knuckles and tendons */}
      {([[1.5, 46], [7, 34.5], [13, 23.5], [20, 14.5]] as P[]).map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={4.4} ry={3.2} transform={`rotate(-48 ${x} ${y})`} fill={SKIN.light} opacity={0.55} />)}
      <path d="M 9 48 C 14 58 18 68 20 78 M 15 37 C 20 50 23 62 25 74 M 21 26 C 26 40 28 54 29 68" fill="none" stroke={SKIN.shade} strokeWidth={1.3} strokeLinecap="round" opacity={0.5} />
      <path d="M 33 24 C 37 34 38.5 46 37 58" fill="none" stroke={SKIN.light} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
    </g>
  );
};

// Open palm toward the camera. `lag` bends the fingers behind the motion, `splay` opens them, `curl`
// relaxes the tips. thumb = −1 puts the thumb on screen-left (his left hand, palm out).
export const OpenHand: React.FC<{ id: string; light?: number; splay?: number; curl?: number; lag?: number; thumb?: 1 | -1 }> = ({ id, light = 1, splay = 1, curl = 0.15, lag = 0, thumb = -1 }) => {
  const lx = (light > 0 ? 1 : -1) * -thumb;
  const K: [number, number, number, number, number][] = [ // knuckle x, y, length, width, base angle
    [-13.6, -42, 34, 10.2, -9], [-4.4, -45.5, 39, 10.8, -2], [5, -44, 36, 10.2, 5], [13.4, -39, 28, 9, 13],
  ];
  const tipOf = (x: number, y: number, a: number, l: number): P => [x + Math.sin((a * Math.PI) / 180) * l, y - Math.cos((a * Math.PI) / 180) * l];
  return (
    <g transform={`rotate(180) scale(${-thumb} 1)`}>
      <defs><linearGradient id={`${id}-op`} x1={0} x2={1}><stop offset="0" stopColor="#dcab8a" /><stop offset="1" stopColor="#c48f6c" /></linearGradient></defs>
      {K.map(([x, y, l, w, a], i) => {
        const an = a * (0.45 + 0.75 * splay) , len = l * (1 - 0.32 * curl * (1 + i * 0.12));
        const m = tipOf(x, y, an + lag * 0.35, len * 0.56), tip = tipOf(m[0], m[1], an + lag * (0.9 + i * 0.12) + curl * 8, len * 0.5);
        return <Finger key={i} a={[x, y + 7]} b={m} c={tip} w={w} lx={lx} pale crease />;
      })}
      <path d="M -13 3 C -16 -8 -21 -20 -19.4 -38 C -19 -46 -10 -47.5 -4 -50 C 4 -50 12 -47 17.6 -42 C 20.5 -33 18 -14 13 3 Z" fill={`url(#${id}-op)`} stroke={SKIN.deep} strokeOpacity={0.35} strokeWidth={1.1} />
      <Finger a={[-11, -13]} b={[-25 - 3 * splay, -23 + lag * 0.1]} c={[-29 - 6 * splay + lag * 0.12, -42 + 4 * splay]} w={12.4} lx={lx} pale />
      <path d="M -12 -4 C -17 -14 -16 -22 -9 -28 C -3 -20 -3 -10 -6 0 Z" fill="#e2b594" opacity={0.6} />
      <g fill="none" stroke="#9a6649" strokeWidth={1.2} strokeLinecap="round" opacity={0.55}><path d="M -8 -34 C -3 -26 -2 -14 -5 -3 M -15 -34 C -5 -33 6 -29 14 -22 M 16 -36 C 8 -40 0 -40 -8 -43" /></g>
    </g>
  );
};

// Hanging hand (seen from the thumb side): soft, uneven curl, thumb resting along the index finger.
// toward = +1: the palm faces screen-right. Fingers down is +y (the forearm direction).
export const RestHand: React.FC<{ id: string; light?: number; curl?: number; toward?: 1 | -1; lag?: number }> = ({ id, light = 1, curl = 0.4, toward = 1, lag = 0 }) => {
  const lx = (light > 0 ? 1 : -1) * toward;
  const K: [number, number, number, number][] = [[-8.5, 36, 25, 8.4], [-4, 39, 31, 9.4], [1.5, 40, 33, 10], [7, 38, 30, 9.8]]; // pinky … index
  return (
    <g transform={`scale(${toward} 1)`}>
      <defs><linearGradient id={`${id}-rs`} x1={lx > 0 ? 0 : 1} x2={lx > 0 ? 1 : 0}><stop offset="0" stopColor={SKIN.shade} /><stop offset="0.55" stopColor={SKIN.base} /><stop offset="1" stopColor={SKIN.light} /></linearGradient></defs>
      {K.map(([x, y, l, w], i) => {
        const c = curl * (1.25 - i * 0.14), a1 = 4 + 20 * c + lag * 0.4, a2 = a1 + 62 * c + lag * 0.6;
        const m: P = [x + Math.sin((a1 * Math.PI) / 180) * l * 0.6, y - 4 + Math.cos((a1 * Math.PI) / 180) * l * 0.6];
        const t: P = [m[0] + Math.sin((a2 * Math.PI) / 180) * l * 0.5, m[1] + Math.cos((a2 * Math.PI) / 180) * l * 0.5];
        return <Finger key={i} a={[x, y - 4]} b={m} c={t} w={w} lx={lx} crease />;
      })}
      <path d="M -12.5 -3 C -13 10 -16.5 24 -14 37 C -10 45 6 46 12.5 40 C 15.5 28 14 10 12.5 -3 Z" fill={`url(#${id}-rs)`} stroke={SKIN.deep} strokeOpacity={0.3} strokeWidth={1} />
      <path d="M -10 36 C -4 41 5 41 11 36" fill="none" stroke={SKIN.shade} strokeWidth={1.3} opacity={0.6} />
      <Finger a={[7, 12]} b={[17, 26]} c={[14 + 3 * curl + lag * 0.1, 45]} w={10.6} lx={lx} />
    </g>
  );
};
