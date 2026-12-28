import React from "react";
import { rand } from "../traffic-jam/theme";

// The people of the photocopy reel: a new flat editorial drawing style, made for this film.
// Clean shapes, one crisp shade plane, small calm features. Units: head = 100, hips at (0, 0), feet at y = 368, crown about -352.
// Everybody is drawn facing screen-right; `flip` turns the whole person, `headFlip` only the head (looking back).
export type XY = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L2 = (a: XY, b: XY, t: number): XY => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const curve = (p: XY[], closed = true) => {
  const n = p.length, g = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += ` C ${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};

// Dhaka cloth: a woven diamond and zigzag pattern, drawn as an SVG pattern
const DhakaDef: React.FC<{ id: string; c: Dh; k?: number; r?: number }> = ({ id, c, k = 1, r = 0 }) => (
  <pattern id={id} width={24} height={20} patternUnits="userSpaceOnUse" patternTransform={`rotate(${r}) scale(${k})`}>
    <rect width={24} height={20} fill={c[0]} /><path d="M 12 1 L 18 7 L 12 13 L 6 7 Z" fill={c[1]} /><path d="M 12 4 L 15 7 L 12 10 L 9 7 Z" fill={c[2]} /><path d="M 0 1 L 3 7 L 0 13 Z M 24 1 L 21 7 L 24 13 Z" fill={c[3]} /><path d="M 0 18 L 4 15 L 8 18 L 12 15 L 16 18 L 20 15 L 24 18" fill="none" stroke={c[1]} strokeWidth={1.7} /><path d="M 12 0 V 1 M 0 14.2 H 24" stroke={c[2]} strokeWidth={0.8} opacity={0.6} />
  </pattern>
);

// ---------- looks ----------
export type Look = {
  skin: string; skinSh: string; lip: string;
  hair: "crop" | "side" | "bun" | "long" | "topi" | "bald"; hairC: string; hairHi: string;
  beard?: number; mous?: number; glasses?: boolean; age?: number; lash?: boolean;
  top: "jacket" | "vest" | "shirt" | "kurta" | "hoodie" | "coat" | "istkot" | "sari"; c1: string; c1Sh: string; c2: string; // c1 outer, c2 inner
  leg: string; legSh: string; shoe: string; pack?: string; packSh?: string; badge?: boolean; shawl?: string;
  topi?: Dh; daura?: boolean; jhola?: Dh; shawlD?: Dh; cloth?: Dh; rolled?: boolean; gamchha?: boolean; tika?: boolean; pote?: boolean; stick?: boolean; // ढाका टोपी, दौरा, झोला, पछ्यौरा, ढाकाको इस्टकोट, गम्छा, टीका, पोते
};
export type Dh = [string, string, string, string]; // ground and three threads of a Dhaka cloth
export const DH: Record<string, Dh> = { pink: ["#c8304a", "#fff3dc", "#1d2540", "#f2b23c"], classic: ["#a92f2c", "#f6e7c4", "#16181f", "#e0a035"], old: ["#5f2b2b", "#d9c39a", "#171519", "#a97a35"], green: ["#1f6b57", "#fff3dc", "#c8304a", "#f2b23c"], blue: ["#27407c", "#fff3dc", "#d3394b", "#f2b23c"], cream: ["#f3e6c8", "#c8304a", "#1d2540", "#2d7f6b"] };
export const LOOK: Record<string, Look> = {
  // the citizen, the same person in every scene: Dhaka topi, istkot over a cream shirt, a Dhaka jhola
  citizen: { skin: "#bd8258", skinSh: "#9c623f", lip: "#94513d", hair: "crop", hairC: "#17161c", hairHi: "#3b3a47", beard: 0.5, mous: 0.75, top: "istkot", c1: "#37425f", c1Sh: "#252e47", c2: "#f6efdf", leg: "#6a5a4a", legSh: "#4e4136", shoe: "#eef0f3", topi: DH.pink, jhola: DH.green },
  // the officer: daura-suruwal, black coat, topi, office card
  officer: { skin: "#b57a52", skinSh: "#935b3b", lip: "#8b4c39", hair: "side", hairC: "#2a282e", hairHi: "#6b6873", mous: 1, glasses: true, age: 0.7, top: "coat", c1: "#30333f", c1Sh: "#1f222c", c2: "#e9e0cc", leg: "#e4dbc7", legSh: "#c3b89f", shoe: "#1f1a18", badge: true, daura: true, topi: DH.classic },
  // sari, cholo, pote, tika
  didi: { skin: "#c58b62", skinSh: "#a36a45", lip: "#a04a45", hair: "bun", hairC: "#1c181c", hairHi: "#43383f", lash: true, top: "sari", c1: "#c22f45", c1Sh: "#94203a", c2: "#1f6b57", leg: "#c22f45", legSh: "#94203a", shoe: "#6b4a35", tika: true, pote: true },
  baje: { skin: "#a96f49", skinSh: "#875333", lip: "#7f4635", hair: "topi", hairC: "#b9b6b4", hairHi: "#dddad6", mous: 1, age: 1, top: "istkot", c1: "#6b5b4d", c1Sh: "#4e4137", c2: "#efe8da", leg: "#e6dfcf", legSh: "#c4bba7", shoe: "#3a2f29", daura: true, topi: DH.old, tika: true },
  student: { skin: "#c78d63", skinSh: "#a56c46", lip: "#a24e47", hair: "long", hairC: "#1a171c", hairHi: "#40363f", lash: true, top: "kurta", c1: "#e2a33c", c1Sh: "#b77a20", c2: "#fff3dc", leg: "#f3ead8", legSh: "#d2c6ad", shoe: "#8a3b34", pack: "#3a4a78", packSh: "#28345a", shawlD: DH.pink, tika: true },
  worker: { skin: "#a86e49", skinSh: "#865233", lip: "#7e4535", hair: "crop", hairC: "#19181d", hairHi: "#3c3a44", mous: 0.9, beard: 0.7, top: "shirt", c1: "#7d8fb3", c1Sh: "#5d6d90", c2: "#7d8fb3", leg: "#4a4038", legSh: "#352d27", shoe: "#2f2a28", rolled: true, gamchha: true },
  dev: { skin: "#be8359", skinSh: "#9d6440", lip: "#95523e", hair: "side", hairC: "#17161c", hairHi: "#3b3a47", glasses: true, top: "istkot", c1: "#a92f2c", c1Sh: "#7a1f22", c2: "#f2f4f8", leg: "#2b3145", legSh: "#1d2231", shoe: "#ffffff", cloth: DH.classic },
};

// ---------- faces ----------
export type Face = { br: number; tilt: number; lid: number; sm: number; op: number; rd: number; gx: number; gy: number };
const F0: Face = { br: 0, tilt: 0, lid: 1, sm: 0.1, op: 0, rd: 0, gx: 0.2, gy: 0 };
const fc = (o: Partial<Face>): Face => ({ ...F0, ...o });
export const FACE = {
  calm: fc({ sm: 0.35 }), tired: fc({ lid: 0.62, sm: -0.35, tilt: 0.45, br: 0.1, gy: 0.35 }), worry: fc({ br: 0.7, tilt: 0.9, sm: -0.6, lid: 1.05 }),
  shock: fc({ br: 1.3, tilt: 0.35, lid: 1.35, op: 0.75, rd: 0.8, sm: -0.1 }), annoyed: fc({ br: -0.45, tilt: -0.8, lid: 0.78, sm: -0.75 }), look: fc({ gy: 0.8, lid: 0.82, sm: 0 }),
  hope: fc({ br: 0.65, tilt: 0.25, sm: 0.6, lid: 1.12 }), smile: fc({ br: 0.5, sm: 1, lid: 0.9 }), laugh: fc({ br: 0.7, sm: 1.05, op: 0.5, lid: 0.8 }), flat: fc({ lid: 0.7, sm: -0.2, br: -0.05 }), huh: fc({ br: 0.9, tilt: 0.1, sm: -0.3, lid: 1.1, gx: 0.6 }),
};
export const mixFace = (a: Face, b: Face, t: number): Face => Object.fromEntries((Object.keys(a) as (keyof Face)[]).map((k) => [k, lerp(a[k], b[k], t)])) as Face;
export const talk = (e: Face, o: number): Face => ({ ...e, op: Math.max(e.op, o) });

// ---------- poses ----------
export type HandK = "rest" | "grip" | "open" | "point" | "fist";
export type Arm = { x: number; y: number; b?: 1 | -1; h?: HandK; a?: number }; // hand target from that shoulder, elbow side, hand shape, absolute hand angle (0 = down, 90 = screen-right... see `dir`)
export type Pose = { turn: number; lean: number; tilt: number; nod: number; hturn?: number; hy: number; n: Arm; f: Arm; ln: XY; lf: XY; fn?: number; ff?: number };
export const P0: Pose = { turn: 0.75, lean: 0, tilt: 0, nod: 0, hy: 0, n: { x: 2, y: 210, b: -1, h: "rest" }, f: { x: 22, y: 209, b: -1, h: "rest" }, ln: [-22, 366], lf: [26, 366] };
export const ps = (o: Partial<Pose>): Pose => ({ ...P0, ...o });
const mixArm = (a: Arm, b: Arm, t: number): Arm => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), b: t < 0.5 ? a.b : b.b, h: t < 0.5 ? a.h : b.h, a: a.a !== undefined && b.a !== undefined ? lerp(a.a, b.a, t) : t < 0.5 ? a.a : b.a });
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  turn: lerp(a.turn, b.turn, t), lean: lerp(a.lean, b.lean, t), tilt: lerp(a.tilt, b.tilt, t), nod: lerp(a.nod, b.nod, t), hturn: lerp(a.hturn ?? a.turn, b.hturn ?? b.turn, t), hy: lerp(a.hy, b.hy, t),
  n: mixArm(a.n, b.n, t), f: mixArm(a.f, b.f, t), ln: L2(a.ln, b.ln, t), lf: L2(a.lf, b.lf, t), fn: lerp(a.fn ?? 0, b.fn ?? 0, t), ff: lerp(a.ff ?? 0, b.ff ?? 0, t),
});
// A track of keys [frame, value, length]: eases with a small settle, never a linear slide.
const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 2.6));
export const track = <T,>(f: number, keys: [number, T, number?][], mix: (a: T, b: T, t: number) => T): T => {
  let c = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [k, v, d = 12] = keys[i]; if (f < k) break; c = mix(c, v, settle((f - k) / d)); }
  return c;
};
// One walking step per 15 frames; `p` in steps. Feet stay on the ground while they carry the weight.
export const walk = (p: number, o: Partial<Pose> = {}, stride = 78): Pose => {
  const leg = (q: number): [XY, number] => { const u = ((q % 2) + 2) % 2; if (u < 1) return [[stride * (0.5 - u) + 2, 366], 0]; const s = u - 1, e = s * s * (3 - 2 * s); return [[stride * (e - 0.5) + 2, 366 - Math.sin(Math.PI * s) * 34], 26 * Math.sin(Math.PI * s) - 16 * Math.max(0, s - 0.55)]; };
  const [a, ra] = leg(p), [b, rb] = leg(p + 1), sw = Math.sin(p * Math.PI + 0.2);
  return ps({ hy: 5 - Math.abs(Math.sin(p * Math.PI)) * 7, lean: 3, ln: a, lf: b, fn: ra, ff: rb, n: { x: 8 - sw * 58, y: 204 - Math.max(0, -sw) * 26 - Math.max(0, sw) * 6, b: -1, h: "rest" }, f: { x: 20 + sw * 58, y: 204 - Math.max(0, sw) * 26 - Math.max(0, -sw) * 6, b: -1, h: "rest" }, ...o });
};

const ik = (s: XY, t: XY, a: number, b: number, bend: number): [XY, XY] => {
  let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy); const m = (a + b) * 0.998;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; } d = Math.max(d, Math.abs(a - b) + 1);
  const g = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), u = Math.atan2(dy, dx) + bend * g;
  return [[s[0] + Math.cos(u) * a, s[1] + Math.sin(u) * a], [s[0] + dx, s[1] + dy]];
};
// tapered limb as one outline
const taper = (a: XY, b: XY, wa: number, wb: number) => {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an), ny = Math.cos(an), k = (p: XY, w: number, s: number) => `${(p[0] + nx * w * s).toFixed(1)} ${(p[1] + ny * w * s).toFixed(1)}`;
  return `M ${k(a, wa, 1)} L ${k(b, wb, 1)} A ${wb} ${wb} 0 0 0 ${k(b, wb, -1)} L ${k(a, wa, -1)} A ${wa} ${wa} 0 0 0 ${k(a, wa, 1)} Z`;
};

// ---------- hands (wrist at 0,0, fingers towards +y, thumb towards +x) ----------
const Digit: React.FC<{ a: XY; b: XY; w: number; c: string; s: string }> = ({ a, b, w, c, s }) => (<><path d={`M ${a.join(" ")} L ${b.join(" ")}`} stroke={s} strokeWidth={w + 2.2} strokeLinecap="round" /><path d={`M ${a.join(" ")} L ${b.join(" ")}`} stroke={c} strokeWidth={w} strokeLinecap="round" /></>);
const HandBack: React.FC<{ k: HandK; l: Look; dark?: boolean }> = ({ k, l, dark }) => {
  const c = dark ? l.skinSh : l.skin, s = dark ? "rgba(60,25,10,.35)" : l.skinSh;
  if (k === "rest") return (
    <g><path d="M -11.5 -8 C -14 6 -16 18 -15 28 C -14 38 -10 46 -3 48 C 5 49.5 10 45 11.5 37 C 13 26 12.5 8 11 -8 Z" fill={c} /><path d="M -10 34 C -9.6 40 -8 44 -5 46.6 M -4 34 C -3.6 41 -2 45 1 47.4 M 2.4 33 C 3 39 4 43 6.6 45" stroke={s} strokeWidth={1.8} fill="none" strokeLinecap="round" /><path d="M 5 4 C 13 8 17.5 17 17 27 C 16.6 34 10.4 35 9 29 C 8.4 23 7 19 2 16 Z" fill={c} stroke={s} strokeWidth={1.5} strokeLinejoin="round" /></g>);
  if (k === "open") return (
    <g><Digit a={[10, 16]} b={[27, 32]} w={10} c={c} s={s} /><Digit a={[-9, 30]} b={[-17, 57]} w={9} c={c} s={s} /><Digit a={[-3, 32]} b={[-6, 65]} w={9.6} c={c} s={s} /><Digit a={[4, 32]} b={[5, 66]} w={9.6} c={c} s={s} /><Digit a={[10, 30]} b={[15, 60]} w={9.2} c={c} s={s} /><path d="M -11 -6 C -15 10 -16 24 -13 36 C -7 42 8 42 14 34 C 16 24 13 8 11 -6 Z" fill={c} /><path d="M -8 20 C -2 26 6 26 11 21" stroke={s} strokeWidth={1.4} fill="none" opacity={0.7} /></g>);
  if (k === "point") return (
    <g><Digit a={[5, 28]} b={[7, 68]} w={9.8} c={c} s={s} /><path d="M -12 -6 C -17 12 -17 26 -12 38 C -6 46 6 45 11 37 C 14 24 13 8 11 -6 Z" fill={c} /><path d="M 9 14 C 14 20 14 30 6 33 C 2 34 -1 31 1 28" stroke={s} strokeWidth={2} fill="none" strokeLinecap="round" /><path d="M -9 30 C -8 36 -6 39 -4 41 M -3 32 C -2 38 0 41 2 42" stroke={s} strokeWidth={1.7} fill="none" strokeLinecap="round" /></g>);
  return <g><path d="M -12 -6 C -17 10 -18 24 -13 34 C -7 43 8 43 14 34 C 17 24 14 8 11 -6 Z" fill={c} /></g>;
};
const HandFront: React.FC<{ k: HandK; l: Look }> = ({ k, l }) => {
  if (k !== "grip" && k !== "fist") return null;
  return (<g>{[0, 1, 2, 3].map((i) => <Digit key={i} a={[-13 + i * 0.6, 13 + i * 8.6]} b={[8 - i * 1.2, 15 + i * 8.6]} w={8.6} c={l.skin} s={l.skinSh} />)}{k === "fist" && <Digit a={[10, 6]} b={[2, 24]} w={9} c={l.skin} s={l.skinSh} />}</g>);
};

// ---------- head ----------
const FRONT: XY[] = [[31, -66], [32, -50], [31, -36], [25, -17], [13, -3], [0, 0], [-13, -3], [-25, -17], [-31, -36], [-32, -50], [-31, -66], [-20, -90], [0, -96], [20, -90]];
const THREE: XY[] = [[31, -67], [29, -53], [31, -41], [27, -21], [21, -5], [10, 1], [-4, -3.5], [-19, -14], [-27, -31], [-32, -48], [-35, -64], [-26, -90], [-4, -97], [20, -90]];
export const Head: React.FC<{ id: string; l: Look; e: Face; t: number; f: number; seed?: number }> = ({ id, l, e, t, f, seed = 1 }) => {
  const q = (a: number, b: number) => lerp(a, b, t), pt = (a: XY, b: XY): string => { const p = L2(a, b, t); return `${p[0].toFixed(1)} ${p[1].toFixed(1)}`; };
  const face = curve(FRONT.map((p, i) => L2(p, THREE[i], t)));
  // blink
  let bl = 1; { let s = 20 + Math.floor(rand(seed * 3.1) * 50); for (let i = 0; s <= f + 5 && i < 120; i++) { const d = f - s; if (d >= 0 && d < 5) bl = [0.5, 0.08, 0.05, 0.4, 0.8][d]; s += 70 + Math.floor(rand(seed + i * 2.7) * 60); } }
  const lid = e.lid * bl, eye = (near: boolean) => {
    const x = near ? q(-14, -2.5) : q(14, 20.5), sx = near ? 1 : q(1, 0.76), h = 5.4 * Math.max(0.06, Math.min(1.4, lid)), out = near ? -1 : 1, gx = e.gx * 3 + t * 0.9, gy = e.gy * 1.8;
    const al = `M -8.4 0.6 C -5 ${-h - 0.6} 4 ${-h - 0.4} 8.2 -0.4 C 4.6 ${3.6 * Math.min(1, lid)} -4.6 ${3.8 * Math.min(1, lid)} -8.4 0.6 Z`;
    return (
      <g key={near ? "n" : "f"} transform={`translate(${x} -47.5) scale(${sx * (near ? 1 : -1)} 1)`}>
        <clipPath id={`${id}e${near ? 1 : 0}`}><path d={al} /></clipPath>
        <path d={al} fill="#fbf6ee" />
        <g clipPath={`url(#${id}e${near ? 1 : 0})`}><circle cx={(near ? 1 : -1) * gx} cy={-0.6 + gy} r={4.3} fill="#2b1a12" /><circle cx={(near ? 1 : -1) * gx + 1.4} cy={-2.2 + gy} r={1.2} fill="#fff" /><rect x={-10} y={-h - 3} width={20} height={3.6} fill="rgba(60,25,10,.25)" /></g>
        <path d={`M -9 0.8 C -5 ${-h - 1} 4 ${-h - 0.8} 8.4 -0.6`} fill="none" stroke="#1d1310" strokeWidth={l.lash ? 2.7 : 2.1} strokeLinecap="round" />
        {l.lash && <path d={`M -8.6 0.4 L -11.4 ${-1.8 * lid}`} stroke="#1d1310" strokeWidth={1.7} strokeLinecap="round" />}
        <path d={e.sm > 0.7 ? "M -7.4 4.8 C -2 1.9 3 1.9 7 4.2" : "M -6 5.4 C -2 7 3 7 6.4 5"} fill="none" stroke={l.skinSh} strokeWidth={e.sm > 0.7 ? 1.8 : 1.1} opacity={e.sm > 0.7 ? 0.8 : 0.35 + 0.4 * (l.age ?? 0)} strokeLinecap="round" />
        <g transform={`translate(0 ${-11.8 - e.br * 3.4}) rotate(${-e.tilt * 12})`}><path d={l.lash ? "M -9 1.4 C -4 -2.6 4 -2.8 10 0.2 C 4 -1 -4 -0.6 -9 1.4 Z" : "M -9.6 2 C -5 -3.2 4 -3.8 10.4 -0.4 C 11 1 10.6 2 9.6 2 C 4 -0.2 -4 0.4 -9 2.9 Z"} fill={l.hairC} stroke={l.hairC} strokeWidth={l.lash ? 1 : 0.9} strokeLinejoin="round" transform={`scale(${out < 0 ? 1 : 1} 1)`} /></g>
      </g>
    );
  };
  const mx = q(0, 13.5), a = q(-10.5, -11.5) * (1 - 0.3 * e.rd), b = q(10.5, 8.2) * (1 - 0.3 * e.rd), sm = -e.sm * 6.4, my = -16, op = e.op * 9;
  const topLip = `M ${mx + a} ${my + sm * 0.7} C ${mx + a * 0.5} ${my + 1.2 + e.sm * 2.6 - op * 0.1} ${mx + b * 0.5} ${my + 1.2 + e.sm * 2.6 - op * 0.1} ${mx + b} ${my + sm * 0.7}`;
  const mouth = `${topLip} C ${mx + b * 0.62} ${my + 2.4 + e.sm * 3 + op} ${mx + a * 0.62} ${my + 2.4 + e.sm * 3 + op} ${mx + a} ${my + sm * 0.7} Z`;
  // hair masses: a natural short crop with a loose, uneven top
  const hOutF: XY[] = [[31, -58], [35, -72], [34, -88], [24, -101], [12, -106], [-2, -110], [-16, -106], [-28, -98], [-35, -85], [-35, -70], [-32, -57]];
  const hOutT: XY[] = [[31, -65], [36, -76], [34, -92], [23, -103], [9, -107], [-5, -111], [-20, -107], [-33, -98], [-42, -82], [-42, -62], [-35, -38]];
  const hInF: XY[] = [[-29, -62], [-27, -70], [-17, -77], [-4, -79], [12, -78], [25, -72], [29, -62]];
  const hInT: XY[] = [[-29, -44], [-28, -56], [-19, -58], [-15, -70], [1, -78], [16, -77], [27, -71]];
  const hair = curve([...hOutF.map((p, i) => L2(p, hOutT[i], t)), ...hInF.map((p, i) => L2(p, hInT[i], t))]);
  const sideburn = `M ${pt([-32, -62], [-21, -60])} L ${pt([-31, -44], [-19.5, -42])} L ${pt([-29, -46], [-16, -45])} L ${pt([-28, -64], [-13, -66])} Z`;
  const ear = (x: number, m: number) => (<g transform={`translate(${x} -43) scale(${m} 1)`}><path d="M 5 -12 C -2 -16 -9 -12 -9 -3 C -9 5 -5 13 1 14 C 4 14 5 10 5 6 Z" fill={l.skin} /><path d="M 1 -8 C -4 -8 -5 -2 -4 3 M -1 0 C 1 1 1 5 -1 7" fill="none" stroke={l.skinSh} strokeWidth={1.7} strokeLinecap="round" /></g>);
  const strands: [XY, XY, XY][] = [[[-24, -96], [-4, -106], [18, -99]], [[-30, -86], [-8, -100], [20, -90]], [[-12, -88], [8, -95], [27, -84]]];
  return (
    <g>
      {l.hair === "long" && <path d={curve([[q(24, 12), -92], [q(34, 14), -60], [q(36, 0), -20], [q(32, -14), 12], [q(-26, -34), 26], [q(-40, -48), 4], [q(-40, -50), -40], [q(-34, -42), -86], [-6, -108]])} fill={l.hairC} />}
      {l.hair === "bun" && <g><circle cx={q(0, -45)} cy={q(-112, -74)} r={17} fill={l.hairC} /><path d={`M ${q(-8, -54)} ${q(-118, -80)} C ${q(0, -48)} ${q(-124, -88)} ${q(8, -40)} ${q(-122, -86)} ${q(10, -36)} ${q(-114, -76)}`} fill="none" stroke={l.hairHi} strokeWidth={2.4} strokeLinecap="round" /></g>}
      {t < 0.45 && ear(q(32, 26), -1)}
      <path d={face} fill={l.skin} />
      <clipPath id={`${id}fc`}><path d={face} /></clipPath>
      <g clipPath={`url(#${id}fc)`}>
        {/* the one shade plane: back of the cheek, under the jaw, under the hair */}
        <path d={`M -50 -80 L ${q(-24, -12)} -72 C ${q(-26, -17)} -50 ${q(-25, -14)} -30 ${q(-17, -6)} -14 C ${q(-8, 2)} -4 ${q(4, 14)} -1 ${q(20, 30)} -6 L 40 14 L -50 14 Z`} fill={l.skinSh} opacity={0.34} />
        <path d={`M -40 -60 C ${q(-20, -12)} -70 ${q(0, 6)} -73 ${q(34, 40)} -66 L 40 -100 L -40 -100 Z`} fill={l.skinSh} opacity={0.4} />
        {(l.beard ?? 0) > 0 && <path d={`M ${pt([-32, -36], [-26, -40])} C ${pt([-24, -18], [-16, -20])} ${pt([-12, -8], [0, -10])} ${mx - 7} ${my + 8} C ${mx - 3} ${my + 6} ${mx + 4} ${my + 6} ${mx + 7} ${my + 7} C ${pt([14, -9], [22, -14])} ${pt([25, -20], [27, -22])} ${pt([32, -36], [31, -30])} L 40 10 L -40 10 Z`} fill={l.hairC} opacity={0.17 * (l.beard ?? 0) * 1.6} />}
        <ellipse cx={q(-20, -11)} cy={-32} rx={7} ry={4} fill="#d0593f" opacity={0.13} /><ellipse cx={q(20, 25)} cy={-32} rx={5.4} ry={4} fill="#d0593f" opacity={0.13} />
        {(l.age ?? 0) > 0.3 && <path d={`M ${mx + a - 4} ${my - 9} C ${mx + a - 7} ${my - 5} ${mx + a - 7} ${my} ${mx + a - 4} ${my + 3} M ${q(-8, 0)} -68 C ${q(0, 8)} -70 ${q(6, 14)} -70 ${q(12, 22)} -68`} fill="none" stroke={l.skinSh} strokeWidth={1.4} opacity={0.6 * (l.age ?? 0)} strokeLinecap="round" />}
      </g>
      {/* nose */}
      <path d={`M ${pt([-2, -46], [13, -47])} C ${pt([-3, -38], [16, -40])} ${pt([-7, -32], [23.5, -35])} ${pt([-7, -29.5], [23.8, -31])} C ${pt([-4, -25.5], [23.2, -26.6])} ${pt([4, -25.5], [17, -26])} ${pt([7, -29], [11.5, -27.6])}`} fill="none" stroke={l.skinSh} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
      {/* mouth */}
      {(l.mous ?? 0) > 0 && <path d={`M ${mx + a * 1.02} ${my - 0.6 + sm * 0.5} C ${mx + a * 0.7} ${my - 5.4} ${mx - 1.4} ${my - 6.4} ${mx} ${my - 5} C ${mx + 1.4} ${my - 6.4} ${mx + b * 0.7} ${my - 5.4} ${mx + b * 1.02} ${my - 0.6 + sm * 0.5} C ${mx + b * 0.5} ${my - 2} ${mx + a * 0.5} ${my - 2} ${mx + a * 1.02} ${my - 0.6 + sm * 0.5} Z`} fill={l.hairC} opacity={0.3 + 0.6 * ((l.mous ?? 0) > 0.95 ? 1 : (l.mous ?? 0) * 0.45)} />}
      {op > 0.6 ? <g><path d={mouth} fill="#4a1a17" /><clipPath id={`${id}m`}><path d={mouth} /></clipPath><g clipPath={`url(#${id}m)`}><rect x={mx - 14} y={my - 4} width={28} height={6 + op * 0.12} fill="#fffaf2" /><ellipse cx={mx} cy={my + 4 + op} rx={7} ry={3.6} fill="#c0564b" /></g></g> : null}
      <path d={topLip} fill="none" stroke="#6b2f24" strokeWidth={2.1} strokeLinecap="round" />
      {op <= 0.6 && <path d={`M ${mx - 5} ${my + 5 + e.sm * 1.4} C ${mx - 2} ${my + 6.6 + e.sm * 1.4} ${mx + 2} ${my + 6.6 + e.sm * 1.4} ${mx + 4.4} ${my + 5 + e.sm * 1.4}`} fill="none" stroke={l.lip} strokeWidth={1.7} strokeLinecap="round" opacity={0.65} />}
      {e.sm > 0.6 && <path d={`M ${mx + a - 3.4} ${my - 8} C ${mx + a - 6.4} ${my - 5} ${mx + a - 6.4} ${my - 1} ${mx + a - 4.4} ${my + 1.6} M ${mx + b + 2.4} ${my - 7} C ${mx + b + 4.8} ${my - 5} ${mx + b + 4.8} ${my - 2} ${mx + b + 3.4} ${my + 1}`} fill="none" stroke={l.skinSh} strokeWidth={1.5} strokeLinecap="round" opacity={0.75} />}
      {eye(true)}{eye(false)}
      {/* hair */}
      {l.hair !== "bald" && <path d={hair} fill={l.hairC} />}
      {(l.hair === "crop" || l.hair === "side" || l.hair === "topi") && <path d={sideburn} fill={l.hairC} />}
      {ear(q(-32, -23.5), 1)}
      {l.hair === "crop" && <g fill={l.hairC} transform={l.topi ? "translate(0 5)" : undefined}>
        {/* loose locks over the forehead and an uneven crown */}
        <path d={`M ${pt([-20, -84], [-10, -84])} C ${pt([-14, -76], [-3, -76])} ${pt([-9, -72], [2, -70])} ${pt([-4, -70.5], [8, -68.5])} C ${pt([-5, -76], [7, -75])} ${pt([-1, -80], [10, -80])} ${pt([2, -84], [14, -84])} Z`} />
        <path d={`M ${pt([-4, -84], [6, -84])} C ${pt([2, -77], [13, -76])} ${pt([9, -73], [19, -71])} ${pt([15, -72], [25, -69.5])} C ${pt([13, -77], [24, -76])} ${pt([15, -82], [27, -80])} ${pt([18, -86], [30, -84])} Z`} />
        <path d={`M ${pt([12, -84], [18, -84])} C ${pt([18, -77], [25, -75])} ${pt([24, -73], [30, -69])} ${pt([28, -70], [33, -65])} C ${pt([31, -76], [36, -73])} ${pt([32, -84], [36, -82])} ${pt([28, -90], [33, -90])} Z`} />
        <path d="M -26 -99 C -24 -107 -18 -112 -11 -113 C -14 -108 -13 -106 -10 -104 Z M -8 -106 C -4 -113 4 -116 12 -114 C 7 -111 7 -108 10 -104 Z M 12 -103 C 18 -110 26 -110 31 -106 C 26 -104 25 -101 27 -96 Z" />
      </g>}
      {l.hair === "side" && <path d={`M ${pt([-22, -80], [-14, -72])} C ${pt([-8, -74], [2, -72])} ${pt([14, -72], [20, -70])} ${pt([30, -66], [32, -66])} C ${pt([36, -82], [38, -84])} ${pt([24, -106], [24, -106])} ${pt([0, -110], [2, -112])} C ${pt([-20, -108], [-14, -108])} ${pt([-26, -94], [-20, -92])} ${pt([-22, -80], [-14, -72])} Z`} fill={l.hairC} />}
      {(l.hair === "bun" || l.hair === "long") && <path d={`M ${pt([0, -98], [10, -98])} C ${pt([-14, -88], [-6, -88])} ${pt([-26, -72], [-18, -70])} ${pt([-32, -46], [-22, -40])} L ${pt([-37, -52], [-34, -44])} L ${pt([-34, -86], [-38, -84])} L ${pt([-10, -108], [-10, -109])} Z M ${pt([0, -98], [10, -98])} C ${pt([12, -90], [22, -88])} ${pt([26, -76], [29, -74])} ${pt([31, -50], [31.5, -56])} L ${pt([37, -60], [36, -66])} L ${pt([30, -96], [32, -94])} L ${pt([8, -108], [12, -108])} Z`} fill={l.hairC} />}
      {l.hair !== "bald" && l.hair !== "topi" && !l.topi && strands.map((s, i) => <path key={i} d={curve(s.map(([x, y]) => [x + q(3, 0), y] as XY), false)} fill="none" stroke={l.hairHi} strokeWidth={i === 1 ? 2.6 : 1.8} strokeLinecap="round" opacity={0.8} />)}
      {l.topi && <g><defs><DhakaDef id={`${id}tp`} c={l.topi} k={0.78} r={-5} /></defs>
        {/* the fold of a Dhaka topi: higher at the back, one slanting crease */}
        <path d={`M ${pt([-37, -72], [-44, -70])} C ${pt([-39, -88], [-45, -92])} ${pt([-36, -108], [-41, -112])} ${pt([-24, -119], [-25, -124])} C ${pt([-12, -127], [-8, -130])} ${pt([10, -122], [16, -122])} ${pt([24, -114], [29, -112])} C ${pt([35, -106], [38, -102])} ${pt([38, -88], [38, -88])} ${pt([36, -72], [36, -76])} C ${pt([14, -80], [14, -83])} ${pt([-14, -80], [-20, -80])} ${pt([-37, -72], [-44, -70])} Z`} fill={`url(#${id}tp)`} />
        <path d={`M ${pt([-37, -98], [-43, -100])} C ${pt([-16, -104], [-12, -104])} ${pt([8, -110], [16, -110])} ${pt([24, -114], [29, -112])} C ${pt([10, -122], [16, -122])} ${pt([-12, -127], [-8, -130])} ${pt([-24, -119], [-25, -124])} C ${pt([-32, -113], [-37, -115])} ${pt([-36, -106], [-41, -108])} ${pt([-37, -98], [-43, -100])} Z`} fill="rgba(12,8,16,.26)" />
        <path d={`M ${pt([-37, -98], [-43, -100])} C ${pt([-16, -104], [-12, -104])} ${pt([8, -110], [16, -110])} ${pt([24, -114], [29, -112])}`} fill="none" stroke="rgba(12,8,16,.45)" strokeWidth={2} strokeLinecap="round" />
        <path d={`M ${pt([-37, -72], [-44, -70])} C ${pt([-14, -80], [-20, -80])} ${pt([14, -80], [14, -83])} ${pt([36, -72], [36, -76])}`} fill="none" stroke="rgba(12,8,16,.4)" strokeWidth={3} strokeLinecap="round" />
        <path d={`M ${pt([-37, -72], [-44, -70])} C ${pt([-39, -88], [-45, -92])} ${pt([-36, -108], [-41, -112])} ${pt([-24, -119], [-25, -124])} L ${pt([-18, -112], [-18, -116])} C ${pt([-24, -100], [-28, -100])} ${pt([-24, -86], [-28, -88])} ${pt([-24, -76], [-28, -76])} Z`} fill="rgba(12,8,16,.18)" />
      </g>}
      {l.tika && <ellipse cx={q(0, 11)} cy={-61.5} rx={3} ry={4} fill="#d61f33" />}
      {l.glasses && <g fill="none" stroke="#1b1f2c" strokeWidth={2.4}><rect x={q(-25.5, -14)} y={-56.5} width={23} height={17} rx={6.5} fill="rgba(210,230,255,.16)" /><rect x={q(2.5, 13)} y={-56.5} width={q(23, 17)} height={17} rx={6} fill="rgba(210,230,255,.16)" /><path d={`M ${q(-2.5, 9)} -50 L ${q(2.5, 13)} -50 M ${q(-25.5, -14)} -50 L ${q(-33, -25)} -48`} /></g>}
    </g>
  );
};

// ---------- the whole person ----------
export type PersonProps = { id: string; look?: keyof typeof LOOK | Look; pose?: Pose; face?: Face; f: number; x?: number; y?: number; s?: number; flip?: boolean; headFlip?: boolean; seed?: number; hideLegs?: boolean; pack?: boolean; propN?: React.ReactNode; propF?: React.ReactNode; back?: React.ReactNode; shadow?: boolean; dim?: number };
export const Person: React.FC<PersonProps> = ({ id, look = "citizen", pose = P0, face = FACE.calm, f, x = 540, y = 1400, s = 1.6, flip, headFlip, seed = 1, hideLegs, pack = true, propN, propF, back, shadow = true, dim = 0 }) => {
  const l = typeof look === "string" ? LOOK[look] : look, t = Math.max(0, Math.min(1, pose.turn)), q = (a: number, b: number) => lerp(a, b, t);
  const br = Math.sin((f / 30) * 1.75 + seed) * 1.5, hx = 0, hy = pose.hy;
  const SN: XY = [q(-54, -44), -200 + br * 0.4], SF: XY = [q(54, 38), -200 + br * 0.4];
  const arm = (near: boolean) => {
    const S = near ? SN : SF, A = near ? pose.n : pose.f, bend = (A.b ?? -1) * -1, [E, W] = ik(S, [S[0] + A.x, S[1] + A.y], 116, 104, bend), k = A.h ?? "rest";
    const fa = (Math.atan2(W[1] - E[1], W[0] - E[0]) * 180) / Math.PI - 90, dA = A.a === undefined ? 0 : ((((A.a - fa + 180) % 360) + 360) % 360) - 180, lim = k === "rest" ? 26 : k === "grip" || k === "fist" ? 78 : 58, ang = fa + Math.max(-lim, Math.min(lim, dA)), c = near ? l.c1 : l.c1Sh;
    const sari = l.top === "sari", vest = l.top === "vest" || l.top === "istkot" || sari, cream = "#cfc4ab", cc = vest ? (near ? l.c2 : sari ? "#174f41" : l.top === "vest" ? "#b9c6da" : cream) : c, sh = sari ? "#174f41" : l.top === "vest" ? "#a9b8cf" : vest ? cream : l.c1Sh;
    const bare = sari || l.rolled, sk = near ? l.skin : l.skinSh, EU = bare ? L2(S, E, sari ? 0.62 : 0.92) : E;
    const cu = L2(E, W, 0.9);
    return (
      <g>
        <g transform={`translate(${W[0]} ${W[1]}) rotate(${ang})`}><HandBack k={k} l={l} dark={!near && k === "rest"} />{near ? propN : propF}<HandFront k={k} l={l} /></g>
        {bare ? <><path d={taper(S, E, 18, 15.5)} fill={sk} /><path d={taper(E, W, 15.5, 11.6)} fill={sk} />{near && <path d={taper(L2(E, W, 0.06), L2(E, W, 0.9), 6, 4)} fill={l.skinSh} opacity={0.3} transform="translate(-6 0)" />}<path d={taper(S, EU, 23, 19)} fill={cc} />{sari && <g fill="none" strokeLinecap="round">{[0.84, 0.9, 0.96].map((u, i) => { const m = L2(E, W, u), n: XY = [-(W[1] - E[1]) / 104, (W[0] - E[0]) / 104]; return <path key={u} d={`M ${m[0] - n[0] * 13} ${m[1] - n[1] * 13} L ${m[0] + n[0] * 13} ${m[1] + n[1] * 13}`} stroke={i === 1 ? "#f2b23c" : "#c8304a"} strokeWidth={3.6} />; })}</g>}</>
          : <><path d={taper(S, E, 23, 18.5)} fill={cc} /><path d={taper(E, cu, 18.5, 14)} fill={cc} /></>}
        {near && <path d={taper([S[0] - 9, S[1] + 8], [EU[0] - 8, EU[1] - 2], 11, 9)} fill={sh} opacity={0.38} />}
        {!bare && <path d={`M ${E[0] - 9} ${E[1] - 9} Q ${E[0]} ${E[1] - 2} ${E[0] + 10} ${E[1] - 7} M ${E[0] - 8} ${E[1] + 3} Q ${E[0] + 1} ${E[1] + 6} ${E[0] + 9} ${E[1] + 2}`} fill="none" stroke={sh} strokeWidth={2.2} strokeLinecap="round" opacity={0.65} />}
        {!bare && <path d={taper(L2(E, W, 0.84), L2(E, W, 0.94), 15, 14.6)} fill={l.top === "vest" ? "#c9d6e8" : vest ? "#e0d5bd" : l.c1Sh} opacity={near ? 0.9 : 0.6} />}
      </g>
    );
  };
  const leg = (near: boolean) => {
    const H: XY = [near ? q(-24, -15) : q(24, 17), 2], T0 = near ? pose.ln : pose.lf, [K, A] = ik(H, [T0[0], T0[1] - 14 - hy], 184, 170, -1), c = near ? l.leg : l.legSh, r = near ? pose.fn ?? 0 : pose.ff ?? 0, sur = l.daura || l.top === "kurta";
    return (
      <g>
        <g transform={`translate(${A[0]} ${A[1]}) rotate(${r})`}><path d="M -15 -12 C -18 2 -18 10 -16 14 L 44 14 C 47 8 42 1 32 -1 C 22 -3 14 -8 13 -14 Z" fill={l.shoe} /><path d="M -17 12 L 45 12 C 45 17 43 18 40 18 L -14 18 C -17 18 -18 15 -17 12 Z" fill={l.shoe === "#eef0f3" || l.shoe === "#f3f3f3" || l.shoe === "#ffffff" ? "#c3c9d3" : "#17120f"} /><path d="M 12 -4 L 20 -1 M 17 -7 L 25 -3" stroke="rgba(20,20,30,.35)" strokeWidth={1.8} strokeLinecap="round" />{!near && <path d="M -15 -12 C -18 2 -18 10 -16 14 L 44 14 C 47 8 42 1 32 -1 C 22 -3 14 -8 13 -14 Z" fill="rgba(20,20,40,.18)" />}</g>
        <path d={taper(H, K, sur ? 35 : 31, sur ? 27 : 23)} fill={c} /><path d={taper(K, [A[0], A[1]], sur ? 26 : 23, sur ? 14 : 17).replace(/A 1[0-9.]+ 1[0-9.]+ 0 0 0|A 2[0-9.]+ 2[0-9.]+ 0 0 0(?=[^A]*A)/, "L")} fill={c} />
        {near && <path d={`M ${K[0] - 10} ${K[1] - 4} Q ${K[0] + 2} ${K[1] + 4} ${K[0] + 14} ${K[1] - 3}`} fill="none" stroke={l.legSh} strokeWidth={2.4} strokeLinecap="round" />}
      </g>
    );
  };
  const long = l.top === "kurta" ? 118 : l.top === "coat" ? 40 : 0, hem = 16 + long;
  const bodyOf = (long: number, hem = 16 + long) => curve([[q(-20, -16), -240], [q(-46, -40), -226], [q(-64, -58), -196], [q(-58, -55), -140], [q(-53, -50), -80], [q(-54, -50), -10], [q(-56 - long * 0.12, -52 - long * 0.14), hem], [0, hem + 4], [q(56 + long * 0.12, 48 + long * 0.1), hem], [q(54, 47), -10], [q(53, 46), -80], [q(58, 51), -140], [q(64, 52), -196], [q(46, 37), -226], [q(20, 20), -240]]);
  const body = bodyOf(long), ist = l.top === "istkot", sari = l.top === "sari", dk = (n: string) => `url(#${id}${n})`;
  const cx = q(0, 13), open = l.top === "jacket" || l.top === "coat";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} style={dim ? { filter: `brightness(${1 - dim})` } : undefined}>
      <defs>{l.jhola && <DhakaDef id={`${id}dj`} c={l.jhola} k={0.9} />}{l.shawlD && <DhakaDef id={`${id}ds`} c={l.shawlD} k={0.8} r={24} />}{l.cloth && <DhakaDef id={`${id}dc`} c={l.cloth} k={1.05} />}</defs>
      {shadow && !hideLegs && <ellipse cx={6} cy={386} rx={104} ry={13} fill="rgba(8,12,26,.32)" />}
      <g transform={`translate(${hx} ${hy})`}>
        {!hideLegs && <>{leg(false)}</>}
        <g transform={`rotate(${pose.lean} 0 10)`}>
          {back}{arm(false)}
          {pack && l.pack && <g><path d={`M ${q(-52, -46)} -216 C ${q(-70, -98)} -222 ${q(-76, -112)} -196 ${q(-76, -114)} -160 L ${q(-74, -112)} -62 C ${q(-72, -110)} -40 ${q(-60, -90)} -34 ${q(-44, -44)} -36 Z`} fill={l.pack} /><path d={`M ${q(-72, -112)} -120 C ${q(-70, -100)} -126 ${q(-60, -84)} -126 ${q(-50, -56)} -122 L ${q(-50, -56)} -58 C ${q(-60, -80)} -50 ${q(-68, -98)} -52 ${q(-73, -111)} -64 Z`} fill={l.packSh} /><path d={`M ${q(-60, -84)} -124 L ${q(-60, -84)} -110`} stroke="#f1d9b0" strokeWidth={3} strokeLinecap="round" /></g>}
        </g>
        {!hideLegs && leg(true)}
        {sari && !hideLegs && (() => { const [a, b] = [pose.ln, pose.lf], x0 = Math.min(a[0], b[0]) - 30, x1 = Math.max(a[0], b[0]) + 34, m = (x0 + x1) / 2; return <g>
          <path d={`M ${q(-54, -50)} -20 C ${q(-62, -60)} 60 ${x0 - 6} 220 ${x0} 344 C ${m - 20} 354 ${m + 20} 354 ${x1} 344 C ${x1 + 4} 220 ${q(62, 54)} 60 ${q(54, 47)} -20 Z`} fill={l.c1} />
          <path d={`M ${q(-54, -50)} -20 C ${q(-62, -60)} 60 ${x0 - 6} 220 ${x0} 344 L ${x0 + 26} 349 C ${x0 + 24} 220 ${q(-34, -28)} 60 ${q(-30, -24)} -20 Z`} fill={l.c1Sh} opacity={0.55} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${q(4, 16) + i * 8} 4 C ${q(6, 18) + i * 9} 110 ${m + 6 + i * 11} 240 ${m + 4 + i * 13} 349`} fill="none" stroke={l.c1Sh} strokeWidth={2.6} opacity={0.75} />)}
          <path d={`M ${x0 + 1} 332 C ${m - 20} 342 ${m + 20} 342 ${x1} 332`} fill="none" stroke="#f2b23c" strokeWidth={8} /><path d={`M ${x0 + 1} 322 C ${m - 20} 332 ${m + 20} 332 ${x1} 322`} fill="none" stroke="#f2b23c" strokeWidth={2} /></g>; })()}
        <g transform={`rotate(${pose.lean} 0 10)`}>
          {/* the daura's skirt shows under the coat or istkot */}
          {l.daura && (() => { const d = bodyOf(98); return <g><path d={d} fill={l.c2} /><clipPath id={`${id}dk`}><path d={d} /></clipPath><g clipPath={`url(#${id}dk)`}><path d={`M -90 10 L ${q(-30, -22)} 10 L ${q(-34, -26)} 130 L -90 130 Z`} fill="rgba(110,85,45,.22)" /><path d={`M ${cx - 12} 10 L ${cx - 16} 118 M ${cx + 26} 10 L ${cx + 32} 118`} stroke="rgba(110,85,45,.35)" strokeWidth={2.4} /><path d="M -80 106 H 80" stroke="rgba(110,85,45,.35)" strokeWidth={2} strokeDasharray="5 4" /></g></g>; })()}
          {/* neck */}
          <path d={`M ${q(-17, -17)} -286 C ${q(-17, -18)} -262 ${q(-20, -20)} -244 ${q(-28, -24)} -232 L ${q(28, 28)} -232 C ${q(20, 21)} -246 ${q(17, 17)} -262 ${q(17, 17)} -282 Z`} fill={l.skin} /><path d={`M ${q(-17, -17)} -284 C ${q(-10, -8)} -258 ${q(6, 10)} -252 ${q(17, 18)} -262 L ${q(17, 17)} -284 Z`} fill={l.skinSh} opacity={0.75} />
          <path d={body} fill={l.cloth ? dk("dc") : sari ? l.c2 : l.c1} /><clipPath id={`${id}b`}><path d={body} /></clipPath>
          <g clipPath={`url(#${id}b)`}>
            {open && <><path d={`M ${cx - 20} -246 C ${cx - 24} -160 ${cx - 22} -70 ${cx - 24} ${hem + 10} L ${cx + 24} ${hem + 10} C ${cx + 20} -70 ${cx + 22} -160 ${cx + 18} -246 Z`} fill={l.c2} /><path d={`M ${cx - 22} -200 C ${cx - 22} -120 ${cx - 21} -60 ${cx - 23} ${hem} L ${cx - 12} ${hem} C ${cx - 11} -70 ${cx - 12} -140 ${cx - 16} -200 Z`} fill="rgba(70,60,60,.2)" /><path d={`M ${cx - 15} -240 C ${cx - 9} -226 ${cx + 9} -226 ${cx + 15} -240`} fill="none" stroke="rgba(70,60,60,.3)" strokeWidth={3} /></>}
            {l.top === "vest" && <><path d={`M ${cx - 24} -250 L ${cx} -168 L ${cx + 24} -250 Z`} fill={l.c2} /><path d={`M ${cx - 3.6} -232 L ${cx + 4} -232 L ${cx + 5} -186 L ${cx} -170 L ${cx - 5} -186 Z`} fill="#8f2f38" /><path d={`M ${cx - 25} -246 L ${cx} -166 L ${cx + 25} -246`} fill="none" stroke={l.c1Sh} strokeWidth={5} /><path d={`M -70 ${hem - 12} L 70 ${hem - 12}`} stroke={l.c1Sh} strokeWidth={16} opacity={0.6} />{[-90, -120, -60, -30].map((yy) => <path key={yy} d={`M -70 ${yy} L 70 ${yy}`} stroke={l.c1Sh} strokeWidth={1.4} opacity={0.35} />)}</>}
            {l.daura && open && <><path d={`M ${cx + 15} -246 C ${cx + 6} -210 ${cx - 8} -170 ${cx - 21} -136`} fill="none" stroke="rgba(110,85,45,.6)" strokeWidth={3} /><g transform={`translate(${cx - 3} -186)`} stroke="#7a3a34" strokeWidth={2.6} strokeLinecap="round" fill="none"><path d="M 0 0 C -13 -9 -15 3 0 0 C 13 -9 15 3 0 0 M -1 1 L -6 15 M 1 1 L 5 16" /></g></>}
            {ist && <><path d={`M ${cx - 27} -252 L ${cx + 1} -142 L ${cx + 29} -252 Z`} fill={l.c2} />
              {l.daura ? <><path d={`M ${cx + 14} -246 C ${cx + 8} -214 ${cx} -186 ${cx - 8} -164`} fill="none" stroke="rgba(110,85,45,.6)" strokeWidth={3} /><g transform={`translate(${cx - -3} -196)`} stroke="#8a3b34" strokeWidth={2.6} strokeLinecap="round" fill="none"><path d="M 0 0 C -13 -9 -15 3 0 0 C 13 -9 15 3 0 0 M -1 1 L -6 15 M 1 1 L 5 16" /></g></> : <><path d={`M ${cx + 1} -234 V -144`} stroke="rgba(110,85,45,.45)" strokeWidth={2.4} />{[-212, -188, -164].map((yy) => <circle key={yy} cx={cx + 4.5} cy={yy} r={2.3} fill="#b39a6a" />)}</>}
              <path d={`M ${cx - 27} -250 L ${cx + 1} -142 L ${cx + 29} -250`} fill="none" stroke={l.c1Sh} strokeWidth={5.5} strokeLinejoin="round" /><path d={`M ${cx + 1} -142 V ${hem}`} stroke={l.c1Sh} strokeWidth={3} />{[-124, -94, -64, -34].map((yy) => <circle key={yy} cx={cx + 8} cy={yy} r={3.4} fill={l.cloth ? "#fff3dc" : "#d8b36a"} />)}
              <path d={`M ${q(-42, -34)} -66 l ${q(24, 17)} 5 M ${q(20, 24)} -61 l ${q(24, 16)} -5 M ${q(20, 24)} -146 l ${q(20, 14)} -4`} stroke={l.c1Sh} strokeWidth={5} strokeLinecap="round" />{l.cloth && <path d={`M -70 ${hem - 6} H 70`} stroke={l.c1Sh} strokeWidth={10} />}</>}
            {sari && <><path d={`M -80 -30 L 80 -76 L 80 30 L -80 30 Z`} fill={l.c1} /><path d={`M ${q(-60, -58)} -46 C ${q(-20, -14)} -96 ${q(14, 14)} -170 ${q(26, 18)} -246 L ${q(66, 60)} -246 L ${q(70, 60)} -120 C ${q(30, 36)} -70 ${q(0, 6)} -30 ${q(-40, -30)} 24 L -80 24 Z`} fill={l.c1} /><path d={`M ${q(-60, -58)} -46 C ${q(-20, -14)} -96 ${q(14, 14)} -170 ${q(26, 18)} -246`} fill="none" stroke="#f2b23c" strokeWidth={8} /><path d={`M ${q(-40, -36)} -34 C ${q(6, 6)} -90 ${q(34, 30)} -160 ${q(42, 34)} -240 M ${q(-20, -16)} -14 C ${q(22, 22)} -66 ${q(50, 44)} -130 ${q(56, 46)} -200`} fill="none" stroke={l.c1Sh} strokeWidth={3} opacity={0.8} /></>}
            {(l.top === "shirt") && <><path d={`M ${cx} -240 L ${cx} ${hem}`} stroke={l.c1Sh} strokeWidth={2.4} />{[-206, -172, -138, -104, -70, -36].map((yy) => <circle key={yy} cx={cx + 4} cy={yy} r={2.2} fill="#f4efe4" />)}</>}
            {l.top === "kurta" && <path d={`M ${cx - 13} -244 C ${cx - 6} -214 ${cx + 6} -214 ${cx + 13} -244 M ${cx} -220 L ${cx} -150`} fill="none" stroke={l.c2} strokeWidth={4} strokeLinecap="round" />}
            {l.top === "hoodie" && <><path d={`M ${q(-36, -30)} -84 L ${q(36, 34)} -84 L ${q(46, 43)} -30 L ${q(-46, -40)} -30 Z`} fill={l.c1Sh} opacity={0.4} /><path d={`M ${cx - 9} -222 L ${cx - 11} -174 M ${cx + 9} -222 L ${cx + 10} -178`} stroke={l.c2} strokeWidth={3.4} strokeLinecap="round" /><path d={`M -70 ${hem - 9} L 70 ${hem - 9}`} stroke={l.c1Sh} strokeWidth={14} opacity={0.65} /></>}
            {/* shade plane and folds */}
            <path d={`M -80 -230 L ${q(-34, -26)} -226 C ${q(-42, -34)} -150 ${q(-34, -24)} -70 ${q(-38, -28)} ${hem + 8} L -90 ${hem + 8} Z`} fill={sari ? "rgba(20,10,30,.45)" : l.c1Sh} opacity={0.5} />
            <path d={`M ${q(-44, -36)} -150 C ${q(-34, -24)} -140 ${q(-30, -20)} -128 ${q(-28, -18)} -116 M ${q(46, 42)} -130 C ${q(38, 36)} -120 ${q(34, 34)} -110 ${q(32, 33)} -98 M ${q(-46, -40)} -40 C ${q(-36, -28)} -46 ${q(-28, -20)} -46 ${q(-24, -16)} -42`} fill="none" stroke={l.c1Sh} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
            {open && <><path d={`M ${cx + 19} -240 C ${cx + 23} -150 ${cx + 21} -70 ${cx + 25} ${hem}`} fill="none" stroke={l.c1Sh} strokeWidth={3} /><path d={`M ${cx - 21} -240 C ${cx - 25} -150 ${cx - 23} -70 ${cx - 25} ${hem}`} fill="none" stroke={l.c1Sh} strokeWidth={3} /><path d={`M ${q(-46, -46)} -152 L ${q(-24, -16) - 6} -152 L ${q(-25, -17) - 6} -118 L ${q(-36, -32)} -112 L ${q(-46, -46)} -118 Z`} fill="none" stroke={l.c1Sh} strokeWidth={2.4} /><path d={`M -70 ${hem - 7} L 70 ${hem - 7}`} stroke={l.c1Sh} strokeWidth={2.4} strokeDasharray="5 3" opacity={0.8} /></>}
          </g>
          {sari && <path d={`M ${cx - 19} -248 C ${cx - 16} -218 ${cx + 12} -214 ${cx + 19} -248 C ${cx + 8} -258 ${cx - 10} -258 ${cx - 19} -248 Z`} fill={l.skin} />}
          {l.pote && <g fill="none" strokeLinecap="round"><path d={`M ${cx - 20} -246 C ${cx - 15} -196 ${cx + 13} -196 ${cx + 20} -246`} stroke="#1f9d62" strokeWidth={5} strokeDasharray="0.1 5" /><path d={`M ${cx - 17} -247 C ${cx - 13} -206 ${cx + 11} -206 ${cx + 17} -247`} stroke="#c8304a" strokeWidth={4.4} strokeDasharray="0.1 4.6" /><path d={`M ${cx - 4} -209 h 8`} stroke="#f2b23c" strokeWidth={7} /></g>}
          {/* collars */}
          {ist && !l.daura && <path d={`M ${cx - 15} -250 L ${cx - 27} -235 L ${cx - 12} -219 L ${cx} -233 L ${cx + 14} -219 L ${cx + 27} -235 L ${cx + 15} -250 C ${cx + 7} -241 ${cx - 7} -241 ${cx - 15} -250 Z`} fill={l.c2} stroke="#cdbf9f" strokeWidth={1.8} strokeLinejoin="round" />}
          {l.daura && <path d={`M ${cx - 19} -252 C ${cx - 10} -238 ${cx + 10} -238 ${cx + 19} -252 L ${cx + 20} -240 C ${cx + 10} -226 ${cx - 10} -226 ${cx - 20} -240 Z`} fill={l.c2} stroke="rgba(110,85,45,.45)" strokeWidth={1.8} />}
          {open && <><path d={`M ${cx - 15} -249 C ${cx - 32} -248 ${cx - 40} -238 ${cx - 41} -228 L ${cx - 23} -200 C ${cx - 22} -218 ${cx - 20} -232 ${cx - 13} -240 Z`} fill={l.c1} stroke={l.c1Sh} strokeWidth={2} strokeLinejoin="round" /><path d={`M ${cx + 14} -249 C ${cx + 27} -248 ${cx + 33} -238 ${cx + 34} -228 L ${cx + 21} -202 C ${cx + 20} -218 ${cx + 18} -232 ${cx + 12} -240 Z`} fill={l.c1} stroke={l.c1Sh} strokeWidth={2} strokeLinejoin="round" /></>}
          {(l.top === "vest" || l.top === "shirt") && <path d={`M ${cx - 16} -250 L ${cx - 27} -236 L ${cx - 13} -220 L ${cx} -234 L ${cx + 13} -220 L ${cx + 25} -236 L ${cx + 14} -250 C ${cx + 7} -240 ${cx - 7} -240 ${cx - 16} -250 Z`} fill={l.top === "vest" ? "#f3f7fd" : l.c1} stroke={l.top === "vest" ? "#b9c6da" : l.c1Sh} strokeWidth={1.8} strokeLinejoin="round" />}
          {l.top === "hoodie" && <path d={curve([[cx - 34, -232], [cx - 32, -252], [cx - 18, -258], [cx - 6, -240], [cx + 6, -234], [cx + 16, -256], [cx + 28, -250], [cx + 30, -232], [cx + 14, -216], [cx, -210], [cx - 16, -216]])} fill={l.c1} stroke={l.c1Sh} strokeWidth={2} />}
          {l.badge && <g><path d={`M ${cx - 17} -238 L ${q(-24, -8)} -128 L ${cx + 17} -238`} fill="none" stroke="#d6323a" strokeWidth={3.4} /><rect x={q(-24, -8) - 13} y={-130} width={26} height={35} rx={3.5} fill="#fff" stroke="#c3cad8" strokeWidth={1.4} /><rect x={q(-24, -8) - 7} y={-123} width={14} height={13} rx={2} fill="#9fb3cf" /><path d={`M ${q(-24, -8) - 8} -104 h 16 M ${q(-24, -8) - 6} -100 h 12`} stroke="#8593ab" strokeWidth={1.8} /></g>}
          {l.shawl && <path d={curve([[q(-30, -28), -242], [q(-50, -48), -222], [q(-20, -10), -180], [q(20, 26), -196], [q(48, 42), -226], [q(24, 26), -244], [q(6, 16), -222], [q(-12, -2), -222]])} fill={l.shawl} stroke="rgba(120,70,10,.35)" strokeWidth={2} />}
          {l.shawlD && <g><path d={curve([[q(-30, -28), -244], [q(-52, -48), -222], [q(-22, -12), -178], [q(18, 24), -188], [q(50, 44), -224], [q(24, 26), -246], [q(6, 16), -222], [q(-12, -2), -222]])} fill={dk("ds")} stroke="rgba(60,10,20,.4)" strokeWidth={2} /><path d={`M ${q(14, 22)} -192 L ${q(30, 34)} -196 L ${q(36, 38)} -74 L ${q(12, 18)} -70 Z`} fill={dk("ds")} stroke="rgba(60,10,20,.4)" strokeWidth={2} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${q(14, 20) + i * 5} -71 v 11`} stroke="#fff3dc" strokeWidth={2} />)}</g>}
          {l.gamchha && <g><path d={curve([[q(-28, -26), -246], [q(-44, -40), -226], [q(-16, -6), -196], [q(16, 24), -198], [q(42, 38), -228], [q(24, 26), -248], [q(4, 14), -224]])} fill="#f4ece0" stroke="#b9493f" strokeWidth={2.4} /><path d={`M ${q(-26, -18)} -212 L ${q(-8, 0)} -206 L ${q(-12, -4)} -108 L ${q(-34, -26)} -112 Z`} fill="#f4ece0" stroke="#b9493f" strokeWidth={2.2} /><path d={`M ${q(-28, -20)} -186 l 18 3 M ${q(-29, -21)} -164 l 18 3 M ${q(-30, -22)} -142 l 18 3 M ${q(-20, -12)} -208 L ${q(-26, -18)} -112`} stroke="#d0564b" strokeWidth={3} /></g>}
          {pack && l.jhola && <g>
            <path d={`M ${q(40, 33)} -232 C ${q(10, 14)} -170 ${q(-26, -22)} -90 ${q(-50, -46)} -26`} fill="none" stroke={l.jhola[0]} strokeWidth={12} strokeLinecap="round" /><path d={`M ${q(40, 33)} -232 C ${q(10, 14)} -170 ${q(-26, -22)} -90 ${q(-50, -46)} -26`} fill="none" stroke={l.jhola[3]} strokeWidth={2.4} strokeDasharray="6 5" />
            <g transform={`translate(${q(-58, -58)} -34) rotate(${-pose.lean * 0.8 + 3})`}><path d="M -32 0 C -34 30 -36 62 -34 92 C -10 97 14 97 34 92 C 36 62 34 30 32 0 Z" fill={dk("dj")} /><path d="M -32 0 C -10 7 12 7 32 0 L 32 13 C 12 20 -10 20 -32 13 Z" fill={l.jhola[0]} /><path d="M -34 60 C -34 72 -35 82 -34 92 C -10 97 14 97 34 92 L 34 82 C 14 88 -12 88 -34 82 Z" fill={l.jhola[0]} opacity={0.9} /><path d="M -32 0 C -34 30 -36 62 -34 92 L -16 95 C -18 62 -18 30 -16 4 Z" fill="rgba(10,14,30,.22)" />{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${-31 + i * 5.7} 94 v 12`} stroke={i % 2 ? l.jhola![3] : l.jhola![1]} strokeWidth={2.4} strokeLinecap="round" />)}</g>
          </g>}
          {pack && l.pack && <path d={`M ${q(-44, -37)} -222 C ${q(-46, -41)} -200 ${q(-46, -42)} -170 ${q(-52, -50)} -140 M ${q(43, 36)} -221 C ${q(46, 41)} -200 ${q(48, 43)} -170 ${q(52, 48)} -142`} fill="none" stroke={l.pack} strokeWidth={11} strokeLinecap="round" />}
          <g transform={`translate(${q(0, 5) + pose.nod * 0.35} ${-254 + br * 0.5 + Math.abs(pose.nod) * 0.25}) ${headFlip ? "scale(-1 1) " : ""}rotate(${pose.tilt + pose.nod * 0.55} 0 -10)`}><Head id={`${id}h`} l={l} e={face} t={Math.max(0, Math.min(1, pose.hturn ?? t))} f={f} seed={seed} /></g>
          {arm(true)}
        </g>
      </g>
    </g>
  );
};

// ---------- hand props (hand space: wrist at 0,0, fingers +y) ----------
export const PhoneInHand: React.FC<{ on?: string; r?: number }> = ({ on = "#dfeaff", r = 0 }) => <g transform={`rotate(${r} 0 22)`}><rect x={-20} y={-32} width={40} height={78} rx={7} fill="#11151f" /><rect x={-16.5} y={-28} width={33} height={70} rx={4} fill={on} /></g>;
export const FolderInHand: React.FC<{ n?: number; r?: number; s?: number }> = ({ n = 4, r = 0, s = 1 }) => (
  <g transform={`rotate(${r} 0 20) scale(${s})`}>
    {Array.from({ length: Math.min(9, n) }).map((_, i) => <rect key={i} x={-52 + (i % 3) * 2.4} y={-6 - i * 2.6} width={98} height={126} rx={2} fill={i % 2 ? "#fbfaf5" : "#eceff4"} stroke="#c9ced8" strokeWidth={1} transform={`rotate(${(rand(i + 3) - 0.5) * 5} 0 60)`} />)}
    <g opacity={0.9}><path d="M -40 16 H 26 M -40 28 H 34 M -40 40 H 18 M -40 60 H 32 M -40 72 H 24" stroke="#9aa6ba" strokeWidth={4} strokeLinecap="round" /></g>
    <rect x={-58} y={-4} width={112} height={134} rx={7} fill="rgba(150,205,240,.34)" stroke="rgba(240,250,255,.95)" strokeWidth={3} /><path d="M -58 18 H 54" stroke="rgba(255,255,255,.75)" strokeWidth={3} /><circle cx={-2} cy={18} r={6} fill="#e4483f" /><path d="M -46 118 L -14 6" stroke="rgba(255,255,255,.5)" strokeWidth={8} strokeLinecap="round" />
  </g>
);
