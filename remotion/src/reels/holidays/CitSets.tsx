import React from "react";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { mixC } from "../traffic-jam/CharKtm";
import { Wheel } from "../traffic-jam/CharVehicles";
import { Houses } from "../internet-4g/Sets";
import { L } from "./kit";
import { at } from "./timing";
import { Folder, HAND, SIT, STAND, Villager, type PersonProps, type Pose } from "./People";

// Sets for the citizen's film: the hill road into the valley, the bus park, the service counter, the
// application form and the small hotel room. All in 1080 × 1920 SVG units.

// The first time a phrase is spoken at or after a frame (some words come back in several scenes).
export const after = (phrase: string, from: number) => {
  for (let n = 1; n < 20; n++) { const t = at(phrase, n); if (t >= from) return t; }
  throw new Error(`No "${phrase}" after ${from}`);
};

export type CamKey = [number, number, number, number]; // frame, focus x, focus y, zoom
export const camAt = (f: number, keys: CamKey[], e: (t: number) => number = ease.inOut) => {
  let [, x, y, z] = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const p = ramp(f, keys[i - 1][0], keys[i][0], e);
    if (p <= 0) break;
    x += (keys[i][1] - x) * p; y += (keys[i][2] - y) * p; z += (keys[i][3] - z) * p;
  }
  return { x, y, z, t: `translate(540 900) scale(${z.toFixed(4)}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})` };
};

// A straight front-on leg that always reaches the ground: when the hip is lower than full stretch, the
// knee comes toward the camera (the thigh shortens) instead of swinging out sideways.
export const legTo = (side: "R" | "L", dx: number, dy: number, w = 1): Partial<Pose> => {
  const hx = side === "R" ? -34 * w : 34 * w, tx = hx + dx, d = Math.hypot(dx, dy - 4);
  const ft = Math.max(0.2, Math.min(1, (d - 182) / 192)), fs = Math.min(1, d / (192 * ft + 182));
  return side === "R" ? { ikLegR: [tx, dy, 1], foreLegR: [ft, fs] } : { ikLegL: [tx, dy, -1], foreLegL: [ft, fs] };
};

// The city from a hill or a window: snow line, green rim, brick houses and one tall white tower. No
// temples or stupas here (owner's rule: no religious or festival symbols in these scenes).
// 1400 × 800 units; day 0 night … 1 midday.
export const CityView: React.FC<{ f: number; id: string; day: number }> = ({ f, id, day }) => {
  const d = Math.max(0, Math.min(1, day)), m = (n: string, w: string) => mixC(n, w, d), g = (n: string) => `${id}-${n}`;
  const lit = Math.max(0, 1 - d * 1.7), tint = m("#1b2a52", "#f1dcc2"), k = 0.2 + 0.42 * (1 - d);
  return (
    <g>
      <defs>
        <linearGradient id={g("cs")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={m("#0c1735", "#4c9fe8")} /><stop offset="0.6" stopColor={m("#2c4372", "#bfe2fa")} /><stop offset="1" stopColor={m("#53659a", "#ffe9c4")} /></linearGradient>
        <linearGradient id={g("cm")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={m("#6f83b0", "#ffffff")} /><stop offset="1" stopColor={m("#33456f", "#c7d8ec")} /></linearGradient>
        <linearGradient id={g("ct")} x1={0} x2={1}><stop offset="0" stopColor={m("#59668c", "#cfd6e0")} /><stop offset="0.45" stopColor={m("#9aa6c6", "#ffffff")} /><stop offset="1" stopColor={m("#4a5678", "#b9c2cf")} /></linearGradient>
      </defs>
      <rect x={-200} y={-400} width={1800} height={1300} fill={`url(#${g("cs")})`} />
      <path d="M -200 440 L 20 380 L 90 402 L 180 330 L 232 362 L 300 312 L 366 360 L 440 336 L 520 384 L 610 318 L 668 350 L 730 292 L 800 344 L 880 322 L 960 376 L 1050 330 L 1130 372 L 1230 318 L 1310 362 L 1600 420 V 560 H -200 Z" fill={`url(#${g("cm")})`} />
      <path d="M 180 330 L 206 372 L 168 380 Z M 300 312 L 330 358 L 286 366 Z M 610 318 L 640 364 L 598 370 Z M 730 292 L 766 350 L 716 358 Z M 1050 330 L 1078 372 L 1036 378 Z M 1230 318 L 1262 364 L 1218 370 Z" fill={m("#4a5c88", "#a9bfdb")} opacity={0.7} />
      <path d="M -200 470 C 100 400 300 430 520 424 C 760 418 980 400 1600 450 V 620 H -200 Z" fill={m("#25375f", "#8db3a8")} /><path d="M -200 512 C 160 456 420 482 700 470 C 980 460 1240 480 1600 500 V 640 H -200 Z" fill={m("#1d2d50", "#6c9c78")} />
      <Houses f={f} seed={61} y={600} n={26} w={62} h={[46, 104]} lights={lit * 0.8} x0={-160} tint={tint} k={k + 0.16} />
      {/* the tall white watchtower */}
      <g transform="translate(560 610)"><path d="M -19 0 L -14 -196 H 14 L 19 0 Z" fill={`url(#${g("ct")})`} /><rect x={-21} y={-204} width={42} height={10} rx={3} fill={m("#6b779a", "#e8ecf2")} /><path d="M -13 -204 L -11 -232 H 11 L 13 -204 Z" fill={`url(#${g("ct")})`} /><path d="M -13 -232 Q 0 -262 13 -232 Z" fill={m("#8a7440", "#e8b84a")} /><path d="M 0 -250 V -276" stroke={m("#8a7440", "#e8b84a")} strokeWidth={4} />{[-40, -80, -120, -160].map((y) => <rect key={y} x={-4} y={y} width={8} height={13} rx={4} fill={lit > 0.2 ? "#ffcf7e" : "#5b6b86"} />)}</g>
      <Houses f={f} seed={23} y={760} n={18} w={104} h={[110, 210]} lights={lit} x0={-190} tint={tint} k={k} />
      <rect x={-200} y={700} width={1800} height={200} fill={m("#1b2a4c", "#c9ad8a")} />
    </g>
  );
};

// ---------- the bus ----------
// Side view facing right; origin = the ground under its middle; 720 long, 330 high.
export const Bus: React.FC<{ id: string; f: number; rot: number; children?: React.ReactNode }> = ({ id, f, rot, children }) => {
  const bob = Math.sin(f / 2.7) * 1.8 + Math.sin(f / 5.3) * 1.6;
  const win = (i: number) => -318 + i * 97;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-b`} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fdf4df" /><stop offset="0.55" stopColor="#f4e4c0" /><stop offset="1" stopColor="#d8bf8e" /></linearGradient>
        <linearGradient id={`${id}-l`} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#1f9d8c" /><stop offset="1" stopColor="#0c5f58" /></linearGradient>
        <linearGradient id={`${id}-g`} x1={0} x2={0.5} y1={0} y2={1}><stop offset="0" stopColor="#355071" /><stop offset="1" stopColor="#1a2740" /></linearGradient>
        <clipPath id={`${id}-w`}>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={win(i)} y={-272} width={86} height={104} rx={9} />)}</clipPath>
      </defs>
      <ellipse cx={0} cy={6} rx={400} ry={20} fill="#101826" opacity={0.35} />
      <g transform={`translate(0 ${bob})`}>
        {/* luggage under a rope net on the roof */}
        <g>
          <path d="M -300 -318 H 250" stroke="#5a4632" strokeWidth={7} />
          {([[-286, 86, 48, "#c9803a"], [-206, 70, 62, "#3f6fb0"], [-140, 96, 44, "#b2443a"], [-50, 74, 58, "#d9c9a2"], [20, 92, 46, "#3b7a58"], [108, 78, 60, "#8c4a35"], [180, 60, 40, "#e0a63e"]] as const).map(([x, w, h, c], i) => (
            <g key={i}><path d={`M ${x} -318 C ${x - 6} ${-318 - h * 0.7} ${x + w * 0.12} ${-318 - h} ${x + w * 0.4} ${-318 - h} C ${x + w * 0.9} ${-320 - h} ${x + w + 7} ${-318 - h * 0.6} ${x + w} -318 Z`} fill={c} /><path d={`M ${x + 6} ${-318 - h * 0.4} C ${x + w * 0.3} ${-318 - h * 0.62} ${x + w * 0.7} ${-318 - h * 0.6} ${x + w - 4} ${-318 - h * 0.36}`} fill="none" stroke="#000" strokeWidth={3} opacity={0.22} /></g>
          ))}
          <path d="M -300 -346 L -240 -376 L -180 -350 L -110 -374 L -40 -352 L 30 -374 L 100 -350 L 160 -376 L 246 -346" fill="none" stroke="#f3e6c4" strokeWidth={3} opacity={0.7} />
        </g>
        <path d="M -356 -286 C -356 -306 -344 -316 -322 -316 L 292 -316 C 334 -314 350 -286 356 -228 L 366 -120 C 368 -84 366 -58 360 -44 L -350 -44 C -358 -60 -358 -110 -358 -160 Z" fill={`url(#${id}-b)`} />
        {/* painted lower half with the usual bright stripes */}
        <path d="M -358 -138 L 364 -138 C 368 -90 366 -58 360 -44 L -350 -44 C -358 -60 -358 -100 -358 -138 Z" fill={`url(#${id}-l)`} />
        <path d="M -358 -146 L 363 -146 L 364 -134 L -358 -134 Z" fill="#ff5a4d" /><path d="M -358 -133 L 364 -133 L 365 -126 L -358 -126 Z" fill="#ffd447" />
        <path d="M -340 -76 C -240 -118 -170 -52 -80 -88 C 20 -124 90 -58 180 -90 C 240 -110 300 -86 362 -92" fill="none" stroke="#ffd447" strokeWidth={6} opacity={0.75} />
        <text x={-16} y={-72} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={40} fill="#fffaf0" stroke="#0c5f58" strokeWidth={8} paintOrder="stroke">गाउँ – काठमाडौं</text>
        {/* windows: glass, passengers, bars */}
        <g clipPath={`url(#${id}-w)`}>
          <rect x={-340} y={-280} width={620} height={130} fill={`url(#${id}-g)`} />
          {[0, 1, 4].map((i) => <g key={i} transform={`translate(${win(i) + 46 + (i % 2) * 6} ${-160 + Math.sin(f / 9 + i) * 1.6})`} opacity={0.9}><path d="M -34 10 C -34 -14 -18 -22 0 -22 C 18 -22 34 -14 34 10 Z" fill={["#7c3f58", "#3f6fb0", "", "", "#4d7a4c"][i]} /><circle cx={0} cy={-44} r={22} fill="#6e4632" /><path d="M -23 -46 C -24 -72 22 -74 23 -46 C 14 -58 -12 -60 -23 -46 Z" fill="#17131a" /></g>)}
          {children}
          <path d="M -330 -280 L -240 -280 L -300 -160 L -390 -160 Z M 60 -280 L 120 -280 L 60 -160 L 0 -160 Z" fill="#fff" opacity={0.1} />
        </g>
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={win(i)} y={-272} width={86} height={104} rx={9} fill="none" stroke="#6d5a3a" strokeWidth={5} /><path d={`M ${win(i) + 3} ${-196} h 80 M ${win(i) + 3} ${-182} h 80`} stroke="#8d7a55" strokeWidth={3} opacity={0.75} /></g>)}
        <path d="M 288 -284 L 322 -284 C 338 -276 346 -244 350 -196 L 288 -196 Z" fill="#bfe0f2" stroke="#6d5a3a" strokeWidth={5} />
        <rect x={352} y={-112} width={16} height={26} rx={6} fill="#ffe9a8" /><ellipse cx={378} cy={-98} rx={40} ry={18} fill="#fff1bd" opacity={0.35} />
        <rect x={-364} y={-108} width={9} height={24} rx={3} fill="#ff414d" />
        <path d="M -350 -48 H 362" stroke="#0a2f2c" strokeWidth={9} />
      </g>
      {[-214, 226].map((x) => <g key={x} transform={`translate(${x} -46)`}><path d="M -62 2 A 62 62 0 0 1 62 2 Z" fill="#0b1b22" /><Wheel r={46} rot={rot} rim="#c9ced8" /></g>)}
      {/* dust thrown up behind */}
      {[0, 1, 2, 3, 4].map((i) => { const k = ((f + i * 6) % 30) / 30; return <ellipse key={i} cx={-330 - k * 190} cy={-14 - k * 40} rx={16 + k * 58} ry={10 + k * 32} fill="#e9d3ac" opacity={0.4 * (1 - k)} />; })}
    </g>
  );
};

// ---------- S10a: the hill road ----------
const wavy = (seed: number, y: number, amp: number, x0 = -400, x1 = 1500) => {
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 50) p.push(`${x} ${(y + Math.sin(x / 170 + seed) * amp + Math.sin(x / 67 + seed * 2.1) * amp * 0.28).toFixed(1)}`);
  return p.join(" L ");
};
const Pine: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-5} y={-30} width={10} height={34} fill="#4b3322" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-52 + i * 11} ${-26 - i * 34} Q 0 ${-44 - i * 34} ${52 - i * 11} ${-26 - i * 34} L 0 ${-92 - i * 34} Z`} fill={mixC(c, "#ffffff", i * 0.05)} />)}</g>
);
export const HillRoad: React.FC<{ f: number; a: number; sign: number; z: number; e: PersonProps["e"] }> = ({ f, a, sign, z, e }) => {
  const k = f - a, d = k * 17; // road distance
  const SL = 8.5; // slope in degrees
  const bx = 430 + k * 2.6;
  const layer = (p: number, w: number) => -((d * p) % w);
  return (
    <g>
      <g transform={`translate(${-420 - d * 0.05} -60) scale(1.62)`}><CityView day={1} f={f} id="hr-k" /></g>
      <defs>
        <linearGradient id="hr-road" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#6d7079" /><stop offset="1" stopColor="#484b55" /></linearGradient>
        <filter id="hr-bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={7} /></filter>
      </defs>
      {[[160, 330, 1], [700, 250, 1.3], [1010, 420, 0.9]].map(([x, y, s], i) => <g key={i} transform={`translate(${x - k * 0.5 * s} ${y}) scale(${s})`} fill="#fff" opacity={0.75}><ellipse rx={110} ry={22} /><ellipse cx={-36} cy={-18} rx={48} ry={26} /><ellipse cx={34} cy={-14} rx={58} ry={24} /></g>)}
      {/* terraced hillside: rice and mustard steps */}
      <g transform={`translate(${-d * 0.12} ${-k * 0.5})`}>
        {["#8fb36a", "#6f9f58", "#c9b84e", "#5f9150", "#7fa85a", "#d2bd55", "#4f8248", "#6b9a52", "#457a42"].map((c, i) => {
          const y = 1010 + i * 38;
          return <g key={i}><path d={`M ${wavy(i * 0.9, y + 0, 16)} L 1500 1900 L -400 1900 Z`} fill={c} /><path d={`M ${wavy(i * 0.9, y + 3, 16)}`} fill="none" stroke="#fff6c9" strokeWidth={4} opacity={0.4} /><path d={`M ${wavy(i * 0.9, y + 30, 16)}`} fill="none" stroke="#2c5a34" strokeWidth={5} opacity={0.35} /></g>;
        })}
        {/* village houses on the terraces */}
        {[[240, 1052], [520, 1120], [980, 1066], [1240, 1150]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect x={-34} y={-44} width={68} height={46} fill={i % 2 ? "#f1e2c8" : "#c8673f"} /><path d="M -46 -42 L 0 -76 L 46 -42 Z" fill={i % 2 ? "#a5523a" : "#5e6a78"} /><rect x={-9} y={-26} width={18} height={28} fill="#5a3a28" /></g>)}
      </g>
      <g transform={`translate(540 1330) scale(${z}) rotate(${SL}) translate(-540 -1330)`}>
        {/* roadside behind the bus */}
        {[0, 1].map((r) => <g key={r} transform={`translate(${layer(0.72, 1500) + r * 1500} 0)`}>{[60, 330, 420, 760, 1080, 1160, 1390].map((x, i) => <Pine key={i} x={x} y={1190 + (i % 3) * 8} s={1.1 + rand(i * 3.1) * 0.7} c={i % 2 ? "#2f6b45" : "#3d7d4e"} />)}</g>)}
        <path d="M -600 1178 H 1900 V 1240 H -600 Z" fill="#7b9a4f" />
        <rect x={-600} y={1212} width={2600} height={190} fill="url(#hr-road)" />
        <path d="M -600 1214 H 1900" stroke="#cfd3da" strokeWidth={5} opacity={0.6} />
        <path d="M -600 1296 H 2000" stroke="#f7f2df" strokeWidth={7} strokeDasharray="90 70" strokeDashoffset={d} opacity={0.75} />
        {/* sign post: काठमाडौं */}
        <g transform={`translate(${1190 - (f - sign) * 17} 1208)`}><g transform="translate(0 -300)"><rect x={-92} y={-250} width={10} height={560} fill="#c9ced8" /><rect x={84} y={-250} width={10} height={560} fill="#c9ced8" /><rect x={-170} y={-362} width={340} height={124} rx={12} fill="#11724a" stroke="#fff" strokeWidth={6} /><text x={-14} y={-282} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={62} fill="#fff">काठमाडौं</text><path d="M 128 -326 V -284 M 112 -300 L 128 -282 L 144 -300" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g></g>
        <g transform={`translate(${bx} 1330) scale(1.22)`}>
          <Bus id="hb" f={f} rot={d * 1.1}>
            {/* he looks out at the valley */}
            <g transform={`translate(-72 ${-46 + Math.sin(f / 7) * 1.2}) scale(0.52)`}><Villager id="hv" f={f} e={e} hideLegs pose={{ ...STAND, yaw: 0.5, headYaw: 0.42 + 0.1 * Math.sin(k / 20), head: 3 }} light={1} /></g>
          </Bus>
        </g>
        <path d="M -600 1398 H 1900 V 2300 H -600 Z" fill="#5c8a48" />
        <path d="M -600 1398 H 1900 V 1416 H -600 Z" fill="#d8cfae" />
        {/* painted kerb stones racing past */}
        {Array.from({ length: 14 }).map((_, i) => { const x = i * 150 + layer(1.06, 150) - 200; return <g key={i} transform={`translate(${x} 1408)`}><path d="M -17 14 L -15 -46 Q 0 -58 15 -46 L 17 14 Z" fill="#f7f5ef" /><path d="M -16 -20 H 16 L 16.6 -2 H -16.6 Z" fill="#17181d" /></g>; })}
        {Array.from({ length: 40 }).map((_, i) => { const x = i * 62 + layer(1.12, 62) - 240; return <path key={i} d={`M ${x} 1470 q -8 -34 -20 -44 q 16 8 24 34 q 2 -30 12 -46 q 0 24 -4 48 q 10 -20 24 -26 q -14 16 -18 34 Z`} fill={i % 3 ? "#3f7239" : "#6fa04e"} />; })}
        {[0, 1].map((r) => <g key={r} transform={`translate(${layer(1.25, 1700) + r * 1700} 0)`}>{[[80, 1640], [360, 1760], [700, 1600], [960, 1720], [1300, 1640], [1560, 1780]].map(([x, y], i) => <g key={i} fill={i % 2 ? "#477c3e" : "#3b6d37"}><ellipse cx={x} cy={y} rx={190} ry={70} /><ellipse cx={x + 60} cy={y - 34} rx={90} ry={50} /></g>)}</g>)}
      </g>
    </g>
  );
};
// Near leaves that sweep across the lens: hides the cut from the road to the bus park.
export const LeafWipe: React.FC<{ f: number; at: number }> = ({ f, at: cut }) => {
  const p = (f - cut) / 8; // −1 … 1 across the cut
  if (p < -1.75 || p > 1.75) return null;
  const G = ["#12331f", "#1b4a2e", "#245f39", "#2f7646", "#3f8a50"];
  const leaf = (x: number, y: number, s: number, r: number, c: string, i: number) => <path key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M 0 -150 C 78 -84 84 40 0 150 C -84 40 -78 -84 0 -150 Z M 0 -140 L 0 170" fill={c} stroke="#0d2617" strokeOpacity={0.35} strokeWidth={5} />;
  return (
    <g transform={`translate(${-p * 1560} ${Math.sin(p * 2) * 30})`} filter="url(#lw-b)">
      <defs><filter id="lw-b" x="-10%" y="-5%" width="120%" height="110%"><feGaussianBlur stdDeviation="22 3" /></filter></defs>
      <rect x={-120} y={-100} width={1320} height={2200} fill="#12331f" />
      {Array.from({ length: 34 }).map((_, i) => leaf(i % 2 ? 1180 + rand(i * 3.7) * 170 : -100 - rand(i * 3.7) * 170, -60 + (i * 2040) / 33, 1 + rand(i * 5.1) * 0.7, 40 + rand(i * 2.9) * 100, G[i % 5], i))}
      {Array.from({ length: 70 }).map((_, i) => leaf(-60 + rand(i * 3.1) * 1200, -40 + rand(i * 5.7) * 2000, 0.9 + rand(i * 7.7) * 1.1, rand(i * 2.3) * 360, G[i % 5], i + 40))}
    </g>
  );
};

// ---------- S10b: getting off in Kathmandu ----------
export const BusPark: React.FC<{ f: number; part: "back" | "bus" }> = ({ f, part }) =>
  part === "back" ? (
    <g>
      <defs>
        <linearGradient id="bp-sky" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#7fb8ea" /><stop offset="1" stopColor="#fbe7c8" /></linearGradient>
        <linearGradient id="bp-gr" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#b9a98c" /><stop offset="1" stopColor="#8d7f68" /></linearGradient>
      </defs>
      <rect x={-300} y={-200} width={1800} height={1700} fill="url(#bp-sky)" />
      <path d="M -200 760 L 300 640 L 420 700 L 560 590 L 660 668 L 780 560 L 900 660 L 1010 600 L 1400 760 Z" fill="#eef5ff" /><path d="M 560 590 L 600 660 L 540 672 Z M 780 560 L 824 640 L 762 648 Z M 1010 600 L 1050 662 L 990 668 Z" fill="#b9cbe6" />
      <path d="M -200 860 C 300 730 700 760 1000 736 C 1200 720 1300 760 1500 780 V 1100 H -200 Z" fill="#7fa3a0" /><path d="M -200 920 C 300 820 800 860 1500 830 V 1100 H -200 Z" fill="#5f8a72" />
      <g transform="translate(0 0)"><Houses f={f} seed={17} y={1240} n={16} w={120} h={[180, 380]} lights={0} tint="#f3dcc0" k={0.3} x0={360} /></g>
      {/* the tall white tower behind the houses */}
      <g transform="translate(866 1250)"><defs><linearGradient id="bp-t" x1={0} x2={1}><stop offset="0" stopColor="#d5dbe4" /><stop offset="0.45" stopColor="#ffffff" /><stop offset="1" stopColor="#b6bfcc" /></linearGradient></defs><path d="M -62 0 L -44 -470 H 44 L 62 0 Z" fill="url(#bp-t)" /><rect x={-62} y={-488} width={124} height={26} rx={6} fill="#eef1f6" /><path d="M -40 -488 L -34 -540 H 34 L 40 -488 Z" fill="url(#bp-t)" />{[-90, -180, -270, -360].map((y) => <rect key={y} x={-10} y={y} width={20} height={36} rx={10} fill="#5b6b86" />)}</g>
      <Houses f={f} seed={41} y={1240} n={9} w={108} h={[110, 210]} lights={0} tint="#f3dcc0" k={0.12} x0={600} />
      <rect x={-300} y={1236} width={1800} height={800} fill="url(#bp-gr)" />
      <path d="M -300 1236 H 1500" stroke="#e8dcc4" strokeWidth={8} />
      {/* overhead board */}
      <g><rect x={668} y={640} width={14} height={610} fill="#4b5875" /><rect x={1036} y={640} width={14} height={610} fill="#4b5875" /><rect x={640} y={560} width={440} height={130} rx={14} fill="#1d3f86" stroke="#fff" strokeWidth={6} /><text x={860} y={648} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={78} fill="#fff">काठमाडौं</text></g>
      {Array.from({ length: 26 }).map((_, i) => <ellipse key={i} cx={-200 + rand(i * 2.7) * 1600} cy={1300 + rand(i * 6.1) * 560} rx={14 + rand(i) * 30} ry={4 + rand(i) * 5} fill="#7a6c56" opacity={0.35} />)}
    </g>
  ) : (
    <g>
      <defs>
        <linearGradient id="bp-b" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fdf4df" /><stop offset="1" stopColor="#e6d1a2" /></linearGradient>
        <linearGradient id="bp-l" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#1f9d8c" /><stop offset="1" stopColor="#0a514b" /></linearGradient>
        <linearGradient id="bp-in" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#10192e" /><stop offset="1" stopColor="#2f3f5e" /></linearGradient>
      </defs>
      <ellipse cx={240} cy={1420} rx={620} ry={46} fill="#2a2115" opacity={0.4} />
      <path d="M -400 -260 H 560 C 606 -258 620 -220 622 -160 L 626 1290 C 626 1318 612 1330 590 1330 H -400 Z" fill="url(#bp-b)" />
      <path d="M -400 850 H 625 L 626 1290 C 626 1318 612 1330 590 1330 H -400 Z" fill="url(#bp-l)" />
      <rect x={-400} y={822} width={1025} height={34} fill="#ff5a4d" /><rect x={-400} y={858} width={1025} height={18} fill="#ffd447" />
      <path d="M -400 1060 C -200 960 -60 1140 110 1040 C 190 990 230 1020 270 1010" fill="none" stroke="#ffd447" strokeWidth={14} opacity={0.75} />
      {[-190, 20].map((x) => <g key={x}><rect x={x} y={250} width={190} height={430} rx={20} fill="url(#bp-in)" stroke="#6d5a3a" strokeWidth={12} /><path d={`M ${x + 6} 590 h 178 M ${x + 6} 630 h 178`} stroke="#8d7a55" strokeWidth={8} /><path d={`M ${x + 30} 260 h 60 l -50 400 h -60 Z`} fill="#fff" opacity={0.08} /></g>)}
      {/* open door, steps, grab rail */}
      <rect x={250} y={150} width={330} height={1180} rx={16} fill="url(#bp-in)" stroke="#6d5a3a" strokeWidth={14} />
      <path d="M 262 1040 H 568 V 1110 H 262 Z" fill="#59657c" /><path d="M 262 1110 H 568 V 1140 H 262 Z" fill="#2c364a" /><path d="M 246 1210 H 584 V 1290 H 246 Z" fill="#7b889f" /><path d="M 246 1290 H 584 V 1332 H 246 Z" fill="#323c50" /><path d="M 250 1216 H 580" stroke="#ffd447" strokeWidth={9} />
      <path d="M 590 300 C 616 320 616 900 590 930" fill="none" stroke="#dfe5ee" strokeWidth={13} strokeLinecap="round" />
      <path d="M 262 160 H 310 V 1030 H 262 Z" fill="#c4ad7c" opacity={0.9} /><path d="M 274 240 H 300 V 640 H 274 Z" fill="#9fc4dd" />
      <g transform="translate(-40 1330)"><path d="M -150 6 A 150 150 0 0 1 150 6 Z" fill="#071a1c" /><Wheel r={112} rot={20} rim="#c9ced8" /></g>
    </g>
  );

// ---------- S10c: the counter ----------
export const Counter: React.FC<{ f: number; part: "back" | "front" }> = ({ f, part }) =>
  part === "back" ? (
    <g>
      <defs>
        <linearGradient id="co-w" x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#d9e4ea" /><stop offset="1" stopColor="#a9bcc9" /></linearGradient>
        <linearGradient id="co-in" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#f2e8d2" /><stop offset="1" stopColor="#cdb88f" /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1700} height={2500} fill="url(#co-w)" />
      <rect x={300} y={400} width={760} height={800} rx={14} fill="url(#co-in)" />
      {/* shelves of files behind the officer */}
      {[0, 1, 2].map((r) => <g key={r}><rect x={318} y={596 + r * 170} width={724} height={12} fill="#7a5a3a" />{Array.from({ length: 22 }).map((_, i) => { const h = 96 + rand(r * 31 + i * 3.3) * 40; return <rect key={i} x={326 + i * 32.5} y={596 + r * 170 - h} width={27} height={h} rx={3} fill={["#b2443a", "#2f62c4", "#d9a441", "#3b7a58", "#e6dcc6", "#6c5b8c"][Math.floor(rand(r * 7 + i * 5.1) * 6)]} opacity={0.82} />; })}</g>)}
      <g transform="translate(944 486)"><circle r={50} fill="#fff" stroke="#3b4458" strokeWidth={9} /><path d={`M 0 0 L ${Math.sin(f / 60) * 22} ${-24} M 0 0 L ${Math.sin(f / 9) * 34} ${-Math.cos(f / 9) * 34}`} stroke="#22304f" strokeWidth={6} strokeLinecap="round" /></g>
      <rect x={300} y={400} width={760} height={800} rx={14} fill="none" stroke="#6b7a8e" strokeWidth={26} />
      <rect x={390} y={350} width={580} height={104} rx={18} fill="#1d3f86" stroke="#fff" strokeWidth={5} /><text x={680} y={424} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={62} fill="#fff">सेवा काउन्टर</text>
    </g>
  ) : (
    <g>
      <path d="M 330 470 L 520 470 L 400 1160 L 330 1160 Z M 800 470 L 850 470 L 730 1160 L 680 1160 Z" fill="#fff" opacity={0.13} />
      <path d="M -300 1150 H 1400 L 1440 1232 H -300 Z" fill="#c78f5a" /><path d="M -300 1150 H 1400 L 1408 1166 H -300 Z" fill="#edc08a" /><path d="M -300 1232 H 1440 V 1276 H -300 Z" fill="#7d5232" />
      <rect x={-300} y={1276} width={1740} height={900} fill="#8ea3b2" />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-290 + i * 146} y={1300} width={132} height={820} rx={8} fill="#a3b7c4" />)}
      <rect x={-300} y={1276} width={1740} height={60} fill="#1d2a3c" opacity={0.28} />
    </g>
  );

// The application (generic: no office name, no emblem). Everything is done but the signature.
export const AppDoc: React.FC<{ f: number; sig: number; miss: number }> = ({ f, sig, miss }) => {
  const ring = ramp(f, miss, miss + 7, ease.out), st = Math.min(1, Math.max(0, (f - miss) / 5));
  const pulse = 0.5 + 0.5 * Math.sin((f - sig) / 2.6);
  return (
    <svg width={860} height={1130} viewBox="0 0 860 1130" style={{ overflow: "visible" }}>
      <defs><linearGradient id="ad-p" x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#eef1f7" /></linearGradient></defs>
      <rect x={14} y={18} width={860} height={1130} rx={16} fill="#000" opacity={0.28} />
      <rect width={860} height={1130} rx={14} fill="url(#ad-p)" />
      <text x={430} y={136} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={98} fill={L.ink}>निवेदन</text>
      <path d="M 290 168 H 570" stroke={L.ink} strokeWidth={6} strokeLinecap="round" />
      {[0, 1, 2].map((i) => <path key={i} d={`M 76 ${238 + i * 40} H ${[784, 760, 520][i]}`} stroke="#c3ccdb" strokeWidth={13} strokeLinecap="round" />)}
      {["कागजात", "दर्ता", "दस्तुर"].map((t, i) => { const y = 440 + i * 112, p = 1; return (
        <g key={t} opacity={p}><rect x={72} y={y - 64} width={716} height={92} rx={22} fill="#e7faf3" /><circle cx={128} cy={y - 18} r={30} fill="#18b886" /><path d={`M 113 ${y - 18} L 124 ${y - 6} L 144 ${y - 31}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /><text x={184} y={y + 3} fontFamily={F.dev} fontWeight={800} fontSize={58} fill={L.ink}>{t}</text><text x={756} y={y + 1} textAnchor="end" fontFamily={F.dev} fontWeight={700} fontSize={42} fill="#138a65">पूरा</text></g>
      ); })}
      {/* the empty signature line */}
      <rect x={72} y={770} width={716} height={272} rx={24} fill={f >= miss ? "#ffe9ea" : "#fff7dc"} stroke={f >= miss ? L.red : "#e8b52d"} strokeWidth={5} strokeDasharray={f >= miss ? undefined : "18 14"} opacity={f >= sig - 4 ? 1 : 0.55} />
      <text x={106} y={842} fontFamily={F.dev} fontWeight={800} fontSize={58} fill={L.ink}>हस्ताक्षर</text>
      <path d="M 110 992 H 748" stroke={L.ink} strokeWidth={5} />
      <path d="M 124 972 L 148 948 M 148 972 L 124 948" stroke="#8b97ad" strokeWidth={6} strokeLinecap="round" />
      {f >= sig && f < miss && <rect x={182} y={916} width={7} height={64} fill={L.cyan} opacity={pulse} />}
      {ring > 0 && <path d="M 322 912 C 326 790 470 756 580 758 C 730 762 834 812 830 908 C 826 1016 700 1062 560 1060 C 420 1058 300 1010 326 896" fill="none" stroke={L.red} strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} />}
      {f >= miss && <g transform={`translate(576 ${912}) rotate(-8) scale(${2.1 - 1.1 * ease.out(st)})`} opacity={Math.min(1, st * 1.6)}><rect x={-176} y={-76} width={352} height={146} rx={22} fill="#fff" fillOpacity={0.93} stroke={L.red} strokeWidth={13} /><text x={0} y={37} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={118} fill={L.red}>बाँकी</text></g>}
    </svg>
  );
};

// ---------- the hotel room ----------
// day: 0 night … 1 midday. n: which day the wall calendar shows (1…4), k: how far its page has turned.
const D4 = ["१", "२", "३", "४"];
export const Room: React.FC<{ f: number; day: number; n: number; k?: number; id: string; children?: React.ReactNode; bag?: React.ReactNode; cal?: boolean }> = ({ f, day, n, k = 1, id, children, bag, cal = true }) => {
  const g = (s: string) => `${id}-${s}`;
  const w1 = mixC("#4a5472", "#efe3c8", day), w2 = mixC("#343d5b", "#d9c49b", day);
  const lamp = Math.max(0, 1 - day * 1.8);
  return (
    <g>
      <defs>
        <linearGradient id={g("w")} x1={1} x2={0} y1={0} y2={0.6}><stop offset="0" stopColor={w1} /><stop offset="1" stopColor={w2} /></linearGradient>
        <clipPath id={g("win")}><rect x={610} y={470} width={380} height={430} /></clipPath>
        <radialGradient id={g("lg")}><stop offset="0" stopColor="#ffcf7a" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb14a" stopOpacity={0} /></radialGradient>
        <linearGradient id={g("ray")} x1={1} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#fff2c8" stopOpacity={0.55} /><stop offset="1" stopColor="#fff2c8" stopOpacity={0} /></linearGradient>
        <linearGradient id={g("bl")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor={mixC("#5d2c47", "#c0566f", day)} /><stop offset="1" stopColor={mixC("#3c1b33", "#8f3552", day)} /></linearGradient>
      </defs>
      <rect x={-400} y={-400} width={1900} height={1800} fill={`url(#${g("w")})`} />
      <rect x={-400} y={1010} width={1900} height={390} fill={mixC("#2c4560", "#8fb5ad", day)} /><path d="M -400 1010 H 1500" stroke={mixC("#6c7ea0", "#fff8e6", day)} strokeWidth={10} opacity={0.7} />
      <rect x={-400} y={1396} width={1900} height={900} fill={mixC("#2b2638", "#a98a68", day)} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${-400 + i * 240} 2200 L ${120 + i * 110} 1396`} stroke="#000" strokeWidth={4} opacity={0.14} />)}
      {[1440, 1510, 1620, 1780].map((y) => <path key={y} d={`M -400 ${y} H 1500`} stroke="#000" strokeWidth={4} opacity={0.12} />)}
      {/* window on the city: the days go by */}
      <g clipPath={`url(#${g("win")})`}>
        <g transform="translate(430 332) scale(0.7)"><CityView day={day} f={f} id={g("k")} /></g>
        <circle cx={800 - Math.cos(day * Math.PI) * 130} cy={620 - Math.sin(day * Math.PI) * 60} r={26} fill={day > 0.3 ? "#fff3c4" : "#e6ecff"} opacity={0.9} />
      </g>
      <rect x={610} y={470} width={380} height={430} fill="none" stroke={mixC("#574a56", "#a5764a", day)} strokeWidth={22} /><path d="M 800 470 V 900 M 610 640 H 990" stroke={mixC("#574a56", "#a5764a", day)} strokeWidth={12} />
      <rect x={584} y={896} width={432} height={24} rx={6} fill={mixC("#6b5c66", "#c18e5c", day)} />
      <path d="M 560 436 H 1040" stroke="#4b3a33" strokeWidth={13} strokeLinecap="round" />
      {[-1, 1].map((m) => <path key={m} d={m < 0 ? `M 572 440 C 600 560 ${560 + Math.sin(f / 23) * 5} 760 566 960 C 610 968 650 962 668 954 C 640 780 676 600 690 440 Z` : `M 1030 440 C 1004 560 ${1042 + Math.sin(f / 23) * 5} 760 1036 960 C 992 968 962 962 944 954 C 968 780 932 600 916 440 Z`} fill={mixC("#33507a", "#6f9fc4", day)} stroke={mixC("#22385a", "#4b7ba4", day)} strokeWidth={3} />)}
      <path d="M 610 900 L 990 900 L 640 1560 L 60 1560 Z" fill={`url(#${g("ray")})`} opacity={day * 0.75} />
      {/* wall calendar: दिन १ … ४ */}
      {cal && (<g transform="translate(236 610)">
        <rect x={-124} y={-140} width={248} height={286} rx={12} fill="#000" opacity={0.22} transform="translate(8 10)" />
        <rect x={-124} y={-140} width={248} height={286} rx={12} fill="#fffdf8" />
        <rect x={-124} y={-140} width={248} height={74} rx={12} fill={L.red} /><text x={0} y={-87} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={48} fill="#fff">दिन</text>
        <text x={0} y={104} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={196} fill={L.ink}>{D4[Math.max(0, Math.min(3, n - 1))]}</text>
        {k < 1 && n > 1 && <g transform={`translate(0 -64) scale(1 ${Math.max(0.02, Math.cos(k * Math.PI * 0.5))}) translate(0 64)`}><path d="M -124 -64 H 124 V 134 Q 124 146 112 146 H -112 Q -124 146 -124 134 Z" fill={mixC("#fffdf8", "#c9ced8", k)} /><text x={0} y={104} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={196} fill={L.ink} opacity={1 - k}>{D4[n - 2]}</text></g>}
        <circle cx={-70} cy={-140} r={9} fill="#22304f" /><circle cx={70} cy={-140} r={9} fill="#22304f" />
      </g>)}
      {/* bed: pillow, thin mattress, blanket */}
      <path d="M 8 1010 H 74 V 1420 H 8 Z" fill={mixC("#4a3038", "#8a5a38", day)} /><path d="M 1000 1130 H 1046 V 1420 H 1000 Z" fill={mixC("#4a3038", "#8a5a38", day)} />
      <path d="M 90 1130 H 992 L 1036 1216 H 40 Z" fill={mixC("#7b86a6", "#f3efe4", day)} />
      <path d="M 96 1096 C 88 1066 128 1060 208 1062 C 288 1062 322 1070 316 1100 C 314 1140 288 1152 206 1152 C 124 1152 98 1142 96 1096 Z" fill={mixC("#a4aec8", "#ffffff", day)} stroke={mixC("#6b7594", "#cfc7b4", day)} strokeWidth={4} />
      <path d="M 372 1128 H 992 L 1036 1216 V 1320 C 900 1344 500 1340 330 1318 L 334 1212 Z" fill={`url(#${g("bl")})`} />
      <path d="M 40 1216 H 334 L 330 1318 H 40 Z" fill={mixC("#5e6888", "#d9d2c1", day)} />
      <path d="M 352 1170 H 1010 M 340 1250 H 1036 M 520 1130 L 500 1330 M 700 1130 L 706 1334 M 880 1130 L 914 1330" stroke="#fff" strokeWidth={5} opacity={0.18} />
      <rect x={20} y={1320} width={1020} height={36} rx={6} fill={mixC("#3a2630", "#744a2d", day)} /><rect x={50} y={1352} width={34} height={86} fill="#3a2630" /><rect x={970} y={1352} width={34} height={86} fill="#3a2630" />
      <ellipse cx={540} cy={1448} rx={520} ry={26} fill="#000" opacity={0.25} />
      {bag}
      {children}
      {/* bedside light at night, and the night itself */}
      <rect x={-400} y={-400} width={1900} height={2600} fill="#0a1436" opacity={0.42 * (1 - day)} style={{ mixBlendMode: "multiply" }} />
      <g transform="translate(500 540)"><path d="M 0 -900 V -8" stroke="#2a2430" strokeWidth={5} /><path d="M -34 0 C -30 -40 30 -40 34 0 Z" fill="#39424f" /><circle cx={0} cy={12} r={21} fill={mixC("#fff3c8", "#e8e4d8", 1 - lamp)} /><circle cx={0} cy={40} r={430} fill={`url(#${g("lg")})`} opacity={lamp} style={{ mixBlendMode: "screen" }} /></g>
    </g>
  );
};

// He sits on the edge of the hotel bed with the folder on his knees (place inside Room).
export const HotelGuest: React.FC<{ f: number; id: string; e: PersonProps["e"]; tired?: number; rim?: string; headYaw?: number }> = ({ f, id, e, tired = 1, rim = "#ffd9a8", headYaw = 0.05 }) => {
  const hold = { ...HAND.relaxed, curl: [0.15, 0.18, 0.22, 0.28] as [number, number, number, number] };
  const pose: Pose = {
    ...SIT, headYaw: 0.42 + headYaw, spine: -2 + 1.2 * Math.sin(f / 30) + 3 * tired, head: 3 + 4 * tired, nod: 3 + 8 * tired, shoulderUp: -7 * tired,
    xR: undefined, xL: undefined, handR: hold, handL: { ...hold, side: -1 },
    ikR: [2, -14, 1], ikL: [138, -22, -1], foreR: [0.88, 0.9], foreL: [0.86, 0.86], handAbsR: -34, handAbsL: 30,
  };
  return (
    <g transform="translate(470 1200) scale(1.34)">
      <Villager id={id} f={f} seated light={1} rim={rim} e={e} pose={pose} lap={<g transform="translate(70 -2) rotate(3) scale(1 0.72)"><Folder id={`${id}-f`} w={172} /></g>} />
    </g>
  );
};
