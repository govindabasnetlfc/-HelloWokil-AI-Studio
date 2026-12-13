import React from "react";
import { C } from "./theme";
import { smooth } from "./RigFace";

// Side-view (profile, facing screen-right) character rig for the small cast vignettes: walkers and
// riders. Units: head = 100 (adult ≈ 7.3 heads; a child uses `kid` proportions ≈ 5 heads).
// Angles in degrees, 0 = hanging straight down, + = swung forward (toward +x).
// Every limb is a nested <g> rotating about its joint.

export type Limb3 = [number, number, number]; // root joint, middle joint (flex), end joint
export type SidePose = {
  lean: number; // torso lean forward (deg)
  head: number; // head pitch (+ looks down)
  legN: Limb3; // near leg: thigh, knee flex (+ bends the shin back), foot angle (absolute, + toe up)
  legF: Limb3;
  armN: Limb3; // near arm: shoulder, elbow flex (+ bends the forearm forward), wrist
  armF: Limb3;
  hipY?: number; // pelvis offset (units, + down) — set by the caller (ground contact)
};

export type Outfit = {
  top: string; // shirt / kurta / hoodie colour
  topSh: string;
  bottom: string; // trousers
  bottomSh: string;
  shoes: string;
  sleeves?: "long" | "short";
  jacket?: string; // open light jacket over the top
  kurta?: boolean; // long tunic to the knee
  shawl?: string;
  hood?: boolean;
  lanyard?: boolean;
  tie?: string;
  shorts?: boolean;
  pack?: { body: string; strap: string; size?: number };
  carry?: "file" | "laptop";
  watch?: boolean;
  watchFar?: boolean;
  belly?: number;
};

export type HeadStyle = {
  hair: "short" | "ponytail" | "kid";
  hat?: "topi" | "helmet" | "helmetKid";
  helmetColor?: string;
  glasses?: boolean;
  mustache?: boolean;
  grey?: boolean;
};

export const PROP = {
  adult: { torso: 225, neck: 26, upper: 148, fore: 124, thigh: 185, shin: 172, ankle: 24, foot: 92, head: 1, width: 1 },
  kid: { torso: 150, neck: 18, upper: 98, fore: 84, thigh: 118, shin: 112, ankle: 18, foot: 66, head: 0.92, width: 0.8 },
};
export type Prop = typeof PROP.adult;

const rad = (d: number) => (d * Math.PI) / 180;
// a bone of length l at absolute angle a (0 = down, + = forward): end offset
export const bone = (l: number, a: number): [number, number] => [Math.sin(rad(a)) * l, Math.cos(rad(a)) * l];

// two-bone IK in this convention: returns [root angle, flex] reaching (tx, ty) from (0, 0).
// sign = +1 bends the middle joint backward (knee), −1 forward (elbow).
export const ikSide = (tx: number, ty: number, l1: number, l2: number, sign: 1 | -1): [number, number] => {
  let d = Math.hypot(tx, ty);
  d = Math.min(d, (l1 + l2) * 0.999);
  d = Math.max(d, Math.abs(l1 - l2) + 0.01);
  const base = Math.atan2(tx, ty); // angle from straight down, + forward
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const root = base + sign * a;
  const ex = Math.sin(root) * l1, ey = Math.cos(root) * l1;
  const end = Math.atan2(tx - ex, ty - ey);
  return [(root * 180) / Math.PI, ((root - end) * 180) / Math.PI];
};

// ---------- walk cycle ----------
const lerpK = (p: number, keys: [number, number][]) => {
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i], [b, vb] = keys[i + 1];
    if (p >= a && p <= b) {
      const t = (p - a) / (b - a);
      const s = t * t * (3 - 2 * t);
      return va + (vb - va) * s;
    }
  }
  return keys[keys.length - 1][1];
};
const legAt = (p: number, stride: number): Limb3 => {
  const q = ((p % 1) + 1) % 1;
  const thigh = stride * Math.cos(2 * Math.PI * q);
  const flex = q < 0.5 ? 9 * Math.sin((Math.PI * q) / 0.5) : 60 * Math.sin((Math.PI * (q - 0.5)) / 0.5) ** 1.3;
  const foot = lerpK(q, [[0, 12], [0.1, 0], [0.38, 0], [0.55, -32], [0.72, -12], [0.9, 8], [1, 12]]);
  return [thigh, flex, foot];
};
export const walkPose = (p: number, o: { stride?: number; swing?: number; lean?: number } = {}): SidePose => {
  const stride = o.stride ?? 24, swing = o.swing ?? 20;
  const armAt = (q: number): Limb3 => {
    const s = -swing * Math.cos(2 * Math.PI * q);
    return [s, 16 + Math.max(0, s) * 0.9, 0];
  };
  return { lean: o.lean ?? 5, head: -2 + Math.sin(4 * Math.PI * p) * 1.2, legN: legAt(p, stride), legF: legAt(p + 0.5, stride), armN: armAt(p), armF: armAt(p + 0.5) };
};

// sole points of a leg (units, relative to the hip): ground contact and stride speed
export const legReach = (leg: Limb3, P: Prop) => {
  const [th, fl, ft] = leg;
  const k = bone(P.thigh, th);
  const a = bone(P.shin, th - fl);
  const ax = k[0] + a[0], ay = k[1] + a[1];
  const c = Math.cos(rad(ft)), s = Math.sin(rad(ft));
  const pt = (x: number, y: number): [number, number] => [ax + x * c + y * s, ay - x * s + y * c];
  const heel = pt(-18, P.ankle + 2), toe = pt(P.foot - 12, P.ankle + 2);
  return { low: Math.max(heel[1], toe[1]), x: heel[1] >= toe[1] ? heel[0] : toe[0], ankle: [ax, ay] as [number, number] };
};

// ---------- profile head (facing +x); chin at (0, 0), crown at y −100 ----------
export const SideHead: React.FC<{ id: string; style: HeadStyle; blink?: number; skin?: string; mouth?: number }> = ({ id, style, blink = 0, skin = C.skin, mouth = 0 }) => {
  const g = (n: string) => `${id}-${n}`;
  const face = "M -8 -6 C 4 2 18 6 28 2 C 36 0 39 -4 39 -9 C 39 -12 41 -13 41 -15 C 41 -17 39 -18 40 -20 C 41 -22 42 -24 40 -26 C 44 -27 50 -29 50 -33 C 50 -36 44 -42 39 -48 C 38 -51 39 -54 37 -57 C 36 -72 30 -90 10 -99 C -12 -106 -38 -96 -44 -72 C -48 -52 -40 -34 -30 -24 C -24 -16 -16 -8 -8 -6 Z";
  const helmet = style.hat === "helmet" || style.hat === "helmetKid";
  const hc = style.helmetColor ?? "#f2f3f5";
  const hairC = style.grey ? "#2e2c30" : C.hair;
  return (
    <g>
      <defs>
        <linearGradient id={g("sk")} x1={0} x2={1}>
          <stop offset="0" stopColor={C.skinShade} />
          <stop offset="0.65" stopColor={skin} />
          <stop offset="1" stopColor={C.skinLight} />
        </linearGradient>
        <radialGradient id={g("hel")} cx={0.62} cy={0.28} r={0.85}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor={hc} />
          <stop offset="1" stopColor="#8c929e" />
        </radialGradient>
        <pattern id={g("dhaka")} width={16} height={14} patternUnits="userSpaceOnUse">
          <rect width={16} height={14} fill="#a12a2d" />
          <path d="M 0 7 L 4 3 L 8 7 L 4 11 Z" fill="#141014" />
          <path d="M 8 7 L 12 3 L 16 7 L 12 11 Z" fill="#efe4cf" />
          <rect y={0} width={16} height={2} fill="#141014" />
          <path d="M 3 7 L 4 6 L 5 7 L 4 8 Z" fill="#e0b13c" />
          <path d="M 11 7 L 12 6 L 13 7 L 12 8 Z" fill="#2f7a4a" />
        </pattern>
      </defs>
      {/* ponytail (behind the head) */}
      {style.hair === "ponytail" && <path d="M -36 -62 C -60 -56 -66 -30 -58 -6 C -54 6 -46 10 -44 2 C -50 -18 -46 -40 -30 -52 Z" fill={hairC} />}
      <path d={face} fill={`url(#${g("sk")})`} />
      {/* cheek / jaw shading, ear */}
      <path d="M 26 -30 C 18 -22 8 -14 -6 -10" fill="none" stroke={C.skinShade} strokeWidth={3} opacity={0.35} />
      <ellipse cx={-8} cy={-46} rx={8.5} ry={12.5} fill={C.skin} />
      <path d="M -6 -54 C -12 -50 -12 -40 -6 -37" fill="none" stroke={C.skinShade} strokeWidth={2.4} opacity={0.7} />
      {/* hair */}
      {!helmet && style.hair !== "ponytail" && (
        <path d={style.hair === "kid"
          ? "M 30 -74 C 26 -98 2 -110 -22 -104 C -44 -98 -54 -76 -48 -54 C -46 -44 -40 -36 -34 -30 C -30 -44 -24 -56 -20 -62 C -6 -66 14 -70 30 -74 Z"
          : "M 32 -76 C 30 -96 8 -110 -16 -106 C -40 -102 -52 -80 -48 -56 C -46 -44 -40 -34 -32 -28 C -28 -40 -22 -52 -16 -56 C -14 -60 -6 -62 2 -62 C 12 -66 24 -70 32 -76 Z"} fill={hairC} />
      )}
      {!helmet && style.hair === "ponytail" && <path d="M 32 -74 C 28 -98 4 -110 -18 -106 C -42 -100 -50 -78 -44 -54 C -40 -50 -34 -48 -28 -50 C -22 -58 -10 -64 4 -66 C 16 -68 26 -70 32 -74 Z" fill={hairC} />}
      {style.grey && !helmet && <path d="M -18 -58 C -24 -50 -26 -42 -24 -34" fill="none" stroke="#9a9aa0" strokeWidth={4} opacity={0.8} />}
      {/* brow, eye, nose wing, mouth */}
      <path d="M 18 -59 C 24 -61 30 -61 36 -58" fill="none" stroke={hairC} strokeWidth={4.2} strokeLinecap="round" />
      {blink < 0.5 ? (
        <g>
          <path d="M 22 -49 C 26 -52 31 -52 35 -48 C 31 -45.5 26 -45.5 22 -49 Z" fill="#f4ede6" />
          <circle cx={31} cy={-48.6} r={2.9} fill="#2a1c16" />
          <circle cx={31.9} cy={-49.6} r={0.9} fill="#ffffff" />
          <path d="M 21.5 -49.5 C 26 -53.5 31 -53.5 35.5 -48.5" fill="none" stroke="#2a1c16" strokeWidth={1.8} />
        </g>
      ) : (
        <path d="M 22 -48 C 26 -46 31 -46 35 -48" fill="none" stroke="#2a1c16" strokeWidth={1.8} />
      )}
      <path d="M 40 -30 C 42 -27 44 -27 46 -29" fill="none" stroke={C.skinShade} strokeWidth={2} opacity={0.8} />
      <path d={`M 40 -17.5 C 37 ${-16.5 + mouth} 34 ${-16.5 + mouth} 32 -17`} fill="none" stroke="#6d3a2a" strokeWidth={2} strokeLinecap="round" />
      {style.mustache && <path d="M 30 -22 C 34 -24 40 -24 43 -22 C 41 -19.5 35 -19.5 30 -20 Z" fill="#2b2626" />}
      {style.glasses && (
        <g>
          <rect x={20} y={-56} width={19} height={13} rx={4} fill="#cfe2ff" fillOpacity={0.18} stroke="#16181f" strokeWidth={2.6} />
          <path d="M 20 -51 L -4 -48" stroke="#16181f" strokeWidth={2.4} />
        </g>
      )}
      {/* hats */}
      {style.hat === "topi" && (
        <g>
          <path d="M -44 -80 C -40 -98 -38 -118 -34 -128 L 32 -138 C 36 -120 38 -100 36 -80 C 10 -84 -20 -84 -44 -80 Z" fill={`url(#${g("dhaka")})`} />
          <path d="M -44 -80 C -20 -84 10 -84 36 -80 L 36 -88 C 10 -92 -20 -92 -43 -88 Z" fill="#141014" opacity={0.85} />
          <path d="M -34 -128 L 32 -138" stroke="#e8d9bd" strokeWidth={2} opacity={0.6} />
          <path d="M 32 -138 C 36 -120 38 -100 36 -80" fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.18} />
        </g>
      )}
      {helmet && (
        <g>
          <path d={style.hat === "helmetKid" ? "M -56 -40 C -64 -86 -36 -126 6 -126 C 44 -126 60 -98 56 -68 L 46 -66 C 34 -66 26 -66 18 -64 C 10 -58 4 -48 0 -40 C -18 -36 -38 -36 -56 -40 Z" : "M -56 -40 C -64 -86 -36 -126 6 -126 C 44 -126 62 -96 58 -62 L 50 -58 C 40 -60 28 -62 18 -62 L 14 -40 C -10 -36 -36 -36 -56 -40 Z"} fill={`url(#${g("hel")})`} />
          <path d="M 18 -62 C 30 -64 44 -66 58 -64 C 60 -54 58 -46 52 -42 C 40 -44 26 -46 14 -46 Z" fill="#1a2232" opacity={style.hat === "helmetKid" ? 0 : 0.4} />
          <path d="M 26 -60 C 36 -62 46 -62 54 -60" fill="none" stroke="#9fb6e0" strokeWidth={2} opacity={0.5} />
          <path d="M -50 -48 C -30 -44 -6 -42 14 -44" fill="none" stroke="#000" strokeWidth={2.4} opacity={0.25} />
          <path d="M -34 -104 C -16 -118 12 -120 32 -110" fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.5} />
          <path d="M 4 -40 C 8 -26 14 -14 20 -6" fill="none" stroke="#24262e" strokeWidth={2.2} />
          {style.hat === "helmetKid" && <path d="M -40 -96 C -20 -112 10 -114 30 -104" fill="none" stroke="#e0512f" strokeWidth={7} opacity={0.85} />}
        </g>
      )}
    </g>
  );
};

// ---------- the side-view person ----------
const capsule = (l: number, w0: number, w1: number) => {
  const a = w0 / 2, b = w1 / 2;
  return `M ${-a} 0 C ${-a} ${l * 0.45} ${-b} ${l * 0.7} ${-b} ${l} A ${b} ${b} 0 0 0 ${b} ${l} C ${b} ${l * 0.7} ${a} ${l * 0.45} ${a} 0 A ${a} ${a} 0 0 0 ${-a} 0 Z`;
};
const dark = (hex: string, k: number) => {
  const p = parseInt(hex.slice(1), 16);
  const ch = (s: number) => Math.round(((p >> s) & 255) * k);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};

export const SidePerson: React.FC<{
  id: string;
  pose: SidePose;
  outfit: Outfit;
  head: HeadStyle;
  prop?: Prop;
  blink?: number;
  f?: number;
  holdN?: React.ReactNode; // drawn in the near hand's space
  underArm?: React.ReactNode; // torso space, between the far arm and the torso
  carryFront?: React.ReactNode; // torso space, in front of the torso, behind the near arm (a laptop under it)
  mouth?: number;
}> = ({ id, pose, outfit: o, head, prop = PROP.adult, blink = 0, f = 0, holdN, underArm, carryFront, mouth = 0 }) => {
  const P = prop;
  const W = P.width;
  const g = (n: string) => `${id}-${n}`;
  const shY = -P.torso;
  const leg = (l: Limb3, far: boolean) => {
    const [th, fl, ft] = l;
    const trousers = far ? dark(o.bottom, 0.72) : o.bottom;
    const shoe = far ? dark(o.shoes, 0.7) : o.shoes;
    const skinL = far ? dark(C.skin, 0.78) : C.skin;
    const shinAbs = th - fl;
    return (
      <g transform={`rotate(${-th})`}>
        <path d={capsule(P.thigh + 6, 66 * W, 46 * W)} fill={trousers} />
        <g transform={`translate(0 ${P.thigh}) rotate(${fl})`}>
          <path d={capsule(P.shin, 46 * W, 32 * W)} fill={o.shorts ? skinL : trousers} />
          {o.shorts && <path d={capsule(24, 52 * W, 50 * W)} transform="translate(0 -14)" fill={trousers} />}
          <g transform={`translate(0 ${P.shin}) rotate(${shinAbs - ft})`}>
            {/* shoe: ankle at the origin, sole at y = ankle height, toe toward +x after the leg's rotation is undone */}
            <g>
              <path d={`M -16 -12 C -22 0 -24 ${P.ankle - 4} -18 ${P.ankle + 2} L ${P.foot - 14} ${P.ankle + 2} C ${P.foot - 4} ${P.ankle + 2} ${P.foot - 2} ${P.ankle - 8} ${P.foot - 10} ${P.ankle - 14} C ${P.foot * 0.5} ${P.ankle - 20} 14 -14 10 -14 Z`} fill={shoe} />
              <path d={`M -20 ${P.ankle + 2} L ${P.foot - 12} ${P.ankle + 2}`} stroke="#121212" strokeWidth={4} opacity={0.6} />
            </g>
          </g>
        </g>
        {!far && <path d={`M 10 ${P.thigh * 0.3} C 14 ${P.thigh * 0.6} 12 ${P.thigh * 0.85} 8 ${P.thigh}`} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={0.12} />}
      </g>
    );
  };
  const arm = (a: Limb3, far: boolean, hold?: React.ReactNode) => {
    const [sh, el, wr] = a;
    const sleeve = far ? dark(o.jacket ?? o.top, 0.72) : (o.jacket ?? o.top);
    const skinA = far ? dark(C.skin, 0.75) : C.skin;
    const shortS = o.sleeves === "short";
    return (
      <g transform={`translate(${4} ${shY + 16}) rotate(${-sh})`}>
        <path d={capsule(P.upper + 8, 44 * W, 36 * W)} fill={shortS ? skinA : sleeve} />
        {shortS && <path d={capsule(P.upper * 0.5, 50 * W, 44 * W)} transform="translate(0 -6)" fill={sleeve} />}
        <g transform={`translate(0 ${P.upper}) rotate(${-el})`}>
          <path d={capsule(P.fore, 34 * W, 26 * W)} fill={shortS || o.kurta ? skinA : sleeve} />
          {!shortS && !o.kurta && <path d={capsule(18, 38 * W, 36 * W)} transform={`translate(0 ${P.fore - 22})`} fill={dark(sleeve, 0.85)} />}
          {((o.watch && !far) || (o.watchFar && far)) && <rect x={-15 * W} y={P.fore - 14} width={30 * W} height={10} rx={3} fill="#1b1f2a" />}
          <g transform={`translate(0 ${P.fore}) rotate(${-wr})`}>
            {/* hand in profile: palm, four fingers curled together (lines between them), thumb in front */}
            <path d="M -13 -4 C -16 10 -14 26 -6 36 C 0 42 10 40 14 32 C 18 22 16 6 12 -4 Z" fill={skinA} />
            <path d="M -4 20 C 2 22 8 22 12 18 M -6 28 C 0 30 6 30 10 27" fill="none" stroke={dark(C.skin, 0.62)} strokeWidth={1.6} opacity={0.7} />
            <path d="M 8 2 C 18 6 20 16 16 22 C 14 24 10 22 10 18 C 12 14 10 10 6 8 Z" fill={dark(skinA, 1.06)} />
            {hold}
          </g>
        </g>
      </g>
    );
  };
  // torso outline (profile), shoulders at y = −torso
  const T = P.torso;
  const belly = o.belly ?? 0;
  const tPts: [number, number][] = [
    [-40 * W, 14], [-36 * W, -T * 0.25], [-42 * W, -T * 0.62], [-36 * W, -T * 0.92], [-18 * W, -T - 6],
    [14 * W, -T - 6], [32 * W, -T * 0.96], [44 * W, -T * 0.74], [(40 + belly) * W, -T * 0.4], [(42 + belly * 0.6) * W, -T * 0.1], [30 * W, 16], [0, 20],
  ];
  const torso = smooth(tPts);
  const top = o.jacket ?? o.top;
  const headChin: [number, number] = [16 * W, -T - P.neck];
  return (
    <g transform={`translate(0 ${pose.hipY ?? 0})`}>
      <defs>
        <linearGradient id={g("t")} x1={0} x2={1}>
          <stop offset="0" stopColor={dark(top, 0.78)} />
          <stop offset="0.6" stopColor={top} />
          <stop offset="1" stopColor={dark(top, 1.08)} />
        </linearGradient>
      </defs>
      {/* far arm + far leg */}
      <g transform={`rotate(${pose.lean})`}>{arm(pose.armF, true)}{underArm}</g>
      {o.shawl && (
        <path d={`M ${-20 * W} ${-T + 10} C ${-70} ${-T * 0.6} ${-90 - Math.sin(f / 5) * 14} ${-T * 0.2} ${-120 - Math.sin(f / 4 + 1) * 18} ${-T * 0.05 + Math.sin(f / 5) * 10} L ${-96 - Math.sin(f / 4) * 10} ${-T * 0.02} C ${-70} ${-T * 0.3} ${-40} ${-T * 0.6} ${-10 * W} ${-T * 0.7} Z`} fill={dark(o.shawl, 0.85)} />
      )}
      {leg(pose.legF, true)}
      {leg(pose.legN, false)}
      <g transform={`rotate(${pose.lean})`}>
        {/* backpack */}
        {o.pack && (
          <g transform={`translate(${-40 * W} ${-T * 0.5}) scale(${o.pack.size ?? 1})`}>
            <path d="M 4 -88 C -40 -92 -62 -70 -64 -30 C -66 20 -60 60 -40 74 C -20 82 2 78 6 70 Z" fill={o.pack.body} />
            <path d="M -50 -10 C -52 20 -48 46 -34 58" fill="none" stroke={dark(o.pack.body, 1.25)} strokeWidth={3} opacity={0.5} />
            <path d="M -40 -60 C -30 -70 -14 -74 0 -72" fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.15} />
          </g>
        )}
        <path d={torso} fill={`url(#${g("t")})`} />
        {o.kurta && <path d={`M ${-40 * W} ${-T * 0.1} C ${-44 * W} 30 ${-48 * W} 90 ${-44 * W} ${P.thigh * 0.85} L ${46 * W} ${P.thigh * 0.85} C ${44 * W} 90 ${44 * W} 30 ${42 * W} ${-T * 0.1} Z`} fill={`url(#${g("t")})`} />}
        {o.jacket && (
          <g>
            <path d={`M ${30 * W} ${-T * 0.95} C ${22 * W} ${-T * 0.7} ${30 * W} ${-T * 0.3} ${36 * W} 18`} fill="none" stroke={dark(o.jacket, 0.7)} strokeWidth={3} />
            <path d={`M ${24 * W} ${-T - 4} L ${36 * W} ${-T * 0.86} L ${30 * W} ${-T * 0.78} Z`} fill={o.top} />
          </g>
        )}
        {o.hood && <path d={`M ${-34 * W} ${-T - 2} C ${-60 * W} ${-T + 10} ${-56 * W} ${-T + 50} ${-34 * W} ${-T + 56} C ${-26 * W} ${-T + 30} ${-22 * W} ${-T + 10} ${-14 * W} ${-T - 4} Z`} fill={dark(o.top, 0.8)} />}
        {o.hood && <path d={`M ${-6 * W} ${-T + 26} C ${12 * W} ${-T * 0.62} ${36 * W} ${-T * 0.3} ${38 * W} ${-T * 0.22}`} fill="none" stroke={dark(o.top, 0.7)} strokeWidth={3} />}
        {o.tie && <path d={`M ${24 * W} ${-T + 4} L ${30 * W} ${-T + 4} L ${34 * W} ${-T * 0.55} L ${28 * W} ${-T * 0.5} Z`} fill={o.tie} />}
        {o.pack && <path d={`M ${-8 * W} ${-T - 2} C ${10 * W} ${-T * 0.8} ${18 * W} ${-T * 0.55} ${12 * W} ${-T * 0.28}`} fill="none" stroke={o.pack.strap} strokeWidth={9 * W} strokeLinecap="round" />}
        {o.lanyard && (
          <g>
            <path d={`M ${6 * W} ${-T - 2} C ${20 * W} ${-T * 0.85} ${34 * W} ${-T * 0.7} ${40 * W} ${-T * 0.56}`} fill="none" stroke={C.gold} strokeWidth={3} />
            <rect x={34 * W} y={-T * 0.56} width={14} height={20} rx={2} fill="#f4f6fb" transform={`rotate(-8 ${40 * W} ${-T * 0.56})`} />
          </g>
        )}
        {/* neck + head */}
        <path d={`M ${-6 * W} ${-T + 4} L ${-2 * W} ${-T - P.neck + 2} L ${20 * W} ${-T - P.neck + 6} L ${22 * W} ${-T + 2} Z`} fill={C.skinShade} />
        <g transform={`translate(${headChin[0]} ${headChin[1]}) rotate(${pose.head}) scale(${P.head})`}>
          <SideHead id={g("h")} style={head} blink={blink} mouth={mouth} />
        </g>
        {carryFront}
        {arm(pose.armN, false, holdN)}
      </g>
    </g>
  );
};
