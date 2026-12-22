import React from "react";
import { interpolate } from "remotion";
import { F, clamp, rand } from "../traffic-jam/theme";
import { KtmView, mixC } from "../traffic-jam/CharKtm";
import { Head, HX, type Expr } from "./HeroFace";
import { L } from "./kit";

// Sets for the opening film: the flat (home office), the balcony, the stairwell and the rooftop, plus
// the props he uses. World units are screen pixels at zoom 1. Everything keeps moving a little.

export type Cam = { x: number; y: number; z: number };
export const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z * Math.pow(b.z / a.z, t) });
// Camera transform for a layer at depth d (1 = the actor's plane, <1 farther, >1 nearer).
export const view = (c: Cam, d = 1) => {
  const z = 1 + (c.z - 1) * (d < 1 ? 0.35 + 0.65 * d : d);
  return `translate(540 960) scale(${z.toFixed(4)}) translate(${(-540 - (c.x - 540) * d).toFixed(2)} ${(-960 - (c.y - 960) * d).toFixed(2)})`;
};

// ---------- phone ----------
// Phone seen from the back, in hand space (wrist at 0,0; fingers +y). The hand is drawn over it.
export const PhoneBack: React.FC<{ glow?: number; id: string }> = ({ glow = 0.7, id }) => (
  <g transform="translate(1 66)">
    <defs>
      <linearGradient id={`${id}-pb`} x1={0} x2={1} y1={0} y2={1}>
        <stop offset="0" stopColor="#3a4358" />
        <stop offset="0.5" stopColor="#232a3b" />
        <stop offset="1" stopColor="#12172a" />
      </linearGradient>
    </defs>
    {glow > 0 && <rect x={-31} y={-57} width={62} height={114} rx={16} fill="#8fc0ff" opacity={0.2 * glow} />}
    <rect x={-24} y={-49} width={48} height={98} rx={9} fill={`url(#${id}-pb)`} stroke="#77839e" strokeWidth={1.4} />
    {/* the phone is held upside in hand space: its top is at +y */}
    <rect x={2} y={24} width={18} height={20} rx={5.5} fill="#0e1322" stroke="#56617c" strokeWidth={0.8} />
    <circle cx={7.5} cy={30} r={3} fill="#05070d" stroke="#7a87a6" strokeWidth={0.7} />
    <circle cx={14.5} cy={30} r={3} fill="#05070d" stroke="#7a87a6" strokeWidth={0.7} />
    <circle cx={11} cy={38} r={3} fill="#05070d" stroke="#7a87a6" strokeWidth={0.7} />
  </g>
);

// ---------- router ----------
export const Router: React.FC<{ f: number; on: number; id: string }> = ({ f, on, id }) => (
  <g>
    <ellipse cx={0} cy={2} rx={108} ry={9} fill="#000" opacity={0.28} />
    {[-78, 78].map((x, i) => (
      <g key={x} transform={`rotate(${i ? 7 : -7} ${x} -36)`}>
        <rect x={x - 5} y={-152} width={10} height={122} rx={5} fill="#1b202c" />
        <rect x={x - 3} y={-148} width={2.4} height={100} rx={1} fill="#fff" opacity={0.16} />
      </g>
    ))}
    <defs>
      <linearGradient id={`${id}-rb`} x1={0} x2={0} y1={0} y2={1}>
        <stop offset="0" stopColor="#fafbfd" />
        <stop offset="1" stopColor="#c3cad7" />
      </linearGradient>
    </defs>
    <path d="M -100 -44 C -100 -54 -92 -58 -84 -58 L 84 -58 C 92 -58 100 -54 100 -44 L 106 -8 C 106 -2 100 0 94 0 L -94 0 C -100 0 -106 -2 -106 -8 Z" fill={`url(#${id}-rb)`} />
    <path d="M -96 -34 L 96 -34 L 100 -12 L -100 -12 Z" fill="#1a2030" />
    {[0, 1, 2, 3, 4].map((i) => {
      const blink = i === 0 ? 1 : 0.35 + 0.65 * (rand(Math.floor(f / 3) * 7 + i * 13) > 0.35 ? 1 : 0);
      const c = i === 0 ? L.green : i === 3 ? "#ffb03a" : L.green;
      return (
        <g key={i} transform={`translate(${-64 + i * 32} -23)`}>
          <circle r={12} fill={c} opacity={0.34 * on * blink} />
          <circle r={5.4} fill={on > 0.5 ? c : "#3a4152"} opacity={on > 0.5 ? 0.35 + 0.65 * blink : 1} />
        </g>
      );
    })}
  </g>
);

// ---------- pendant lamp ----------
const Pendant: React.FC<{ on: number; sway: number; ember?: number }> = ({ on, sway, ember = on }) => (
  <g transform={`rotate(${sway})`}>
    <path d="M 0 -500 L 0 0" stroke="#231d1a" strokeWidth={5} />
    <path d="M -14 0 L 14 0 L 20 18 L -20 18 Z" fill="#2c2522" />
    <path d="M -20 18 C -70 30 -104 66 -112 112 L 112 112 C 104 66 70 30 20 18 Z" fill={mixC("#3c3431", "#d98d4a", on)} />
    <path d="M -20 18 C -56 34 -84 66 -92 112 L -112 112 C -104 66 -70 30 -20 18 Z" fill="#fff" opacity={0.14} />
    <ellipse cx={0} cy={112} rx={112} ry={15} fill={mixC("#1d1a1c", "#fff1c9", on)} />
    {/* the bulb: white-hot when lit, an orange thread that dies slowly after the cut */}
    <circle cx={0} cy={126} r={74} fill="#fff3cf" opacity={0.55 * on} />
    <ellipse cx={0} cy={124} rx={31} ry={30} fill={mixC("#6e6a66", "#ffffff", on)} stroke={mixC("#8d8a86", "#fff7dd", on)} strokeWidth={2} />
    <path d="M -10 122 l 5 -12 l 5 12 l 5 -12 l 5 12" fill="none" stroke="#ff8a2a" strokeWidth={4} strokeLinecap="round" opacity={(1 - on) * ember} />
    <circle cx={0} cy={118} r={26} fill="#ff8a2a" opacity={0.45 * (1 - on) * ember} />
  </g>
);

const Plant: React.FC<{ f: number; s?: number; seed?: number }> = ({ f, s = 1, seed = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -34 0 L -42 -58 L 42 -58 L 34 0 Z" fill="#b5653f" />
    <path d="M -42 -58 L -34 0 L -20 0 L -26 -58 Z" fill="#8f4b2c" opacity={0.6} />
    <rect x={-46} y={-68} width={92} height={13} rx={4} fill="#c8774f" />
    {Array.from({ length: 11 }).map((_, i) => {
      const a = -72 + i * 14.4 + Math.sin(f / 26 + i * 1.3 + seed) * 2.4;
      const len = 96 + rand(i * 3.1 + seed) * 62;
      const r = (a * Math.PI) / 180;
      const tx = Math.sin(r) * len, ty = -66 - Math.cos(r) * len;
      const mx = Math.sin(r * 0.55) * len * 0.55, my = -66 - Math.cos(r * 0.55) * len * 0.6;
      return (
        <g key={i}>
          <path d={`M -3 -64 Q ${mx - 13} ${my} ${tx} ${ty} Q ${mx + 13} ${my + 6} 3 -64 Z`} fill={i % 3 === 0 ? "#3e7a46" : i % 3 === 1 ? "#4f9152" : "#2f6238"} />
          <path d={`M 0 -64 Q ${mx} ${my + 2} ${tx} ${ty}`} fill="none" stroke="#a8d49a" strokeWidth={1.2} opacity={0.35} />
        </g>
      );
    })}
  </g>
);

// ---------- home office, seen from the laptop's side ----------
// on: mains power 0…1. Children (the actor) stand between the back wall and the desk.
export const HomeOffice: React.FC<{ f: number; on: number; cam: Cam; id: string; children?: React.ReactNode; lap?: number; simple?: boolean; ember?: number }> = ({ f, on, cam, id, children, lap = 1, simple = false, ember }) => {
  const g = (n: string) => `${id}-${n}`;
  const lampSway = Math.sin(f / 40) * 0.7;
  const books: [number, number, string][] = [[26, 128, "#b2443a"], [22, 146, "#2f6f8f"], [34, 120, "#d8a441"], [20, 138, "#445a86"], [28, 150, "#3b7a58"], [24, 116, "#e6dcc6"], [30, 134, "#8c4a35"], [20, 124, "#56607a"]];
  return (
    <g>
      <defs>
        <linearGradient id={g("wall")} x1={0} x2={0.25} y1={0} y2={1}>
          <stop offset="0" stopColor="#b88f6a" />
          <stop offset="0.55" stopColor="#d9b78e" />
          <stop offset="1" stopColor="#a97f5c" />
        </linearGradient>
        <linearGradient id={g("desk")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#a8714a" />
          <stop offset="0.18" stopColor="#8d5a39" />
          <stop offset="1" stopColor="#4a2d1e" />
        </linearGradient>
        <radialGradient id={g("lampg")}>
          <stop offset="0" stopColor="#ffe9b4" stopOpacity={0.95} />
          <stop offset="0.35" stopColor="#ffcf84" stopOpacity={0.42} />
          <stop offset="1" stopColor="#ffb35a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={g("cone")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#ffe6a8" stopOpacity={0.55} />
          <stop offset="0.5" stopColor="#ffd58c" stopOpacity={0.2} />
          <stop offset="1" stopColor="#ffd58c" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={g("scr")}>
          <stop offset="0" stopColor="#9cc8ff" stopOpacity={0.75} />
          <stop offset="0.5" stopColor="#5d95e6" stopOpacity={0.24} />
          <stop offset="1" stopColor="#3d6fc8" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={g("curt")} x1={0} x2={1}>
          {[0, 0.14, 0.3, 0.46, 0.62, 0.8, 1].map((o, i) => (
            <stop key={i} offset={o} stopColor={i % 2 ? "#e4d8c2" : "#a8967c"} />
          ))}
        </linearGradient>
        <linearGradient id={g("lid")} x1={0} x2={1} y1={0} y2={1}>
          <stop offset="0" stopColor="#d5dbe6" />
          <stop offset="0.5" stopColor="#a5adbd" />
          <stop offset="1" stopColor="#737c90" />
        </linearGradient>
        <clipPath id={g("win")}><rect x={70} y={330} width={470} height={640} rx={6} /></clipPath>
        <filter id={g("soft")} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={1.8} /></filter>
      </defs>
      {/* back wall + set dressing (slightly behind the actor) */}
      <g transform={view(cam, 0.82)}>
        <rect x={-500} y={-500} width={2100} height={2900} fill={`url(#${g("wall")})`} />
        {/* subtle wall panelling */}
        {[-200, 20, 600, 830, 1070, 1300].map((x) => <path key={x} d={`M ${x} -500 V 2000`} stroke="#8d6847" strokeWidth={2} opacity={0.2} />)}
        {/* window with the valley at dusk */}
        <g clipPath={`url(#${g("win")})`}>
          <g transform={`translate(${-250 - (cam.x - 540) * 0.18} 185) scale(0.98)`} filter={`url(#${g("soft")})`}>
            <KtmView dawn={0.46} f={f} id={g("ktm")} lights={0.03 + 0.97 * on} />
          </g>
          <path d="M 70 330 L 250 330 L 130 970 L 70 970 Z" fill="#fff" opacity={0.05} />
        </g>
        <g fill="none" stroke="#f0e7d6" strokeWidth={16}>
          <rect x={64} y={324} width={482} height={652} rx={8} />
          <path d="M 305 324 V 976 M 64 520 H 546" strokeWidth={10} />
        </g>
        <rect x={40} y={972} width={530} height={24} rx={4} fill="#f3ebdb" />
        <rect x={40} y={992} width={530} height={8} fill="#a68c6c" opacity={0.6} />
        {/* curtains */}
        <path d="M -30 280 H 640" stroke="#4a3527" strokeWidth={12} strokeLinecap="round" />
        <path d={`M -20 286 C ${40 + Math.sin(f / 30) * 6} 500 ${30 + Math.sin(f / 26) * 9} 820 ${6 + Math.sin(f / 22) * 8} 1090 L -120 1090 L -120 286 Z`} fill={`url(#${g("curt")})`} />
        <path d={`M 590 286 C ${540 - Math.sin(f / 30) * 6} 500 ${546 + Math.sin(f / 27) * 9} 820 ${566 + Math.sin(f / 24) * 8} 1090 L 668 1090 L 668 286 Z`} fill={`url(#${g("curt")})`} />
        {/* plant on the sill */}
        <g transform="translate(150 972)"><Plant f={f} s={0.62} seed={2} /></g>
        {!simple && (
          <g>
            {/* wall calendar */}
            <g transform="translate(720 360)">
              <rect x={6} y={8} width={170} height={222} rx={5} fill="#000" opacity={0.2} />
              <rect width={170} height={222} rx={5} fill="#fbf7ee" />
              <rect width={170} height={86} rx={5} fill="#7fa8cf" />
              <path d="M 0 78 L 34 40 L 58 60 L 92 26 L 126 62 L 150 44 L 170 66 V 86 H 0 Z" fill="#f4f8ff" />
              <path d="M 0 86 V 74 C 40 60 90 76 170 68 V 86 Z" fill="#3f6b4e" />
              {Array.from({ length: 28 }).map((_, i) => <rect key={i} x={13 + (i % 7) * 21} y={106 + Math.floor(i / 7) * 27} width={14} height={14} rx={2} fill={i % 7 === 6 ? "#d8382f" : "#8d94a6"} opacity={0.55} />)}
            </g>
          </g>
        )}
        {/* shelf with books and the router */}
        <g transform="translate(652 1010)">
          <rect x={-6} y={0} width={620} height={24} rx={3} fill="#6e4a30" />
          <rect x={-6} y={20} width={620} height={10} fill="#3d2718" opacity={0.6} />
          <path d="M 40 26 L 40 90 L 90 26 Z M 330 26 L 330 90 L 380 26 Z" fill="#4b3120" />
          <g transform="translate(150 0)"><Router f={f} on={on} id={g("rt")} /></g>
          {books.map(([w, h, c], i) => {
            const x = 288 + books.slice(0, i).reduce((s, b) => s + b[0] + 2, 0);
            return (
              <g key={i} transform={`translate(${x} 0) rotate(${i === 5 ? -7 : 0})`}>
                <rect x={0} y={-h} width={w} height={h} rx={2} fill={c} />
                <rect x={4} y={-h + 14} width={w - 8} height={4} fill="#fff" opacity={0.4} />
              </g>
            );
          })}
        </g>
        <g transform="translate(846 250)"><Pendant on={on} sway={lampSway} ember={ember} /></g>
        {/* the cone of light that tells you the mains is there */}
        <path d="M 740 366 L 952 366 L 1330 1240 L 330 1240 Z" fill={`url(#${g("cone")})`} opacity={on} style={{ mixBlendMode: "screen" }} />
        <ellipse cx={846} cy={420} rx={620} ry={620} fill={`url(#${g("lampg")})`} opacity={on * 0.85} style={{ mixBlendMode: "screen" }} />
      </g>
      {/* the mains goes: a cool dim over the room (never full black) */}
      {(["#0a1734", "#071533"] as const).map((c, i) => (
        <path key={c} transform={view(cam, 0.82)} d="M -900 -900 H 2100 V 3100 H -900 Z M 74 334 V 966 H 536 V 334 Z" fillRule="evenodd" fill={c} opacity={(1 - on) * (i ? 0.4 : 0.74)} style={i ? undefined : { mixBlendMode: "multiply" }} />
      ))}
      <path transform={view(cam, 0.82)} d="M 74 334 V 966 H 536 V 334 Z" fill="#071533" opacity={(1 - on) * 0.22} />
      {/* actor */}
      <g transform={view(cam, 1)}>
        <g>{children}</g>
        {/* laptop light on him after the cut */}
        <ellipse cx={500} cy={1270} rx={560} ry={470} fill={`url(#${g("scr")})`} opacity={(0.08 + 0.42 * (1 - on)) * lap} style={{ mixBlendMode: "screen" }} />
      </g>
      {/* desk plane, in front of him */}
      <g transform={view(cam, 1.12)} style={{ filter: on < 1 ? `brightness(${(0.4 + 0.6 * on).toFixed(3)}) saturate(${(0.7 + 0.3 * on).toFixed(3)})` : undefined }}>
        <path d="M -300 1452 L 1380 1452 L 1500 2300 L -420 2300 Z" fill={`url(#${g("desk")})`} />
        <path d="M -300 1452 L 1380 1452" stroke="#d39a6b" strokeWidth={5} opacity={0.8} />
        {[1500, 1570, 1660, 1780].map((y, i) => <path key={y} d={`M -300 ${y} C 200 ${y - 10 + i * 5} 800 ${y + 14} 1400 ${y - 4}`} stroke="#3a2214" strokeWidth={2} fill="none" opacity={0.35} />)}
        {/* notebook + pen */}
        <g transform="translate(150 1560) rotate(-9)">
          <rect x={-128} y={-62} width={250} height={150} rx={8} fill="#1d2b4c" />
          <rect x={-120} y={-66} width={236} height={144} rx={5} fill="#fdf9ee" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -100 ${-40 + i * 24} H ${60 + rand(i + 3) * 40}`} stroke="#8fa0c0" strokeWidth={4} opacity={0.6} />)}
          <rect x={-10} y={36} width={150} height={9} rx={4} fill={L.red} transform="rotate(-20 60 40)" />
        </g>
        {/* tea glass */}
        <g transform="translate(880 1560)">
          <ellipse cx={0} cy={4} rx={74} ry={14} fill="#000" opacity={0.3} />
          <ellipse cx={0} cy={0} rx={70} ry={14} fill="#e7e2d6" />
          <path d="M -36 -96 L -28 -4 C -12 4 12 4 28 -4 L 36 -96 Z" fill="#e8f1ff" opacity={0.35} />
          <path d="M -33 -72 L -27 -6 C -12 2 12 2 27 -6 L 33 -72 Z" fill="#b4692f" opacity={0.92} />
          <ellipse cx={0} cy={-72} rx={33} ry={7} fill="#d08a4c" />
          <path d="M -29 -92 L -23 -10" stroke="#fff" strokeWidth={4} opacity={0.5} />
          {[0, 1, 2].map((k) => {
            const ph = ((f + k * 14) % 42) / 42;
            return <path key={k} d={`M ${-14 + k * 14} ${-92 - ph * 90} c ${-12 + Math.sin(ph * 6 + k) * 9} -18 14 -30 2 -52`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.3 * Math.sin(ph * Math.PI)} />;
          })}
        </g>
        {/* laptop from behind */}
        <g transform="translate(500 1512)">
          <ellipse cx={0} cy={10} rx={330} ry={26} fill="#000" opacity={0.35} />
          <path d="M -300 -6 L 300 -6 L 318 16 L -318 16 Z" fill="#7d8698" />
          <path d="M -278 -268 C -278 -282 -270 -288 -258 -288 L 258 -288 C 270 -288 278 -282 278 -268 L 292 -8 L -292 -8 Z" fill={`url(#${g("lid")})`} />
          <path d="M -278 -268 C -278 -282 -270 -288 -258 -288 L 258 -288 C 270 -288 278 -282 278 -268" fill="none" stroke="#e8f2ff" strokeWidth={4} opacity={0.9} />
          <circle cx={0} cy={-148} r={24} fill="#eef3fb" opacity={0.75} />
          <rect x={-236} y={-86} width={92} height={48} rx={8} fill={L.yellow} transform="rotate(-6 -190 -62)" />
          <text x={-190} y={-54} fontFamily={F.en} fontWeight={800} fontSize={26} textAnchor="middle" fill="#0b1a35" transform="rotate(-6 -190 -62)">WFH</text>
        </g>
      </g>
    </g>
  );
};

// ---------- meeting participants ----------
type Who = { name: string; kind: "boss" | "pooja" | "topi"; e: Expr; seed: number; bg: [string, string]; shirt: string };
export const PEOPLE: Who[] = [
  { name: "Boss", kind: "boss", e: HX.lean, seed: 3, bg: ["#394b6b", "#22304b"], shirt: "#20293d" },
  { name: "Pooja", kind: "pooja", e: HX.talk, seed: 5, bg: ["#7b5b73", "#46324a"], shirt: "#c8506a" },
  { name: "Client", kind: "topi", e: HX.puzzled, seed: 8, bg: ["#4c6b5c", "#27402f"], shirt: "#e6e0d0" },
];
export const Participant: React.FC<{ p: Who; f: number; id: string }> = ({ p, f, id }) => {
  const nod = Math.sin(f / 9 + p.seed) * 3;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-bg`} x1={0} x2={0.4} y1={0} y2={1}><stop offset="0" stopColor={p.bg[0]} /><stop offset="1" stopColor={p.bg[1]} /></linearGradient>
        <pattern id={`${id}-dh`} width={13} height={12} patternUnits="userSpaceOnUse">
          <rect width={13} height={12} fill="#a12a2d" />
          <path d="M 0 6 L 3 2 L 6 6 L 3 10 Z" fill="#141014" /><path d="M 7 6 L 10 2 L 13 6 L 10 10 Z" fill="#efe4cf" />
        </pattern>
      </defs>
      <rect x={-160} y={-160} width={320} height={320} fill={`url(#${id}-bg)`} />
      <rect x={-150} y={-130} width={86} height={120} rx={4} fill="#fff" opacity={0.08} />
      <g transform={`translate(0 ${96 + nod * 0.6}) rotate(${Math.sin(f / 14 + p.seed) * 2})`}>
        {p.kind === "pooja" && <path d="M -62 -62 C -84 20 -78 90 -56 120 L 56 120 C 78 90 84 20 62 -62 C 54 -140 -54 -140 -62 -62 Z" transform="translate(0 -40)" fill="#1a1519" />}
        <path d="M -132 130 C -128 58 -84 36 -40 26 L 40 26 C 84 36 128 58 132 130 Z" fill={p.shirt} />
        {p.kind === "boss" && <path d="M -26 24 L 0 64 L 26 24 L 14 18 L -14 18 Z M -7 62 L 7 62 L 12 128 L -12 128 Z" fill="#f3f5f9" />}
        {p.kind === "boss" && <path d="M -7 48 L 7 48 L 13 128 L -13 128 Z" fill="#a3303a" />}
        {p.kind === "topi" && <path d="M -44 28 L 0 72 L 44 28 L 60 130 L -60 130 Z" fill="#23262f" opacity={0.9} />}
        <g transform="scale(1.42)">
          <Head id={`${id}-h`} e={{ ...p.e, mo: p.seed === 5 ? 1.5 + 2.5 * Math.abs(Math.sin(f / 4)) : 0 }} yaw={Math.sin(f / 30 + p.seed) * 0.2} f={f} light={-1} rimAmt={0.3} stubble={p.kind === "pooja" ? 0 : p.kind === "topi" ? 0.8 : 0.5} />
          {p.kind === "pooja" && <path d="M -38 -66 C -40 -108 -16 -122 4 -122 C 28 -122 42 -104 39 -62 C 34 -80 22 -92 8 -96 C -6 -88 -28 -86 -38 -66 Z" fill="#1a1519" />}
          {p.kind === "boss" && <g fill="none" stroke="#0e1322" strokeWidth={2.6}><rect x={-28} y={-58} width={24} height={18} rx={5} /><rect x={4} y={-58} width={24} height={18} rx={5} /><path d="M -4 -50 H 4" /></g>}
          {p.kind === "topi" && <path d="M -37 -78 C -36 -96 -34 -116 -30 -126 L 26 -134 C 33 -116 37 -98 37 -78 C 16 -86 -16 -86 -37 -78 Z" fill={`url(#${id}-dh)`} />}
        </g>
      </g>
    </g>
  );
};

// ---------- telecom tower: tapering lattice mast with sector antennas ----------
export const Tower: React.FC<{ f: number; h: number; id: string; lamp?: boolean; on?: number }> = ({ f, h, id, lamp = true, on = 1 }) => {
  const n = 13;
  const wAt = (t: number) => 0.115 * h * (1 - t) ** 1.25 + 0.021 * h; // half-width at height t
  const rows = Array.from({ length: n + 1 }, (_, i) => 1 - (1 - i / n) ** 1.12);
  const blink = f % 36 < 14 ? 1 : 0.25;
  const sw = h / 700;
  const col = "#aab4c8", colD = "#6d7891";
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-m`} x1={0} x2={1}><stop offset="0" stopColor="#5d6780" /><stop offset="0.55" stopColor="#c6cedd" /><stop offset="1" stopColor="#8992a8" /></linearGradient>
        <radialGradient id={`${id}-l`}><stop offset="0" stopColor="#ff5a4d" stopOpacity={0.95} /><stop offset="1" stopColor="#ff3030" stopOpacity={0} /></radialGradient>
      </defs>
      {rows.slice(0, -1).map((t, i) => {
        const t2 = rows[i + 1];
        const a = wAt(t), b = wAt(t2), y = -h * t, y2 = -h * t2;
        return (
          <g key={i} strokeLinecap="round">
            <path d={`M ${-a * 0.55} ${y} L ${b * 0.62} ${y2} M ${a * 0.62} ${y} L ${-b * 0.55} ${y2}`} stroke={colD} strokeWidth={2.4 * sw} opacity={0.75} />
            <path d={`M ${-a} ${y} L ${b} ${y2} M ${a} ${y} L ${-b} ${y2}`} stroke={col} strokeWidth={3 * sw} />
            <path d={`M ${-b} ${y2} L ${b} ${y2}`} stroke={col} strokeWidth={3 * sw} />
          </g>
        );
      })}
      <path d={`M ${-wAt(0)} 0 ${rows.map((t) => `L ${-wAt(t)} ${-h * t}`).join(" ")} M ${wAt(0)} 0 ${rows.map((t) => `L ${wAt(t)} ${-h * t}`).join(" ")}`} fill="none" stroke={`url(#${id}-m)`} strokeWidth={7.5 * sw} strokeLinejoin="round" />
      {/* ladder */}
      <path d={`M ${-7 * sw} 0 V ${-h * 0.95} M ${7 * sw} 0 V ${-h * 0.95}`} stroke="#d5dbe8" strokeWidth={1.8 * sw} opacity={0.8} />
      {Array.from({ length: 44 }).map((_, i) => <path key={i} d={`M ${-7 * sw} ${(-h * 0.95 * i) / 44} h ${14 * sw}`} stroke="#d5dbe8" strokeWidth={1.5 * sw} opacity={0.7} />)}
      {/* platforms with sector panels */}
      {[0.74, 0.9].map((t, k) => {
        const y = -h * t, w = wAt(t) + (k ? 34 : 46) * sw;
        return (
          <g key={t}>
            <path d={`M ${-w} ${y} H ${w} L ${w * 0.85} ${y + 9 * sw} H ${-w * 0.85} Z`} fill="#7c879f" />
            {[-1, -0.45, 0.45, 1].map((x, j) => (
              <g key={x} transform={`translate(${x * w} ${y})`}>
                <rect x={-7 * sw} y={-66 * sw} width={14 * sw} height={70 * sw} rx={5 * sw} fill={j % 2 ? "#eef1f7" : "#c9d1df"} />
                <rect x={-4 * sw} y={-62 * sw} width={3 * sw} height={60 * sw} fill="#fff" opacity={0.6} />
              </g>
            ))}
          </g>
        );
      })}
      <g transform={`translate(${wAt(0.58) + 12 * sw} ${-h * 0.58})`}><circle r={24 * sw} fill="#dfe5ef" /><circle r={24 * sw} fill="none" stroke="#8a94aa" strokeWidth={3 * sw} /><circle r={5 * sw} fill="#8a94aa" /></g>
      <g transform={`translate(${-wAt(0.5) - 10 * sw} ${-h * 0.5})`}><circle r={18 * sw} fill="#cfd6e3" /><circle r={18 * sw} fill="none" stroke="#8a94aa" strokeWidth={3 * sw} /></g>
      <path d={`M 0 ${-h} V ${-h * 1.07}`} stroke={col} strokeWidth={4 * sw} />
      {lamp && <circle cx={0} cy={-h * 1.075} r={46 * sw} fill={`url(#${id}-l)`} opacity={blink * on} />}
      <circle cx={0} cy={-h * 1.075} r={6.5 * sw} fill={lamp && on > 0.5 ? "#ff6a5c" : "#5a3036"} />
    </g>
  );
};

// signal arcs leaving the tower
export const Waves: React.FC<{ f: number; r: number; color: string; n?: number; o?: number }> = ({ f, r, color, n = 3, o = 1 }) => (
  <g fill="none" stroke={color} strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const p = ((f / 34 + i / n) % 1 + 1) % 1;
      const R = 20 + p * r;
      return (
        <g key={i} opacity={o * Math.sin(p * Math.PI)} strokeWidth={6 - p * 3}>
          <path d={`M ${R * 0.77} ${-R * 0.64} A ${R} ${R} 0 0 1 ${R * 0.77} ${R * 0.64}`} />
          <path d={`M ${-R * 0.77} ${-R * 0.64} A ${R} ${R} 0 0 0 ${-R * 0.77} ${R * 0.64}`} />
        </g>
      );
    })}
  </g>
);

// ---------- rooftop / balcony shared pieces ----------
const COLS = ["#a2543a", "#e2d2b6", "#7c3b28", "#c47552", "#d8c3a0", "#8c4a35", "#b9c2c9"];
// a block of near houses: brick / plaster faces, slab edges, windows, tanks, rebar, cables
export const Houses: React.FC<{ f: number; seed: number; y: number; n: number; w: number; h: [number, number]; lights: number; x0?: number; tint?: string; k?: number }> = ({ f, seed, y, n, w, h, lights, x0 = -300, tint = "#22345a", k = 0.42 }) => {
  let x = x0;
  const T = (c: string) => mixC(c, tint, k);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const bw = w * (0.75 + rand(seed + i * 3.3) * 0.6);
        const bh = h[0] + rand(seed + i * 7.1) * (h[1] - h[0]);
        const c = COLS[Math.floor(rand(seed + i * 5.7) * COLS.length)];
        const X = x;
        x += bw - 4;
        const cols = Math.max(2, Math.round(bw / 62)), rows = Math.max(2, Math.round(bh / 92));
        const top = y - bh;
        return (
          <g key={i}>
            <rect x={X} y={top} width={bw} height={bh + 40} fill={T(c)} />
            <rect x={X + bw * 0.78} y={top} width={bw * 0.22} height={bh + 40} fill="#0a1430" opacity={0.28} />
            <rect x={X - 7} y={top - 10} width={bw + 14} height={13} fill={T("#cfc4ae")} />
            {Array.from({ length: rows }).map((__, r) => (
              <g key={r}>
                {r > 0 && <rect x={X - 3} y={top + (bh / rows) * r - 4} width={bw + 6} height={6} fill={T("#bdb199")} opacity={0.8} />}
                {Array.from({ length: cols }).map((___, j) => {
                  const on = rand(seed * 3 + i * 31 + r * 7 + j * 3) > 0.42;
                  const wx = X + (bw / cols) * (j + 0.5) - 13, wy = top + (bh / rows) * (r + 0.28);
                  return (
                    <g key={j}>
                      <rect x={wx - 3} y={wy - 3} width={32} height={46} fill={T("#e9dfca")} opacity={0.65} />
                      <rect x={wx} y={wy} width={26} height={40} fill="#131d38" />
                      {on && lights > 0 && <rect x={wx} y={wy} width={26} height={40} fill="#ffcf7e" opacity={Math.max(0, Math.min(1, lights * 1.4 - rand(i * 9 + r * 5 + j) * 0.4))} />}
                      <path d={`M ${wx + 13} ${wy} v 40 M ${wx} ${wy + 16} h 26`} stroke={T("#5a3a28")} strokeWidth={2.4} />
                    </g>
                  );
                })}
              </g>
            ))}
            {rand(seed + i * 9.9) > 0.3 && (
              <g transform={`translate(${X + bw * (0.18 + rand(i + seed) * 0.4)} ${top - 10})`}>
                <path d="M 2 0 V -16 M 44 0 V -16" stroke={T("#5a5f6b")} strokeWidth={4} />
                <rect x={-2} y={-64} width={50} height={50} rx={9} fill={rand(seed + i) > 0.4 ? "#15171f" : T("#2f64b8")} />
                <path d="M -2 -48 h 50 M -2 -34 h 50" stroke="#fff" strokeWidth={2} opacity={0.12} />
                <rect x={8} y={-72} width={30} height={9} rx={4} fill="#1f222c" />
              </g>
            )}
            {rand(seed + i * 4.1) > 0.45 && [0.12, 0.88].map((p) => <path key={p} d={`M ${X + bw * p} ${top - 8} v -34 m 6 34 v -28 m 6 28 v -36`} stroke={T("#5b3b30")} strokeWidth={2.6} />)}
          </g>
        );
      })}
      {void f}
    </g>
  );
};

export const Bird: React.FC<{ f: number; x: number; y: number; s: number }> = ({ f, x, y, s }) => {
  const w = Math.sin(f / 2.6) * 7;
  return <path d={`M ${x - 14 * s} ${y - w * s} Q ${x - 5 * s} ${y - 3 * s} ${x} ${y} Q ${x + 5 * s} ${y - 3 * s} ${x + 14 * s} ${y - w * s}`} fill="none" stroke="#1b2340" strokeWidth={3 * s} strokeLinecap="round" opacity={0.75} />;
};

// washing line with wind
export const Washing: React.FC<{ f: number; x0: number; x1: number; y: number; wind?: number }> = ({ f, x0, x1, y, wind = 1 }) => {
  const items = ["#d8524a", "#f1e6cf", "#3f83c0", "#e8b13c", "#5b9a6a", "#e9edf5"];
  return (
    <g>
      <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 44} ${x1} ${y}`} fill="none" stroke="#20283d" strokeWidth={4} />
      {items.map((c, i) => {
        const t = (i + 0.6) / items.length, x = x0 + (x1 - x0) * t, yy = y + 88 * t * (1 - t);
        const a = Math.sin(f / 7 + i * 1.1) * 13 * wind + 8 * wind;
        return (
          <g key={i} transform={`translate(${x} ${yy})`}>
            <path d={i % 2 ? `M -34 0 H 34 L ${34 + a} 96 Q ${a} ${106} ${-34 + a} 96 Z` : `M -42 4 L -22 0 H 22 L 42 4 L 48 34 L 28 34 L ${26 + a} 104 H ${-26 + a} L -28 34 L -48 34 Z`} fill={c} />
            <path d={`M ${a * 0.4} 20 L ${a} 90`} stroke="#000" strokeWidth={3} opacity={0.12} />
            <rect x={-20} y={-7} width={5} height={13} fill="#e7d5a8" /><rect x={16} y={-7} width={5} height={13} fill="#e7d5a8" />
          </g>
        );
      })}
    </g>
  );
};

export const Dusk: React.FC<{ f: number; id: string; cam: Cam; dawn?: number; lights?: number; dx?: number; dy?: number; s?: number }> = ({ f, id, cam, dawn = 0.62, lights = 0.3, dx = -330, dy = 80, s = 1.35 }) => (
  <g>
    <rect width={1080} height={1920} fill={mixC("#0f1c3a", "#3b5d93", dawn)} />
    <g transform={view(cam, 0.16)}>
      <g transform={`translate(${dx} ${dy}) scale(${s})`}><KtmView dawn={dawn} f={f} id={`${id}-k`} lights={lights} /></g>
      {/* slow clouds */}
      {[[120, 260, 1.2], [640, 170, 0.9], [980, 330, 1.4]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x + f * 0.55 * k} ${y}) scale(${k})`} fill="#ffe1cf" opacity={0.2}>
          <ellipse cx={0} cy={0} rx={130} ry={17} /><ellipse cx={-40} cy={-13} rx={64} ry={17} /><ellipse cx={42} cy={-9} rx={76} ry={15} />
        </g>
      ))}
    </g>
  </g>
);

export { interpolate, clamp };
