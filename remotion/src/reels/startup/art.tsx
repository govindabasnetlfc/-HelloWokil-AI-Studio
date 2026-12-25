import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { Hero, type HeroProps, type Pose } from "../internet-4g/HeroRig";
import { freeHang } from "../internet-4g/moves";
import { L, Motes } from "../holidays/kit";
import { STAND } from "../holidays/People";
import { GridFloor, sp } from "../internet-4g/EvParts";
import caps from "./captures.json";

export const G = "#FFD447";
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, ...style }}>{children}</svg>;
export const Tx: React.FC<{ x: number; y: number; s: number; c?: string; a?: "start" | "middle" | "end"; w?: number; en?: boolean; o?: number; children: React.ReactNode }> = ({ x, y, s, c = "#fff", a = "middle", w = 800, en, o = 1, children }) => (
  <text x={x} y={y} textAnchor={a} fontFamily={en ? F.en : F.dev} fontWeight={w} fontSize={s} fill={c} opacity={o}>{children}</text>
);

const TONE = {
  navy: ["#1c4a96", "#0c2350", "#060e20", "rgba(49,133,255,.42)"],
  red: ["#7d1f35", "#33122a", "#0c0a18", "rgba(255,65,77,.4)"],
  mint: ["#0f7a62", "#0a3a3c", "#061620", "rgba(55,233,176,.42)"],
  gold: ["#9a6413", "#3e2712", "#120c10", "rgba(255,212,71,.42)"],
  violet: ["#4b2f9c", "#1d1650", "#080a1e", "rgba(150,110,255,.42)"],
} as const;
// Full-screen backdrop with a flowing floor; every scene has its own colour so the eye feels the change.
export const Bg: React.FC<{ tone: keyof typeof TONE; floor?: boolean; cy?: number }> = ({ tone, floor = true, cy = 34 }) => {
  const c = TONE[tone];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 66% at 50% ${cy}%, ${c[0]} 0%, ${c[1]} 50%, ${c[2]} 100%)` }}>
      {floor && <GridFloor color={c[3]} />}
      <Motes n={18} amount={0.4} seed={tone.length} />
    </AbsoluteFill>
  );
};
// A slow push-in for a whole scene.
export const Push: React.FC<{ a: number; b: number; from?: number; to?: number; o?: string; children: React.ReactNode }> = ({ a, b, from = 1, to = 1.06, o = "50% 45%", children }) => {
  const f = useCurrentFrame(), p = ramp(f, a, b, (t) => t);
  return <AbsoluteFill style={{ transform: `scale(${from + (to - from) * p})`, transformOrigin: o }}>{children}</AbsoluteFill>;
};

export const Founder: React.FC<Omit<HeroProps, "pose"> & { pose?: Partial<Pose>; x: number; y: number; k: number }> = ({ x, y, k, pose, f, ...r }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><Hero {...r} f={f} shoes pose={{ ...STAND, ...freeHang(f), ...pose }} /></g>
);

// The idea: a glass bulb. on 0…1 = light; crack 0…1.
export const Bulb: React.FC<{ id: string; x: number; y: number; r: number; on: number; crack?: number; label?: boolean; rot?: number }> = ({ id, x, y, r, on, crack = 0, label = false, rot = 0 }) => {
  const k = r / 100;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <defs>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#fff3b8" stopOpacity={0.85} /><stop offset="0.35" stopColor={G} stopOpacity={0.4} /><stop offset="1" stopColor={G} stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}b`} cx="0.4" cy="0.35"><stop offset="0" stopColor="#fffbe6" /><stop offset="0.6" stopColor="#ffe07a" /><stop offset="1" stopColor="#f5b325" /></radialGradient>
        <radialGradient id={`${id}d`} cx="0.4" cy="0.35"><stop offset="0" stopColor="#8d9bb8" /><stop offset="1" stopColor="#4a587a" /></radialGradient>
      </defs>
      <circle r={300} fill={`url(#${id}g)`} opacity={on} />
      <path d="M -48 78 C -52 48 -100 34 -100 -22 A 100 100 0 0 1 100 -22 C 100 34 52 48 48 78 Z" fill={`url(#${id}d)`} stroke="#c9d6ea" strokeWidth={4} />
      <path d="M -48 78 C -52 48 -100 34 -100 -22 A 100 100 0 0 1 100 -22 C 100 34 52 48 48 78 Z" fill={`url(#${id}b)`} opacity={on} />
      {!label && <path d="M -26 74 L -34 6 L -14 24 L 0 0 L 14 24 L 34 6 L 26 74" fill="none" stroke={on > 0.4 ? "#c97a08" : "#28334f"} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />}
      {label && <text x={0} y={2} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={62} letterSpacing={-1} fill={on > 0.4 ? "#3a2300" : "#dfe8f8"}>IDEA</text>}
      <path d="M -66 -62 C -54 -86 -34 -98 -14 -102" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      {[0, 1, 2].map((i) => <rect key={i} x={-46 + i * 3} y={82 + i * 19} width={92 - i * 6} height={15} rx={7} fill={["#aab6cd", "#8794b0", "#6d7a98"][i]} />)}
      <path d="M -20 140 H 20 L 10 152 H -10 Z" fill="#3b4663" />
      {crack > 0 && <path d="M 20 -120 L 2 -78 L 30 -52 L -8 -14 L 22 16 L -6 52" fill="none" stroke="#0a1020" strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />}
      {on > 0.5 && Array.from({ length: 10 }).map((_, i) => <path key={i} d="M 0 -138 V -172" stroke={G} strokeWidth={11} strokeLinecap="round" transform={`translate(0 -18) rotate(${-117 + i * 26})`} opacity={(on - 0.5) * 2} />)}
    </g>
  );
};

// A land ownership paper (generic, no emblem, no names). Origin = centre, 620 × 780.
export const Purja: React.FC<{ id: string; short?: boolean }> = ({ id }) => (
  <g>
    <defs><linearGradient id={`${id}p`} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#fbeecb" /><stop offset="1" stopColor="#e9cf95" /></linearGradient></defs>
    <rect x={-298} y={-372} width={620} height={780} rx={14} fill="#000" opacity={0.3} />
    <rect x={-310} y={-390} width={620} height={780} rx={12} fill={`url(#${id}p)`} />
    <rect x={-286} y={-366} width={572} height={732} rx={6} fill="none" stroke="#b3262b" strokeWidth={7} />
    <rect x={-272} y={-352} width={544} height={704} rx={4} fill="none" stroke="#b3262b" strokeWidth={2.5} />
    <Tx x={0} y={-246} s={104} c="#a01c24">लालपुर्जा</Tx>
    <Tx x={0} y={-186} s={36} c="#6b3a1e" w={700}>जग्गाधनी प्रमाण पुर्जा</Tx>
    {/* the plot */}
    <path d="M -210 30 L -60 -140 L 130 -110 L 216 40 L 40 130 Z" fill="#8fbf6a" stroke="#3f6b34" strokeWidth={7} strokeLinejoin="round" />
    <path d="M -132 -58 L 96 100 M 36 -124 L -40 104 M 130 -110 L 40 130" stroke="#3f6b34" strokeWidth={4} strokeDasharray="14 10" opacity={0.8} />
    <Tx x={6} y={24} s={58} c="#173a12">४ आना</Tx>
    {[0, 1, 2].map((i) => <g key={i}><path d={`M -250 ${190 + i * 50} H ${-150}`} stroke="#8a5a34" strokeWidth={9} strokeLinecap="round" /><path d={`M -120 ${190 + i * 50} H ${[240, 190, 90][i]}`} stroke="#c49b63" strokeWidth={9} strokeLinecap="round" /></g>)}
    <g transform="translate(180 268) rotate(-14)" opacity={0.85}><circle r={62} fill="none" stroke="#b3262b" strokeWidth={8} /><circle r={46} fill="none" stroke="#b3262b" strokeWidth={3} /><path d="M -22 0 L -6 18 L 26 -20" fill="none" stroke="#b3262b" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>
  </g>
);

// A stamp that slams on `at`. Origin = centre.
export const Stamp: React.FC<{ t: string; at: number; x: number; y: number; s: number; c?: string; rot?: number; w: number; fill?: string }> = ({ t, at, x, y, s, c = L.red, rot = -9, w, fill = "rgba(255,255,255,.95)" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = Math.min(1, (f - at + 1) / 4), k = 2.3 - 1.3 * ease.out(p), j = f < at + 9 ? Math.sin((f - at) * 2.2) * 7 * Math.exp(-(f - at) / 3) : 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - s * 0.86, width: w, height: s * 1.72, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", border: `${s * 0.1}px solid ${c}`, borderRadius: s * 0.24, background: fill, color: c, fontFamily: F.dev, fontWeight: 800, fontSize: s, lineHeight: 1, paddingTop: s * 0.08, whiteSpace: "nowrap", opacity: p, transform: `translate(${j}px,${-j}px) rotate(${rot}deg) scale(${k})`, boxShadow: "0 30px 70px -20px rgba(0,0,0,.8)" }}>{t}</div>
  );
};

// Speech bubble; the tail points down at tx (0…1).
export const Bubble: React.FC<{ at: number; out?: number; x: number; y: number; w: number; h: number; tail?: number; tone?: "white" | "gold"; children: React.ReactNode }> = ({ at, out = Infinity, x, y, w, h, tail = 0.7, tone = "white", children }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 6) return null;
  const s = sp(f, at, { damping: 11, stiffness: 230 }), bg = tone === "white" ? "#fff" : G;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transformOrigin: `${tail * 100}% 115%`, transform: `scale(${s})`, opacity: Number.isFinite(out) ? 1 - ramp(f, out, out + 6) : 1, filter: "drop-shadow(0 24px 40px rgba(0,0,0,.5))" }}>
      <svg width={w} height={h + 70} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><path d={`M ${w * tail - 46} ${h - 8} L ${w * tail + 26} ${h + 66} L ${w * tail + 38} ${h - 8} Z`} fill={bg} /></svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 56, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, color: L.ink }}>{children}</div>
    </div>
  );
};

export const Tick: React.FC<{ x: number; y: number; r: number; at: number; no?: boolean }> = ({ x, y, r, at, no }) => {
  const f = useCurrentFrame(), s = sp(f, at, { damping: 10, stiffness: 260 });
  if (f < at) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${(s * r) / 50})`}>
      <circle r={50} fill={no ? L.red : "#18b886"} stroke="#fff" strokeWidth={6} />
      <path d={no ? "M -17 -17 L 17 17 M 17 -17 L -17 17" : "M -22 2 L -7 18 L 23 -16"} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// Icons in a 100 × 100 box around the origin.
export const Icon: React.FC<{ k: "bank" | "investor" | "gov" | "laptop" | "box" | "people" | "chart" | "paper" | "book" | "shop"; s?: number; c?: string; c2?: string }> = ({ k, s = 1, c = "#fff", c2 = G }) => {
  const st = { fill: "none", stroke: c, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`scale(${s})`}>
      {k === "bank" && <g {...st}><path d="M -44 -12 L 0 -42 L 44 -12 Z" fill={c2} stroke={c} /><path d="M -32 0 V 30 M -11 0 V 30 M 11 0 V 30 M 32 0 V 30 M -46 40 H 46" /></g>}
      {k === "gov" && <g {...st}><path d="M -46 -8 H 46 L 38 -20 H -38 Z" fill={c2} /><path d="M -18 -20 V -34 H 18 V -20 M 0 -34 V -52" /><path d="M 2 -52 L 22 -44 L 2 -38" fill={L.red} stroke={L.red} strokeWidth={3} /><path d="M -38 -4 V 38 M 38 -4 V 38 M -20 -2 V 38 M 20 -2 V 38 M -48 42 H 48" /><path d="M -8 38 V 12 A 8 8 0 0 1 8 12 V 38" /></g>}
      {k === "investor" && <g {...st}><rect x={-42} y={-18} width={84} height={56} rx={9} fill={c2} /><path d="M -16 -18 V -32 H 16 V -18 M -42 6 H 42" /><circle r={7} cy={8} fill={c} stroke="none" /></g>}
      {k === "laptop" && <g {...st}><rect x={-36} y={-32} width={72} height={48} rx={6} fill="#0b1a35" /><path d="M -50 28 H 50 L 42 18 H -42 Z" fill={c2} /><path d="M -20 4 L -8 -8 L 4 0 L 20 -18" stroke={c2} /></g>}
      {k === "box" && <g {...st}><path d="M -40 -16 L 0 -36 L 40 -16 L 40 26 L 0 46 L -40 26 Z" fill={c2} /><path d="M -40 -16 L 0 4 L 40 -16 M 0 4 V 46" /></g>}
      {k === "people" && <g {...st}><circle cx={0} cy={-18} r={15} fill={c2} /><path d="M -28 34 C -28 6 28 6 28 34" fill={c2} /><circle cx={-36} cy={-6} r={10} /><circle cx={36} cy={-6} r={10} /></g>}
      {k === "chart" && <g {...st}><path d="M -40 36 H 42" /><rect x={-34} y={8} width={16} height={26} fill={c2} /><rect x={-8} y={-10} width={16} height={44} fill={c2} /><rect x={18} y={-34} width={16} height={68} fill={c2} /></g>}
      {k === "paper" && <g {...st}><path d="M -30 -42 H 14 L 32 -24 V 42 H -30 Z" fill={c2} /><path d="M -14 -10 H 16 M -14 8 H 16 M -14 26 H 4" /></g>}
      {k === "book" && <g {...st}><path d="M 0 -26 C -16 -38 -34 -36 -44 -32 V 30 C -30 26 -14 28 0 38 C 14 28 30 26 44 30 V -32 C 34 -36 16 -38 0 -26 Z" fill={c2} /><path d="M 0 -26 V 38" /></g>}
      {k === "shop" && <g {...st}><path d="M -44 -30 H 44 L 48 -6 H -48 Z" fill={c2} /><path d="M -38 -6 V 38 H 38 V -6 M -10 38 V 12 H 14 V 38" /></g>}
    </g>
  );
};

// A crop of a real news page with a marker on the exact words. Heights follow the real capture.
export const Real: React.FC<{ n: keyof typeof caps; at: number; mark: number; x: number; y: number; w: number; src: string; rot?: number }> = ({ n, at, mark, x, y, w, src, rot = 0 }) => {
  const f = useCurrentFrame(), c = caps[n], k = w / c.w, s = sp(f, at, { damping: 16, stiffness: 160 });
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w + 44, borderRadius: 26, background: "#fff", padding: "20px 22px 12px", boxSizing: "border-box", boxShadow: "0 50px 110px -34px rgba(0,0,0,.9)", opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 260}px) rotate(${rot * s}deg)` }}>
      <div style={{ position: "relative", width: w, height: c.h * k - (n === "kp-headline" ? 13 : 0), overflow: "hidden" }}>
        <Img src={staticFile(`reels/startup/captures/${n}.png`)} style={{ width: "100%", display: "block" }} />
        {c.marks.map((m, i) => <div key={i} style={{ position: "absolute", left: m[0] * k, top: m[1] * k, width: m[2] * k * ramp(f, mark + i * 5, mark + 12 + i * 5, ease.inOut), height: m[3] * k, background: "rgba(255,214,0,.6)", mixBlendMode: "multiply", borderRadius: 6 }} />)}
      </div>
      <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: "#4b5875", marginTop: 10 }}>{src}</div>
    </div>
  );
};
export const Coin: React.FC<{ x: number; y: number; r: number; sq?: number }> = ({ x, y, r, sq = 1 }) => <g transform={`translate(${x} ${y}) scale(${sq} 1)`}><circle r={r} fill="#f2b22c" stroke="#a86c06" strokeWidth={r * 0.1} /><circle r={r * 0.74} fill="none" stroke="#ffe79a" strokeWidth={r * 0.08} /><text y={r * 0.38} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={r * 1.05} fill="#6e4500">रु</text></g>;
export { rand };
