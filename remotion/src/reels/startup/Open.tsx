import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, ease, ramp, rand } from "../traffic-jam/theme";
import { KtmView } from "../traffic-jam/CharKtm";
import { lerpCam, view, type Cam } from "../internet-4g/Sets";
import { spr } from "../internet-4g/moves";
import { EX, HX, STAND, blinkAt, exprAt, speak, toLocal, type Pose } from "./Folk";
import { Founder } from "./Founder";
import { L, Zap } from "./kit";
import { Bulb, Kinetic, Lalpurja } from "./Props";
import { at, scenes } from "./timing";

// Scene 01, the hook. He is sketching at night under his glowing idea; the idea goes dark on "चाहिँदैन",
// and a red लालपुर्जा slams onto the desk on "बुबाको जग्गा".

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Frames the sound should hit.
export const openCues = () => {
  const s = scenes(), slam = at("बुबाको जग्गा");
  return { up: at("Startup खोल्न") - 5, startup: at("Startup"), kholna: at("खोल्न"), idea: at("Idea"), off: at("चाहिँदैन"), dark: at("चाहिँदैन") + 9, slam, jagga: at("जग्गा"), need: at("चाहिन्छ"), end: s.bank };
};

// ---------- sketches of a young company ----------
const Sheet: React.FC<{ kind: number; w?: number; tint?: string }> = ({ kind, w = 150, tint = "#f7f1e2" }) => {
  const h = w * 1.28, ink = "#34466f", p = { fill: "none", stroke: ink, strokeWidth: 4.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <g>
      <rect x={-w / 2 + 5} y={7} width={w} height={h} rx={4} fill="#000" opacity={0.28} />
      <rect x={-w / 2} y={0} width={w} height={h} rx={4} fill={tint} />
      <g transform={`scale(${w / 150})`}>
        {kind === 0 && <g><rect x={-34} y={24} width={68} height={136} rx={12} {...p} /><path d="M -20 50 H 20 M -20 66 H 8" {...p} /><rect x={-20} y={84} width={40} height={30} rx={4} {...p} stroke="#e08a1e" /><path d="M -20 132 H 20" {...p} strokeWidth={9} /></g>}
        {kind === 1 && <g><path d="M -52 30 V 156 H 54" {...p} /><path d="M -44 138 L -18 112 L 6 120 L 46 58" {...p} stroke="#17a673" strokeWidth={7} /><path d="M 26 56 L 48 54 L 48 76" {...p} stroke="#17a673" strokeWidth={7} /></g>}
        {kind === 2 && <g><rect x={-54} y={34} width={44} height={30} rx={5} {...p} /><rect x={14} y={34} width={42} height={30} rx={5} {...p} /><rect x={-22} y={112} width={46} height={32} rx={5} {...p} stroke="#e08a1e" /><path d="M -10 49 H 12 M 34 66 C 34 92 14 90 4 108 M -32 66 C -32 92 -14 90 -4 108" {...p} /></g>}
        {kind === 3 && <g><path d="M 0 30 C 26 30 40 48 38 70 C 36 88 20 94 18 112 H -18 C -20 94 -36 88 -38 70 C -40 48 -26 30 0 30 Z M -16 124 H 16 M -12 136 H 12" {...p} stroke="#e08a1e" strokeWidth={6} /><path d="M -58 40 L -48 48 M 58 40 L 48 48 M 0 10 V 18" {...p} stroke="#e08a1e" /></g>}
        {kind === 4 && <g>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={-52} y={30 + i * 32} width={20} height={20} rx={4} {...p} />{i < 3 && <path d={`M -49 ${40 + i * 32} l 6 7 l 12 -14`} {...p} stroke="#17a673" strokeWidth={6} />}<path d={`M -18 ${41 + i * 32} H ${[50, 34, 44, 24][i]}`} {...p} /></g>)}</g>}
      </g>
    </g>
  );
};
const Sticky: React.FC<{ t: string; c: string; s?: number }> = ({ t, c, s = 1 }) => (
  <g transform={`scale(${s})`}><rect x={-66} y={6} width={136} height={104} fill="#000" opacity={0.25} /><path d="M -68 0 H 68 V 84 L 48 104 H -68 Z" fill={c} /><path d="M 68 84 L 48 84 V 104 Z" fill="#000" opacity={0.2} /><text y={64} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={38} fill="#14233f">{t}</text></g>
);

// ---------- his room at night (world px; `warm` = light from the idea) ----------
export const NightBack: React.FC<{ f: number; warm: number; cam: Cam; id: string; bulbAt?: [number, number]; red?: number }> = ({ f, warm, cam, id, bulbAt = [540, 720], red = 0 }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("wall")} x1={0} x2={0.2} y1={0} y2={1}><stop offset="0" stopColor="#13234a" /><stop offset="0.55" stopColor="#1c3263" /><stop offset="1" stopColor="#0f1c3c" /></linearGradient>
        <radialGradient id={g("warm")}><stop offset="0" stopColor="#ffe3a0" stopOpacity={0.85} /><stop offset="0.35" stopColor="#ffb84a" stopOpacity={0.36} /><stop offset="1" stopColor="#ff9a2a" stopOpacity={0} /></radialGradient>
        <radialGradient id={g("red")}><stop offset="0" stopColor="#ff3346" stopOpacity={0.7} /><stop offset="1" stopColor="#c0122a" stopOpacity={0} /></radialGradient>
        <clipPath id={g("win")}><rect x={-190} y={640} width={440} height={520} rx={6} /></clipPath>
        <linearGradient id={g("cork")} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#8a6340" /><stop offset="1" stopColor="#5d3f28" /></linearGradient>
      </defs>
      <g transform={view(cam, 0.84)}>
        <rect x={-900} y={-600} width={3000} height={3200} fill={`url(#${g("wall")})`} />
        {[-520, -260, 300, 740, 1330, 1600].map((x) => <path key={x} d={`M ${x} -600 V 2200`} stroke="#0a1531" strokeWidth={3} opacity={0.4} />)}
        <path d="M -900 1230 H 2100" stroke="#0a1531" strokeWidth={14} opacity={0.35} />
        {/* the valley asleep outside */}
        <g clipPath={`url(#${g("win")})`}><g transform="translate(-440 520) scale(0.82)"><KtmView dawn={0.02} f={f} id={g("ktm")} lights={1} /></g><path d="M -190 640 H 30 L -90 1160 H -190 Z" fill="#fff" opacity={0.05} /></g>
        <g fill="none" stroke="#33497c" strokeWidth={14}><rect x={-196} y={634} width={452} height={532} rx={8} /><path d="M 30 634 V 1166 M -196 800 H 256" strokeWidth={9} /></g>
        <rect x={-220} y={1164} width={500} height={22} rx={4} fill="#3b5288" />
        {/* the plan, pinned up */}
        <g transform="translate(800 640)">
          <rect x={8} y={12} width={760} height={560} rx={10} fill="#000" opacity={0.3} />
          <rect width={760} height={560} rx={10} fill="#3a2a1d" /><rect x={14} y={14} width={732} height={532} rx={5} fill={`url(#${g("cork")})`} />
          {([[104, 44, -4, 0], [270, 60, 3, 1], [440, 40, -2, 2], [620, 58, 4, 4], [120, 300, 3, 3], [620, 316, -3, 1]] as const).map(([x, y, r, k], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r + Math.sin(f / 22 + i * 1.7) * 0.9})`}><Sheet kind={k} w={142} tint={i % 2 ? "#fff8e6" : "#eef3fb"} /><circle cy={8} r={8} fill={[L.red, "#2f8cff", "#ffd447"][i % 3]} /></g>
          ))}
          <g transform={`translate(292 330) rotate(${-4 + Math.sin(f / 19)})`}><Sticky t="MVP" c="#ffd447" /></g>
          <g transform={`translate(452 350) rotate(${5 + Math.sin(f / 17 + 2)})`}><Sticky t="USERS" c="#8fe3c0" /></g>
          <path d="M 330 160 C 372 190 372 120 402 150 M 512 160 C 540 190 552 130 576 160 M 190 400 C 214 420 210 372 236 380" fill="none" stroke="#e5484f" strokeWidth={4} />
        </g>
        <ellipse cx={bulbAt[0]} cy={bulbAt[1]} rx={980} ry={940} fill={`url(#${g("warm")})`} opacity={warm * 0.8} style={{ mixBlendMode: "screen" }} />
        <rect x={-900} y={-600} width={3000} height={3200} fill="#040a1c" opacity={(1 - warm) * 0.42} />
        {red > 0 && <ellipse cx={1000} cy={1080} rx={900} ry={900} fill={`url(#${g("red")})`} opacity={red * 0.6} style={{ mixBlendMode: "screen" }} />}
      </g>
    </g>
  );
};

const Mug: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <ellipse cx={6} cy={4} rx={66} ry={13} fill="#000" opacity={0.35} />
    <path d="M 38 -76 C 80 -78 80 -26 34 -26" fill="none" stroke="#d9e2f2" strokeWidth={13} />
    <path d="M -46 -96 H 46 L 40 -4 C 24 6 -24 6 -40 -4 Z" fill="#e8eef9" /><path d="M -46 -96 H -20 L -22 2 C -32 0 -38 -2 -40 -4 Z" fill="#a9b8d4" opacity={0.7} />
    <ellipse cy={-96} rx={46} ry={10} fill="#c3cfe4" /><ellipse cy={-95} rx={38} ry={7} fill="#4a2c1c" />
    {[0, 1].map((k) => { const ph = ((f + k * 19) % 38) / 38; return <path key={k} d={`M ${-10 + k * 20} ${-112 - ph * 70} c ${-12 + Math.sin(ph * 6 + k) * 9} -18 14 -30 2 -52`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.28 * Math.sin(ph * Math.PI)} />; })}
  </g>
);

// The desk, drawn over his body and under his hands.
export const NightDesk: React.FC<{ f: number; warm: number; id: string; draw?: number; jump?: number; mug?: boolean; laptop?: boolean }> = ({ f, warm, id, draw = 1, jump = 0, mug = true, laptop = true }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("desk")} x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#93603c" /><stop offset="0.2" stopColor="#6e4329" /><stop offset="1" stopColor="#2c1a12" /></linearGradient>
        <linearGradient id={g("lid")} x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#c9d2e2" /><stop offset="0.5" stopColor="#8e98ad" /><stop offset="1" stopColor="#566079" /></linearGradient>
        <radialGradient id={g("scr")}><stop offset="0" stopColor="#8cc0ff" stopOpacity={0.8} /><stop offset="1" stopColor="#3d6fc8" stopOpacity={0} /></radialGradient>
        <radialGradient id={g("pool")}><stop offset="0" stopColor="#ffd98c" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb040" stopOpacity={0} /></radialGradient>
      </defs>
      <path d="M -900 1446 H 2100 V 2700 H -900 Z" fill={`url(#${g("desk")})`} />
      <path d="M -900 1446 H 2100" stroke="#d29a68" strokeWidth={5} opacity={0.25 + 0.55 * warm} />
      {[1500, 1584, 1690, 1810].map((y, i) => <path key={y} d={`M -900 ${y} C 0 ${y - 12 + i * 5} 900 ${y + 14} 2100 ${y - 4}`} stroke="#22120a" strokeWidth={2.4} fill="none" opacity={0.4} />)}
      <rect x={-900} y={1446} width={3000} height={1254} fill="#050b1d" opacity={(1 - warm) * 0.42} />
      <ellipse cx={560} cy={1530} rx={720} ry={150} fill={`url(#${g("pool")})`} opacity={warm * 0.62} style={{ mixBlendMode: "screen" }} />
      {/* laptop, seen from behind */}
      {laptop && <g transform={`translate(176 ${1540 - jump * 0.7}) skewY(-3)`}>
        <ellipse cx={0} cy={-150} rx={330} ry={270} fill={`url(#${g("scr")})`} opacity={0.34 + 0.2 * (1 - warm)} style={{ mixBlendMode: "screen" }} />
        <ellipse cx={0} cy={12} rx={250} ry={20} fill="#000" opacity={0.4} />
        <path d="M -214 -8 L 214 -8 L 232 14 L -226 14 Z" fill="#6d778d" />
        <path d="M -196 -236 C -196 -248 -190 -254 -180 -254 L 180 -254 C 190 -254 196 -248 196 -236 L 208 -8 L -208 -8 Z" fill={`url(#${g("lid")})`} />
        <path d="M -196 -236 C -196 -248 -190 -254 -180 -254 L 180 -254 C 190 -254 196 -248 196 -236" fill="none" stroke="#dff0ff" strokeWidth={4.5} opacity={0.9} />
        <circle cx={-10} cy={-66} r={30} fill={L.yellow} /><path d="M -22 -66 l 9 10 l 16 -20" fill="none" stroke="#14233f" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={-120} y={-206} width={156} height={58} rx={10} fill="#e3182c" transform="rotate(-5 -42 -176)" /><text x={-42} y={-164} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={36} fill="#fff" transform="rotate(-5 -42 -176)">START</text>
      </g>}
      {/* the notebook he is filling */}
      <g transform={`translate(560 ${1530 - jump}) rotate(${-3 + jump * 0.08})`}>
        <path d="M -214 -62 L 212 -62 L 262 92 L -262 92 Z" fill="#0b1531" opacity={0.6} transform="translate(8 12)" />
        <path d="M -206 -62 C -140 -76 -60 -76 0 -58 C 60 -76 140 -76 206 -62 L 254 86 C 170 70 70 72 0 88 C -70 72 -170 70 -254 86 Z" fill="#fbf6e8" />
        <path d="M 0 -58 V 88" stroke="#b9ab8c" strokeWidth={4} />
        <g fill="none" stroke="#34466f" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 40 40 L 52 -30 M 40 40 L 200 44" /><path d="M 56 24 L 92 6 L 124 14 L 176 -34" stroke="#17a673" strokeWidth={7} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, draw * 1.4)} />
          <path d="M -166 -34 H -112 L -106 -4 H -170 Z" /><path d="M -104 -20 H -72" /><path d="M -66 -36 H -22 L -20 -4 H -66 Z" stroke="#e08a1e" /><path d="M -178 26 H -40 M -184 48 H -84" opacity={0.6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, Math.max(0, draw * 1.6 - 0.4))} />
        </g>
      </g>
      {mug && <g transform={`translate(1010 ${1560 - jump * 0.8})`}><Mug f={f} /></g>}
      <g transform={`translate(1160 ${1520 - jump * 0.5}) rotate(-7) scale(.8)`}><Sticky t="TEAM" c="#ffd447" /></g>
    </g>
  );
};

const Pencil: React.FC = () => <g transform="translate(3 38) rotate(-24)"><rect x={-4.4} y={-62} width={8.8} height={104} rx={2} fill="#ffb52e" /><rect x={-4.4} y={-66} width={8.8} height={11} rx={3} fill="#ef6a6a" /><path d="M -4.4 42 L 0 58 L 4.4 42 Z" fill="#f3d9b1" /><path d="M -1.6 52 L 0 58 L 1.6 52 Z" fill="#222" /></g>;

// ---------- the scene ----------
// The blow cracks the lens: white splinters run out from the paper, hold a moment, fade.
const LensCrack: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => {
  if (k < 0 || k > 30) return null;
  const g = Math.min(1, (k + 1) / 4), o = k < 16 ? 1 : 1 - (k - 16) / 14;
  const ray = (i: number) => { const a = (i / 13) * Math.PI * 2 + rand(i * 3.3) * 0.34, n = 5, L0 = 520 + rand(i * 7.1) * 900; return Array.from({ length: n + 1 }, (_, j) => { const r = 90 + (L0 * g * j) / n, d = a + (rand(i * 11 + j) - 0.5) * 0.17; return [x + Math.cos(d) * r, y + Math.sin(d) * r * 1.15]; }); };
  const R = Array.from({ length: 13 }, (_, i) => ray(i));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: "screen" }} fill="none" stroke="#eef5ff" strokeLinejoin="round">
      {R.map((r, i) => <path key={i} d={"M " + r.map((v) => v.map((q) => q.toFixed(0)).join(" ")).join(" L ")} strokeWidth={4.5 - (i % 3)} opacity={0.85} />)}
      {[1, 2, 3].map((j) => R.map((r, i) => { const q = R[(i + 1) % 13]; return rand(i * 5 + j * 17) > 0.34 ? <path key={`${j}-${i}`} d={`M ${r[j][0]} ${r[j][1]} L ${q[j][0]} ${q[j][1]}`} strokeWidth={2.4} opacity={0.6 * g} /> : null; }))}
    </svg>
  );
};

export const Open: React.FC = () => {
  const f = useCurrentFrame(), c = openCues();
  // the idea: bright, stutters on "चाहिँदैन", dead
  const j = f - c.off;
  const on = j < 0 ? 1 : [0.95, 0.5, 0.25, 0.85, 0.3, 0.12, 0.6, 0.2, 0.05][j] ?? 0;
  const warm = on;
  const hit = f - c.slam; // ≥ 0 after impact
  const sh = hit >= 0 ? Math.exp(-hit / 4.6) : 0;
  const shake: [number, number] = [Math.sin(hit * 2.3) * 22 * sh, Math.cos(hit * 1.9) * 26 * sh];
  // camera: starts close, eases out over the first words, whips to the paper, then pushes in
  const A = lerpCam({ x: 560, y: 1090, z: 1.16 }, { x: 540, y: 990, z: 1.02 }, ramp(f, 0, 26, ease.inOut));
  const B = lerpCam(A, { x: 540, y: 968, z: 1.075 }, ramp(f, 28, 62, ease.inOut));
  const C = lerpCam(B, { x: 754, y: 1010, z: 1.03 }, ramp(f, c.slam - 6, c.slam + 7, ease.inOut));
  const cam = lerpCam(C, { x: 764, y: 1022, z: 1.11 }, ramp(f, c.slam + 7, c.end + 8, (t) => t));
  // acting
  const X = 540, Y = 1716, K = 2.1;
  const flinch = hit >= 0 ? spr(f, c.slam - 1, 13, 190) : 0;
  const up = 0.25 + 0.75 * spr(f, c.up - 6, 14, 120) - 0.6 * spr(f, c.off + 6, 17, 110); // the open palm that offers the idea
  const look = ramp(f, c.up - 2, c.up + 9, ease.inOut);
  const stun = ramp(f, c.slam + 10, c.slam + 30, ease.inOut);
  const spine = -1 + 1.4 * Math.sin(f / 15) * (1 - flinch) - 8 * flinch + 5 * stun;
  const scr = Math.sin(f * 1.05) * (1 - look), scr2 = Math.cos(f * 0.8) * (1 - look);
  const penAt = toLocal(lerp(478, 452, look) + scr * 26, lerp(1482, 1492, look) + scr2 * 8 - 60 * Math.sin(Math.min(1, flinch) * Math.PI), X, Y, 0, K, spine);
  const beat = Math.sin(f / 4.6) * 9 * up * (1 - flinch);
  const low = toLocal(818, 1352, X, Y, 0, K, spine), palm = toLocal(836, 1206 + beat, X, Y, 0, K, spine), guard = toLocal(748, 1296 + 34 * stun, X, Y, 0, K, spine);
  const armL = [lerp(low[0], palm[0], up), lerp(low[1], palm[1], up)].map((v, i) => lerp(v, guard[i], flinch));
  const pose: Pose = {
    ...STAND,
    yaw: 0.02 + 0.08 * Math.sin(f / 21) * (1 - flinch) + 0.32 * flinch,
    spine,
    head: 3 * Math.sin(f / 13) * (1 - flinch) - 6 * flinch + 4 * stun,
    headYaw: lerp(-0.14, 0.1, look) + 0.5 * flinch,
    nod: lerp(11, -9, look) - 4 * spr(f, c.off + 2, 13, 160) * (1 - flinch) + 11 * flinch,
    shoulderUp: 11 * flinch - 5 * stun,
    ikR: [penAt[0], penAt[1], 1], foreR: [0.74, 0.86], handAbsR: 14 + scr * 8, xR: undefined,
    handR: { view: "side", curl: [0.6, 0.62, 0.66, 0.7], tip: [0.55, 0.6, 0.62, 0.66], thumb: 12, thumbCurl: 0.5 },
    ikL: [armL[0], armL[1], 1], foreL: [0.82, 0.9],
    handAbsL: lerp(lerp(-140, -168, up), -160, flinch) + beat, xL: { k: "open", splay: 0.5 + 0.6 * Math.max(up, flinch), curl: 0.34 - 0.16 * Math.max(up, flinch), lag: 8 * Math.sin(f / 5) * (1 - flinch) },
  };
  const talk = f > c.startup && f < c.off ? 0.5 + 0.5 * Math.sin(f * 1.25) : 0;
  const e0 = exprAt(f, [[0, { ...HX.happy, mo: 0.5, gy: 0.75, gx: -0.1 }], [c.up, { ...HX.happy, mo: 1.5, gy: -0.45, gx: 0.12 }, 6], [c.off + 2, { ...HX.worry, gy: -1, gx: 0 }, 4], [c.slam - 1, { ...EX.wince, gx: 0.4 }, 2], [c.slam + 5, { ...EX.startle, gx: 0.85, gy: 0.35 }, 5], [c.need, { ...HX.whatthe, gx: 0.85, gy: 0.3, mo: 2.6, mr: 0.5 }, 9]]);
  const e = { ...speak(e0, talk * 0.55), lid: e0.lid * (hit >= 0 && hit < 10 ? 1 : blinkAt(f, 4, 20)) };
  // the bulb
  const bob = Math.sin(f / 14) * 9, drop = ramp(f, c.dark + 1, c.slam + 1, ease.in);
  const bx = 540 + 10 * Math.sin(f / 19), by = 676 + bob + 120 * drop;
  // the paper: from over the camera's shoulder down onto the desk
  const fall = ramp(f, c.slam - 6, c.slam, ease.in), bounce = hit >= 0 ? Math.sin(hit * 0.72) * Math.exp(-hit / 5) : 0;
  const PW = 566, PH = (PW * 860) / 640, px = 950, py = 1512;
  const figFilter = `brightness(${(0.64 + 0.38 * warm + 0.24 * Math.max(0, flinch)).toFixed(3)}) saturate(${(0.76 + 0.28 * warm + 0.2 * Math.max(0, flinch)).toFixed(3)})`;
  const jump = hit >= 0 ? 34 * Math.abs(Math.sin(hit * 0.42)) * Math.exp(-hit / 6) : 0;
  return (
    <AbsoluteFill style={{ background: L.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake[0]}px, ${shake[1]}px) rotate(${Math.sin(hit * 1.7) * 0.7 * sh}deg) scale(1.03)` }}>
        <svg width={1080} height={1920}>
          <defs>
            <radialGradient id="op-warm"><stop offset="0" stopColor="#ffdf95" stopOpacity={0.8} /><stop offset="1" stopColor="#ff9f2e" stopOpacity={0} /></radialGradient>
            <radialGradient id="op-dust"><stop offset="0" stopColor="#f2dcc0" stopOpacity={0.75} /><stop offset="0.6" stopColor="#c9a888" stopOpacity={0.3} /><stop offset="1" stopColor="#a98468" stopOpacity={0} /></radialGradient>
            <filter id="op-mb" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation={`2 ${14 * (1 - fall) + 2}`} /></filter>
          </defs>
          <NightBack f={f} warm={warm} cam={cam} id="nb" bulbAt={[bx, by]} red={hit >= 0 ? 0.55 + 0.45 * sh : 0} />
          <linearGradient id="op-top" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#050d22" stopOpacity={0.9} /><stop offset="0.72" stopColor="#050d22" stopOpacity={0.62} /><stop offset="1" stopColor="#050d22" stopOpacity={0} /></linearGradient>
          <rect x={-60} y={-60} width={1200} height={740} fill="url(#op-top)" opacity={0.8} />
          <g transform={view(cam)}>
            {drop < 1 && <g transform={`translate(${bx} ${by}) rotate(${3 * Math.sin(f / 16) + 26 * drop})`} opacity={1 - ramp(f, c.slam - 5, c.slam + 1)}><Bulb id="idea" on={on} size={184 + 8 * Math.sin(f / 9) * on} f={f} /></g>}
            {/* a breath of smoke from the dead bulb */}
            {j > 6 && hit < 14 && [0, 1, 2].map((i) => { const k = (j - 6 - i * 3) / 20; return k > 0 && k < 1 ? <circle key={i} cx={bx + 40 * Math.sin(k * 5 + i * 2)} cy={by - 90 - k * 190} r={20 + k * 52} fill="#cfd8ea" opacity={0.3 * Math.sin(k * Math.PI)} /> : null; })}
            <g style={{ filter: figFilter }}><g transform={`translate(${X} ${Y}) scale(${K})`}><Founder id="fo" only="body" pose={pose} e={e} f={f} hideLegs light={hit >= 0 ? 1 : -1} rim={hit >= 0 ? "#ff8a8f" : on > 0.4 ? "#ffe2a0" : "#8fb8ff"} glow={0.1 + 0.34 * on} glowColor={on > 0.3 ? "#ffd98c" : "#8fc0ff"} hairLag={Math.sin(f / 9) * 1.2 - 5 * sh} /></g></g>
            <ellipse cx={X} cy={900} rx={330} ry={330} fill="url(#op-warm)" opacity={on * 0.42} style={{ mixBlendMode: "screen" }} />
            <NightDesk f={f} warm={warm} id="nd" draw={ramp(f, -14, 22, (t) => t)} jump={jump} />
            {/* the slam */}
            {f >= c.slam - 6 && (
              <g>
                {hit >= 0 && <path d={`M ${px - PW / 2 - 40} ${py + 6} L ${px + PW / 2 + 44} ${py + 6} L ${px + PW / 2 + 120} ${py + 84} L ${px - PW / 2 + 10} ${py + 84} Z`} fill="#000" opacity={0.42} />}
                <g transform={`translate(${lerp(px + 160, px, fall)} ${lerp(py - 1500, py, fall)}) rotate(${lerp(-24, 2.4, fall) + bounce * 2.2}) scale(${lerp(1.7, 1, fall)} ${lerp(1.7, 1, fall) * (1 - 0.05 * sh * Math.abs(Math.cos(hit)))}) translate(${-PW / 2} ${-PH})`} style={fall < 1 ? { filter: "url(#op-mb)" } : undefined}><Lalpurja w={PW} id="op-lp" /></g>
              </g>
            )}
            <g style={{ filter: figFilter }}><g transform={`translate(${X} ${Y}) scale(${K})`}><Founder id="fo" only="arms" pose={pose} e={e} f={f} hideLegs light={hit >= 0 ? 1 : -1} heldR={<Pencil />} /></g></g>
            {/* paper dust, torn flecks and the sketches it blows off the desk */}
            {hit >= 0 && hit < 38 && [-1, 1].flatMap((d) => [0, 1, 2, 3].map((i) => { const p = ease.out(Math.min(1, hit / (24 + i * 4))); return <ellipse key={`${d}${i}`} cx={px + d * (170 + p * (170 + i * 74))} cy={py + 4 - p * (22 + i * 30)} rx={60 + p * (120 + i * 14)} ry={24 + p * (54 + i * 14)} fill="url(#op-dust)" opacity={0.85 * (1 - ramp(f, c.slam + 8, c.slam + 38))} />; }))}
            {hit >= 0 && hit < 36 && Array.from({ length: 34 }).map((_, i) => {
              const a = -Math.PI * (0.04 + 0.92 * rand(i * 3.3)), v = 15 + rand(i * 7.1) * 27, x0 = px + (rand(i * 1.9) - 0.5) * PW * 1.05, s = 5 + rand(i * 5.7) * 12;
              return <rect key={i} x={-s / 2} y={-s / 3} width={s} height={s * 0.62} fill={i % 4 === 0 ? "#ff6a72" : "#fff3dc"} opacity={1 - ramp(f, c.slam + 18, c.slam + 36)} transform={`translate(${x0 + Math.cos(a) * v * hit * Math.exp(-hit / 34)} ${py - 8 + Math.sin(a) * v * hit * Math.exp(-hit / 26) + hit * hit * 0.5}) rotate(${i * 40 + hit * (10 + (i % 5) * 7)})`} />;
            })}
            {hit >= 0 && [[330, 3, -9, 24], [1210, 0, 7, 31], [420, 2, -15, 33], [1130, 1, 3, 40]].map(([x0, k, vx, vy], i) => { const y = 1490 - vy * hit * Math.exp(-hit / 40) + 0.62 * hit * hit; return y < 2100 ? <g key={i} transform={`translate(${x0 + vx * hit} ${y}) rotate(${(i % 2 ? 1 : -1) * (hit * 6 + 10 * Math.sin(hit / 4))}) scale(${0.72} ${0.72 * Math.max(0.25, Math.abs(Math.cos(hit / 7 + i)))})`}><Sheet kind={k} /></g> : null; })}
          </g>
          <radialGradient id="op-vg" cx={0.5} cy={0.52} r={0.75}><stop offset="0.55" stopColor="#040a1c" stopOpacity={0} /><stop offset="1" stopColor="#040a1c" stopOpacity={0.82} /></radialGradient>
          <rect x={-60} y={-60} width={1200} height={2040} fill="url(#op-vg)" />
        </svg>
      </AbsoluteFill>
      <Zap at={c.slam} color="#ffd9d0" max={0.3} dur={4} />
      {/* type */}
      <Kinetic words={[{ t: "नेपालमा", at: 1, c: L.cyanHi }]} size={78} out={c.slam - 7} style={{ top: 140 }} />
      <Kinetic words={[{ t: "STARTUP", at: c.startup }, { t: "खोल्न", at: c.kholna }]} size={136} out={c.slam - 7} style={{ top: 238 }} />
      <Kinetic words={[{ t: "IDEA", at: c.idea, c: f >= c.dark ? "#8b98b6" : L.yellow }, { t: "चाहिँदैन?", at: c.off }]} size={152} out={c.slam - 7} style={{ top: 384 }} />
      <BigNeed at={c.slam} jagga={c.jagga} need={c.need} />
      <LensCrack k={hit} x={770} y={960} />
    </AbsoluteFill>
  );
};

// "बुबाको जग्गा चाहिन्छ!": the red slab lands with the paper, the words on their own frames.
const BigNeed: React.FC<{ at: number; jagga: number; need: number }> = ({ at: a, jagga, need }) => {
  const f = useCurrentFrame();
  if (f < a - 1) return null;
  const s = spr(f, a - 1, 15, 260), k = f - a, w = (t: number) => spr(f, t, 13, 240);
  const word = (t: string, on: number, size: number, color = "#fff"): React.ReactNode => <span style={{ display: "inline-block", fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.1, color, opacity: Math.min(1, Math.max(0, f - on + 1) / 2), transform: `scale(${1.5 - 0.5 * w(on - 1)})`, textShadow: "0 10px 30px rgba(0,0,0,.45)" }}>{t}</span>;
  return (
    <>
      <div style={{ position: "absolute", left: 34, right: 34, top: 252, height: 244, transform: `rotate(-2.2deg) scale(${interpolate(s, [0, 1], [1.35, 1])}) translate(${Math.sin(k * 2.2) * 8 * Math.exp(-k / 4)}px, 0)`, transformOrigin: "50% 60%", background: "linear-gradient(135deg,#ff3a49,#d3142a 55%,#a30a1f)", borderRadius: 22, boxShadow: "0 40px 90px -20px rgba(0,0,0,.8), inset 0 2px 0 rgba(255,255,255,.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: 44, paddingTop: 14, boxSizing: "border-box" }}>
        {word("बुबाको", a, 212)}{word("जग्गा", jagga, 212, "#FFE27A")}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center" }}>{word("चाहिन्छ!", need, 134)}</div>
    </>
  );
};
