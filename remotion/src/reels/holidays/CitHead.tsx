import React from "react";
import { SKIN, lerp, smooth, type Expr } from "../internet-4g/HeroFace";
import { C } from "../traffic-jam/theme";

// The 4G hero's 3D head, adapted for the holiday reel's people: hair colour, a close crop (under a
// topi, or as the base for long hair), a softer face, age lines, and an `over` slot that is drawn in
// the same head space (topi, moustache, plaits), so everything turns with the head.
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export type HairC = { hi: string; base: string; lo: string; strand: string; flow: string };
export const HAIR: HairC = { hi: "#433c47", base: C.hair, lo: "#121014", strand: "#6a6272", flow: "#4d4654" };
export type HeadSpace = { X: (x: number, z: number) => number; P: (x: number, y: number, z: number) => string; s: number; c: number; gid: (n: string) => string; my: number };

// ---------- head model ----------
type Sec = [number, number, number, number]; // y, half-width, half-depth, centre z
const HEAD: Sec[] = [
  [1.5, 9.5, 6, 27],
  [-4, 18, 12, 22],
  [-12, 26, 20, 15],
  [-23, 31.5, 28, 8],
  [-35, 33.8, 35, 3],
  [-49, 35, 40, 0],
  [-63, 35, 42, -2],
  [-77, 33.4, 42, -4],
  [-89, 27.5, 36, -6],
  [-98, 16, 24, -8],
];

const silX = (sec: Sec, s: number, c: number, g = 0) => {
  const [, a, b, z] = sec;
  const hw = Math.sqrt((a + g) ** 2 * c * c + (b + g) ** 2 * s * s);
  return [z * s - hw, z * s + hw];
};

const headOutline = (s: number, c: number, g = 0, top = -101.5) => {
  const right = HEAD.map((h): [number, number] => [silX(h, s, c, g)[1], h[0] + (h[0] > 0 ? g * 0.6 : 0)]);
  const left = HEAD.map((h): [number, number] => [silX(h, s, c, g)[0], h[0] + (h[0] > 0 ? g * 0.6 : 0)]).reverse();
  return smooth([...right, [-8 * s, top - g], ...left]);
};

export type HeadProps = {
  id: string;
  e: Expr;
  yaw?: number; // −1…1 (+ = face turns to screen-right)
  mess?: number; // morning hair 0…1
  stubble?: number;
  crease?: number; // pillow crease on the cheek
  light?: number; // −1 key light from screen-left, +1 from screen-right
  rim?: string; // rim-light colour
  rimAmt?: number;
  glow?: number; // phone light from below, 0…1
  glowColor?: string;
  hairLag?: number; // follow-through angle (deg) for the fringe
  f?: number; // frame, for the hair's idle motion
  neck?: boolean;
  buds?: boolean; // small white earbuds
  hideEar?: number; // −1 / 1: hide that ear (pressed into a pillow)
  hair?: HairC;
  crop?: boolean; // only the close-cut skull hair (a cap or long hair goes on top)
  brow?: number; // brow weight
  soft?: number; // 0…1: a woman's or a child's face (fuller lip colour, lashes, no stubble)
  kid?: number; // 0…1: bigger eyes, smaller nose and mouth, rounder face
  neckLen?: number; // how far the neck shows below the chin
  age?: number; // 0…1: forehead lines, crow's feet, deeper folds
  behind?: (h: HeadSpace) => React.ReactNode; // drawn behind the neck and face
  over?: (h: HeadSpace) => React.ReactNode; // drawn last, in head space
};

export const Head: React.FC<HeadProps> = ({
  id, e, yaw = 0, mess = 0, stubble = 0.35, crease = 0, light = 1, rim = "#ffd9a8", rimAmt = 1, glow = 0, glowColor = "#cfe3ff", hairLag = 0, f = 0, neck = true, hideEar = 0, buds = false, hair = HAIR, crop = false, brow = 1, soft = 0, kid = 0, neckLen = 46, age = 0, behind, over,
}) => {
  const th = yaw * 0.95;
  const s = Math.sin(th);
  const c = Math.cos(th);
  const X = (x: number, z: number) => x * c + z * s;
  const P = (x: number, y: number, z: number) => `${X(x, z).toFixed(2)} ${y.toFixed(2)}`;
  const fs = (x: number) => {
    const phi = 0.55 * Math.atan2(x, 30) + th;
    return Math.max(0.12, Math.cos(phi) / Math.cos(0.55 * Math.atan2(Math.abs(x), 30)));
  };
  const outline = headOutline(s, c);
  const hairBase = headOutline(s, c, 2.6, -101.5);
  const lit = light;
  const shadeSide = -lit;
  const gid = (n: string) => `${id}-${n}`;

  // eyes
  const eyeY = -49;
  const eyes = [
    { m: 1, x: X(-16.5, 27), sx: fs(-16.5), lid: e.lid * e.lidL, k: e.kL, b: e.bL, bx: X(-17, 31) },
    { m: -1, x: X(16.5, 27), sx: fs(16.5), lid: e.lid * e.lidR, k: e.kR, b: e.bR, bx: X(17, 31) },
  ];
  // mouth
  const mw = 12 * e.mw * (1 - 0.4 * e.mr);
  const my = -15.5;
  const mz = (x: number) => 34 - (x / 12) ** 2 * 6;
  const upY = -e.mo * 0.32 - 0.3;
  const loY = e.mo * 0.72 + 0.3;
  const mcL = e.mcL + (e.mo > 0 ? e.mo * 0.12 : 0);
  const mcR = e.mcR + (e.mo > 0 ? e.mo * 0.12 : 0);
  const M = (x: number, y: number) => `${X(x, mz(x)).toFixed(2)} ${(my + y).toFixed(2)}`;
  const upper = `M ${M(-mw, mcL)} C ${M(-mw * 0.55, mcL * 0.35 + upY * 0.9)} ${M(-mw * 0.22, upY)} ${M(0, upY + 0.25)} C ${M(mw * 0.22, upY)} ${M(mw * 0.55, mcR * 0.35 + upY * 0.9)} ${M(mw, mcR)}`;
  const lower = `C ${M(mw * 0.6, mcR * 0.3 + loY * 0.95)} ${M(mw * 0.25, loY)} ${M(0, loY)} C ${M(-mw * 0.25, loY)} ${M(-mw * 0.6, mcL * 0.3 + loY * 0.95)} ${M(-mw, mcL)} Z`;
  const mouthShape = `${upper} ${lower}`;
  const open = e.mo > 0.7;
  const smile = Math.max(0, -(e.mcL + e.mcR) / 2);

  // hairline on the skull (slightly receding temples), projected
  const hl: [number, number, number][] = [
    [-34, -61, 12], [-31, -71, 21], [-24, -76, 29], [-15, -80.5, 36], [-5, -82, 39.5], [7, -81.5, 39], [18, -78.5, 34], [26, -75, 27], [31, -70, 21], [34, -61, 12],
  ];
  const hlPts: [number, number][] = hl.map(([x, y, z]) => [X(x, z), y]);
  const lowL = -57 + 25 * clamp01(s * 2.2);
  const lowR = -57 + 25 * clamp01(-s * 2.2);
  const silAt = (y: number, side: number, g: number) => {
    for (let i = 0; i < HEAD.length - 1; i++) {
      const a = HEAD[i], b = HEAD[i + 1];
      if (y <= a[0] && y >= b[0]) {
        const t = (y - a[0]) / (b[0] - a[0]);
        const sec: Sec = [y, lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
        return silX(sec, s, c, g)[side > 0 ? 1 : 0];
      }
    }
    return 0;
  };
  const nape = (m: number, low: number) => {
    const x = X(m * 34, -11);
    const edge = silAt(low, m, 0);
    return m > 0 ? Math.min(x, edge + 3) : Math.max(x, edge - 3);
  };
  const hairClip =
    [
      [-90, lowL],
      ...(lowL > -53 ? [[nape(-1, lowL), lowL], [nape(-1, lowL), -56]] : []),
      ...hlPts,
      ...(lowR > -53 ? [[nape(1, lowR), -56], [nape(1, lowR), lowR]] : []),
      [90, lowR],
      [90, -150],
      [-90, -150],
    ]
      .map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
      .join(" ") + " Z";

  // the swept top (side part on his right = screen-left), projected from 3D control points
  const lag = hairLag + Math.sin(f / 13) * 0.5;
  const q = (pts: [number, number, number][]) => smooth(pts.map(([x, y, z]) => [X(x, z), y] as [number, number]));
  const sweep = q([
    [-19, -80, 36], [-12, -88, 42], [0, -91, 43.5], [12, -88.5, 41], [22, -83, 33], [29.5, -75, 24], [34.5, -65, 13],
    [38.5, -76, 5], [39, -92, 0], [33, -108, 0], [21, -120, 4], [4, -126, 10], [-12, -122, 16], [-22, -110, 22], [-22, -95, 31],
  ]);
  const left = q([
    [-19, -80, 36], [-22, -95, 31], [-23, -108, 14], [-30, -102, 2], [-36.4, -87, -1], [-37, -70, 4], [-35, -62, 12], [-31, -71, 21], [-25, -77, 29],
  ]);
  // flow lines inside the sweep
  const strands: [number, number, number][][] = [
    [[-18, -112, 20], [-6, -120, 14], [12, -118, 8], [30, -106, 3]],
    [[-19, -102, 28], [-4, -112, 24], [16, -109, 16], [34, -95, 6]],
    [[-18, -93, 35], [-2, -103, 34], [17, -100, 26], [35, -84, 10]],
    [[-15, -87, 40], [2, -95, 41], [19, -91, 33], [32, -78, 20]],
    [[-26, -100, 10], [-32, -92, 5], [-35.5, -80, 3]],
  ];
  const tufts: [number, number, number, number, number][] = [
    // x, y, z, angle, length
    [2, -121, 9, 18, 13],
    [15, -118, 5, 40, 14],
    [-10, -118, 14, -20, 12],
    [27, -108, 2, 62, 12],
    [-20, -108, 18, -70, 9],
  ];

  const ear = (m: number) => {
    if (m === hideEar) return null;
    const vis = clamp01((0.42 - m * s) / 0.16);
    if (vis <= 0) return null;
    const ex0 = X(m * 33, -3);
    const w = 0.85 + 0.7 * clamp01(-m * s * 1.6);
    return (
      <g transform={`translate(${ex0} -45) scale(${w * m} 1)`} opacity={vis}>
        <path d="M -2 -14 C 4 -16.5 10.5 -12 10.5 -4 C 10.5 3 8 8.5 4.5 12.5 C 2.5 14.5 -0.5 14 -1.5 11 Z" fill={SKIN.shade} />
        <path d="M -1 -12.5 C 4.5 -14 9 -10.5 9 -4 C 9 2 6.8 6.8 3.8 10.5 C 2.2 12 0.5 11.5 0 9.5 Z" fill={SKIN.base} />
        <path d="M 1.8 -8 C 5.2 -9 7 -5.2 6.5 -1 C 6 2.6 4.4 4.8 2.6 5.8" fill="none" stroke={SKIN.deep} strokeWidth={1.2} strokeLinecap="round" opacity={0.55} />
        <path d="M 2 -2 C 3.5 -2 4 0.5 2.8 2" fill="none" stroke={SKIN.deep} strokeWidth={1} opacity={0.5} />
        {buds && (
          <g>
            <path d="M 0.6 -2 L -0.4 13 A 2.1 2.1 0 0 0 3.6 13.4 L 5 -1 Z" fill="#f4f6fa" stroke="#c3cad6" strokeWidth={0.6} />
            <circle cx={2.6} cy={-3} r={3.9} fill="#ffffff" stroke="#c3cad6" strokeWidth={0.6} />
          </g>
        )}
      </g>
    );
  };

  const space: HeadSpace = { X, P, s, c, gid, my };
  return (
    <g>
      <defs>
        <radialGradient id={gid("skin")} cx={0.5 + lit * 0.14 + s * 0.2} cy={0.4} r={0.75}>
          <stop offset="0" stopColor={SKIN.light} />
          <stop offset="0.52" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.shade} />
        </radialGradient>
        <linearGradient id={gid("rim")} x1={lit > 0 ? 0 : 1} x2={lit > 0 ? 1 : 0} y1={0} y2={0}>
          <stop offset="0.66" stopColor={rim} stopOpacity={0} />
          <stop offset="1" stopColor={rim} stopOpacity={0.9 * rimAmt} />
        </linearGradient>
        <linearGradient id={gid("neck")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={SKIN.deep} />
          <stop offset="0.4" stopColor={SKIN.shade} />
          <stop offset="1" stopColor={SKIN.base} />
        </linearGradient>
        <radialGradient id={gid("glow")} cx={0.5 + s * 0.2} cy={1.05} r={0.9}>
          <stop offset="0" stopColor={glowColor} stopOpacity={0.85} />
          <stop offset="1" stopColor={glowColor} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={gid("hair")} x1={0} x2={0.35} y1={0} y2={1}>
          <stop offset="0" stopColor={hair.hi} />
          <stop offset="0.35" stopColor={hair.base} />
          <stop offset="1" stopColor={hair.lo} />
        </linearGradient>
        {(["sh", "li", "bl"] as const).map((k) => (
          <radialGradient key={k} id={gid(k)}>
            <stop offset="0" stopColor={k === "sh" ? SKIN.deep : k === "li" ? SKIN.light : SKIN.blush} stopOpacity={1} />
            <stop offset="1" stopColor={k === "sh" ? SKIN.deep : k === "li" ? SKIN.light : SKIN.blush} stopOpacity={0} />
          </radialGradient>
        ))}
        <clipPath id={gid("face")}>
          <path d={outline} />
        </clipPath>
        <clipPath id={gid("hl")}>
          <path d={hairClip} />
        </clipPath>
      </defs>

      {behind?.(space)}
      {neck && (
        <g>
          <path d={`M ${X(-18, -4)} -28 C ${X(-18, -4)} -8 ${X(-18.6, -2)} ${neckLen * 0.4} ${X(-20, 0)} ${neckLen - 5} Q ${X(0, 12)} ${neckLen + 7} ${X(20, 0)} ${neckLen - 5} C ${X(18.6, -2)} ${neckLen * 0.4} ${X(18, -4)} -8 ${X(18, -4)} -28 Z`} fill={`url(#${gid("neck")})`} />
          {neckLen > 40 && <path d={`M ${X(-9, 14)} 6 C ${X(-11, 14)} 18 ${X(-13, 12)} 30 ${X(-17, 8)} 42 M ${X(9, 14)} 6 C ${X(11, 14)} 18 ${X(13, 12)} 30 ${X(17, 8)} 42`} fill="none" stroke={SKIN.deep} strokeWidth={1.2} opacity={0.22} />}
          <ellipse cx={X(0, 17)} cy={14} rx={3.5} ry={4.5} fill={SKIN.light} opacity={0.18} />
        </g>
      )}

      {/* face */}
      <path d={outline} fill={`url(#${gid("skin")})`} />
      <g clipPath={`url(#${gid("face")})`}>
        {/* jaw underside and the shade-side cheek */}
        <path d={`M ${X(-34, 2)} -32 C ${X(-31, 10)} -10 ${X(-14, 26)} 2.5 ${X(0, 29)} 2.5 C ${X(14, 26)} 2.5 ${X(31, 10)} -10 ${X(34, 2)} -32 L 60 30 L -60 30 Z`} fill={SKIN.shade} opacity={0.3} />
        <ellipse cx={X(shadeSide * 31, 14)} cy={-46} rx={13} ry={34} fill={`url(#${gid("sh")})`} opacity={0.55} />
        {/* eye sockets and brow ridge */}
        <ellipse cx={X(-15, 28)} cy={-52} rx={13 * fs(-15)} ry={9} fill={`url(#${gid("sh")})`} opacity={0.32} />
        <ellipse cx={X(15, 28)} cy={-52} rx={13 * fs(15)} ry={9} fill={`url(#${gid("sh")})`} opacity={0.32} />
        <ellipse cx={X(0, 36)} cy={-50} rx={4} ry={7} fill={`url(#${gid("li")})`} opacity={0.5} />
        <ellipse cx={X(0, 33)} cy={-70} rx={22} ry={9} fill={`url(#${gid("li")})`} opacity={0.4} />
        {/* cheekbone light + cheeks */}
        <ellipse cx={X(lit * 22, 26)} cy={-37} rx={11} ry={7} fill={`url(#${gid("li")})`} opacity={0.55} />
        <ellipse cx={X(-21, 25)} cy={-31} rx={9} ry={6} fill={`url(#${gid("bl")})`} opacity={0.22} />
        <ellipse cx={X(21, 25)} cy={-31} rx={9} ry={6} fill={`url(#${gid("bl")})`} opacity={0.22} />
        <ellipse cx={X(0, 30)} cy={-4} rx={9} ry={4.5} fill={`url(#${gid("li")})`} opacity={0.35} />
        {/* stubble: jaw, chin and upper lip */}
        {stubble * (1 - soft) > 0 && (
          <g opacity={stubble * (1 - soft)}>
            <path
              d={`M ${X(-32, 5)} -30 C ${X(-29, 13)} -12 ${X(-12, 28)} 3 ${X(0, 30)} 3 C ${X(12, 28)} 3 ${X(29, 13)} -12 ${X(32, 5)} -30 C ${X(25, 20)} -22 ${X(17, 29)} -13 ${X(10, 32)} -17 C ${X(5, 35)} -9 ${X(-5, 35)} -9 ${X(-10, 32)} -17 C ${X(-17, 29)} -13 ${X(-25, 20)} -22 ${X(-32, 5)} -30 Z`}
              fill="#3b3744"
              opacity={0.16}
            />
            <path d={`M ${M(-mw - 1, mcL - 2)} C ${M(-6, -5.5)} ${M(6, -5.5)} ${M(mw + 1, mcR - 2)} C ${M(5, -3)} ${M(-5, -3)} ${M(-mw - 1, mcL - 2)} Z`} fill="#3b3744" opacity={0.2} />
          </g>
        )}
        {glow > 0 && <rect x={-60} y={-110} width={120} height={130} fill={`url(#${gid("glow")})`} opacity={glow} style={{ mixBlendMode: "screen" }} />}
      </g>
      {/* rim light along the lit edge */}
      <path d={outline} fill="none" stroke={`url(#${gid("rim")})`} strokeWidth={2.4} />

      {/* nose */}
      <g transform={kid ? `translate(${X(0, 36)} -27) scale(${1 - 0.24 * kid}) translate(${-X(0, 36)} 27)` : undefined} opacity={1 - 0.25 * kid}>
        <path
          d={`M ${P(shadeSide * 3.5, -47, 31)} C ${P(shadeSide * 4.5, -38, 35)} ${P(shadeSide * 5, -32, 37)} ${P(shadeSide * 8, -27.5, 31)} C ${P(shadeSide * 5, -27.5, 35)} ${P(shadeSide * 2.5, -33, 38)} ${P(shadeSide * 1.2, -46, 34)} Z`}
          fill={`url(#${gid("sh")})`}
          opacity={0.6}
        />
        {Math.abs(s) > 0.1 && (
          <path
            d={`M ${P(Math.sign(s) * 3.5, -46, 32)} C ${P(Math.sign(s) * 3.5, -39, 36)} ${P(Math.sign(s) * 3.5, -33, 40)} ${P(Math.sign(s) * 2, -29, 41)}`}
            fill="none"
            stroke={SKIN.shade}
            strokeWidth={1.3}
            strokeLinecap="round"
            opacity={Math.min(0.6, Math.abs(s) * 1.5)}
          />
        )}
        {/* nose underside + soft cast shadow on the upper lip */}
        <ellipse cx={X(0, 36)} cy={-21.5} rx={9} ry={2.4} fill={`url(#${gid("sh")})`} opacity={0.45} />
        <path d={`${"M " + P(-9.5, -25, 29)} C ${P(-7, -21.5, 33)} ${P(-3, -22.5, 38)} ${P(0, -22.5, 39)} C ${P(3, -22.5, 38)} ${P(7, -21.5, 33)} ${P(9.5, -25, 29)} C ${P(6, -24, 34)} ${P(-6, -24, 34)} ${P(-9.5, -25, 29)} Z`} fill={SKIN.shade} opacity={0.55} />
        <ellipse cx={X(0, 40.5)} cy={-29} rx={3.6} ry={3} fill={`url(#${gid("li")})`} opacity={0.8} />
        <path d={`M ${P(-3.2, -24, 37)} q ${-1.6 * fs(-4)} -0.4 ${-2.8 * fs(-4)} 0.6`} stroke="#4a2418" strokeWidth={1.4} strokeLinecap="round" opacity={0.55} />
        <path d={`M ${P(3.2, -24, 37)} q ${1.6 * fs(4)} -0.4 ${2.8 * fs(4)} 0.6`} stroke="#4a2418" strokeWidth={1.4} strokeLinecap="round" opacity={0.55} />
        <path d={`M ${P(-7, -30, 31)} C ${P(-10.5, -28.5, 28)} ${P(-10.5, -24, 28)} ${P(-7, -23.5, 32)}`} fill="none" stroke={SKIN.deep} strokeWidth={1.2} strokeLinecap="round" opacity={0.5} />
        <path d={`M ${P(7, -30, 31)} C ${P(10.5, -28.5, 28)} ${P(10.5, -24, 28)} ${P(7, -23.5, 32)}`} fill="none" stroke={SKIN.deep} strokeWidth={1.2} strokeLinecap="round" opacity={0.5} />
        <path d={`M ${P(-1.7, -21, 37)} L ${P(-1.9, my + upY - 1.8, 36)} M ${P(1.7, -21, 37)} L ${P(1.9, my + upY - 1.8, 36)}`} stroke={SKIN.shade} strokeWidth={0.8} opacity={0.3} />
      </g>

      {/* nasolabial folds (stronger with a smile or a grimace) */}
      <path d={`M ${P(-10.5, -26, 29)} C ${P(-13.5, -21, 27)} ${P(-14.5, -16, 27)} ${P(-mw - 2.5, my + mcL - 0.5, 28)}`} fill="none" stroke={SKIN.shade} strokeWidth={1.2} strokeLinecap="round" opacity={0.15 + 0.4 * Math.min(1, smile / 3 + e.mt * 0.6)} />
      <path d={`M ${P(10.5, -26, 29)} C ${P(13.5, -21, 27)} ${P(14.5, -16, 27)} ${P(mw + 2.5, my + mcR - 0.5, 28)}`} fill="none" stroke={SKIN.shade} strokeWidth={1.2} strokeLinecap="round" opacity={0.15 + 0.4 * Math.min(1, smile / 3 + e.mt * 0.6)} />

      {/* mouth */}
      <g>
        <path d={`M ${M(-mw * 0.92, mcL - 0.3)} C ${M(-mw * 0.5, upY - 3)} ${M(-mw * 0.15, upY - 3.4)} ${M(0, upY - 2.3)} C ${M(mw * 0.15, upY - 3.4)} ${M(mw * 0.5, upY - 3)} ${M(mw * 0.92, mcR - 0.3)} Z`} fill={soft ? "#a8493f" : SKIN.lip} opacity={0.42 + 0.3 * soft} />
        <path d={`M ${M(-mw * 0.78, mcL * 0.8 + loY * 0.5 + 0.6)} C ${M(-mw * 0.45, loY + 4.4)} ${M(mw * 0.45, loY + 4.4)} ${M(mw * 0.78, mcR * 0.8 + loY * 0.5 + 0.6)} C ${M(mw * 0.4, loY + 1)} ${M(-mw * 0.4, loY + 1)} ${M(-mw * 0.78, mcL * 0.8 + loY * 0.5 + 0.6)} Z`} fill={soft ? "#b9554a" : SKIN.lipLo} opacity={0.5 + 0.25 * soft} />
        <ellipse cx={X(0, 34)} cy={my + loY + 2.6} rx={3.8} ry={1.1} fill={SKIN.light} opacity={0.35} />
        <ellipse cx={X(0, 32)} cy={my + loY + 6.5} rx={6} ry={2} fill={`url(#${gid("sh")})`} opacity={0.35} />
        {open && (
          <g>
            <clipPath id={gid("mouth")}>
              <path d={mouthShape} />
            </clipPath>
            <path d={mouthShape} fill="#2a0e0c" />
            <g clipPath={`url(#${gid("mouth")})`}>
              <rect x={-30} y={my + upY - 2} width={60} height={2 + Math.min(3.2, e.mo * 0.38) + e.mt * 1.3} fill="#ece6da" />
              {e.mt > 0.1 && <rect x={-30} y={my + loY - 2.1 - e.mt * 1.4} width={60} height={6} fill="#ddd5c6" opacity={e.mt} />}
              {e.mt > 0.1 &&
                [-6.5, -2.2, 2.2, 6.5].map((tx) => (
                  <line key={tx} x1={X(tx, mz(tx))} x2={X(tx, mz(tx))} y1={my + upY - 1} y2={my + loY} stroke="#b3a796" strokeWidth={0.55} opacity={e.mt * 0.75} />
                ))}
              <ellipse cx={X(0, 30)} cy={my + loY + 1.5} rx={mw * 0.6} ry={2.4} fill="#7a2f2a" opacity={0.65 * (1 - e.mt)} />
            </g>
          </g>
        )}
        <path d={upper} fill="none" stroke="#56261e" strokeWidth={1.6} strokeLinecap="round" />
        {open && <path d={`M ${M(mw, mcR)} ${lower}`} fill="none" stroke="#56261e" strokeWidth={0.9} opacity={0.55} />}
        <path d={`M ${M(-mw - 1.6, mcL - 1)} q 0.6 1.2 1.6 1.2`} fill="none" stroke={SKIN.deep} strokeWidth={0.9} opacity={0.4} />
        <path d={`M ${M(mw + 1.6, mcR - 1)} q -0.6 1.2 -1.6 1.2`} fill="none" stroke={SKIN.deep} strokeWidth={0.9} opacity={0.4} />
      </g>

      {/* pillow crease */}
      {crease > 0 && <path d={`M ${P(-28, -41, 20)} C ${P(-25, -35, 23)} ${P(-26, -30, 23)} ${P(-21, -24, 25)}`} fill="none" stroke={SKIN.deep} strokeWidth={1.2} strokeLinecap="round" opacity={0.5 * crease} />}

      {age > 0 && (
        <g fill="none" stroke={SKIN.deep} strokeLinecap="round" opacity={age}>
          <path d={`M ${P(-17, -71, 33)} C ${P(-8, -72.6, 37)} ${P(4, -72.4, 38)} ${P(16, -70.6, 34)} M ${P(-13, -66.6, 35)} C ${P(-5, -67.8, 38)} ${P(5, -67.8, 38)} ${P(13, -66.4, 35)}`} strokeWidth={1.1} opacity={0.42} />
          {[-1, 1].map((m) => <path key={m} d={`M ${P(m * 28, -50, 20)} L ${P(m * 31.4, -52.6, 14)} M ${P(m * 28, -47.6, 20)} L ${P(m * 31.6, -47, 14)} M ${P(m * 27.6, -45.4, 20)} L ${P(m * 30.6, -42.4, 15)}`} strokeWidth={0.9} opacity={0.5} />)}
          {[-1, 1].map((m) => <path key={m} d={`M ${P(m * 10.5, -27, 30)} C ${P(m * 14, -22, 28)} ${P(m * 16.5, -16, 26)} ${P(m * 16.5, -10, 26)}`} strokeWidth={1.2} opacity={0.42} />)}
        </g>
      )}

      {/* eyes */}
      {eyes.map((E, i) => (
        <Eye key={i} id={gid(`eye${i}`)} x={E.x} y={eyeY} m={E.m} sx={E.sx} k={1 + 0.3 * kid} lid={E.lid} sq={e.sq} gx={e.gx} gy={e.gy} tired={Math.max(e.tired, age * 0.75)} soft={soft} />
      ))}
      {/* brows */}
      {eyes.map((E, i) => {
        const tilt = -E.k * 11 * E.m;
        const inward = E.k < 0 ? -E.k * 2 : 0;
        return (
          <g key={`b${i}`} transform={`translate(${E.bx + inward * E.m} ${-59.5 - 3 * kid - E.b * 4.4 + (E.k < 0 ? -E.k * 0.8 : 0)}) rotate(${tilt}) scale(${E.sx} ${brow})`}>
            <path d={browPath(E.m)} fill={hair.base} opacity={0.95} />
            {[-9, -5, -1, 3, 7].map((bx, k) => (
              <path key={k} d={`M ${bx * E.m} ${1 - k * 0.2} l ${2.6 * E.m} ${-3 + k * 0.15}`} stroke="#0e0c10" strokeWidth={0.9} strokeLinecap="round" opacity={0.5} />
            ))}
          </g>
        );
      })}

      {/* hair: short sides, swept top with a side part, light flow lines */}
      <path d={hairBase} fill={`url(#${gid("hair")})`} clipPath={`url(#${gid("hl")})`} />
      {ear(-1)}
      {ear(1)}
      {!crop && <path d={left} fill={`url(#${gid("hair")})`} />}
      {!crop && <g transform={`rotate(${lag} ${X(-14, 36)} -84)`}>
        {/* soft shadow the fringe casts on the forehead */}
        <path d={q([[-14, -80, 37], [0, -86, 41], [16, -83, 36], [28, -74, 24], [24, -72, 27], [10, -77, 38], [-4, -80, 40]])} fill={`url(#${gid("sh")})`} opacity={0.5} />
        <path d={sweep} fill={`url(#${gid("hair")})`} />
        {strands.map((st, k) => (
          <path key={k} d={smooth(st.map(([x, y, z]) => [X(x, z), y] as [number, number]), false)} fill="none" stroke={k === 1 ? hair.strand : hair.flow} strokeWidth={k === 1 ? 2 : 1.3} strokeLinecap="round" opacity={0.75} />
        ))}
        {/* front edge clumps */}
        <path d={`M ${P(-10, -89, 41.5)} C ${P(-4, -87, 42)} ${P(1, -86.5, 42)} ${P(4, -89, 42)} M ${P(10, -88, 40.5)} C ${P(16, -84, 37)} ${P(20, -82, 33)} ${P(24, -81, 30)}`} fill="none" stroke="#0d0b0f" strokeWidth={1.1} opacity={0.6} />
        {mess > 0 && (
          <g opacity={mess}>
            <path d={`M ${P(2, -86, 42)} C ${P(3, -79, 43)} ${P(1, -74, 43)} ${P(4, -70, 42)} C ${P(6, -75, 42)} ${P(7, -80, 42)} ${P(7, -86, 41.5)} Z`} fill={hair.base} />
            <path d={`M ${P(9, -86, 40.5)} C ${P(11, -80, 40)} ${P(13.5, -77, 39)} ${P(15.5, -75.5, 37)} C ${P(14.5, -79, 38)} ${P(14, -83, 39)} ${P(13, -86, 39.5)} Z`} fill={hair.base} />
          </g>
        )}
      </g>}
      {!crop && <path d={`M ${P(-20, -82, 36)} C ${P(-23, -94, 32)} ${P(-23, -104, 22)} ${P(-19, -112, 14)}`} fill="none" stroke={hair.strand} strokeWidth={1.1} opacity={0.6} />}
      {!crop && mess > 0 &&
        tufts.map(([x, y, z, ang, len], k) => {
          const bx = X(x, z);
          const wob = Math.sin(f / 7 + k * 2.1) * 4 * mess + hairLag * 0.6;
          const a = ((ang + wob) * Math.PI) / 180;
          const tipx = bx + Math.sin(a) * len * mess;
          const tipy = y - Math.cos(a) * len * mess;
          const nx = Math.cos(a) * 3.4;
          const ny = Math.sin(a) * 3.4;
          return (
            <path
              key={k}
              d={`M ${bx - nx} ${y - ny + 3} Q ${bx - nx * 0.4 + (tipx - bx) * 0.5} ${y + (tipy - y) * 0.55} ${tipx} ${tipy} Q ${bx + nx * 0.5 + (tipx - bx) * 0.35} ${y + (tipy - y) * 0.4} ${bx + nx} ${y + ny + 3} Z`}
              fill={k % 2 ? "#221f26" : hair.base}
            />
          );
        })}
      {/* sideburns */}
      {[-1, 1].map((m) => {
        const vis = clamp01((0.5 - m * s) / 0.2);
        if (vis <= 0) return null;
        return <path key={m} d={`M ${P(m * 33.8, -61, 9)} L ${P(m * 34.4, -47, 6)} C ${P(m * 33.4, -47.5, 9)} ${P(m * 32.4, -52, 11)} ${P(m * 32, -61, 12)} Z`} fill={hair.base} opacity={vis * 0.85} />;
      })}
      {over?.(space)}
    </g>
  );
};

const browPath = (m: number) =>
  `M ${-13 * m} 1.6 C ${-8 * m} -3.4 ${1 * m} -5.4 ${9.6 * m} -3.6 C ${12.2 * m} -3 ${12.8 * m} 0.4 ${11 * m} 2.8 C ${3 * m} 1.4 ${-6 * m} 0.9 ${-13 * m} 1.6 Z`;

const Eye: React.FC<{ id: string; x: number; y: number; m: number; sx: number; k?: number; lid: number; sq: number; gx: number; gy: number; tired: number; soft?: number }> = ({ id, x, y, m, sx, k = 1, lid, sq, gx, gy, tired, soft = 0 }) => {
  const L = Math.max(0, lid);
  const top = -6.3 * Math.max(1, L);
  const bot = 4.3 - 3.6 * sq;
  const lidC = 3.4 + (top - 3.4) * Math.min(1, L);
  const O = `${-9.6 * m} -0.4`;
  const I = `${8.6 * m} 1`;
  const almond = `M ${O} C ${-5.5 * m} ${top} ${3.6 * m} ${top} ${I} C ${4.6 * m} ${bot} ${-5 * m} ${bot} ${O} Z`;
  const lidEdge = `M ${O} C ${-5.5 * m} ${lidC} ${3.6 * m} ${lidC} ${I}`;
  const ix = gx * 3.6;
  const iy = gy * 1.7 + 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx * k} ${k})`}>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={almond} />
        </clipPath>
        <radialGradient id={`${id}-i`} cx={0.5} cy={0.62} r={0.6}>
          <stop offset="0" stopColor="#7a4a2c" />
          <stop offset="0.55" stopColor="#4a2c1a" />
          <stop offset="1" stopColor="#24150d" />
        </radialGradient>
      </defs>
      {/* tired under-eye */}
      <path d={`M ${-8 * m} 4.6 Q ${-1 * m} ${9 + tired * 1.2} ${7 * m} 4.6`} fill="none" stroke={SKIN.deep} strokeWidth={1} opacity={0.12 + tired * 0.25} />
      <g clipPath={`url(#${id}-c)`}>
        <rect x={-12} y={-12} width={24} height={20} fill="#efe7dc" />
        <circle cx={ix} cy={iy} r={4.7 - Math.max(0, L - 1) * 2.2} fill={`url(#${id}-i)`} />
        <circle cx={ix} cy={iy} r={4.7 - Math.max(0, L - 1) * 2.2} fill="none" stroke="#1a0f09" strokeWidth={0.8} />
        <circle cx={ix} cy={iy} r={2.15 - Math.max(0, L - 1) * 1.6} fill="#0b0605" />
        <circle cx={ix + 1.6} cy={iy - 1.9} r={1.25} fill="#fff" opacity={0.92} />
        <circle cx={ix - 1.6} cy={iy + 1.6} r={0.55} fill="#fff" opacity={0.5} />
        {/* the upper lid's soft shadow on the eyeball */}
        <path d={`M -12 ${lidC * 0.75 - 1} Q 0 ${lidC * 0.75 + 3.2} 12 ${lidC * 0.75 - 1} L 12 -12 L -12 -12 Z`} fill="#3b2015" opacity={0.28} />
        {/* upper lid */}
        <path d={`${lidEdge} L ${12 * m} -14 L ${-12 * m} -14 Z`} fill={SKIN.lid} />
      </g>
      {/* crease */}
      {L > 0.25 && (
        <path d={`M ${-8.5 * m} ${-1.6 + top * 0.35} C ${-4.5 * m} ${lidC - 3.6} ${3 * m} ${lidC - 3.6} ${7.6 * m} ${-1.3 + top * 0.2}`} fill="none" stroke={SKIN.deep} strokeWidth={0.9} opacity={0.4} />
      )}
      {/* lashes along the lid edge, with a small outer flick */}
      <path d={lidEdge} fill="none" stroke="#1b120f" strokeWidth={1.5} strokeLinecap="round" />
      <path d={`M ${O} L ${-10.6 * m} -1.1`} stroke="#1b120f" strokeWidth={1.1} strokeLinecap="round" />
      {soft > 0 && <path d={`M ${O} L ${-12.4 * m} -3.4 M ${-8.4 * m} ${lidC * 0.45} l ${-2.2 * m} -2.8`} stroke="#1b120f" strokeWidth={1.2} strokeLinecap="round" opacity={soft} />}
      {/* lower lid */}
      <path d={`M ${I} C ${4.6 * m} ${bot} ${-5 * m} ${bot} ${O}`} fill="none" stroke={SKIN.deep} strokeWidth={0.9} opacity={0.5} />
    </g>
  );
};
