import React from "react";
import { F, L, rand } from "./kit";

// The illustrated places. All drawn in a 1080×1920 SVG; the floor line is at y = 1500 (people: hips y = 1500 − 368·s).
export const FLOOR = 1500;
export const hipY = (s: number, floor = FLOOR) => floor - 378 * s;
const T: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "middle" | "start"; children: React.ReactNode; en?: boolean }> = ({ x, y, s, c = L.ink, w = 800, a = "middle", children, en }) => <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={en ? F.en : F.dev}>{children}</text>;

// Wall clock; m = minutes since midnight (hands really turn)
export const Clock: React.FC<{ x: number; y: number; r?: number; m: number }> = ({ x, y, r = 58, m }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r + 8} fill="#7b4e29" /><circle r={r} fill="#fffdf6" />{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M 0 ${-r * 0.88} V ${-r * (i % 3 ? 0.78 : 0.68)}`} stroke={L.ink} strokeWidth={i % 3 ? 2.4 : 5} transform={`rotate(${i * 30})`} />)}<path d={`M 0 6 V ${-r * 0.5}`} stroke={L.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${m * 0.5})`} /><path d={`M 0 8 V ${-r * 0.76}`} stroke={L.ink} strokeWidth={4.4} strokeLinecap="round" transform={`rotate(${m * 6})`} /><circle r={5} fill={L.red} /></g>
);
// Office files tied with red and white tape, standing on a shelf
export const Files: React.FC<{ x: number; y: number; w: number; h: number; seed?: number }> = ({ x, y, w, h, seed = 1 }) => { const out: React.ReactNode[] = []; let cx = 0, i = 0; while (cx < w - 12) { const fw = 15 + rand(seed + i * 1.7) * 20, fh = h * (0.7 + rand(seed + i * 2.9) * 0.28), c = ["#2f5fa8", "#c23a3a", "#d9b98a", "#8a6a48", "#e8dcc0", "#3f7d6d"][Math.floor(rand(seed + i * 5.1) * 6)]; if (cx + fw > w) break; out.push(<g key={i}><rect x={x + cx} y={y - fh} width={fw - 2} height={fh} rx={2} fill={c} /><rect x={x + cx + 3} y={y - fh * 0.72} width={fw - 8} height={fh * 0.2} fill="#fffaf0" opacity={0.9} /></g>); cx += fw; i++; } return <g>{out}</g>; };
export const Shelf: React.FC<{ x: number; y: number; w: number; rows?: number; rh?: number }> = ({ x, y, w, rows = 3, rh = 120 }) => <g><rect x={x - 12} y={y - 14} width={w + 24} height={rows * rh + 26} fill={L.woodDeep} />{Array.from({ length: rows }).map((_, i) => <g key={i}><rect x={x} y={y + i * rh} width={w} height={rh - 10} fill="#4b2f1a" /><Files x={x + 4} y={y + (i + 1) * rh - 10} w={w - 8} h={rh - 16} seed={i * 11 + x} /></g>)}</g>;
// Notice board (सूचना पाटी) with pinned papers, and the citizen charter board (नागरिक बडापत्र)
export const NoticeBoard: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 250 }) => <g transform={`translate(${x} ${y}) scale(${w / 250})`}><rect width={250} height={196} rx={6} fill={L.woodDeep} /><rect x={10} y={42} width={230} height={144} fill="#2f6b56" /><T x={125} y={32} s={27} c="#fff">सूचना पाटी</T>{[[22, 54, 58, 74, -4], [92, 60, 62, 82, 3], [166, 52, 60, 70, -2], [30, 136, 52, 42, 3], [170, 130, 56, 48, 2]].map(([a, b, c, d, r], i) => <g key={i} transform={`rotate(${r} ${a + c / 2} ${b})`}><rect x={a} y={b} width={c} height={d} fill="#fffdf4" />{[0.25, 0.42, 0.59, 0.76].map((k) => <rect key={k} x={a + 6} y={b + d * k} width={c - 14} height={3.4} fill="#a9b2c2" />)}<circle cx={a + c / 2} cy={b + 6} r={4} fill={L.red} /></g>)}</g>;
export const Charter: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 280 }) => <g transform={`translate(${x} ${y}) scale(${w / 280})`}><rect width={280} height={330} rx={8} fill="#1c4f94" /><rect x={9} y={9} width={262} height={312} rx={4} fill="none" stroke="#fff" strokeWidth={2.4} opacity={0.7} /><T x={140} y={52} s={35} c="#fff">नागरिक बडापत्र</T><rect x={20} y={70} width={240} height={34} fill="#ffd447" />{["सेवा", "कागजात", "समय"].map((t, i) => <T key={t} x={62 + i * 80} y={95} s={22}>{t}</T>)}{Array.from({ length: 6 }).map((_, r) => <g key={r}>{[0, 1, 2].map((c) => <rect key={c} x={28 + c * 80} y={122 + r * 33} width={42 + rand(r * 3 + c) * 24} height={8} rx={4} fill="#dfeaff" opacity={0.85} />)}<path d={`M 20 ${142 + r * 33} H 260`} stroke="#fff" strokeWidth={1} opacity={0.35} /></g>)}<path d="M 100 70 V 316 M 180 70 V 316" stroke="#fff" strokeWidth={1} opacity={0.35} /></g>;
// Nepali wall calendar: a month name and one marked day (no invented dates: the day is a plain number)
export const WallCal: React.FC<{ x: number; y: number; w?: number; day?: string; month?: string }> = ({ x, y, w = 150, day = "१०", month = "पुस" }) => <g transform={`translate(${x} ${y}) scale(${w / 150})`}><rect width={150} height={196} rx={5} fill="#fffdf6" /><rect width={150} height={44} rx={5} fill={L.red} /><T x={75} y={32} s={28} c="#fff">{month}</T><T x={75} y={118} s={70}>{day}</T>{Array.from({ length: 21 }).map((_, i) => <rect key={i} x={12 + (i % 7) * 18.4} y={136 + Math.floor(i / 7) * 18} width={12} height={10} rx={2} fill={i % 7 === 6 ? L.red : "#b9c1cf"} opacity={0.7} />)}</g>;
// Token display above the counter
export const TokenBoard: React.FC<{ x: number; y: number; n: string; label?: string; w?: number }> = ({ x, y, n, label = "टोकन नं.", w = 230 }) => <g transform={`translate(${x} ${y}) scale(${w / 230})`}><rect width={230} height={126} rx={12} fill="#10141d" stroke="#3a4152" strokeWidth={4} /><T x={115} y={36} s={24} c="#c9d3e6">{label}</T><text x={115} y={104} fontSize={68} fontWeight={800} textAnchor="middle" fontFamily={F.dev} fill="#ff4a3d" style={{ filter: "drop-shadow(0 0 8px rgba(255,74,61,.8))" }}>{n}</text></g>;
export const Fan: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => { const a = Math.cos(f * 0.5); return <g transform={`translate(${x} ${y})`}><rect x={-4} y={-80} width={8} height={84} fill="#8b8576" /><ellipse cx={0} cy={6} rx={24} ry={12} fill="#6f6a5d" />{[1, -1].map((m) => <path key={m} d={`M ${m * 20} 4 L ${m * (60 + 90 * Math.abs(a))} ${-6 * a} L ${m * (60 + 90 * Math.abs(a))} ${10 - 6 * a} Z`} fill="#9a9483" />)}<ellipse cx={0} cy={6} rx={150} ry={9} fill="#9a9483" opacity={0.18} /></g>; };
export const Window: React.FC<{ x: number; y: number; w?: number; h?: number; dusk?: number }> = ({ x, y, w = 230, h = 300, dusk = 0 }) => <g><rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} fill={L.woodDeep} /><rect x={x} y={y} width={w} height={h} fill="#bfe0f2" /><path d={`M ${x} ${y + h * 0.62} l ${w * 0.2} ${-h * 0.16} l ${w * 0.16} ${h * 0.08} l ${w * 0.24} ${-h * 0.2} l ${w * 0.2} ${h * 0.14} l ${w * 0.2} ${-h * 0.08} V ${y + h} H ${x} Z`} fill="#8fb7cf" /><path d={`M ${x} ${y + h * 0.78} h ${w * 0.18} v ${-h * 0.1} h ${w * 0.2} v ${h * 0.06} h ${w * 0.22} v ${-h * 0.14} h ${w * 0.18} v ${h * 0.1} h ${w * 0.22} V ${y + h} H ${x} Z`} fill="#c98663" /><rect x={x} y={y} width={w} height={h} fill="#f08a3c" opacity={dusk * 0.45} /><path d={`M ${x + w / 2} ${y} V ${y + h} M ${x} ${y + h * 0.4} H ${x + w}`} stroke={L.woodDeep} strokeWidth={9} /></g>;

export type OfficeProps = { f: number; clock?: number; token?: string; sign?: string; dusk?: number; day?: string; fan?: boolean; plain?: boolean };
// The public hall of a government office: cream wall, mint lower wall, boards, shelf of files. Draw people after it, then <Counter/>.
export const OfficeBack: React.FC<OfficeProps> = ({ f, clock = 620, token = "४७", sign = "सेवा काउन्टर", dusk = 0, day = "१०", fan = true, plain }) => (
  <g>
    <rect width={1080} height={1920} fill={L.cream} /><rect y={920} width={1080} height={600} fill={L.mint} /><rect y={908} width={1080} height={15} fill={L.mintDeep} />
    <rect y={FLOOR - 26} width={1080} height={30} fill="#8a7a63" /><rect y={FLOOR} width={1080} height={420} fill="#cbb899" />{Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${540 + (i - 4) * 150} ${FLOOR} L ${540 + (i - 4) * 420} 1920`} stroke="#b7a383" strokeWidth={3} />)}<path d="M 0 1580 H 1080 M 0 1700 H 1080" stroke="#b7a383" strokeWidth={3} />
    {!plain && <><Window x={56} y={420} w={220} h={330} dusk={dusk} /><NoticeBoard x={330} y={690} w={246} /><Charter x={40} y={1000} w={210} /><Clock x={460} y={560} m={clock} /><WallCal x={606} y={560} w={126} day={day} /></>}
    <rect x={640} y={330} width={440} height={96} rx={8} fill="#1c4f94" /><T x={862} y={396} s={52} c="#fff">{sign}</T>
    <TokenBoard x={776} y={456} n={token} />
    <Shelf x={776} y={640} w={300} rows={3} rh={118} />
    {fan && <Fan x={330} y={330} f={f} />}
    <rect width={1080} height={1920} fill="#e07a2e" opacity={dusk * 0.16} />
  </g>
);
// The counter with its glass, drawn over the officer. x = left edge.
export const Counter: React.FC<{ x?: number; top?: number; glass?: boolean; children?: React.ReactNode; label?: string }> = ({ x = 690, top = 1090, glass = true, children, label = "काउन्टर नं. ३" }) => (
  <g>
    {glass && <g><rect x={x + 34} y={top - 430} width={1100 - x} height={430} fill="rgba(205,232,245,.2)" stroke="#8d6a45" strokeWidth={12} /><path d={`M ${x + 70} ${top - 60} L ${x + 230} ${top - 410} M ${x + 120} ${top - 40} L ${x + 290} ${top - 410}`} stroke="rgba(255,255,255,.3)" strokeWidth={12} /></g>}
    <rect x={x - 20} y={top} width={1130 - x} height={34} rx={6} fill="#c48b55" /><rect x={x} y={top + 34} width={1100 - x} height={FLOOR - top - 34} fill={L.wood} /><rect x={x + 26} y={top + 66} width={1040 - x} height={FLOOR - top - 110} rx={6} fill="none" stroke={L.woodDeep} strokeWidth={5} opacity={0.6} /><rect x={x} y={FLOOR - 22} width={1100 - x} height={22} fill={L.woodDeep} />
    {label && <><rect x={x + 70} y={top + 104} width={262} height={62} rx={8} fill="#fffaf0" /><T x={x + 201} y={top + 147} s={36}>{label}</T></>}
    {children}
  </g>
);
// Desktop monitor seen a little from the side; children draw on the 200×128 screen.
export const Monitor: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; back?: boolean }> = ({ x, y, s = 1, children, back }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M 84 140 L 78 176 H 134 L 128 140 Z" fill="#2c323f" /><rect x={56} y={172} width={100} height={10} rx={5} fill="#232834" /><rect x={-6} y={-6} width={224} height={150} rx={10} fill="#1b202b" />{back ? <><rect x={60} y={44} width={92} height={50} rx={6} fill="#252b38" /></> : <><rect x={4} y={4} width={204} height={130} rx={4} fill="#eaf2ff" />{children}</>}</g>;

// A government office building (generic, no real sign or flag misuse) and a small photocopy shop front.
export const GovBuilding: React.FC<{ x: number; y: number; s?: number; name?: string; lit?: number }> = ({ x, y, s = 1, name = "सरकारी कार्यालय", lit = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-420} width={600} height={420} fill="#e7d3b1" /><rect x={-300} y={-420} width={600} height={420} fill="#b56a48" opacity={0.18} /><path d="M 0 -540 V -690" stroke="#8a7a63" strokeWidth={8} strokeLinecap="round" /><path d="M 4 -688 L 84 -640 L 40 -634 L 92 -574 L 4 -574 Z" fill="#c8102e" stroke="#1d3f94" strokeWidth={6} strokeLinejoin="round" /><circle cx={28} cy={-648} r={7} fill="#fff" /><circle cx={34} cy={-598} r={10} fill="#fff" /><path d="M -330 -420 L 0 -540 L 330 -420 Z" fill="#a9523a" /><path d="M -270 -436 H 270 M -200 -462 H 200 M -128 -488 H 128 M -56 -514 H 56" stroke="#8a3f2c" strokeWidth={5} opacity={0.6} /><path d="M -330 -420 H 330 V -400 H -330 Z" fill="#8a3f2c" />
    {[-230, -130, 130, 230].map((cx) => [-350, -210].map((cy) => <g key={cx + "" + cy}><rect x={cx - 34} y={cy} width={68} height={92} fill={L.woodDeep} /><rect x={cx - 27} y={cy + 7} width={54} height={78} fill={lit ? "#ffe08a" : "#9cc3d6"} /><path d={`M ${cx} ${cy + 7} v 78 M ${cx - 27} ${cy + 40} h 54`} stroke={L.woodDeep} strokeWidth={5} /></g>))}
    <rect x={-84} y={-250} width={168} height={250} fill="#6b3f22" /><rect x={-74} y={-240} width={70} height={240} fill="#8a5430" /><rect x={4} y={-240} width={70} height={240} fill="#8a5430" />{[-108, 92].map((c) => <rect key={c} x={c} y={-400} width={18} height={400} fill="#f3e7d0" />)}
    <rect x={-190} y={-332} width={380} height={72} rx={6} fill="#1c4f94" /><T x={0} y={-282} s={42} c="#fff">{name}</T><rect x={-330} y={-14} width={660} height={16} fill="#cbb899" />
  </g>
);
export const CopyShop: React.FC<{ x: number; y: number; s?: number; name?: string; flash?: number }> = ({ x, y, s = 1, name = "फोटोकपी पसल", flash = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-210} y={-400} width={420} height={400} fill="#a2543a" />{Array.from({ length: 11 }).map((_, r) => <path key={r} d={`M -210 ${-400 + r * 37} H 210`} stroke="#8a4530" strokeWidth={2.4} opacity={0.6} />)}
    <rect x={-186} y={-262} width={372} height={262} fill="#2a2430" /><rect x={-186} y={-262} width={372} height={262} fill="#fff1c9" opacity={0.34 + flash * 0.4} />
    <rect x={-214} y={-388} width={428} height={92} rx={6} fill={L.yellow} /><T x={0} y={-326} s={52} c={L.redDeep}>{name}</T><path d="M -222 -292 H 222 L 246 -244 H -246 Z" fill={L.red} />{[-3, -2, -1, 0, 1, 2].map((i) => <path key={i} d={`M ${i * 74 + 37} -292 h 37 l 4 48 h -41 Z`} fill="#fff" opacity={0.92} />)}
    {/* copier inside */}
    <rect x={-84} y={-150} width={190} height={150} rx={8} fill="#d9dee7" /><rect x={-92} y={-176} width={206} height={30} rx={8} fill="#39404f" /><rect x={-84} y={-150} width={190 * (0.15 + 0.85 * flash)} height={8} fill="#c8ffe6" opacity={flash ? 0.95 : 0.2} /><rect x={-66} y={-86} width={150} height={12} fill="#39404f" /><rect x={-150} y={-60} width={60} height={60} fill="#8a6a48" />{[0, 1, 2, 3].map((i) => <rect key={i} x={-146} y={-72 - i * 9} width={52} height={8} fill={i % 2 ? "#fffdf4" : "#e6e9ef"} />)}
  </g>
);
