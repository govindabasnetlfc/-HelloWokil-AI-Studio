import React from "react";
import { OpenHand, RestHand, PhoneGrip, Sleeve, dirOf, type Cloth } from "../internet-4g/HeroArm";
import { ik2, type HandX, type HeroProps, type Pose } from "../internet-4g/HeroRig";
import { EX, HX, SKIN, exprAt, blinkAt, mixExpr, smooth, speak, type Expr } from "../internet-4g/HeroFace";
import { HAND, Hand } from "../traffic-jam/RigHand";
import { mixC } from "../traffic-jam/CharKtm";
import { HAIR, Head, type HairC, type HeadSpace } from "../holidays/CitHead";

export { EX, HX, exprAt, blinkAt, mixExpr, speak, HAND };
export { mixPose, shoulderAt, toLocal, type Pose } from "../internet-4g/HeroRig";
export type { Expr };

// The startup reel's supporting cast (from the holiday reel's rig, plus a blazer). One skeleton (the 4G film's rig: IK arms, rounded sleeves, a 3D head that
// really turns), six looks. Units: head = 100, root = pelvis centre, crown ~370 above it.
//   Villager  45–50, dhaka topi, greying moustache, cream daura-style shirt, dark waistcoat (इस्टकोट)
//   Employee  30s, office shirt, ID lanyard   Wife  long hair, kurta and shawl
//   Girl      small daughter with two plaits  Student  school uniform, tie, backpack

type Sec = [number, number, number, number];
const TORSO: Sec[] = [[6, 64, 37, 0], [-12, 70, 41, 0], [-34, 73, 44, 1], [-70, 72, 43, 2], [-110, 72, 42, 4], [-150, 74, 43, 5], [-180, 76, 42, 4], [-204, 75, 38, 2], [-222, 68, 32, 0], [-238, 46, 26, -3], [-252, 24, 20, -2]];

type Legs = { base: string; hi: string; sh: string; shoe: string; shoeHi: string; sole: string; sock: string };
export type Look = {
  cloth: Cloth; // shirt and sleeves
  legs: Legs;
  top: "vest" | "office" | "kurti" | "sweater" | "school" | "blazer";
  over?: { base: string; hi: string; sh: string; dp: string }; // waistcoat, shawl, sweater-vest
  hair: HairC;
  head: "topi" | "short" | "long" | "plaits" | "boy";
  cuff: "plain" | "rib";
  w?: number; // body width
  waist?: number; // waist taper
  headK?: number; // head size against the body (children)
  size?: number; // whole figure
  kid?: number; neck?: number; // child face; visible neck length
  soft?: number; age?: number; brow?: number; stubble?: number;
  skirt?: number; // shirt tails below the hip (units)
};

const VILLAGER: Look = {
  cloth: { base: "#e4d9c1", hi: "#f8f0de", sh: "#bcae90", dp: "#8d7f63", rib: "#d9cdb3" },
  legs: { base: "#3d3a42", hi: "#5d5965", sh: "#28262d", shoe: "#4a2f22", shoeHi: "#7a5440", sole: "#1d1512", sock: "#6c6470" },
  top: "vest", over: { base: "#3b3f4e", hi: "#59607a", sh: "#272a37", dp: "#171923" },
  hair: { hi: "#7d7883", base: "#3d3942", lo: "#2a272e", strand: "#a7a3ad", flow: "#6e6975" },
  head: "topi", cuff: "plain", neck: 24, age: 0.85, stubble: 0.5, brow: 1.05, skirt: 58,
};
const EMPLOYEE: Look = {
  cloth: { base: "#8fb4dd", hi: "#c3dbf4", sh: "#5f86b3", dp: "#40618a", rib: "#7ea5d1" },
  legs: { base: "#2c3448", hi: "#4b5774", sh: "#1b2130", shoe: "#2b2422", shoeHi: "#5a4b45", sole: "#120e0d", sock: "#3a4157" },
  top: "office", hair: HAIR, head: "short", cuff: "plain", neck: 34, stubble: 0.25,
};
const WIFE: Look = {
  cloth: { base: "#cf4f6c", hi: "#f0879c", sh: "#9c3350", dp: "#6f1f38", rib: "#e0a63e" },
  legs: { base: "#e9dcc6", hi: "#fbf3e2", sh: "#bfae91", shoe: "#8a5a34", shoeHi: "#c08a56", sole: "#3c2616", sock: "#c98f6b" },
  top: "kurti", over: { base: "#f0c04c", hi: "#ffe08a", sh: "#c08f28", dp: "#8c6414" },
  hair: { hi: "#4a3b3d", base: "#221a1d", lo: "#0f0b0d", strand: "#6b5557", flow: "#483a3d" }, head: "long", cuff: "rib", w: 0.86, waist: 0.86, neck: 26, soft: 1, brow: 0.72, stubble: 0, skirt: 168,
};
const GIRL: Look = {
  cloth: { base: "#ffcf52", hi: "#ffe89b", sh: "#d49a22", dp: "#9a6b10", rib: "#ff7a59" },
  legs: { base: "#4a6fb5", hi: "#7ea0de", sh: "#2f4d86", shoe: "#ff6f61", shoeHi: "#ffb0a6", sole: "#ffffff", sock: "#ffffff" },
  top: "sweater", hair: { hi: "#4a3b3d", base: "#221a1d", lo: "#0f0b0d", strand: "#6b5557", flow: "#483a3d" }, head: "plaits", cuff: "rib", w: 0.8, headK: 1.52, size: 0.56, kid: 1, neck: 20, soft: 0.75, brow: 0.6, stubble: 0,
};
const STUDENT: Look = {
  cloth: { base: "#e8edf6", hi: "#ffffff", sh: "#b6c0d4", dp: "#8490a9", rib: "#dfe6f2" },
  legs: { base: "#33426b", hi: "#566a9f", sh: "#212c4b", shoe: "#1f1d24", shoeHi: "#56525f", sole: "#0d0c10", sock: "#ffffff" },
  top: "school", over: { base: "#2b4c9b", hi: "#4d76d2", sh: "#1c336e", dp: "#122250" },
  hair: HAIR, head: "boy", cuff: "plain", w: 0.86, headK: 1.32, size: 0.76, kid: 0.6, neck: 24, soft: 0.45, brow: 0.8, stubble: 0,
};
// Bank officer: white shirt, grey trousers, a plain blue bank lanyard (no real bank)
const BANKER: Look = {
  cloth: { base: "#dfe7f3", hi: "#ffffff", sh: "#a9b6cc", dp: "#76849f", rib: "#cfd9ea" },
  legs: { base: "#39415a", hi: "#59648a", sh: "#242a3d", shoe: "#2b2422", shoeHi: "#5a4b45", sole: "#120e0d", sock: "#3a4157" },
  top: "office", hair: { hi: "#6d6872", base: "#2f2c34", lo: "#1d1b21", strand: "#8f8a97", flow: "#5a5561" }, head: "short", cuff: "plain", neck: 32, age: 0.5, stubble: 0.1,
};
// Investor: charcoal blazer, white shirt, wine tie
const INVESTOR: Look = {
  cloth: { base: "#39424f", hi: "#5f6b7d", sh: "#252c37", dp: "#141920", rib: "#39424f" },
  legs: { base: "#2b323d", hi: "#4b5666", sh: "#1b2028", shoe: "#1d1714", shoeHi: "#54443c", sole: "#0d0a09", sock: "#2b323d" },
  top: "blazer", hair: { hi: "#a9a4ae", base: "#6b6670", lo: "#47434d", strand: "#c9c5cf", flow: "#8f8a96" }, head: "short", cuff: "plain", neck: 32, age: 0.7, stubble: 0.2,
};
// Programme officer / first customer: maroon kurta
const OFFICER: Look = { ...WIFE, cloth: { base: "#2f7f78", hi: "#6fc2b8", sh: "#1f5b56", dp: "#113c39", rib: "#e0b04c" }, over: { base: "#f3ead6", hi: "#fffaf0", sh: "#cdbf9f", dp: "#a08f69" } };
export const LOOKS = { VILLAGER, EMPLOYEE, WIFE, GIRL, STUDENT, BANKER, INVESTOR, OFFICER };

export type PersonProps = Omit<HeroProps, "only" | "buds" | "crease" | "headOnly" | "cordSway"> & {
  look: Look;
  only?: "body" | "arms" | "legs";
  lap?: React.ReactNode; // torso space, over the body and under the hands (a folder held or on the knees)
  hangR?: React.ReactNode; // hangs straight down from that fist (a bag); drawn behind the fingers
  hangL?: React.ReactNode;
  pack?: boolean; // school bag straps
  seated?: boolean; // three-quarter seat (SIT): feet side-on, near leg in front, no shirt tails
  flat?: boolean; // soles level while the legs move (steps)
};

const limb = (l: number, w0: number, w1: number, bulge = 0) => {
  const a = w0 / 2, b = w1 / 2;
  return `M ${-a} 0 C ${-a - bulge} ${l * 0.35} ${-b} ${l * 0.72} ${-b} ${l} A ${b} ${b} 0 0 0 ${b} ${l} C ${b} ${l * 0.72} ${a + bulge * 0.6} ${l * 0.35} ${a} 0 A ${a} ${a} 0 0 0 ${-a} 0 Z`;
};

// ---------- head wear and hair ----------
// Dhaka topi: a soft cloth cap, a little higher at one side, wrapped round the skull as two rings.
const Topi: React.FC<{ h: HeadSpace; light: number }> = ({ h: { s, c, X, gid }, light }) => {
  const th = Math.atan2(s, c);
  const ring = (rx: number, rz: number, y: (a: number) => number, z0 = -2, n = 12) =>
    Array.from({ length: n + 1 }).map((_, i): [number, number] => { const a = -Math.PI / 2 + (i / n) * Math.PI - th; return [X(rx * Math.sin(a), rz * Math.cos(a) + z0), y(a)]; });
  const low = ring(39.6, 45, (a) => -71 - 10.5 * Math.cos(a));
  const band = ring(40.2, 45.6, (a) => -78.5 - 10.5 * Math.cos(a));
  const top = ring(33.5, 38, (a) => -121 - 3 * Math.cos(a) - 5.5 * Math.sin(a + 0.5));
  const line = (p: [number, number][], cut = true) => smooth(p, false).slice(cut ? 1 : 0);
  const L0 = low[0], R0 = low[low.length - 1], TL = top[0], TR = top[top.length - 1];
  const body = `M ${line(low)} C ${R0[0] + 1.6} ${R0[1] - 16} ${TR[0] + 5} ${TR[1] + 18} ${TR[0]} ${TR[1]} C ${TR[0] - 5} ${TR[1] - 8} ${(TL[0] + TR[0]) / 2 + 8} ${TR[1] - 9.5} ${(TL[0] + TR[0]) / 2} ${(TL[1] + TR[1]) / 2 - 7} C ${(TL[0] + TR[0]) / 2 - 10} ${TL[1] - 8} ${TL[0] + 4} ${TL[1] - 6} ${TL[0]} ${TL[1]} C ${TL[0] - 5} ${TL[1] + 18} ${L0[0] - 1.6} ${L0[1] - 16} ${L0[0]} ${L0[1]} Z`;
  return (
    <g>
      <defs>
        <pattern id={gid("dh")} width={13} height={14} patternUnits="userSpaceOnUse" patternTransform={`translate(${s * 34} -2) skewY(${-4 - 3 * s})`}>
          <rect width={13} height={14} fill="#b3262b" />
          <path d="M 6.5 0.6 L 11.6 7 L 6.5 13.4 L 1.4 7 Z" fill="#1c1720" />
          <path d="M 6.5 3 L 9.7 7 L 6.5 11 L 3.3 7 Z" fill="#f4e6c6" />
          <path d="M 6.5 5 L 8.1 7 L 6.5 9 L 4.9 7 Z" fill="#d8432f" />
          <path d="M 0 5.4 L 1.3 7 L 0 8.6 Z M 13 5.4 L 11.7 7 L 13 8.6 Z" fill="#f2b53a" />
          <path d="M 0 0 L 2.2 0 L 0 2.4 Z M 13 0 L 10.8 0 L 13 2.4 Z M 0 14 L 2.2 14 L 0 11.6 Z M 13 14 L 10.8 14 L 13 11.6 Z" fill="#2f7d52" />
        </pattern>
        <linearGradient id={gid("ds")} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0}><stop offset="0" stopColor="#16060c" stopOpacity={0.62} /><stop offset="0.42" stopColor="#16060c" stopOpacity={0.12} /><stop offset="0.8" stopColor="#fff" stopOpacity={0.16} /><stop offset="1" stopColor="#ffe3b0" stopOpacity={0.34} /></linearGradient>
        <linearGradient id={gid("dv")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fff" stopOpacity={0.16} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#16060c" stopOpacity={0.4} /></linearGradient>
        <clipPath id={gid("dc")}><path d={body} /></clipPath>
      </defs>
      {/* contact shadow on the forehead */}
      <path d={`M ${line(low.map(([x, y]) => [x * 0.93, y + 4.6]))} L ${R0[0]} ${R0[1] - 6} L ${L0[0]} ${L0[1] - 6} Z`} fill="#4a2415" opacity={0.34} />
      <path d={body} fill={`url(#${gid("dh")})`} />
      <g clipPath={`url(#${gid("dc")})`}>
        {/* the folded crown: one long crease and a lighter facet above it */}
        <path d={`M ${TL[0] - 8} ${TL[1] + 17} C ${TL[0] + 14} ${TL[1] - 1} ${TR[0] - 22} ${TR[1] + 2} ${TR[0] + 8} ${TR[1] + 9} L ${TR[0] + 10} -150 L ${TL[0] - 10} -150 Z`} fill="#fff" opacity={0.13} />
        <path d={`M ${TL[0] - 8} ${TL[1] + 17} C ${TL[0] + 14} ${TL[1] - 1} ${TR[0] - 22} ${TR[1] + 2} ${TR[0] + 8} ${TR[1] + 9}`} fill="none" stroke="#1a0a10" strokeWidth={1.8} opacity={0.6} />
        <rect x={-60} y={-150} width={120} height={100} fill={`url(#${gid("ds")})`} />
        <rect x={-60} y={-136} width={120} height={72} fill={`url(#${gid("dv")})`} />
        <path d={`M ${line(band)}`} fill="none" stroke="#1a0a10" strokeWidth={1.3} opacity={0.55} />
        <path d={`M ${line(low)}`} fill="none" stroke="#2a0d12" strokeWidth={3} opacity={0.7} />
      </g>
    </g>
  );
};

const Moustache: React.FC<{ h: HeadSpace; hair: HairC }> = ({ h: { P }, hair }) => (
  <g>
    <path d={`M ${P(0, -21.6, 38.5)} C ${P(-4, -23.4, 38)} ${P(-10.5, -20.6, 33)} ${P(-15.8, -12.6, 28)} C ${P(-11.5, -14.8, 32)} ${P(-5, -16.4, 36)} ${P(0, -16.9, 38)} C ${P(5, -16.4, 36)} ${P(11.5, -14.8, 32)} ${P(15.8, -12.6, 28)} C ${P(10.5, -20.6, 33)} ${P(4, -23.4, 38)} ${P(0, -21.6, 38.5)} Z`} fill={hair.base} />
    <g fill="none" strokeLinecap="round" strokeWidth={0.9}>
      {[-1, 1].map((m) => <path key={m} d={`M ${P(m * 2, -21, 38)} L ${P(m * 5, -17.4, 36)} M ${P(m * 5, -21.4, 37)} L ${P(m * 9, -16.4, 34)} M ${P(m * 8.4, -20, 35)} L ${P(m * 12.4, -14.8, 31)}`} stroke={hair.strand} opacity={0.85} />)}
    </g>
  </g>
);

// Centre-parted long hair; `plait` = one loose plait over a shoulder, `two` = two plaits with ribbons.
const LongHair: React.FC<{ h: HeadSpace; f: number; two?: boolean; ribbon?: string }> = ({ h: { P, X, s, gid }, f, two, ribbon = "#ff414d" }) => {
  const g = `url(#${gid("hair")})`;
  const sway = Math.sin(f / 19) * 1.8;
  const plait = (m: number, len: number, w: number) => {
    const x0 = X(m * 35, -8), n = Math.round(len / 15);
    return (
      <g transform={`rotate(${-m * 5 + sway * 0.6} ${x0} -20)`}>
        {Array.from({ length: n }).map((_, i) => {
          const y = -20 + i * 15, k = 1 - (i / n) * 0.34, x = x0 + m * (3 + i * 1.1) + (i % 2 ? 1.4 : -1.4);
          return <g key={i}><ellipse cx={x} cy={y + 8} rx={w * k} ry={11.5} fill={g} stroke="#0c080a" strokeOpacity={0.55} strokeWidth={0.9} /><path d={`M ${x - w * k * 0.7} ${y + 3} Q ${x} ${y + 12} ${x + w * k * 0.7} ${y + 4}`} fill="none" stroke="#6b5557" strokeWidth={1.1} opacity={0.6} /></g>;
        })}
        {(() => { const x = x0 + m * (3 + n * 1.1), y = -18 + n * 15; return <g><path d={`M ${x - 5} ${y + 2} C ${x - 9} ${y + 14} ${x - 3} ${y + 24} ${x + 1} ${y + 27} C ${x + 7} ${y + 20} ${x + 8} ${y + 10} ${x + 5} ${y + 2} Z`} fill={g} />{two ? <path d={`M ${x} ${y} C ${x - 18} ${y - 13} ${x - 19} ${y + 12} ${x} ${y + 2} C ${x + 19} ${y + 12} ${x + 18} ${y - 13} ${x} ${y} Z`} fill={ribbon} stroke="#8f1320" strokeWidth={0.8} /> : <rect x={x - 6} y={y - 2.5} width={12} height={6} rx={3} fill="#e0a63e" />}</g>; })()}
      </g>
    );
  };
  const side = (m: number) => `M ${P(m * 0.5, -83, 42)} C ${P(m * 12, -84, 40)} ${P(m * 25, -79, 31)} ${P(m * 31.5, -66, 19)} C ${P(m * 34.5, -56, 12)} ${P(m * 35.5, -40, 7)} ${P(m * 34, -22, 4)} L ${P(m * 33, -8, -6)} C ${P(m * 41, -14, -12)} ${P(m * 43.5, -40, -8)} ${P(m * 43, -66, -6)} C ${P(m * 42, -92, -5)} ${P(m * 28, -112, -4)} ${P(m * 0.5, -112, 2)} Z`;
  const far = s > 0 ? -1 : 1; // the side turned away goes first
  return (
    <g>
      <path d={side(far)} fill={g} />
      <path d={side(-far)} fill={g} />
      <path d={`M ${P(0.5, -83, 42)} C ${P(0.5, -96, 34)} ${P(0.5, -106, 18)} ${P(0.5, -112, 2)}`} fill="none" stroke="#b98a68" strokeWidth={1.3} opacity={0.65} />
      <g fill="none" stroke="#6b5557" strokeLinecap="round" opacity={0.55}>
        {[-1, 1].map((m) => <path key={m} strokeWidth={1.3} d={`M ${P(m * 6, -88, 40)} C ${P(m * 22, -88, 32)} ${P(m * 35, -72, 14)} ${P(m * 38, -40, 2)} M ${P(m * 6, -97, 32)} C ${P(m * 24, -98, 22)} ${P(m * 38, -80, 8)} ${P(m * 41, -46, -4)}`} />)}
      </g>
      {two ? <>{plait(-1, 62, 8.6)}{plait(1, 62, 8.6)}</> : <>{plait(1, 104, 10.5)}<circle cx={X(-34.5, 4)} cy={-24} r={2.6} fill="#ffd447" /></>}
    </g>
  );
};

const BoyHair: React.FC<{ h: HeadSpace }> = ({ h: { P, gid } }) => (
  <g>
    <path d={`M ${P(-36, -58, 6)} C ${P(-35, -66, 14)} ${P(-33, -72, 20)} ${P(-29, -73, 26)} L ${P(-24, -67, 32)} L ${P(-19, -76, 36)} L ${P(-11, -69, 40)} L ${P(-5, -78, 41)} L ${P(4, -70, 42)} L ${P(10, -78, 40)} L ${P(18, -70, 37)} L ${P(23, -77, 32)} L ${P(29, -69, 25)} C ${P(33, -70, 20)} ${P(35, -65, 14)} ${P(36, -58, 6)} C ${P(41, -76, 0)} ${P(39, -98, 0)} ${P(26, -108, 0)} C ${P(12, -117, 2)} ${P(-14, -117, 2)} ${P(-27, -107, 0)} C ${P(-40, -97, 0)} ${P(-41, -76, 0)} ${P(-36, -58, 6)} Z`} fill={`url(#${gid("hair")})`} />
    <path d={`M ${P(-20, -98, 24)} C ${P(-8, -106, 26)} ${P(10, -105, 26)} ${P(24, -94, 20)} M ${P(-24, -88, 30)} C ${P(-10, -96, 34)} ${P(8, -96, 34)} ${P(22, -86, 30)}`} fill="none" stroke="#6a6272" strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
  </g>
);

// ---------- the figure ----------
export const Person: React.FC<PersonProps> = ({
  look: K, id, pose, e, f, breath = 1, mess = 0, light = 1, rim = "#ffd9a8", glow = 0, glowColor, shoes = true, walk = false, hideLegs = false, hairLag = 0, extraFront, extraFrontL, heldR, heldL, only, hideEar = 0, lap, hangR, hangL, pack = false, seated = false, flat = false,
}) => {
  const show = (p: string) => only === undefined || only === p;
  const showLegs = !hideLegs && show("legs");
  const g = (n: string) => `${id}-${n}`;
  const w = K.w ?? 1, C = K.cloth, V = K.over ?? { base: C.base, hi: C.hi, sh: C.sh, dp: C.dp }, G = K.legs;
  const taper = (y: number) => 1 - (1 - (K.waist ?? 1)) * Math.exp(-(((y + 96) / 46) ** 2));
  const T = TORSO.map(([y, a, b, z]): Sec => [y, a * w * taper(y), b * w * (0.5 + 0.5 * taper(y)), z]);
  const secAt = (y: number): Sec => {
    for (let i = 0; i < T.length - 1; i++) { const A = T[i], B = T[i + 1]; if (y <= A[0] && y >= B[0]) { const t = (y - A[0]) / (B[0] - A[0]); return [y, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t, A[3] + (B[3] - A[3]) * t]; } }
    return y > T[0][0] ? T[0] : T[T.length - 1];
  };
  const th = pose.yaw * 0.85, s = Math.sin(th), c = Math.cos(th);
  const X = (x: number, z: number) => x * c + z * s;
  const sil = ([, a, b, z]: Sec) => { const hw = Math.sqrt(a * a * c * c + b * b * s * s); return [z * s - hw, z * s + hw]; };
  const front = (x: number, y: number) => { const [, a, b, z] = secAt(y); return X(x * w, z + b * Math.sqrt(Math.max(0, 1 - ((x * w) / a) ** 2))); };
  const FP = (x: number, y: number) => `${front(x, y).toFixed(2)} ${y}`;
  const br = Math.sin(((f / 30) * Math.PI * 2) / 3.6) * breath;
  const torso = smooth([...T.map((t): [number, number] => [sil(t)[1], t[0]]), ...T.map((t): [number, number] => [sil(t)[0], t[0]]).reverse()]);
  const shY = -207 - (pose.shoulderUp ?? 0) - br * 1.6;
  const shR: [number, number] = [X(-66 * w, 0), shY], shL: [number, number] = [X(66 * w, 0), shY];
  const neckY = -263 - br * 1.2;
  const lx = light > 0 ? 1 : -1;

  const arm = (side: "R" | "L") => {
    let [a1, a2] = side === "R" ? pose.armR : pose.armL;
    let a3 = (side === "R" ? pose.armR : pose.armL)[2];
    const [fu, ff] = (side === "R" ? pose.foreR : pose.foreL) ?? [1, 1];
    const sh = side === "R" ? shR : shL, ikT = side === "R" ? pose.ikR : pose.ikL;
    const UA = 140 * fu, FA = 120 * ff;
    if (ikT) [a1, a2] = ik2(sh[0], sh[1], ikT[0], ikT[1], UA, FA, ikT[2]);
    const lift = Math.max(0, -dirOf(a1)[1]);
    const at: [number, number] = [sh[0] * (1 - 0.1 * lift), sh[1] - 13 * lift];
    if (ikT && lift > 0) [a1, a2] = ik2(at[0], at[1], ikT[0], ikT[1], UA, FA, ikT[2]);
    const abs = side === "R" ? pose.handAbsR : pose.handAbsL;
    if (abs !== undefined) {
      a3 = ((((abs - a1 - a2 + 540) % 360) + 360) % 360) - 180;
      if (Math.abs(a3) > 34) a3 = Math.sign(a3) * (34 + (Math.abs(a3) - 34) * 0.15);
    }
    const d1 = dirOf(a1), d2 = dirOf(a1 + a2), d3 = dirOf(a1 + a2 + a3);
    const E: [number, number] = [at[0] + d1[0] * UA, at[1] + d1[1] * UA];
    const W: [number, number] = [E[0] + d2[0] * FA, E[1] + d2[1] * FA];
    const hp = side === "R" ? pose.handR : pose.handL, x: HandX | undefined = side === "R" ? pose.xR : pose.xL;
    const slide = 5 + 9 * Math.max(0, -d2[1]);
    const hang = side === "R" ? hangR : hangL;
    return (
      <g>
        {hang && <g transform={`translate(${W[0] + d3[0] * 42} ${W[1] + d3[1] * 42}) rotate(${-pose.spine})`}>{hang}</g>}
        <g transform={`translate(${W[0]} ${W[1]}) rotate(${a1 + a2 + a3})`}>
          {x?.k === "grip" ? (
            <g transform={side === "R" ? "scale(-1 1)" : undefined}><PhoneGrip id={g(`grip${side}`)} light={side === "R" ? -light : light} flex={x.flex} tap={x.tap} glow={x.glow ?? 1} tilt={x.tilt} /></g>
          ) : x?.k === "open" ? (
            <OpenHand id={g(`open${side}`)} light={light} splay={x.splay} curl={x.curl} lag={x.lag} thumb={x.thumb ?? (side === "R" ? 1 : -1)} />
          ) : x?.k === "rest" ? (
            <RestHand id={g(`rest${side}`)} light={light} curl={x.curl} lag={x.lag} toward={side === "R" ? 1 : -1} />
          ) : (
            <>
              {side === "R" ? heldR : heldL}
              <Hand id={g(`hand${side}`)} {...hp} light={light} />
              {side === "R" ? extraFront : extraFrontL}
            </>
          )}
        </g>
        <Sleeve id={g(`sl${side}`)} S={at} E={E} W={W} light={light} c={C} slide={slide} neck={[X((side === "R" ? -30 : 30) * w, 0), -243]} lift={lift} />
        {/* the shoulder: one soft slope from the collar into the sleeve, no seam on top */}
        {lift < 0.3 && (() => { const m = side === "R" ? -1 : 1, near = m * c * lx > 0, q = (dx: number, dy: number) => `${(at[0] + m * dx).toFixed(1)} ${(at[1] + dy).toFixed(1)}`; return (
          <path d={`M ${q(-20 * c, -30)} C ${q(-8, -26.5)} ${q(8, -24)} ${q(17, -13)} C ${q(22, -6)} ${q(22.4, 2)} ${q(21.6, 12)} L ${q(14, 44)} L ${q(-12, 44)} C ${q(-20, 26)} ${q(-21, 6)} ${q(-20 * c, -30)} Z`} fill={`url(#${g(near ? "yokeL" : "yokeD")})`} opacity={1 - lift / 0.3} />
        ); })()}
        {K.cuff === "plain" && (
          <g transform={`translate(${W[0] - d2[0] * slide} ${W[1] - d2[1] * slide}) rotate(${a1 + a2})`}>
            <path d="M -16.4 -17 C -17.6 -9 -16.8 -2 -15.4 4 Q 0 8.5 15.4 4 C 16.8 -2 17.6 -9 16.4 -17 Q 0 -11.5 -16.4 -17 Z" fill={C.rib} stroke={C.dp} strokeWidth={0.9} strokeOpacity={0.55} />
            <path d={`M ${2 * lx} -12.6 C ${8 * lx} -13 ${13 * lx} -14.4 ${15.4 * lx} -15.4 C ${16.4 * lx} -8 ${15.6 * lx} -2 ${14.4 * lx} 3.2 Q ${8 * lx} 6 ${2 * lx} 6.2 Z`} fill={C.hi} opacity={0.75} />
            <path d="M -15.6 -12.6 Q 0 -7.4 15.6 -12.6" fill="none" stroke={C.dp} strokeWidth={0.8} strokeDasharray="2.4 2" opacity={0.6} />
          </g>
        )}
      </g>
    );
  };

  const leg = (side: "R" | "L") => {
    let [h, k] = side === "R" ? pose.legR : pose.legL;
    let a = (side === "R" ? pose.legR : pose.legL)[2];
    const [ft, fsh] = (side === "R" ? pose.foreLegR : pose.foreLegL) ?? [1, 1];
    const hx = X((side === "R" ? -34 : 34) * w, 0), ikT = side === "R" ? pose.ikLegR : pose.ikLegL;
    if (ikT) [h, k] = ik2(hx, 4, ikT[0], ikT[1], 192 * ft, 182 * fsh, ikT[2]);
    if (ikT && (walk || flat)) a -= h + k;
    const TL = 192 * ft, SL = 182 * fsh, m = side === "R" ? 1 : -1;
    return (
      <g transform={`translate(${hx} 4) rotate(${h})`}>
        <g transform={`translate(0 ${TL}) rotate(${k})`}>
          <g transform={`scale(1 ${fsh})`}>
            <path d={limb(182, 52, 40, 1.5)} fill={`url(#${g("leg")})`} />
            <path d={`M ${-6 * m} 20 C ${-8 * m} 70 ${-7 * m} 120 ${-5 * m} 170`} fill="none" stroke={G.hi} strokeWidth={2} opacity={0.35} />
          </g>
          <g transform={`translate(0 ${SL}) rotate(${a})`}>
            {/* foot from the front, turned a little outward (or side-on when walking) */}
            {shoes && !walk && !seated ? (
              <g transform={`scale(${-m} 1)`}>
                <path d="M -15 -12 L 15 -12 L 14 6 L -14 6 Z" fill={G.sock} />
                <path d="M -17 -2 C -21 8 -23 22 -18 31 C -10 37 16 38 28 33 C 36 28 34 14 24 4 C 20 -1 16 -4 14 -4 C 6 2 -8 3 -17 -2 Z" fill={G.shoe} />
                <path d="M -20 24 C -20 34 -10 38 6 38 C 22 38 32 35 33 25 C 26 31 -10 32 -20 24 Z" fill={G.sole} />
                <path d="M -2 8 C 6 5 16 6 21 13" fill="none" stroke={G.shoeHi} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
              </g>
            ) : (
              <g transform={`scale(${walk || seated ? 1 : -m} 1)`}>
                <path d="M -14 -12 L 14 -14 L 14 4 L -14 6 Z" fill={G.sock} />
                <path d="M -16 -4 C -18 8 -20 16 -18 24 L 62 26 C 72 26 76 20 70 12 C 62 3 44 0 28 -4 C 20 -6 14 -4 8 1 C 0 4 -10 2 -16 -4 Z" fill={G.shoe} />
                <path d="M -19 21 L 73 22 L 72 29 L -18 29 Z" fill={G.sole} />
                <path d="M 24 0 C 34 2 46 4 56 10" fill="none" stroke={G.shoeHi} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
              </g>
            )}
          </g>
          <path d={`M -20.5 ${SL - 15} C -8 ${SL - 11} 8 ${SL - 11} 20.5 ${SL - 15} L 21 ${SL - 3} C 8 ${SL + 1} -8 ${SL + 1} -21 ${SL - 3} Z`} fill={G.sh} opacity={0.9} />
        </g>
        <g transform={`scale(1 ${ft})`}>
          <path d={limb(196, 66, 51, 3)} fill={`url(#${g("leg")})`} />
          {ft > 0.6 && <path d={`M ${8 * m} 30 C ${10 * m} 80 ${9 * m} 130 ${6 * m} 180`} fill="none" stroke={G.hi} strokeWidth={2.4} opacity={0.3} />}
        </g>
        {ft <= 0.6 && <ellipse cx={0} cy={TL * 0.9} rx={24} ry={17} fill={G.hi} opacity={0.28} />}
        <path d={`M -18 ${TL * 0.88} C -8 ${TL * 0.88 + 8} 8 ${TL * 0.88 + 8} 18 ${TL * 0.88}`} fill="none" stroke={G.sh} strokeWidth={1.8} opacity={0.6} />
      </g>
    );
  };

  const line = (d: string, sw = 1.6, o = 0.5, col = C.dp) => <path d={d} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
  const folds = (col: string, o = 0.38) => line(`M ${FP(-62, -190)} C ${FP(-50, -168)} ${FP(-44, -146)} ${FP(-26, -124)} M ${FP(62, -190)} C ${FP(50, -168)} ${FP(44, -146)} ${FP(26, -124)} M ${FP(-66, -88)} C ${FP(-52, -78)} ${FP(-42, -74)} ${FP(-30, -76)} M ${FP(66, -86)} C ${FP(52, -76)} ${FP(44, -72)} ${FP(32, -72)}`, 2.2, o, col);

  const garment = () => {
    if (K.top === "vest") {
      const panel = (m: number) => `M ${FP(m * 21, -248)} C ${FP(m * 30, -247)} ${FP(m * 38, -243)} ${FP(m * 46, -236)} C ${FP(m * 50, -218)} ${FP(m * 50, -200)} ${FP(m * 57, -182)} C ${FP(m * 62, -170)} ${FP(m * 72, -162)} ${X(m * 96, 0)} -156 L ${X(m * 96, 0)} 10 L ${FP(m * 40, 6)} L ${FP(m * 20, 16)} L ${FP(m * 1.5, -4)} L ${FP(m * 1.5, -146)} C ${FP(m * 5, -186)} ${FP(m * 15, -222)} ${FP(m * 21, -248)} Z`;
      return (
        <g>
          {/* the daura crosses over at the chest; band collar, two little ties */}
          <path d={`M ${FP(-20, -248)} L ${FP(20, -248)} L ${FP(4, -140)} L ${FP(-4, -140)} Z`} fill={C.hi} opacity={0.5} />
          {line(`M ${FP(17, -246)} C ${FP(10, -220)} ${FP(0, -190)} ${FP(-9, -160)}`, 2, 0.6)}
          {line(`M ${FP(13, -246)} C ${FP(6, -220)} ${FP(-3, -192)} ${FP(-11, -166)}`, 1.1, 0.35)}
          {line(`M ${FP(5, -206)} C ${FP(9, -200)} ${FP(8, -192)} ${FP(11, -187)} M ${FP(5, -206)} C ${FP(1, -199)} ${FP(3, -193)} ${FP(0, -186)}`, 2.6, 0.9, C.rib)}
          <circle cx={front(5, -206)} cy={-206} r={2.7} fill={C.sh} />
          {[-1, 1].map((m) => (
            <g key={m}>
              <path d={panel(m)} fill={`url(#${g("over")})`} />
              {/* front edge and armhole piping */}
              {line(`M ${FP(m * 21, -248)} C ${FP(m * 15, -222)} ${FP(m * 5, -186)} ${FP(m * 1.5, -146)}`, 2.6, 0.9, m === lx ? V.hi : V.sh)}
              {line(`M ${FP(m * 46, -236)} C ${FP(m * 50, -218)} ${FP(m * 50, -200)} ${FP(m * 57, -182)} C ${FP(m * 62, -170)} ${FP(m * 72, -162)} ${X(m * 96, 0)} -156`, 2.2, 0.8, V.dp)}
              {/* welt pockets */}
              <path d={`M ${FP(m * 20, -58)} L ${FP(m * 50, -64)} L ${FP(m * 50, -55)} L ${FP(m * 20, -49)} Z`} fill={V.sh} stroke={V.dp} strokeWidth={1} />
              {line(`M ${FP(m * 20, -58)} L ${FP(m * 50, -64)}`, 1.4, 0.6, V.hi)}
              {line(`M ${FP(m * 58, -150)} C ${FP(m * 46, -136)} ${FP(m * 34, -126)} ${FP(m * 22, -122)} M ${FP(m * 62, -92)} C ${FP(m * 50, -84)} ${FP(m * 40, -82)} ${FP(m * 30, -84)}`, 2, 0.45, V.dp)}
            </g>
          ))}
          {line(`M ${FP(0, -146)} L ${FP(0, -4)}`, 2, 0.8, V.dp)}
          {[-134, -104, -74, -44].map((y) => <g key={y}><circle cx={front(5, y)} cy={y} r={3.6} fill="#10121a" /><circle cx={front(5, y) + 0.8 * lx} cy={y - 1} r={1.2} fill="#8b93ad" /></g>)}
          <path d={`M ${FP(30, -158)} L ${FP(48, -164)} L ${FP(48, -157)} L ${FP(30, -151)} Z`} fill={V.sh} stroke={V.dp} strokeWidth={0.8} />
        </g>
      );
    }
    if (K.top === "office") {
      return (
        <g>
          {folds(C.dp)}
          <path d={`M ${FP(-5, -232)} L ${FP(5, -232)} L ${FP(5, 6)} L ${FP(-5, 6)} Z`} fill={C.hi} opacity={0.4} />
          {line(`M ${FP(-5, -226)} L ${FP(-5, 4)} M ${FP(5, -226)} L ${FP(5, 4)}`, 1.2, 0.4)}
          {[-200, -166, -132, -98, -64, -30].map((y) => <circle key={y} cx={front(0, y)} cy={y} r={2.6} fill="#f4f8ff" stroke={C.dp} strokeWidth={0.7} />)}
          <path d={`M ${FP(24, -170)} L ${FP(52, -170)} L ${FP(52, -140)} L ${FP(38, -132)} L ${FP(24, -140)} Z`} fill={C.base} stroke={C.dp} strokeWidth={1.3} strokeOpacity={0.6} />
          <path d={`M ${sil(secAt(-8))[0] - 6} -8 L ${sil(secAt(-8))[1] + 6} -8 L 120 20 L -120 20 Z`} fill="#241d1c" />
          <rect x={front(0, -2) - 9} y={-7} width={18} height={12} rx={2} fill="none" stroke="#d6b25a" strokeWidth={2.6} />
          {/* lanyard */}
          {line(`M ${FP(-19, -244)} C ${FP(-16, -200)} ${FP(-8, -150)} ${FP(0, -128)} C ${FP(8, -150)} ${FP(16, -200)} ${FP(19, -244)}`, 4.4, 1, "#2f62c4")}
          <g transform={`translate(${front(0, -126)} -126) rotate(${Math.sin(f / 21) * 1.6})`}><rect x={-15} y={2} width={30} height={40} rx={4} fill="#fff" stroke="#9fb0cc" strokeWidth={1} /><rect x={-15} y={2} width={30} height={9} rx={4} fill="#2f62c4" /><circle cx={0} cy={20} r={5.5} fill="#c9d6ea" /><path d="M -9 34 H 9 M -6 38 H 6" stroke="#9fb0cc" strokeWidth={2} strokeLinecap="round" /></g>
        </g>
      );
    }
    if (K.top === "kurti") {
      return (
        <g>
          {folds(C.dp)}
          <path d={`M ${FP(-17, -248)} C ${FP(-12, -226)} ${FP(-5, -210)} ${FP(0, -202)} C ${FP(5, -210)} ${FP(12, -226)} ${FP(17, -248)} Z`} fill={SKIN.base} />
          {line(`M ${FP(-19, -248)} C ${FP(-14, -226)} ${FP(-6, -208)} ${FP(0, -198)} C ${FP(6, -208)} ${FP(14, -226)} ${FP(19, -248)}`, 5, 1, C.rib)}
          {line(`M ${FP(0, -196)} L ${FP(0, -150)}`, 4, 1, C.rib)}
          {[-188, -174, -160].map((y) => <circle key={y} cx={front(0, y)} cy={y} r={2.2} fill={C.dp} />)}
          {/* shawl: over his-right shoulder, across the chest */}
          <path d={`M ${FP(-50, -236)} C ${FP(-34, -250)} ${FP(-24, -250)} ${FP(-20, -246)} C ${FP(-10, -190)} ${FP(24, -132)} ${X(96, 0)} -92 L ${X(96, 0)} -44 C ${FP(20, -84)} ${FP(-38, -150)} ${FP(-62, -214)} Z`} fill={`url(#${g("over")})`} />
          {line(`M ${FP(-42, -240)} C ${FP(-26, -180)} ${FP(14, -118)} ${X(90, 0)} -78 M ${FP(-32, -246)} C ${FP(-16, -190)} ${FP(22, -128)} ${X(92, 0)} -88 M ${FP(-54, -228)} C ${FP(-34, -168)} ${FP(8, -106)} ${X(90, 0)} -62`, 1.8, 0.55, V.dp)}
        </g>
      );
    }
    if (K.top === "sweater") {
      return (
        <g>
          {folds(C.dp)}
          <path d={`M ${X(-90, 0)} -14 C ${FP(-30, -8)} ${FP(30, -8)} ${X(90, 0)} -14 L ${X(90, 0)} 20 L ${X(-90, 0)} 20 Z`} fill={C.rib} />
          <path d={`M ${X(-90, 0)} -132 C ${FP(-30, -124)} ${FP(30, -124)} ${X(90, 0)} -132 L ${X(90, 0)} -106 C ${FP(30, -98)} ${FP(-30, -98)} ${X(-90, 0)} -106 Z`} fill={C.rib} opacity={0.9} />
          <path d={`M ${FP(-24, -246)} C ${FP(-16, -224)} ${FP(16, -224)} ${FP(24, -246)}`} fill="none" stroke={C.rib} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${front(0, -62) - 1} -46 C ${front(0, -62) - 26} -66 ${front(0, -62) - 14} -86 ${front(0, -62)} -72 C ${front(0, -62) + 14} -86 ${front(0, -62) + 26} -66 ${front(0, -62) + 1} -46 Z`} fill="#fff" opacity={0.9} />
        </g>
      );
    }
    if (K.top === "blazer") {
      return (
        <g>
          {folds(C.dp)}
          <path d={`M ${FP(-24, -250)} L ${FP(24, -250)} L ${FP(3, -112)} L ${FP(-3, -112)} Z`} fill="#f7f9fd" />
          <path d={`M ${FP(-6, -238)} L ${FP(6, -238)} L ${FP(4, -226)} L ${FP(9, -160)} L ${FP(0, -138)} L ${FP(-9, -160)} L ${FP(-4, -226)} Z`} fill="#8e1f33" stroke="#5a0f1e" strokeWidth={1} />
          {line(`M ${FP(0, -112)} L ${FP(0, 8)}`, 2, 0.8, C.dp)}
          {[-1, 1].map((m) => (
            <g key={m}>
              <path d={`M ${FP(m * 24, -250)} C ${FP(m * 32, -246)} ${FP(m * 36, -238)} ${FP(m * 38, -222)} L ${FP(m * 44, -196)} L ${FP(m * 34, -190)} L ${FP(m * 38, -180)} C ${FP(m * 28, -150)} ${FP(m * 12, -124)} ${FP(0, -108)} Z`} fill={m === lx ? C.hi : C.base} stroke={C.dp} strokeWidth={1.6} />
              <rect x={front(m * 40, -58) - 15} y={-62} width={30} height={6} rx={2} fill={C.dp} opacity={0.8} />
            </g>
          ))}
          <path d={`M ${FP(30, -168)} L ${FP(48, -172)} L ${FP(44, -186)} L ${FP(38, -176)} L ${FP(33, -184)} Z`} fill="#f7f9fd" />
          <circle cx={front(0, -100)} cy={-100} r={3.6} fill={C.dp} />
        </g>
      );
    }
    // school: white shirt, sweater-vest, tie
    return (
      <g>
        <path d={`M ${FP(-24, -248)} L ${FP(24, -248)} L ${FP(2, -160)} L ${FP(-2, -160)} Z`} fill={C.hi} />
        <path d={`M ${FP(-24, -248)} C ${FP(-34, -246)} ${FP(-42, -242)} ${FP(-50, -236)} C ${FP(-54, -214)} ${FP(-54, -196)} ${FP(-62, -178)} C ${FP(-66, -168)} ${FP(-74, -160)} ${X(-96, 0)} -154 L ${X(-96, 0)} 20 L ${X(96, 0)} 20 L ${X(96, 0)} -154 C ${FP(74, -160)} ${FP(66, -168)} ${FP(62, -178)} C ${FP(54, -196)} ${FP(54, -214)} ${FP(50, -236)} C ${FP(42, -242)} ${FP(34, -246)} ${FP(24, -248)} L ${FP(0, -164)} Z`} fill={`url(#${g("over")})`} />
        {line(`M ${FP(-24, -248)} L ${FP(0, -164)} L ${FP(24, -248)}`, 6, 1, "#ffd447")}
        {line(`M ${FP(-20.6, -248)} L ${FP(0, -175)} L ${FP(20.6, -248)}`, 2, 0.6, V.dp)}
        <path d={`M ${X(-90, 0)} -12 C ${FP(-30, -6)} ${FP(30, -6)} ${X(90, 0)} -12 L ${X(90, 0)} 20 L ${X(-90, 0)} 20 Z`} fill={V.sh} />
        <path d={`M ${FP(-6, -236)} L ${FP(6, -236)} L ${FP(4, -224)} L ${FP(9, -180)} L ${FP(0, -168)} L ${FP(-9, -180)} L ${FP(-4, -224)} Z`} fill="#c42234" stroke="#7d101d" strokeWidth={1} />
        {line(`M ${FP(-6, -212)} L ${FP(6, -204)} M ${FP(-7, -196)} L ${FP(7, -188)}`, 2.4, 0.9, "#ffd447")}
        {line(`M ${FP(58, -150)} C ${FP(46, -136)} ${FP(34, -126)} ${FP(22, -122)} M ${FP(-58, -150)} C ${FP(-46, -136)} ${FP(-34, -126)} ${FP(-22, -122)} M ${FP(-62, -70)} C ${FP(-50, -62)} ${FP(-40, -60)} ${FP(-30, -62)}`, 2, 0.45, V.dp)}
        {pack && [-1, 1].map((m) => (
          <g key={m}>
            <path d={`M ${FP(m * 36, -246)} C ${FP(m * 44, -214)} ${FP(m * 48, -160)} ${FP(m * 58, -96)} L ${FP(m * 70, -100)} C ${FP(m * 62, -160)} ${FP(m * 58, -214)} ${FP(m * 52, -240)} Z`} fill="#ff9d2e" stroke="#a65a07" strokeWidth={1.2} />
            <rect x={front(m * 54, -140) - 9} y={-146} width={18} height={9} rx={3} fill="#5a2f04" />
          </g>
        ))}
      </g>
    );
  };

  // collars sit over the neck, so they are drawn after the head
  const collar = () => {
    if (K.top === "vest") return (
      <g>
        <path d={`M ${FP(-21, -249)} C ${FP(-18, -262)} ${FP(-14, -264)} ${FP(-11, -261)} C ${FP(-8, -248)} ${FP(2, -240)} ${FP(10, -236)} L ${FP(5, -226)} C ${FP(-8, -230)} ${FP(-18, -238)} ${FP(-21, -249)} Z`} fill={C.base} stroke={C.dp} strokeWidth={1} strokeOpacity={0.6} />
        <path d={`M ${FP(21, -249)} C ${FP(18, -262)} ${FP(14, -264)} ${FP(11, -261)} C ${FP(9, -250)} ${FP(4, -243)} ${FP(-4, -238)} L ${FP(3, -226)} C ${FP(12, -230)} ${FP(19, -238)} ${FP(21, -249)} Z`} fill={C.hi} stroke={C.dp} strokeWidth={1} strokeOpacity={0.6} />
      </g>
    );
    if (K.top === "office" || K.top === "school") return (
      <g>
        {[-1, 1].map((m) => <path key={m} d={`M ${FP(m * 22, -250)} C ${FP(m * 18, -266)} ${FP(m * 14, -266)} ${FP(m * 11, -262)} C ${FP(m * 8, -248)} ${FP(m * 4, -240)} ${FP(0, -234)} L ${FP(m * 17, -214)} C ${FP(m * 23, -226)} ${FP(m * 25, -238)} ${FP(m * 22, -250)} Z`} fill={m === lx ? C.hi : C.base} stroke={C.dp} strokeWidth={1.2} strokeOpacity={0.7} />)}
      </g>
    );
    if (K.top === "blazer") return (
      <g>
        {[-1, 1].map((m) => <path key={m} d={`M ${FP(m * 22, -250)} C ${FP(m * 18, -266)} ${FP(m * 14, -266)} ${FP(m * 11, -262)} C ${FP(m * 8, -248)} ${FP(m * 4, -240)} ${FP(0, -234)} L ${FP(m * 15, -218)} C ${FP(m * 22, -228)} ${FP(m * 25, -238)} ${FP(m * 22, -250)} Z`} fill="#f7f9fd" stroke="#8a93a5" strokeWidth={1.1} strokeOpacity={0.7} />)}
      </g>
    );
    return null;
  };

  const nod = pose.nod ?? 0;
  const over = (h: HeadSpace) => (
    <>
      {K.head === "topi" && (
        <>
          <g fill="none" stroke={K.hair.strand} strokeLinecap="round" strokeWidth={1.2} opacity={0.75}>
            {[-1, 1].filter((m) => m * h.s < 0.5).map((m) => <path key={m} d={`M ${h.P(m * 34.4, -66, 9)} L ${h.P(m * 34, -56, 8)} M ${h.P(m * 32.6, -65, 13)} L ${h.P(m * 32.8, -53, 11)} M ${h.P(m * 35.6, -60, 5)} L ${h.P(m * 34.8, -48, 5)}`} />)}
          </g>
          <Moustache h={h} hair={K.hair} />
          <Topi h={h} light={light} />
        </>
      )}
      {K.head === "long" && <LongHair h={h} f={f} />}
      {K.head === "plaits" && <LongHair h={h} f={f} two />}
      {K.head === "boy" && <BoyHair h={h} />}
    </>
  );
  const skirt = K.skirt && !hideLegs && !seated && show("legs") ? K.skirt : 0;

  return (
    <g transform={K.size ? `scale(${K.size})` : undefined}>
      <defs>
        <linearGradient id={g("shirt")} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0}><stop offset="0" stopColor={C.sh} /><stop offset="0.5" stopColor={C.base} /><stop offset="0.985" stopColor={C.hi} /><stop offset="1" stopColor={rim} /></linearGradient>
        <linearGradient id={g("over")} gradientUnits="userSpaceOnUse" x1={-76 * lx} x2={76 * lx} y1={0} y2={0}><stop offset="0" stopColor={V.sh} /><stop offset="0.5" stopColor={V.base} /><stop offset="0.96" stopColor={V.hi} /><stop offset="1" stopColor={rim} stopOpacity={0.9} /></linearGradient>
        <linearGradient id={g("leg")} x1={light > 0 ? 0 : 1} x2={light > 0 ? 1 : 0}><stop offset="0" stopColor={G.sh} /><stop offset="0.55" stopColor={G.base} /><stop offset="0.92" stopColor={G.hi} /><stop offset="1" stopColor={G.base} /></linearGradient>
        {(["yokeL", "yokeD"] as const).map((k) => <linearGradient key={k} id={g(k)} x1={0} x2={0} y1={0} y2={1}><stop offset="0.12" stopColor={mixC(k === "yokeL" ? C.base : C.sh, k === "yokeL" ? C.hi : C.base, 0.6)} /><stop offset="1" stopColor={mixC(k === "yokeL" ? C.base : C.sh, k === "yokeL" ? C.hi : C.base, 0.6)} stopOpacity={0} /></linearGradient>)}
        <radialGradient id={g("ao")}><stop offset="0" stopColor="#0b1428" stopOpacity={0.45} /><stop offset="1" stopColor="#0b1428" stopOpacity={0} /></radialGradient>
        <clipPath id={g("tclip")}><path d={K.top === "vest" && !hideLegs ? `${torso} M ${sil(secAt(0))[0] - 2} 0 H ${sil(secAt(0))[1] + 2} V 30 H ${sil(secAt(0))[0] - 2} Z` : torso} /></clipPath>
      </defs>
      {showLegs && leg(seated ? "L" : "R")}
      {showLegs && leg(seated ? "R" : "L")}
      {showLegs && <path d={`M ${X(-62 * w, 0)} -24 L ${X(62 * w, 0)} -24 C ${X(64 * w, 0)} -4 ${X(66 * w, 0)} 12 ${X(64 * w, 0)} 26 C ${X(40 * w, 30)} 32 ${X(14 * w, 34)} 36 ${X(0, 36)} 44 C ${X(-14 * w, 34)} 36 ${X(-40 * w, 30)} 32 ${X(-64 * w, 0)} 26 C ${X(-66 * w, 0)} 12 ${X(-64 * w, 0)} -4 ${X(-62 * w, 0)} -24 Z`} fill={`url(#${g("leg")})`} />}
      {skirt > 0 && (
        <g>
          <path d={`M ${sil(secAt(-20))[0]} -22 L ${sil(secAt(-20))[1]} -22 C ${sil(secAt(0))[1] + 6} 0 ${sil(secAt(0))[1] + 9} ${skirt * 0.6} ${sil(secAt(0))[1] + 9} ${skirt} C ${X(40 * w, 20)} ${skirt + 8} ${X(14 * w, 30)} ${skirt + 6} ${X(0, 34)} ${skirt + 7} C ${X(-14 * w, 30)} ${skirt + 8} ${X(-40 * w, 20)} ${skirt + 5} ${sil(secAt(0))[0] - 9} ${skirt} C ${sil(secAt(0))[0] - 9} ${skirt * 0.6} ${sil(secAt(0))[0] - 6} 0 ${sil(secAt(-20))[0]} -22 Z`} fill={`url(#${g("shirt")})`} />
          {line(`M ${X(-34 * w, 26)} 8 C ${X(-36 * w, 26)} ${skirt * 0.5} ${X(-38 * w, 24)} ${skirt * 0.8} ${X(-37 * w, 24)} ${skirt} M ${X(22 * w, 30)} 10 C ${X(24 * w, 30)} ${skirt * 0.5} ${X(25 * w, 28)} ${skirt * 0.8} ${X(24 * w, 28)} ${skirt + 2}`, 2.4, 0.45)}
          {line(`M ${sil(secAt(0))[0] - 8} ${skirt - 6} C ${X(-40 * w, 20)} ${skirt} ${X(40 * w, 20)} ${skirt + 1} ${sil(secAt(0))[1] + 8} ${skirt - 6}`, 1.2, 0.5)}
          <path d={`M ${sil(secAt(-20))[0]} -14 L ${sil(secAt(-20))[1]} -14 L ${sil(secAt(0))[1] + 5} 20 C ${X(20, 30)} 28 ${X(-20, 30)} 28 ${sil(secAt(0))[0] - 5} 20 Z`} fill="#1a1510" opacity={0.22} />
        </g>
      )}
      <g transform={`rotate(${pose.spine})`}>
        {show("arms") && pose.behindR && arm("R")}
        {show("arms") && pose.behindL && arm("L")}
        {show("body") && pack && <path d={`M ${X(-46, -40)} -232 C ${X(-40, -40)} -262 ${X(40, -40)} -262 ${X(46, -40)} -232 L ${X(72, -40)} -190 L ${X(76, -40)} -30 L ${X(-76, -40)} -30 L ${X(-72, -40)} -190 Z`} fill="#d9780f" stroke="#8a4a06" strokeWidth={2} />}
        {show("body") && (
          <g transform={`translate(0 -55) scale(${1 + br * 0.006} ${1 + br * 0.01}) translate(0 55)`}>
            <path d={torso} fill={`url(#${g("shirt")})`} />
            <g clipPath={`url(#${g("tclip")})`}>
              {garment()}
              <ellipse cx={shR[0] + 6} cy={-176} rx={22} ry={42} fill={`url(#${g("ao")})`} opacity={0.55} />
              <ellipse cx={shL[0] - 6} cy={-176} rx={22} ry={42} fill={`url(#${g("ao")})`} opacity={0.55} />
            </g>
            <g transform={`translate(${X(0, -2)} ${neckY + nod * 0.5}) rotate(${pose.head} 0 -24)`}>
              <g transform={`scale(${(K.headK ?? 1) * (1 + 0.07 * (K.kid ?? 0))} ${K.headK ?? 1}) translate(0 ${nod * 0.2}) scale(1 ${1 - Math.abs(nod) * 0.004})`}>
                <Head id={g("head")} e={e} yaw={pose.headYaw} mess={mess} light={light} rim={rim} glow={glow} glowColor={glowColor} hairLag={hairLag} f={f} hideEar={hideEar}
                  hair={K.hair} crop={K.head !== "short"} stubble={K.stubble ?? 0.35} soft={K.soft ?? 0} age={K.age ?? 0} brow={K.brow ?? 1} kid={K.kid ?? 0} neckLen={(K.neck ?? 46) / (K.headK ?? 1)} over={over} />
              </g>
            </g>
            {collar()}
          </g>
        )}
        {show("arms") && lap}
        {show("arms") && !pose.behindR && arm("R")}
        {show("arms") && !pose.behindL && arm("L")}
      </g>
    </g>
  );
};

type P = Omit<PersonProps, "look">;
export const Villager: React.FC<P> = (p) => <Person {...p} look={VILLAGER} />;
export const Employee: React.FC<P> = (p) => <Person {...p} look={EMPLOYEE} />;
export const Wife: React.FC<P> = (p) => <Person {...p} look={WIFE} />;
export const Girl: React.FC<P> = (p) => <Person {...p} look={GIRL} />;
export const Banker: React.FC<P> = (p) => <Person {...p} look={BANKER} />;
export const Investor: React.FC<P> = (p) => <Person {...p} look={INVESTOR} />;
export const Officer: React.FC<P> = (p) => <Person {...p} look={OFFICER} />;
export const Student: React.FC<P> = (p) => <Person {...p} look={STUDENT} pack={p.pack ?? true} />;

// ---------- poses ----------
export const STAND: Pose = {
  yaw: 0.06, spine: 0, head: 0, headYaw: 0.05,
  armR: [11, -15, 2], armL: [-11, 15, -2],
  handR: HAND.relaxed, handL: { ...HAND.relaxed, side: -1 },
  legR: [2, 0, 0], legL: [-2, 0, 0],
  xR: { k: "rest" }, xL: { k: "rest" },
};
// Sitting on an edge, turned three-quarters to screen-right: thighs run forward, shins hang down. Pass `seated`.
export const SIT: Pose = {
  ...STAND, yaw: 0.42, headYaw: 0.4, foreLegR: [0.74, 0.93], foreLegL: [0.66, 0.9], legR: [-63, 60, 3], legL: [-60, 58, 2],
};
// A fist round a handle (for hangR / hangL).
export const FIST = { view: "back" as const, curl: [0.86, 0.9, 0.95, 1] as [number, number, number, number], spread: 0.5, thumb: 26, thumbCurl: 1.3 };

// ---------- props ----------
// The office folder: papers inside, a string tie, "कागजात" on the label. Origin = its centre.
export const Folder: React.FC<{ id: string; w?: number; h?: number; papers?: number; tone?: "blue" | "manila"; label?: string }> = ({ id, w = 150, h = 196, papers = 1, tone = "blue", label = "कागजात" }) => {
  const c = tone === "blue" ? ["#2f62c4", "#5b8df0", "#1d3f86"] : ["#e0b469", "#f5d79b", "#a67a32"];
  return (
    <g>
      <defs><linearGradient id={`${id}-fo`} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor={c[1]} /><stop offset="0.55" stopColor={c[0]} /><stop offset="1" stopColor={c[2]} /></linearGradient></defs>
      <path d={`M ${-w / 2} ${-h / 2 - 4} h ${w * 0.36} l 10 12 h ${w * 0.64 - 10} V ${h / 2} H ${-w / 2} Z`} fill={c[2]} />
      {papers > 0 && (
        <g>
          <rect x={-w / 2 + 12} y={-h / 2 - 15 * papers} width={w - 26} height={h * 0.6} rx={2} fill="#dfe5ee" transform="rotate(1.8)" />
          <rect x={-w / 2 + 9} y={-h / 2 - 10 * papers} width={w - 22} height={h * 0.6} rx={2} fill="#ffffff" transform="rotate(-1)" />
          <path d={`M ${-w / 2 + 22} ${-h / 2 - 2} h ${w * 0.46}`} stroke="#aab4c6" strokeWidth={3} strokeLinecap="round" />
        </g>
      )}
      <path d={`M ${-w / 2 - 1} ${-h / 2 + 12} H ${w / 2 - 6} Q ${w / 2 + 1} ${-h / 2 + 12} ${w / 2 + 1} ${-h / 2 + 20} V ${h / 2 - 7} Q ${w / 2 + 1} ${h / 2} ${w / 2 - 6} ${h / 2} H ${-w / 2 + 6} Q ${-w / 2 - 1} ${h / 2} ${-w / 2 - 1} ${h / 2 - 7} Z`} fill={`url(#${id}-fo)`} />
      <path d={`M ${-w / 2} ${-h / 2 + 13} H ${w / 2 - 6}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
      <rect x={-w * 0.32} y={-h * 0.2} width={w * 0.64} height={h * 0.21} rx={4} fill="#fffaf0" />
      <text x={0} y={-h * 0.055} textAnchor="middle" fontFamily="Mukta, sans-serif" fontWeight={800} fontSize={h * 0.125} fill="#22304f">{label}</text>
      <path d={`M ${-w * 0.24} ${h * 0.1} h ${w * 0.48} M ${-w * 0.24} ${h * 0.17} h ${w * 0.34}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

// A small travel bag. Origin = the top of the handles (where the fist holds it).
export const Bag: React.FC<{ id: string; swing?: number; w?: number }> = ({ id, swing = 0, w = 170 }) => {
  const h = w * 0.56, y0 = w * 0.36;
  return (
    <g transform={`rotate(${swing})`}>
      <defs><linearGradient id={`${id}-bg`} x1={0} x2={1} y1={0} y2={0.5}><stop offset="0" stopColor="#6d2f34" /><stop offset="0.5" stopColor="#a04a4a" /><stop offset="1" stopColor="#c9716a" /></linearGradient></defs>
      <path d={`M ${-w * 0.25} ${y0 + 10} C ${-w * 0.24} ${w * 0.08} ${-w * 0.12} -4 0 -4 C ${w * 0.12} -4 ${w * 0.24} ${w * 0.08} ${w * 0.25} ${y0 + 10}`} fill="none" stroke="#3a1a1d" strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${-w * 0.44} ${y0 + 6} C ${-w * 0.3} ${y0 - 7} ${w * 0.3} ${y0 - 7} ${w * 0.44} ${y0 + 6} C ${w * 0.54} ${y0 + 20} ${w * 0.53} ${y0 + h - 14} ${w * 0.46} ${y0 + h} C ${w * 0.3} ${y0 + h + 6} ${-w * 0.3} ${y0 + h + 6} ${-w * 0.46} ${y0 + h} C ${-w * 0.53} ${y0 + h - 14} ${-w * 0.54} ${y0 + 20} ${-w * 0.44} ${y0 + 6} Z`} fill={`url(#${id}-bg)`} />
      <path d={`M ${-w * 0.45} ${y0 + 11} C ${-w * 0.3} ${y0 + 1} ${w * 0.3} ${y0 + 1} ${w * 0.45} ${y0 + 11}`} fill="none" stroke="#f0d9a8" strokeWidth={2.6} strokeDasharray="5 3.4" />
      <path d={`M ${-w * 0.27} ${y0 + 4} L ${-w * 0.27} ${y0 + h + 3} M ${w * 0.27} ${y0 + 4} L ${w * 0.27} ${y0 + h + 3}`} stroke="#4b2024" strokeWidth={9} />
      <rect x={-w * 0.17} y={y0 + h * 0.36} width={w * 0.34} height={h * 0.46} rx={7} fill="#7d383b" stroke="#4b2024" strokeWidth={2} />
      <path d={`M ${-w * 0.15} ${y0 + h * 0.46} H ${w * 0.15}`} stroke="#f0d9a8" strokeWidth={2} strokeDasharray="4 3" />
      <path d={`M ${w * 0.4} ${y0 + 20} C ${w * 0.45} ${y0 + 36} ${w * 0.45} ${y0 + h - 24} ${w * 0.4} ${y0 + h - 12}`} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};
