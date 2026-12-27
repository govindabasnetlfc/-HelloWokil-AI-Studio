import React from "react";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { mixC } from "../traffic-jam/CharKtm";
import { Houses } from "../internet-4g/Sets";
import { SKIN } from "../internet-4g/HeroFace";
import { spr } from "../internet-4g/moves";
import { L } from "./kit";

// Parts of the solution journey (scene 9): the travelling city, the fund desk, the workbench, the product box,
// the illustrative government office, the growth bars. World units = px at zoom 1; ground at G.
export const G = 1470;

const stops = (cs: string[], t: number) => { const x = Math.max(0, Math.min(0.9999, t)) * (cs.length - 1), i = Math.floor(x); return mixC(cs[i], cs[i + 1], x - i); };
// dark red/grey → blue → daylight
export const tone = (q: number) => ({
  top: stops(["#160811", "#121a34", "#0b3a82", "#0f6fc0"], q),
  mid: stops(["#3b1220", "#2a3357", "#2c74cf", "#5cbcee"], q),
  low: stops(["#6b2a33", "#545d80", "#9ac8f3", "#e6fbf6"], q),
  hill: stops(["#2b111b", "#232b49", "#2b62a4", "#4cae8c"], q),
  near: stops(["#1c0c14", "#19203a", "#1f4a86", "#2c8a68"], q),
  floor: stops(["#33202a", "#2f3853", "#3f6ea6", "#7fd3b0"], q),
  floorHi: stops(["#6b3b46", "#5f6c93", "#93c3f1", "#dffcef"], q),
  front: stops(["#12070c", "#0c1224", "#0c2a57", "#0d5a4c"], q),
  path: stops(["#f0263a", "#7f8dff", "#3fa2ff", "#2fe0a0"], q),
});

// value noise, for a believable skyline
const vn = (x: number, seed: number) => { const i = Math.floor(x), t = x - i, m = t * t * (3 - 2 * t); return rand(seed + i * 1.7) * (1 - m) + rand(seed + (i + 1) * 1.7) * m; };
const PEAKS = (() => { // the snow line: big massifs with jagged shoulders, and the shaded side of each peak
  const n = 150, dx = 17, pt: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const u = i * dx; pt.push([-260 + u, 985 - 250 * vn(u / 330, 3) ** 1.4 - 92 * vn(u / 104, 11) - 34 * vn(u / 37, 23) - 12 * rand(i * 3.1)]); }
  const shade: string[] = [];
  for (let i = 2; i < n - 2; i++) if (pt[i][1] < pt[i - 1][1] && pt[i][1] <= pt[i + 1][1] && pt[i][1] < 880) { const [x, y] = pt[i], l = 60 + 90 * rand(i); shade.push(`M ${x} ${y} L ${x + 34} ${pt[i + 2][1]} L ${x + 52 + l * 0.3} ${y + l + 40} L ${x + 16} ${y + l * 0.62} L ${x + 6} ${y + l} L ${x - 8} ${y + l * 0.45} Z`); }
  return { d: `M -260 1500 ${pt.map(([x, y]) => `L ${x} ${y.toFixed(1)}`).join(" ")} L ${-260 + n * dx} 1500 Z`, shade: shade.join(" ") };
})();
const HILLS = (() => { let d = "M -260 1700"; for (let i = 0; i <= 90; i++) { const u = i * 34; d += ` L ${-260 + u} ${(1130 - 150 * vn(u / 400, 41) - 46 * vn(u / 130, 7)).toFixed(1)}`; } return `${d} L 2800 1700 Z`; })();

export const City: React.FC<{ f: number; cx: number; z: number; q: number; sun: number }> = ({ f, cx, z, q, sun }) => {
  const t = tone(q);
  const par = (k: number) => `translate(540 ${G}) scale(${1 + (z - 1) * k}) translate(${-(cx - 540) * k - 540} ${-G})`;
  return (
    <g>
      <defs>
        <linearGradient id="sv-sky" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={t.top} /><stop offset="0.42" stopColor={t.mid} /><stop offset="0.72" stopColor={t.low} /></linearGradient>
        <linearGradient id="sv-snow" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={mixC(t.low, "#ffffff", 0.2 + 0.7 * q)} /><stop offset="0.55" stopColor={mixC(t.mid, t.low, 0.6)} /><stop offset="1" stopColor={t.hill} /></linearGradient>
        <linearGradient id="sv-hill" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={mixC(t.hill, t.low, 0.25)} /><stop offset="1" stopColor={t.hill} /></linearGradient>
        <radialGradient id="sv-sun"><stop offset="0" stopColor="#fffdf0" /><stop offset="0.16" stopColor="#fff3b8" stopOpacity={0.95} /><stop offset="0.45" stopColor="#ffe07a" stopOpacity={0.4} /><stop offset="1" stopColor="#ffe07a" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sv-sky)" />
      {sun > 0.01 && <circle cx={250} cy={1010 - 330 * sun} r={420} fill="url(#sv-sun)" opacity={sun} />}
      <g transform={par(0.08)}><path d={PEAKS.d} fill="url(#sv-snow)" /><path d={PEAKS.shade} fill={t.hill} opacity={0.2} /></g>
      <g transform={par(0.2)}><path d={HILLS} fill="url(#sv-hill)" /></g>
      <g transform={par(0.42)}><Houses f={f} seed={5} y={1420} n={24} w={128} h={[110, 270]} lights={Math.max(0, 1 - q * 1.5)} x0={-160} tint={t.hill} k={0.72 - 0.34 * q} /></g>
      <rect y={1000} width={1080} height={420} fill={t.low} opacity={0.12 + 0.16 * q} />
    </g>
  );
};

// the road: lit up to where he has come
export const Road: React.FC<{ cx: number; z: number; q: number; lit: number; nodes: number[] }> = ({ cx, z, q, lit, nodes }) => {
  const t = tone(q), T = `translate(540 ${G}) scale(${z}) translate(${-cx} ${-G})`;
  return (
    <g>
      <defs>
        <linearGradient id="sv-floor" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={t.floorHi} /><stop offset="0.12" stopColor={t.floor} /><stop offset="1" stopColor={mixC(t.floor, t.front, 0.55)} /></linearGradient>
        <linearGradient id="sv-front" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={t.front} /><stop offset="1" stopColor="#050914" /></linearGradient>
        <linearGradient id="sv-path" gradientUnits="userSpaceOnUse" x1={300} x2={4700} y1={0} y2={0}><stop offset="0" stopColor="#f0263a" /><stop offset="0.3" stopColor="#8d8cff" /><stop offset="0.62" stopColor="#3fa2ff" /><stop offset="1" stopColor="#2fe0a0" /></linearGradient>
      </defs>
      <rect y={1412} width={1080} height={148} fill="url(#sv-floor)" />
      <rect y={1556} width={1080} height={400} fill="url(#sv-front)" /><rect y={1554} width={1080} height={5} fill={t.floorHi} opacity={0.8} />
      <g transform={T}>
        <path d="M -600 1524 H 6200" stroke="#050914" strokeOpacity={0.45} strokeWidth={16} strokeLinecap="round" />
        <path d={`M -600 1524 H ${lit}`} stroke="url(#sv-path)" strokeWidth={12} strokeLinecap="round" />
        <circle cx={lit} cy={1524} r={13} fill="#fff" /><circle cx={lit} cy={1524} r={26} fill={t.path} opacity={0.4} />
        {nodes.map((x) => <g key={x}><circle cx={x} cy={1524} r={19} fill={lit > x ? "#fff" : "#1b2440"} /><circle cx={x} cy={1524} r={11} fill={lit > x ? t.path : "#46517a"} /></g>)}
      </g>
    </g>
  );
};

// a Rs coin. spin in radians
export const Coin: React.FC<{ r?: number; spin?: number; glow?: number }> = ({ r = 44, spin = 0, glow = 0 }) => {
  const w = Math.max(0.16, Math.abs(Math.cos(spin)));
  return (
    <g>
      {glow > 0.01 && <circle r={r * 2.4} fill="#ffd447" opacity={0.22 * glow} />}
      {glow > 0.01 && <circle r={r * 1.6} fill="#ffe791" opacity={0.3 * glow} />}
      <g transform={`scale(${w} 1)`}>
        <circle r={r} cx={r * 0.12} fill="#a9650c" /><circle r={r} fill="#f5b21d" /><circle r={r * 0.94} fill="#ffd447" /><circle r={r * 0.76} fill="none" stroke="#c98414" strokeWidth={r * 0.07} />
        <path d={`M ${-r * 0.62} ${-r * 0.42} A ${r * 0.76} ${r * 0.76} 0 0 1 ${r * 0.1} ${-r * 0.78}`} fill="none" stroke="#fff6cf" strokeWidth={r * 0.13} strokeLinecap="round" />
        <text y={r * 0.34} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={r * 1.02} fill="#8a4d05">रु</text>
      </g>
    </g>
  );
};

// the fund desk: a slim terminal that hands out the first small coin. Origin = base centre.
export const FundDesk: React.FC<{ f: number; at: number; pay: number }> = ({ f, at, pay }) => {
  const p = ramp(f, at, at + 10, ease.snap), ok = ramp(f, pay - 6, pay, ease.snap);
  return (
    <g transform={`translate(0 ${(1 - p) * 60})`} opacity={Math.min(1, p * 1.5)}>
      <ellipse cx={0} cy={4} rx={190} ry={18} fill="#000" opacity={0.35} />
      <path d="M -132 0 L -118 -560 Q -116 -590 -86 -590 H 86 Q 116 -590 118 -560 L 132 0 Z" fill="#23345f" /><path d="M 60 0 L 74 -590 H 86 Q 116 -590 118 -560 L 132 0 Z" fill="#14203f" />
      <path d="M -118 -560 Q -116 -590 -86 -590 H 86 Q 116 -590 118 -560" fill="none" stroke="#9bb8f5" strokeWidth={5} />
      <rect x={-96} y={-556} width={192} height={210} rx={16} fill="#071029" stroke="#5d83d8" strokeWidth={3} />
      <text x={0} y={-506} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={35} fill="#fff">Startup</text><text x={0} y={-468} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={35} fill={L.yellow}>Fund</text>
      <g transform={`translate(0 -404) scale(${0.6 + 0.4 * ok})`} opacity={ok}><rect x={-80} y={-28} width={160} height={54} rx={27} fill="#17b57d" /><text y={13} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={35} fill="#fff">Idea ✓</text></g>
      <rect x={-104} y={-306} width={150} height={26} rx={13} fill="#050a18" /><rect x={-98} y={-299} width={138} height={11} rx={5} fill={ok > 0.5 ? L.yellow : "#5a6a92"} opacity={0.6 + 0.4 * Math.sin(f / 3)} />
      <path d="M -120 -250 H 44 L 30 -214 H -132 Z" fill="#40558f" /><path d="M -96 -120 H 60 M -98 -90 H 40" stroke="#40558f" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

// the product: a box that builds itself piece by piece. Origin = bottom centre of the front face. ats = 6 frames.
export const ProductBox: React.FC<{ f: number; ats?: number[]; ghost?: number; s?: number; lit?: number; id: string }> = ({ f, ats, ghost = 0, s = 1, lit = 0, id }) => {
  const p = (i: number) => (ats ? spr(f, ats[i], 14, 190) : 1);
  const up = (i: number, h: number) => ({ transform: `translate(0 ${-(1 - Math.min(1.04, p(i))) * h})`, opacity: Math.min(1, p(i) * 2.2) });
  return (
    <g transform={`scale(${s})`}>
      <defs>
        <linearGradient id={`${id}-f`} x1={0} y1={0} x2={1} y2={1}><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfdcf3" /></linearGradient>
        <linearGradient id={`${id}-s`} x1={0} x2={1}><stop offset="0" stopColor="#7f9fd4" /><stop offset="1" stopColor="#4c6cab" /></linearGradient>
      </defs>
      <path d="M -96 6 H 98 L 142 -28 H -20 Z" fill="#000" opacity={0.28 * (ats ? p(0) : 1)} />
      {ghost > 0.01 && <g opacity={ghost} fill="none" stroke="#8fd0ff" strokeWidth={3} strokeDasharray="11 9" strokeDashoffset={-f * 0.8}><path d="M -88 0 V -150 H 88 V 0 Z M -88 -150 L -44 -182 H 132 L 88 -150 M 132 -182 V -32 L 88 0" /></g>}
      {/* 0 base · 1 the working core · 2 sides · 3 front · 4 lid · 5 mark */}
      <g {...up(0, 90)}><path d="M -88 0 H 88 L 132 -32 H -44 Z" fill="#3c568f" /><path d="M -88 0 V -22 H 88 V 0 Z" fill="#2f62c4" /><path d="M 88 0 L 132 -32 V -54 L 88 -22 Z" fill="#1f438d" /><path d="M -88 -22 H 88 L 132 -54 H -44 Z" fill="#6f93d8" /></g>
      {p(1) > 0 && p(3) < 0.98 && <g {...up(1, 110)}><path d="M -34 -34 H 52 V -112 H -34 Z" fill="#12254f" stroke="#7fc0ff" strokeWidth={3} /><path d="M -18 -96 H 36 M -18 -78 H 20 M -18 -60 H 36" stroke="#3185ff" strokeWidth={7} strokeLinecap="round" /><circle cx={40} cy={-46} r={6 + 2 * Math.sin(f / 2)} fill={L.green} /></g>}
      <g {...up(2, 120)}><path d="M 88 0 L 132 -32 V -182 L 88 -150 Z" fill={`url(#${id}-s)`} /><path d="M 101 -10 L 119 -23 V -173 L 101 -160 Z" fill={L.red} /></g>
      <g {...up(3, 130)}><rect x={-88} y={-150} width={176} height={150} fill={`url(#${id}-f)`} /><rect x={-88} y={-150} width={176} height={150} fill="none" stroke="#fff" strokeWidth={3} /><rect x={-88} y={-26} width={176} height={12} fill={L.red} /></g>
      <g {...up(4, 150)}><path d="M -88 -150 H 88 L 132 -182 H -44 Z" fill="#eaf1ff" /><path d="M -13 -150 L 31 -182 H 57 L 13 -150 Z" fill={L.red} /></g>
      <g opacity={Math.min(1, p(5) * 1.6)} transform={`translate(0 -92) scale(${0.5 + 0.5 * p(5)})`}>
        <circle r={39} fill={lit > 0.5 ? "#ffd447" : "#dfe8f8"} /><circle r={52} fill="#ffd447" opacity={0.3 * lit} />
        <path d="M 0 -25 C 14 -25 23 -15 23 -3 C 23 8 14 12 12 22 H -12 C -14 12 -23 8 -23 -3 C -23 -15 -14 -25 0 -25 Z" fill="#fff" stroke="#0b1a35" strokeWidth={4} /><path d="M -10 28 H 10 M -6 35 H 6" stroke="#0b1a35" strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};

// four fingertips hooked over the front edge of something held (m = 1: his screen-left hand)
export const Tips: React.FC<{ m: 1 | -1 }> = ({ m }) => (
  <g transform={`scale(${m} 1)`}>
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 2.2} ${i * -13.4}) rotate(${-6 + i * 3})`}><rect x={-10} y={-6.4} width={32 - Math.abs(i - 1.4) * 4} height={12.8} rx={6.4} fill={i % 2 ? SKIN.base : SKIN.light} stroke={SKIN.deep} strokeOpacity={0.5} strokeWidth={1.2} /><path d={`M ${15 - Math.abs(i - 1.4) * 4} -3 q 4 3 0 6`} fill="none" stroke="#f3cdb2" strokeWidth={2.4} strokeLinecap="round" /></g>)}
  </g>
);

// the workbench front (drawn over him) with its coin slot; the charge runs along it to the product
export const Bench: React.FC<{ f: number; w: number; slotX: number; boxX: number; pulses: number[]; part: "top" | "front" }> = ({ f, w, slotX, boxX, pulses, part }) => {
  const h = 470, on = ramp(f, pulses[0], pulses[0] + 8);
  if (part === "top") return <g><path d={`M ${-w / 2 + 26} -${h + 34} H ${w / 2 - 26} L ${w / 2} -${h} H ${-w / 2} Z`} fill="#b9c7e2" /></g>;
  return (
    <g>
      <ellipse cx={0} cy={6} rx={w / 2 + 30} ry={20} fill="#000" opacity={0.35} />
      <rect x={-w / 2 + 18} y={-h + 20} width={w - 36} height={h - 20} fill="#1b2a52" /><rect x={-w / 2 + 18} y={-h + 20} width={w - 36} height={70} fill="#0a1330" opacity={0.6} />
      <rect x={-w / 2} y={-h} width={w} height={30} rx={8} fill="#e8eefb" /><rect x={-w / 2} y={-h + 22} width={w} height={8} fill="#8fa4cc" />
      <rect x={-w / 2 + 44} y={-h + 176} width={w - 88} height={112} rx={20} fill="#0c1734" stroke="#4c6cab" strokeWidth={3} />
      <text x={0} y={-h + 248} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={48} fill="#fff">Product Development</text>
      {/* charge line from the coin slot to the product */}
      <path d={`M ${slotX} ${-h + 40} V ${-h + 116} H ${boxX} V ${-h + 40}`} fill="none" stroke="#0a1330" strokeWidth={16} strokeLinejoin="round" />
      <path d={`M ${slotX} ${-h + 40} V ${-h + 116} H ${boxX} V ${-h + 40}`} fill="none" stroke={L.yellow} strokeWidth={8} strokeLinejoin="round" pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * on} opacity={0.9} />
      {pulses.map((a) => { const t = (f - a) / 11; return t > 0 && t < 1 ? <path key={a} d={`M ${slotX} ${-h + 40} V ${-h + 116} H ${boxX} V ${-h + 40}`} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" pathLength={100} strokeDasharray="14 200" strokeDashoffset={-86 * t} /> : null; })}
      <rect x={-w / 2 + 40} y={-120} width={w - 80} height={10} rx={5} fill="#33467c" /><rect x={-w / 2 + 40} y={-66} width={w - 80} height={10} rx={5} fill="#33467c" />
    </g>
  );
};

export const CoinSlot: React.FC<{ f: number; hits: number[] }> = ({ f, hits }) => {
  const g = Math.max(0, ...hits.map((a) => (f >= a ? Math.exp(-(f - a) / 7) : 0)));
  return (
    <g>
      <path d="M -62 0 L -52 -74 H 52 L 62 0 Z" fill="#2f62c4" /><path d="M 22 0 L 20 -74 H 52 L 62 0 Z" fill="#1f438d" /><ellipse cx={0} cy={-74} rx={52} ry={13} fill="#9cc0ff" /><ellipse cx={0} cy={-74} rx={36} ry={7} fill="#081230" />
      <ellipse cx={0} cy={-80} rx={90} ry={44} fill="#ffe27a" opacity={0.75 * g} />
      <text x={-2} y={-22} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={40} fill="#ffd447">रु</text>
    </g>
  );
};

// a generic, made-up government office. Origin = ground centre.
export const Office: React.FC<{ q: number; f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="of-w" x1={0} x2={1}><stop offset="0" stopColor="#f4eee0" /><stop offset="1" stopColor="#cfc6b2" /></linearGradient>
      <linearGradient id="of-c" x1={0} x2={1}><stop offset="0" stopColor="#d9d0bd" /><stop offset="0.35" stopColor="#fffaf0" /><stop offset="1" stopColor="#a99f8a" /></linearGradient>
      <linearGradient id="of-g" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#ffe9b0" /><stop offset="1" stopColor="#f7b75a" /></linearGradient>
    </defs>
    <path d="M -430 -600 H 430 V -60 H -430 Z" fill="url(#of-w)" />
    <path d="M -430 -600 H 430 V -560 H -430 Z" fill="#8d8470" opacity={0.45} />
    {[-338, 338].map((x) => <g key={x}>{[-520, -300].map((y) => <g key={y}><rect x={x - 52} y={y} width={104} height={158} rx={6} fill="#7b6a52" /><rect x={x - 44} y={y + 8} width={88} height={142} fill="#24456f" /><path d={`M ${x} ${y + 8} v 142 M ${x - 44} ${y + 66} h 88`} stroke="#e8dfcc" strokeWidth={6} /><path d={`M ${x - 40} ${y + 60} L ${x - 6} ${y + 12}`} stroke="#fff" strokeWidth={8} opacity={0.22} /></g>)}</g>)}
    <rect x={-112} y={-470} width={224} height={410} rx={10} fill="#6d4a2d" /><rect x={-98} y={-456} width={196} height={396} fill="url(#of-g)" /><path d="M 0 -456 V -60" stroke="#6d4a2d" strokeWidth={8} /><ellipse cx={0} cy={-240} rx={200} ry={176} fill="#ffdf9a" opacity={0.14 + 0.02 * Math.sin(f / 9)} />
    {[-236, -166, 166, 236].map((x) => <g key={x}><rect x={x - 24} y={-588} width={48} height={528} fill="url(#of-c)" /><rect x={x - 34} y={-604} width={68} height={24} rx={4} fill="#efe6d3" /><rect x={x - 34} y={-76} width={68} height={22} rx={4} fill="#d8cfba" /></g>)}
    <path d="M -470 -612 H 470 V -712 H -470 Z" fill="#1d3f7c" /><path d="M -470 -712 H 470" stroke="#fff" strokeWidth={6} opacity={0.5} /><path d="M -470 -614 H 470" stroke="#0d2148" strokeWidth={8} />
    {Array.from({ length: 15 }).map((_, i) => <rect key={i} x={-434 + i * 60} y={-684} width={28} height={42} rx={4} fill="#fff" opacity={0.2} />)}
    <path d="M -400 -712 L 0 -830 L 400 -712 Z" fill="#e6dcc7" /><path d="M -400 -712 L 0 -830 L 400 -712" fill="none" stroke="#fffaf0" strokeWidth={10} /><circle cx={0} cy={-760} r={24} fill="#1d3f7c" /><circle cx={0} cy={-760} r={15} fill="#ffffff" />
    {[0, 1, 2].map((i) => <rect key={i} x={-470 - i * 22} y={-62 + i * 22} width={940 + i * 44} height={24} fill={["#efe7d6", "#ddd3be", "#c7bca5"][i]} />)}
  </g>
);

export const Counter: React.FC<{ w: number }> = ({ w }) => (
  <g>
    <ellipse cx={0} cy={6} rx={w / 2 + 30} ry={18} fill="#000" opacity={0.3} />
    <rect x={-w / 2 + 12} y={-452} width={w - 24} height={452} fill="#244a8c" /><rect x={w / 2 - 52} y={-452} width={40} height={452} fill="#1a3568" />
    <rect x={-w / 2 + 28} y={-388} width={w - 56} height={122} rx={18} fill="#0c1f48" stroke="#7ea6ec" strokeWidth={3} />
    <text x={0} y={-309} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={50} fill="#fff">सरकारी कार्यालय</text>
    {[-1, 0, 1].map((i) => <rect key={i} x={-44 + i * ((w - 60) / 3)} y={-232} width={88} height={184} rx={8} fill="none" stroke="#5f8bd6" strokeWidth={4} opacity={0.6} />)}
    <rect x={-w / 2} y={-476} width={w} height={32} rx={8} fill="#f3f6fd" /><rect x={-w / 2} y={-452} width={w} height={8} fill="#93a9d2" />
  </g>
);

export const Bars: React.FC<{ f: number; at: number; step?: number }> = ({ f, at, step = 6 }) => {
  const H = [170, 262, 350, 470, 640];
  const pts = H.map((h, i): [number, number] => [i * 108 + 42, -h * spr(f, at + i * step, 13, 120) - 46]);
  const line = ramp(f, at + 10, at + 38, ease.inOut);
  return (
    <g>
      <defs><linearGradient id="br-f" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#6ff7c6" /><stop offset="0.5" stopColor="#1fc58b" /><stop offset="1" stopColor="#0c7f5c" /></linearGradient><linearGradient id="br-s" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#14966c" /><stop offset="1" stopColor="#075a42" /></linearGradient></defs>
      {H.map((h0, i) => { const h = h0 * spr(f, at + i * step, 13, 120); return h > 1 && (
        <g key={i} transform={`translate(${i * 108} 0)`}><ellipse cx={48} cy={4} rx={62} ry={9} fill="#000" opacity={0.25} /><path d={`M 84 0 L 104 -14 V ${-h - 14} L 84 ${-h} Z`} fill="url(#br-s)" /><path d={`M 0 ${-h} H 84 L 104 ${-h - 14} H 20 Z`} fill="#c9ffe9" /><rect y={-h} width={84} height={h} fill="url(#br-f)" /><rect x={10} y={-h + 10} width={12} height={Math.max(0, h - 20)} rx={6} fill="#fff" opacity={0.28} /></g>); })}
      {line > 0.01 && <g><path d={pts.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ")} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * line} style={{ filter: "drop-shadow(0 6px 10px rgba(0,60,40,.55))" }} />
        {line > 0.9 && <path transform={`translate(${pts[4][0]} ${pts[4][1]}) rotate(${-58})`} d="M -14 -24 L 26 0 L -14 24" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={(line - 0.9) * 10} />}</g>}
    </g>
  );
};

export const Tree: React.FC<{ f: number; s: number; k: number; q: number }> = ({ f, s, k, q }) => (
  <g transform={`scale(${s})`}><path d="M -9 0 L -5 -130 H 5 L 9 0 Z" fill="#6b4a32" />{[[0, -205, 78], [-48, -160, 54], [50, -164, 56], [4, -136, 58]].map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(f / 23 + k + i) * 2.5} cy={y} r={r} fill={mixC(["#3fbf86", "#2f9f6e", "#259062", "#34ad79"][i], "#1c3a70", 0.62 * (1 - q))} />)}<circle cx={-20} cy={-232} r={30} fill="#8af0c0" opacity={0.12 + 0.35 * q} /></g>
);
