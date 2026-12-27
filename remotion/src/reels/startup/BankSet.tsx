import React from "react";
import { F, ease, ramp } from "../traffic-jam/theme";
import { view, type Cam } from "../internet-4g/Sets";
import { SKIN } from "../internet-4g/HeroFace";
import { L } from "./kit";

// The bank counter of scenes 02 and 11: one set, one framing. No real bank is shown or named, only "BANK".
export const COUNTER_Y = 1352; // the counter's back edge; things stand on it at about COUNTER_Y + 34

const Plant: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M -58 0 L -70 -120 H 70 L 58 0 Z" fill="#e6ecf6" /><path d="M -70 -120 L -58 0 H -30 L -38 -120 Z" fill="#9db0cf" opacity={0.7} />
    {[-58, -36, -16, 6, 28, 50].map((a, i) => { const r = ((a + Math.sin(f / 28 + i) * 1.6) * Math.PI) / 180, l = [230, 290, 330, 345, 300, 236][i], x = Math.sin(r) * l, y = -112 - Math.cos(r) * l; return <g key={a}><path d={`M -6 -112 Q ${x * 0.35 - 34} ${-112 + (y + 112) * 0.6} ${x} ${y} Q ${x * 0.55 + 34} ${-112 + (y + 112) * 0.5} 6 -112 Z`} fill={i % 2 ? "#2f8a5b" : "#1f6e49"} /><path d={`M 0 -112 Q ${x * 0.4} ${-112 + (y + 112) * 0.55} ${x} ${y}`} fill="none" stroke="#8fe0b4" strokeWidth={2} opacity={0.4} /></g>; })}
  </g>
);

const Clock: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <circle cx={5} cy={9} r={78} fill="#000" opacity={0.25} /><circle r={78} fill="#e8eefa" /><circle r={68} fill="#fff" />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M 0 -60 V -50" stroke="#22304f" strokeWidth={i % 3 ? 3 : 7} transform={`rotate(${i * 30})`} />)}
    <path d="M 0 0 V -34" stroke="#14233f" strokeWidth={9} strokeLinecap="round" transform="rotate(322)" /><path d="M 0 0 V -50" stroke="#14233f" strokeWidth={6} strokeLinecap="round" transform="rotate(78)" />
    <path d="M 0 12 V -54" stroke={L.red} strokeWidth={3} strokeLinecap="round" transform={`rotate(${Math.floor(f / 30) * 6 + Math.min(6, (f % 30) * 2.4)})`} /><circle r={7} fill={L.red} />
  </g>
);

// Tear-off wall calendar: "आज" → "भोलि" (turn = 0…1)
const Pad: React.FC<{ turn: number }> = ({ turn }) => {
  const page = (t: string, c: string) => <g><rect x={-104} y={0} width={208} height={196} rx={10} fill="#fffdf8" /><path d="M -104 44 V 10 A 10 10 0 0 1 -94 0 H 94 A 10 10 0 0 1 104 10 V 44 Z" fill={c} /><text y={146} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={92} fill={L.ink}>{t}</text></g>;
  return (
    <g>
      <rect x={-98} y={12} width={208} height={196} rx={10} fill="#000" opacity={0.3} />
      {page("भोलि", "#12a878")}
      {turn < 1 && <g transform={`translate(${turn * turn * 90} ${turn * turn * 260}) rotate(${turn * 34}) scale(1 ${1 - 0.55 * Math.sin(turn * Math.PI)})`} opacity={1 - Math.max(0, turn - 0.65) / 0.35}>{page("आज", "#e3182c")}</g>}
      {[-52, 52].map((x) => <rect key={x} x={x - 6} y={-14} width={12} height={30} rx={6} fill="#8fa2c4" />)}
    </g>
  );
};

// Everything behind the two people. day 0 = the plain hall of scene 02, 1 = the warm morning of scene 11.
export const BankBack: React.FC<{ f: number; cam: Cam; id: string; day?: number; turn?: number }> = ({ f, cam, id, day = 0, turn }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("w")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#12264e" /><stop offset="0.6" stopColor="#27477f" /><stop offset="1" stopColor="#1a3261" /></linearGradient>
        <linearGradient id={g("slat")} x1={0} x2={1}><stop offset="0" stopColor="#7a4a2a" /><stop offset="0.5" stopColor="#a56a3e" /><stop offset="1" stopColor="#6a3e22" /></linearGradient>
        <radialGradient id={g("halo")}><stop offset="0" stopColor="#dcebff" stopOpacity={0.75} /><stop offset="1" stopColor="#5f9bff" stopOpacity={0} /></radialGradient>
        <radialGradient id={g("steel")} cx={0.36} cy={0.3} r={0.85}><stop offset="0" stopColor="#f2f6fc" /><stop offset="0.45" stopColor="#a9b7cd" /><stop offset="1" stopColor="#56657f" /></radialGradient>
        <linearGradient id={g("cone")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#eaf3ff" stopOpacity={0.42} /><stop offset="1" stopColor="#eaf3ff" stopOpacity={0} /></linearGradient>
        <linearGradient id={g("sun")} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#ffe2a0" stopOpacity={0.75} /><stop offset="1" stopColor="#ffc861" stopOpacity={0} /></linearGradient>
      </defs>
      <g transform={view(cam, 0.84)}>
        <rect x={-500} y={-400} width={2100} height={2800} fill={`url(#${g("w")})`} />
        <rect x={-500} y={-400} width={2100} height={2800} fill="#ffc060" opacity={day * 0.34} style={{ mixBlendMode: "soft-light" }} />
        {/* ceiling line and downlights */}
        <path d="M -500 112 H 1600 V -400 H -500 Z" fill="#0b1a38" /><path d="M -500 112 H 1600" stroke="#7fb0ff" strokeWidth={5} opacity={0.5} />
        {[120, 540, 960].map((x) => <g key={x}><path d={`M ${x - 46} 116 H ${x + 46} L ${x + 250} 1250 H ${x - 250} Z`} fill={`url(#${g("cone")})`} opacity={0.5} /><ellipse cx={x} cy={114} rx={50} ry={9} fill="#f7fbff" /></g>)}
        {/* wood wall with the sign */}
        <rect x={210} y={318} width={660} height={232} rx={18} fill="#000" opacity={0.28} transform="translate(8 14)" />
        <g>{Array.from({ length: 16 }).map((_, i) => <rect key={i} x={210 + i * 41.4} y={318} width={38} height={232} fill={`url(#${g("slat")})`} />)}</g>
        <ellipse cx={540} cy={434} rx={370} ry={140} fill={`url(#${g("halo")})`} opacity={0.42 + 0.05 * Math.sin(f / 23)} style={{ mixBlendMode: "screen" }} />
        <g fontFamily={F.en} fontWeight={800} fontSize={164} textAnchor="middle" letterSpacing={16}><text x={555} y={500} fill="#0a1a3a" opacity={0.55}>BANK</text><text x={548} y={493} fill="#ffffff">BANK</text></g>
        {/* vault door behind the banker */}
        <g transform="translate(872 930)">
          <circle cx={10} cy={18} r={268} fill="#000" opacity={0.3} /><circle r={268} fill="#33435f" /><circle r={248} fill={`url(#${g("steel")})`} /><circle r={196} fill="none" stroke="#6b7b97" strokeWidth={8} /><circle r={176} fill="none" stroke="#eef4fd" strokeWidth={3} opacity={0.7} />
          {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={Math.cos((i / 16) * Math.PI * 2) * 222} cy={Math.sin((i / 16) * Math.PI * 2) * 222} r={12} fill="#64748f" stroke="#e8eefa" strokeWidth={2} />)}
          <g transform={`rotate(${f * 0.12})`}>{[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 0 0 V -146" stroke="#4c5b76" strokeWidth={22} strokeLinecap="round" /><path d="M -4 -6 V -140" stroke="#dbe5f4" strokeWidth={5} strokeLinecap="round" /></g>)}</g>
          <circle r={46} fill="#4c5b76" /><circle r={32} fill={`url(#${g("steel")})`} />
        </g>
        {/* customer side: window with blinds, clock or calendar, plant */}
        <g transform="translate(-60 640)">
          <rect width={330} height={470} rx={8} fill={day > 0.5 ? "#ffe7b0" : "#9fc4f2"} /><rect width={330} height={470} fill="#fff" opacity={0.12} />
          <path d="M 0 330 L 60 250 L 110 296 L 190 206 L 250 286 L 330 236 V 470 H 0 Z" fill="#fff" opacity={0.55} /><path d="M 0 392 C 90 340 180 372 330 330 V 470 H 0 Z" fill={day > 0.5 ? "#7fae7a" : "#5f86a8"} opacity={0.8} />
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} y={i * 24} width={330} height={15} fill="#e6eefb" opacity={0.85} />)}
          <rect x={-8} y={-8} width={346} height={486} rx={10} fill="none" stroke="#dfe8f7" strokeWidth={16} /><path d="M 165 0 V 470" stroke="#dfe8f7" strokeWidth={10} />
        </g>
        {turn === undefined ? <g transform="translate(470 790)"><Clock f={f} /></g> : <g transform="translate(478 712) scale(0.84)"><Pad turn={turn} /></g>}
        <path d="M -500 1240 H 1600" stroke="#0c1b3a" strokeWidth={16} opacity={0.4} />
        <g transform="translate(486 1330) scale(1.02)"><Plant f={f} /></g>
        {day > 0 && <path d="M -80 640 L 270 640 L 1180 1400 L 520 1500 Z" fill={`url(#${g("sun")})`} opacity={day * 0.55} style={{ mixBlendMode: "screen" }} />}
      </g>
    </g>
  );
};

// The counter itself, over their bodies and under their hands.
export const Counter: React.FC<{ id: string; f: number }> = ({ id, f }) => {
  const g = (n: string) => `${id}-${n}`, y = COUNTER_Y;
  return (
    <g>
      <defs>
        <linearGradient id={g("top")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#f4f7fc" /><stop offset="1" stopColor="#c3cede" /></linearGradient>
        <linearGradient id={g("front")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#8a5631" /><stop offset="0.3" stopColor="#6d4125" /><stop offset="1" stopColor="#2b180e" /></linearGradient>
        <linearGradient id={g("led")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#bfe0ff" stopOpacity={0.85} /><stop offset="1" stopColor="#5aa2ff" stopOpacity={0} /></linearGradient>
      </defs>
      <path d={`M -400 ${y} H 1480 V ${y + 78} H -400 Z`} fill={`url(#${g("top")})`} />
      <path d={`M -400 ${y + 1} H 1480`} stroke="#fff" strokeWidth={5} />
      <path d={`M -400 ${y + 24} C 100 ${y + 6} 260 ${y + 58} 620 ${y + 30} S 1200 ${y + 16} 1480 ${y + 44} M 60 ${y + 62} C 260 ${y + 44} 420 ${y + 74} 700 ${y + 56}`} fill="none" stroke="#8fa1bd" strokeWidth={2.4} opacity={0.45} />
      <rect x={-400} y={y + 78} width={1880} height={26} fill="#93a3bb" /><rect x={-400} y={y + 104} width={1880} height={900} fill={`url(#${g("front")})`} />
      <rect x={-400} y={y + 104} width={1880} height={80} fill={`url(#${g("led")})`} opacity={0.62 + 0.05 * Math.sin(f / 17)} />
      {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M ${-380 + i * 80} ${y + 106} V 2300`} stroke="#1d0f07" strokeWidth={4} opacity={0.4} />)}
      {/* desk plate */}
      <g transform={`translate(822 ${y + 158})`}>
        <rect x={-138} y={-40} width={276} height={80} rx={12} fill="#000" opacity={0.35} transform="translate(4 7)" /><rect x={-138} y={-40} width={276} height={80} rx={12} fill="#0f2650" stroke="#8fc0ff" strokeWidth={3} /><text y={17} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={46} fill="#fff">कर्जा डेस्क</text>
      </g>
    </g>
  );
};

// ---------- props ----------
// His proposal. Origin = centre.
export const Proposal: React.FC<{ id: string; w?: number; glow?: number }> = ({ id, w = 190, glow = 0 }) => {
  const h = w * 1.26, k = w / 190;
  return (
    <g>
      <defs><linearGradient id={`${id}-pr`} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#3f8cff" /><stop offset="1" stopColor="#1c4fb5" /></linearGradient></defs>
      <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={8} fill="#000" opacity={0.3} />
      <rect x={-w / 2 + 5} y={-h / 2 - 4} width={w - 4} height={h} rx={4} fill="#f4f7fc" transform="rotate(1.4)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={`url(#${id}-pr)`} /><rect x={-w / 2} y={-h / 2} width={14 * k} height={h} rx={6} fill="#12357f" />
      <g transform={`scale(${k})`}>
        <g transform="translate(6 -52)"><circle r={44} fill="#ffd447" opacity={0.25 + 0.4 * glow} /><path d="M 0 -30 C 18 -30 29 -18 28 -2 C 27 11 16 15 15 27 H -15 C -16 15 -27 11 -28 -2 C -29 -18 -18 -30 0 -30 Z" fill="#ffd447" /><path d="M -11 34 H 11 M -8 42 H 8" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>
        <text x={6} y={36} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={34} fill="#fff">BUSINESS</text><text x={6} y={74} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={34} fill="#fff">PLAN</text>
        <path d="M -54 94 H 66" stroke="#fff" strokeOpacity={0.4} strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};

// The product, in a box. Origin = bottom centre.
export const ProductBox: React.FC<{ id: string; w?: number }> = ({ id, w = 250 }) => {
  const k = w / 250;
  return (
    <g transform={`scale(${k})`}>
      <defs><linearGradient id={`${id}-bx`} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#e9bd84" /><stop offset="0.6" stopColor="#cf9a5c" /><stop offset="1" stopColor="#a97239" /></linearGradient></defs>
      <ellipse cx={8} cy={4} rx={150} ry={14} fill="#000" opacity={0.3} />
      <path d="M -125 -196 L -92 -228 H 146 L 125 -196 Z" fill="#f3d2a2" /><path d="M 125 -196 L 146 -228 V -30 L 125 0 Z" fill="#96632f" />
      <rect x={-125} y={-196} width={250} height={196} fill={`url(#${id}-bx)`} />
      <path d="M -22 -196 L -4 -228 H 34 L 22 -196 V -140 H -22 Z" fill="#fff1d6" opacity={0.75} />
      <g transform="translate(0 -92)"><rect x={-98} y={-36} width={196} height={112} rx={12} fill="#fffaf0" /><path d="M -52 24 L -20 -20 L -2 4 L 20 -26 L 54 24 Z" fill="#12a878" /><path d="M -29 -8 L -20 -20 L -11 -8 L -18 -4 Z M 10 -13 L 20 -26 L 30 -12 L 21 -8 Z" fill="#fff" /><text y={63} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={38} fill="#14233f">नेपालमै बनेको</text></g>
    </g>
  );
};

// An order slip that springs up. Origin = bottom centre.
export const OrderSlip: React.FC<{ n: number; w?: number }> = ({ n, w = 150 }) => (
  <g transform={`scale(${w / 150})`}>
    <path d="M -71 6 H 83 V -178 H -71 Z" fill="#000" opacity={0.22} />
    <path d="M -75 0 V -190 H 75 V 0 L 62 -9 L 50 0 L 37 -9 L 25 0 L 12 -9 L 0 0 L -12 -9 L -25 0 L -37 -9 L -50 0 L -62 -9 Z" fill="#fffdf6" />
    <text y={-142} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={38} fill="#14233f">ORDER</text>
    <path d="M -52 -118 H 52" stroke="#c6cede" strokeWidth={4} strokeDasharray="9 7" />
    <circle cx={0} cy={-68} r={34} fill="#12a878" /><path d="M -15 -68 l 11 12 l 20 -25" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M -44 -22 H ${[34, 20, 44][n % 3]}`} stroke="#c6cede" strokeWidth={7} strokeLinecap="round" />
  </g>
);

// A small tablet with growing bars. Origin = bottom centre. grow = 0…1, no invented figures.
export const Dash: React.FC<{ f: number; at: number; w?: number }> = ({ f, at, w = 280 }) => (
  <g transform={`scale(${w / 280})`}>
    <path d="M -60 0 L 60 0 L 40 -30 H -40 Z" fill="#5d6b85" />
    <rect x={-140} y={-214} width={280} height={196} rx={18} fill="#0a1226" stroke="#7f91b4" strokeWidth={4} /><rect x={-126} y={-200} width={252} height={168} rx={8} fill="#0f2147" />
    <text x={-110} y={-162} fontFamily={F.en} fontWeight={800} fontSize={34} fill="#fff">ORDERS</text>
    {[34, 48, 44, 66, 84, 106].map((h, i) => { const p = ramp(f, at + i * 2, at + i * 2 + 9, ease.out); return <rect key={i} x={-108 + i * 37} y={-42 - h * p} width={25} height={h * p} rx={5} fill={i > 3 ? L.green : "#3f8cff"} />; })}
    <path d="M -98 -84 L -60 -98 L -23 -94 L 14 -118 L 50 -134 L 88 -156" fill="none" stroke="#ffd447" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(f, at + 6, at + 20, ease.out)} />
  </g>
);

// Reading glasses for the banker, in the rig's torso space (pass as `lap`): follows his head pose.
export const Glasses: React.FC<{ yaw: number; headYaw: number; head: number; nod: number; f: number }> = ({ yaw, headYaw, head, nod, f }) => {
  const th = headYaw * 0.95, s = Math.sin(th), c = Math.cos(th), X = (x: number, z: number) => x * c + z * s;
  const fs = (x: number) => Math.max(0.12, Math.cos(0.55 * Math.atan2(x, 30) + th) / Math.cos(0.55 * Math.atan2(Math.abs(x), 30)));
  const br = Math.sin(((f / 30) * Math.PI * 2) / 3.6), neckY = -263 - br * 1.2, y = -48;
  const far = s < 0 ? -1 : 1; // the side turned away has no visible temple arm
  return (
    <g transform={`translate(${-2 * Math.sin(yaw * 0.85)} ${neckY + nod * 0.5}) rotate(${head} 0 -24)`}>
      <g transform={`translate(0 ${nod * 0.2}) scale(1 ${1 - Math.abs(nod) * 0.004})`}>
        <path d={`M ${X(-far * 27, 24)} ${y - 3} L ${X(-far * 34, 2)} ${y - 5}`} stroke="#1a2236" strokeWidth={3} strokeLinecap="round" />
        {[-1, 1].map((m) => <g key={m} transform={`translate(${X(m * 16.5, 30)} ${y}) scale(${fs(m * 16.5)} 1)`}><rect x={-13} y={-9.5} width={26} height={19} rx={7} fill="#cfe4ff" fillOpacity={0.2} stroke="#1a2236" strokeWidth={2.8} /><path d="M -7 5 L 1 -6" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.55} /></g>)}
        <path d={`M ${X(-5, 36)} ${y - 1} Q ${X(0, 39)} ${y - 5} ${X(5, 36)} ${y - 1}`} fill="none" stroke="#1a2236" strokeWidth={2.8} />
      </g>
    </g>
  );
};

// A thumb over the edge of something held from behind. Origin = where it comes over the edge; dir = where it points (deg, 0 = right).
export const Grip: React.FC<{ x: number; y: number; dir: number; k?: number }> = ({ x, y, dir, k = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${dir}) scale(${k} ${Math.abs(dir) > 90 ? -k : k})`}>
    <path d="M -10 -4 C -6 -16 14 -17 34 -14 C 50 -12 58 -4 57 4 C 56 13 46 16 34 15 C 14 14 -6 16 -10 6 Z" fill="#000" opacity={0.22} transform="translate(2 5)" />
    <path d="M -10 -6 C -6 -16 14 -17 34 -14 C 50 -12 58 -4 57 4 C 56 13 46 16 34 15 C 14 14 -6 18 -10 10 Z" fill={SKIN.base} stroke={SKIN.deep} strokeOpacity={0.45} strokeWidth={1.6} />
    <path d="M 40 -9 C 50 -8 54 -2 53 3 C 48 6 40 5 37 2 C 35 -3 36 -8 40 -9 Z" fill="#e0b498" opacity={0.85} /><path d="M 20 -11 C 23 -4 23 4 20 11" fill="none" stroke={SKIN.shade} strokeWidth={2} opacity={0.7} />
  </g>
);
