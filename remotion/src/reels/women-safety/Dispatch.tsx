import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { ikSide, Limb3, PROP, Prop, SidePerson, SidePose } from "../traffic-jam/RigSide";
import { CallPhone, CallState } from "./CallPhone";
import { Backdrop, DemoTag } from "./ui";

// 911 (USA) and 100 (Nepal) in ONE layout and ONE camera angle, so the difference reads at a glance:
// the operator's map on top (glass), the caller's phone in her hand (foreground, left) and the
// operator at the console (background, right, eyes on the monitor). Illustrative, not a real call.
//
// cues are local frames of this scene.
export type DispatchCues = {
  dial: number; // "911"
  connect: number; // call answered (US)
  operator: number;
  location: number;
  danger: number; // "खतरा"
  ifNeeded: number; // "आवश्यक परे" (end of)
  dispatch: number; // "तुरुन्त police"
  np: number; // "हाम्रो नेपालमा" — switch to Nepal
  dial100: number;
  ringing: number; // "फोन"
  pickup: number; // "उठिहाल्यो भने पनि"
  other: number; // "अर्को चौकीमा"
  condition: number; // "भन्छन्।"
  where: number; // "emergency response खै?"
  end: number;
};

const STAGE_Y = 1010; // top of the phone/operator stage
const MAP = { x: 60, y: 392, w: 960, h: 590 };

// streets (map units, 960 × 590)
const ROW = [150, 330, 482];
const COL = [232, 500, 760];
const HOME = { x: 420, y: 398 };
const PATROL_ROUTE: [number, number][] = [
  [905, 150],
  [760, 150],
  [760, 330],
  [500, 330],
  [500, 398],
  [452, 398],
];
const POST1 = { x: 860, y: 482 };
const POST2 = { x: 96, y: 150 };

const polyLen = (pts: [number, number][]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const alongPoly = (pts: [number, number][], t: number): [number, number] => {
  let d = polyLen(pts) * Math.max(0, Math.min(1, t));
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= l) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * d) / l, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * d) / l];
    d -= l;
  }
  return pts[pts.length - 1];
};

// ---------- the operator's map ----------
const Blocks: React.FC<{ np: boolean }> = ({ np }) => {
  const xs = [0, ...COL, 960];
  const ys = [0, ...ROW, 590];
  const blocks: React.ReactNode[] = [];
  let k = 0;
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i] + (i ? 18 : 0), x1 = xs[i + 1] - (i < xs.length - 2 ? 18 : 0);
      const y0 = ys[j] + (j ? 18 : 0), y1 = ys[j + 1] - (j < ys.length - 2 ? 18 : 0);
      blocks.push(<rect key={`b${k}`} x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={10} fill={np ? "#1b2540" : "#17233f"} />);
      // houses along the block edges
      const n = Math.max(2, Math.floor((x1 - x0) / 62));
      for (let h = 0; h < n; h++) {
        const hx = x0 + 12 + (h * (x1 - x0 - 24)) / n;
        const hw = (x1 - x0 - 24) / n - 10;
        const seed = (i * 7 + j * 13 + h * 5) % 9;
        const col = np ? ["#7c4a3a", "#8a5a44", "#6f4a42", "#9a6a4e", "#5f4a52"][seed % 5] : ["#3a4a6a", "#465676", "#34445f", "#4b5a78", "#2f3f5c"][seed % 5];
        if (y1 - y0 > 70) {
          blocks.push(<rect key={`h${k}-${h}a`} x={hx} y={y0 + 10} width={hw} height={30 + (seed % 3) * 6} rx={3} fill={col} />);
          blocks.push(<rect key={`h${k}-${h}b`} x={hx} y={y1 - 44 - (seed % 2) * 6} width={hw} height={34 + (seed % 2) * 6} rx={3} fill={col} opacity={0.9} />);
        }
      }
      if ((i + j) % 2 === 0 && x1 - x0 > 120) blocks.push(<circle key={`t${k}`} cx={(x0 + x1) / 2} cy={(y0 + y1) / 2} r={12} fill="#2c5a3f" opacity={0.85} />);
      k++;
    }
  return <>{blocks}</>;
};

const Pin: React.FC<{ x: number; y: number; p: number; color?: string; f: number }> = ({ x, y, p, color = C.red, f }) => {
  if (p <= 0) return null;
  const drop = interpolate(p, [0, 1], [-60, 0], clamp);
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1].map((i) => {
        const q = ((f / 30 + i / 2) % 1 + 1) % 1;
        return <circle key={i} r={10 + q * 46} fill="none" stroke={color} strokeWidth={2.5} opacity={(1 - q) * 0.6 * Math.min(1, p * 2)} />;
      })}
      <ellipse cx={0} cy={2} rx={11} ry={4} fill="#000" opacity={0.35 * p} />
      <g transform={`translate(0 ${drop})`} opacity={Math.min(1, p * 3)}>
        <path d="M 0 0 C -6 -14 -18 -22 -18 -36 A 18 18 0 0 1 18 -36 C 18 -22 6 -14 0 0 Z" fill={color} stroke="#fff" strokeWidth={2.5} />
        <circle cx={0} cy={-36} r={6.5} fill="#fff" />
      </g>
    </g>
  );
};

const PatrolCar: React.FC<{ x: number; y: number; rot: number; lit: number; f: number }> = ({ x, y, rot, lit, f }) => {
  const blink = Math.floor(f / 6) % 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.7)`}>
      <rect x={-22} y={-12} width={44} height={24} rx={7} fill="#f4f6fb" stroke="#0b1428" strokeWidth={1.5} />
      <rect x={-8} y={-10} width={16} height={20} rx={3} fill="#1b2a4a" />
      <rect x={-4} y={-11} width={8} height={4} rx={1} fill={lit > 0.5 && blink ? "#4aa3ff" : "#8aa0c4"} />
      <rect x={-4} y={7} width={8} height={4} rx={1} fill={lit > 0.5 && !blink ? "#ff5a52" : "#c48a8a"} />
    </g>
  );
};

// Nepal's flag (two stacked pennants, crimson with a blue border, moon above, sun below). Hoist on the left.
export const NepalFlag: React.FC<{ x: number; y: number; h: number; wave?: number }> = ({ x, y, h, wave = 0 }) => {
  const k = h / 100;
  const w = (n: number) => n + Math.sin(wave + n / 30) * 1.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M 0 0 L ${w(68)} 44 L 28 44 L ${w(66)} 100 L 0 100 Z`} fill="#003893" />
      <path d={`M 5 9.2 L ${w(51.8)} 39.5 L 18.9 39.5 L ${w(56.6)} 95 L 5 95 Z`} fill="#DC143C" />
      <path d="M 10 27 A 8.5 8.5 0 0 0 27 27 A 8.5 5.5 0 0 1 10 27 Z" fill="#fff" />
      <circle cx={18.5} cy={28.4} r={3} fill="#fff" />
      <circle cx={21} cy={74} r={7} fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <path key={i} d={`M ${21 + Math.cos(a) * 7} ${74 + Math.sin(a) * 7} L ${21 + Math.cos(a + 0.26) * 11} ${74 + Math.sin(a + 0.26) * 11} L ${21 + Math.cos(a + 0.52) * 7} ${74 + Math.sin(a + 0.52) * 7} Z`} fill="#fff" />;
      })}
    </g>
  );
};

const FLAG_COLORS = ["#2f6fd6", "#f2f2ea", "#d63a32", "#2f9a5a", "#e8c23a"];
const PrayerFlags: React.FC<{ x0: number; y0: number; x1: number; y1: number; sag: number; f: number }> = ({ x0, y0, x1, y1, sag, f }) => {
  const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 22);
  const pt = (t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag];
  const pts = Array.from({ length: 21 }, (_, i) => pt(i / 20));
  return (
    <g opacity={0.95}>
      <path d={`M ${pts.map((p) => p.join(" ")).join(" L ")}`} fill="none" stroke="#c9b98f" strokeWidth={1.4} />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const [x, y] = pt(t);
        const flut = Math.sin(f / 7 + i) * 2;
        return <rect key={i} x={x - 6} y={y} width={12} height={14 + flut * 0.4} fill={FLAG_COLORS[i % 5]} transform={`rotate(${flut} ${x} ${y})`} />;
      })}
    </g>
  );
};

// a small Kathmandu pagoda temple (top view, slightly tilted) and a stupa, as map landmarks
const Pagoda: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={30} rx={46} ry={10} fill="#000" opacity={0.25} />
    <rect x={-36} y={8} width={72} height={22} fill="#8a3a26" />
    <path d="M -50 10 L 0 -8 L 50 10 Z" fill="#5a2a1c" />
    <rect x={-26} y={-10} width={52} height={14} fill="#9a4630" />
    <path d="M -38 -8 L 0 -26 L 38 -8 Z" fill="#5a2a1c" />
    <rect x={-16} y={-28} width={32} height={10} fill="#9a4630" />
    <path d="M -26 -26 L 0 -42 L 26 -26 Z" fill="#5a2a1c" />
    <path d="M 0 -42 L 0 -56" stroke="#e8b954" strokeWidth={4} strokeLinecap="round" />
    <circle cx={0} cy={-58} r={4} fill="#ffe2a0" />
  </g>
);
const Stupa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={22} rx={50} ry={10} fill="#000" opacity={0.25} />
    <rect x={-46} y={12} width={92} height={10} rx={3} fill="#d9d2c2" />
    <path d="M -38 14 A 38 30 0 0 1 38 14 Z" fill="#f2efe6" />
    <rect x={-12} y={-24} width={24} height={12} fill="#e8b954" />
    <path d="M -9 -24 L 0 -58 L 9 -24 Z" fill="#e8b954" />
    <path d="M -6 -16 Q -3 -19 0 -16 M 2 -16 Q 5 -19 8 -16" fill="none" stroke="#1c2340" strokeWidth={1.6} />
  </g>
);

// police post: building with a blue "प्रहरी चौकी" signboard and the national flag on a pole
const Post: React.FC<{ x: number; y: number; label: string; hi: number; dim?: boolean; f: number }> = ({ x, y, label, hi, dim, f }) => (
  <g transform={`translate(${x} ${y}) scale(1.45)`} opacity={dim ? 0.62 : 1}>
    <circle r={34 + hi * 8} fill={C.gold} opacity={0.18 * hi} />
    <rect x={-24} y={-14} width={48} height={28} rx={3} fill="#e9dcc4" stroke={hi > 0.5 ? C.goldHi : "#b9ab90"} strokeWidth={1.6} />
    <rect x={-6} y={0} width={12} height={14} fill="#203566" />
    <rect x={-19} y={-4} width={9} height={8} fill="#5a7fb0" />
    <rect x={10} y={-4} width={9} height={8} fill="#5a7fb0" />
    {/* signboard */}
    <rect x={-34} y={-36} width={68} height={20} rx={3} fill="#1f4fb4" stroke="#fff" strokeWidth={1.2} />
    <text x={0} y={-21} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={13} fill="#fff">
      प्रहरी चौकी
    </text>
    {/* flag pole */}
    <path d="M 28 -14 L 28 -62" stroke="#d9d2c2" strokeWidth={1.6} />
    <NepalFlag x={28} y={-62} h={22} wave={f / 6} />
    <text x={0} y={36} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={22} fill={hi > 0.5 ? C.goldHi : "#e6ecf7"} stroke="#0b1428" strokeWidth={4} paintOrder="stroke">
      {label}
    </text>
  </g>
);

const OperatorMap: React.FC<{ c: DispatchCues; f: number; np: boolean }> = ({ c, f, np }) => {
  const pinP = np ? ramp(f, c.pickup + 8, c.pickup + 20, ease.snap) : ramp(f, c.location, c.location + 12, ease.snap);
  // US: patrol unit lights up on "आवश्यक परे", the route opens after it, the car drives on "तुरुन्त police"
  const unit = ramp(f, c.ifNeeded - 14, c.ifNeeded - 4);
  const route = ramp(f, c.ifNeeded, c.ifNeeded + 16, ease.inOut);
  const drive = ramp(f, c.dispatch, c.np - 6, ease.inOut) * 0.92;
  const [cx, cy] = alongPoly(PATROL_ROUTE, drive);
  const [nx, ny] = alongPoly(PATROL_ROUTE, drive + 0.02);
  const rot = (Math.atan2(ny - cy, nx - cx) * 180) / Math.PI;
  const L = polyLen(PATROL_ROUTE);
  // Nepal: the second post lights up on "अर्को चौकीमा", a long dashed line toward it
  const other = ramp(f, c.other, c.other + 14);
  const otherLine = ramp(f, c.other + 4, c.other + 26, ease.inOut);
  const otherPath = `M ${HOME.x} ${HOME.y - 20} C 330 300 200 220 ${POST2.x + 30} ${POST2.y + 20}`;
  return (
    <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} width={MAP.w} height={MAP.h} style={{ position: "absolute", inset: 0 }}>
      <rect width={MAP.w} height={MAP.h} fill={np ? "#141b31" : "#111a30"} />
      {/* streets */}
      {ROW.map((y) => (
        <rect key={`r${y}`} x={0} y={y - 13} width={MAP.w} height={26} fill="#2a3656" />
      ))}
      {COL.map((x) => (
        <rect key={`c${x}`} x={x - 13} y={0} width={26} height={MAP.h} fill="#2a3656" />
      ))}
      {ROW.map((y) => (
        <path key={`rl${y}`} d={`M 0 ${y} H ${MAP.w}`} stroke="#53607e" strokeWidth={1.5} strokeDasharray="10 12" />
      ))}
      {COL.map((x) => (
        <path key={`cl${x}`} d={`M ${x} 0 V ${MAP.h}`} stroke="#53607e" strokeWidth={1.5} strokeDasharray="10 12" />
      ))}
      <Blocks np={np} />
      {/* the caller's home */}
      <rect x={HOME.x - 32} y={HOME.y - 26} width={64} height={46} rx={5} fill={np ? "#a2543a" : "#5a6c94"} stroke={pinP > 0.5 ? "#fff" : "none"} strokeWidth={2} />
      <text x={HOME.x} y={HOME.y + 50} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={26} fill="#fff" opacity={pinP}>
        फोन गर्ने महिलाको घर
      </text>
      {!np && (
        <>
          <path d={`M ${PATROL_ROUTE.map((p) => p.join(" ")).join(" L ")}`} fill="none" stroke={C.flow} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L * route} ${L}`} opacity={0.9} />
          <g opacity={unit}>
            <circle cx={PATROL_ROUTE[0][0]} cy={PATROL_ROUTE[0][1]} r={34} fill={C.flow} opacity={0.18} />
          </g>
          <PatrolCar x={cx} y={cy} rot={rot} lit={unit} f={f} />
          <text x={PATROL_ROUTE[0][0] + 20} y={PATROL_ROUTE[0][1] - 44} textAnchor="end" fontFamily={F.dev} fontWeight={800} fontSize={30} fill="#bff2d3" opacity={unit * (1 - ramp(f, c.dispatch + 10, c.dispatch + 18))}>
            नजिकको police गाडी
          </text>
        </>
      )}
      {np && (
        <>
          <Pagoda x={640} y={250} />
          <Stupa x={120} y={420} />
          <PrayerFlags x0={250} y0={300} x1={482} y1={300} sag={16} f={f} />
          <PrayerFlags x0={518} y0={110} x1={742} y1={120} sag={14} f={f + 20} />
          <PrayerFlags x0={780} y0={300} x1={950} y1={296} sag={12} f={f + 40} />
          <Post x={POST1.x} y={POST1.y - 60} label="चौकी" hi={0} dim f={f} />
          <path d={otherPath} fill="none" stroke={C.goldHi} strokeWidth={5} strokeDasharray="14 14" strokeDashoffset={-f * 1.2} opacity={otherLine} pathLength={1000} />
          <Post x={POST2.x + 22} y={POST2.y + 16} label="अर्को चौकी" hi={other} f={f} />
        </>
      )}
      <Pin x={HOME.x} y={HOME.y - 18} p={pinP} f={f} color={np ? C.red : C.red} />
    </svg>
  );
};

// ---------- the operator at the console (side view, faces left toward the monitor) ----------
export const seatPose = (P: Prop, lean: number, foot: [number, number], grip: [number, number], head: number): SidePose => {
  const ft: [number, number] = [foot[0], foot[1] - P.ankle];
  const [th, fl] = ikSide(ft[0], ft[1], P.thigh, P.shin, 1);
  const r = (-lean * Math.PI) / 180;
  const lx = grip[0] * Math.cos(r) - grip[1] * Math.sin(r), ly = grip[0] * Math.sin(r) + grip[1] * Math.cos(r);
  const [sh, f2] = ikSide(lx - 4, ly - (-P.torso + 16), P.upper, P.fore + 18, -1);
  const arm: Limb3 = [sh, -f2, 8];
  return { lean, head, legN: [th, fl, 0], legF: [th - 4, fl - 2, 0], armN: arm, armF: [arm[0] - 4, arm[1] + 2, 8] };
};

export const Operator: React.FC<{ f: number; np: boolean; live: number; typing: number; look: number; female?: boolean }> = ({ f, np, live, typing, look, female = false }) => {
  const P = PROP.adult;
  const tap = typing > 0 ? Math.sin(f * 1.7) * 6 * typing : 0;
  const pose = seatPose(P, 4 + look * 4, [196, 200], [236 + tap * 0.3, -96 + Math.abs(tap) * -0.6], 9 + look * 3);
  const outfit = np
    ? { top: "#7fa6d6", topSh: "#5a7fb0", bottom: "#1d2a46", bottomSh: "#141d33", shoes: "#16171b", tie: "#1b2a52" }
    : { top: "#26324f", topSh: "#1a2338", bottom: "#2b2f38", bottomSh: "#1e2128", shoes: "#16171b" };
  const headStyle = np && !female ? { hair: "short" as const, mustache: true } : { hair: "ponytail" as const };
  // head transform inside SidePerson: rotate(lean) · translate(16, −T−neck) · rotate(head)
  const T = P.torso;
  return (
    <g>
      {/* chair */}
      <rect x={-70} y={-4} width={150} height={26} rx={10} fill="#1d2438" />
      <rect x={-96} y={-230} width={34} height={240} rx={14} fill="#232b42" transform="rotate(-6 -80 0)" />
      <rect x={-6} y={22} width={14} height={120} fill="#151a29" />
      <path d="M -70 196 L 80 196 M 0 142 L -60 196 M 0 142 L 60 196" stroke="#151a29" strokeWidth={10} strokeLinecap="round" />
      <SidePerson id={female ? "op-f" : np ? "op-np" : "op-us"} pose={pose} outfit={outfit} head={headStyle} f={f} blink={(f + 13) % 97 < 4 ? 1 : 0} />
      {/* headset over the head: band, ear cup, mic boom toward the mouth */}
      <g transform={`rotate(${pose.lean}) translate(16 ${-T - P.neck}) rotate(${pose.head})`}>
        <path d="M -46 -54 C -40 -112 38 -118 52 -70" fill="none" stroke="#11151f" strokeWidth={9} strokeLinecap="round" />
        {np && (
          <g>
            {/* Nepal Police peak cap */}
            <path d="M -50 -82 C -52 -104 -40 -126 -6 -130 C 26 -132 46 -118 46 -96 L 44 -82 Z" fill="#1b2a52" />
            <rect x={-50} y={-90} width={96} height={12} rx={3} fill="#0f1a36" />
            <path d="M 40 -84 C 54 -84 66 -80 70 -74 C 58 -72 46 -74 36 -78 Z" fill="#0a1022" />
            <circle cx={24} cy={-104} r={7} fill="#e8b954" stroke="#fff3c9" strokeWidth={1.4} />
            <path d="M -40 -116 C -20 -126 10 -128 30 -120" fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.18} />
          </g>
        )}
        <rect x={-34} y={-62} width={26} height={34} rx={10} fill="#11151f" />
        <rect x={-30} y={-58} width={18} height={26} rx={8} fill={live > 0.5 ? C.flow : "#3a4256"} opacity={0.9} />
        <path d="M -20 -32 C -12 -6 14 4 40 0" fill="none" stroke="#11151f" strokeWidth={5} strokeLinecap="round" />
        <circle cx={42} cy={0} r={6} fill="#11151f" />
      </g>
      {/* desk + keyboard + monitor (screen faces the operator) */}
      <rect x={120} y={-108} width={330} height={18} rx={4} fill="#2e3550" />
      <rect x={140} y={-90} width={14} height={290} fill="#1f2539" />
      <rect x={420} y={-90} width={14} height={290} fill="#1f2539" />
      <rect x={196} y={-120} width={90} height={12} rx={3} fill="#151a29" />
      <rect x={350} y={-150} width={26} height={44} rx={4} fill="#151a29" />
      <rect x={330} y={-420} width={22} height={280} rx={6} fill="#0d1120" />
      {/* screen glow toward the operator's face */}
      <path d="M 330 -410 L 150 -470 L 150 -170 L 330 -150 Z" fill={np ? "#9cc3ff" : "#bfe3ff"} opacity={0.07 + live * 0.05} />
      <rect x={326} y={-412} width={6} height={264} rx={3} fill={np ? "#9cc3ff" : "#bfe3ff"} opacity={0.75} />
    </g>
  );
};

// ---------- scene ----------
export const Dispatch: React.FC<{ c: DispatchCues }> = ({ c }) => {
  const f = useCurrentFrame();
  const np = f >= c.np;
  const swap = ramp(f, c.np - 6, c.np + 8, ease.inOut);
  const inP = ramp(f, 0, 16);
  // phone state
  let state: CallState = "dial";
  let secs = 0;
  let ring = 0;
  if (!np) {
    if (f >= c.dial + 6) state = "ringing";
    if (f >= c.connect) {
      state = "connected";
      secs = (f - c.connect) / 30;
    }
    ring = f >= c.dial + 6 && f < c.connect ? 1 : 0;
  } else {
    state = f >= c.pickup + 4 ? "connected" : f >= c.dial100 + 6 ? "ringing" : "dial";
    secs = state === "connected" ? (f - c.pickup - 4) / 30 : 0;
    ring = state === "ringing" ? 1 : 0;
  }
  const buzz = ring > 0 ? Math.sin(f * 2.9) * 1.6 * (Math.floor(f / 20) % 2) : 0;
  // camera: slow push; in Nepal, push in on the ringing phone until it is answered
  const push = interpolate(f, [0, c.end], [1, 1.04], clamp);
  const zIn = 0; // the redials now play in the street story (Street.tsx)
  const zoom = push * (1 + zIn * 0.62);
  const live = !np ? ramp(f, c.connect, c.connect + 6) : ramp(f, c.pickup + 4, c.pickup + 10);
  const typing = !np ? (f >= c.danger && f < c.ifNeeded + 4 ? 1 : 0) : 0;
  const look = !np ? ramp(f, c.operator, c.operator + 10) : ramp(f, c.pickup + 4, c.pickup + 14);
  // signal from the phone to the headset once the call is answered
  const sig = live;
  // notes the operator types (US)
  const noteLoc = ramp(f, c.location + 6, c.location + 14);
  const typed = (s: string, a: number, cps = 1.4) => {
    const segs = Array.from(new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s), (x) => x.segment);
    const n = Math.max(0, Math.min(segs.length, Math.floor((f - a) * cps)));
    return segs.slice(0, n).join("");
  };
  const dangerTxt = typed("धम्की दिने व्यक्ति घरबाहिर", c.danger + 2, 1.3);
  const decision = ramp(f, c.ifNeeded + 2, c.ifNeeded + 10);
  const where = ramp(f, c.where - 2, c.where + 8);
  const sx = 300, sy = STAGE_Y + 300; // phone centre (absolute)
  return (
    <AbsoluteFill>
      <Backdrop glow={np ? "rgba(232,185,84,.10)" : "rgba(120,170,255,.10)"} y={30} />
      <AbsoluteFill style={{ transform: `translateX(${zIn * 240}px) scale(${zoom})`, transformOrigin: `${sx}px ${sy - 40}px`, opacity: inP }}>
        {/* header */}
        <div style={{ position: "absolute", left: 60, top: 238, display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ position: "relative", height: 78, overflow: "hidden" }}>
            <div style={{ transform: `translateY(${-swap * 78}px)` }}>
              <div style={{ height: 78, fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: "#fff", lineHeight: "78px" }}>अमेरिका</div>
              <div style={{ height: 78, fontFamily: F.dev, fontWeight: 800, fontSize: 62, color: "#fff", lineHeight: "78px" }}>नेपाल</div>
            </div>
          </div>
          <div style={{ padding: "4px 22px 8px", borderRadius: 18, background: np ? "linear-gradient(135deg,#ff6b5e,#E3141F)" : "linear-gradient(135deg,#5aa0ff,#2a5fd0)", fontFamily: np ? F.dev : F.en, fontWeight: 800, fontSize: 56, color: "#fff", boxShadow: "0 12px 30px -10px rgba(0,0,0,.6)" }}>
            {np ? "१००" : "911"}
          </div>
        </div>
        {/* Nepal: the police control room board with the national flag */}
        <div
          style={{
            position: "absolute",
            right: 60,
            top: 240,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 20px 12px 16px",
            borderRadius: 16,
            background: "linear-gradient(180deg,#2457c5,#163a8c)",
            border: "2px solid rgba(255,255,255,.85)",
            boxShadow: "0 14px 34px -12px rgba(0,0,0,.7)",
            opacity: swap,
            transform: `translateY(${(1 - swap) * -16}px)`,
          }}
        >
          <svg width={40} height={56} viewBox="0 0 72 102">
            <NepalFlag x={2} y={1} h={100} wave={f / 6} />
          </svg>
          <div style={{ fontFamily: F.dev, color: "#fff", lineHeight: 1.05 }}>
            <div style={{ fontWeight: 800, fontSize: 32 }}>प्रहरी नियन्त्रण कक्ष</div>
            <div style={{ fontWeight: 600, fontSize: 22, opacity: 0.85 }}>आपतकालीन नम्बर १००</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 60, top: 330 }}>
          <DemoTag at={6}>{np ? "उदाहरणका लागि बनाइएको दृश्य · वास्तविक call होइन" : "Illustrative demo · प्रक्रिया बुझाउन बनाइएको"}</DemoTag>
        </div>
        {/* the operator's map (glass) */}
        <div
          style={{
            position: "absolute",
            left: MAP.x,
            top: MAP.y + 10,
            width: MAP.w,
            height: MAP.h,
            borderRadius: 36,
            overflow: "hidden",
            border: "1.5px solid rgba(255,255,255,.26)",
            boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)",
          }}
        >
          <OperatorMap c={c} f={f} np={np} />
          <AbsoluteFill style={{ background: "linear-gradient(135deg, rgba(255,255,255,.14) 0%, rgba(255,255,255,0) 30%)" }} />
          {/* operator notes (US) */}
          {!np && (
            <div
              style={{
                position: "absolute",
                left: 24,
                top: 20,
                width: 420,
                padding: "16px 20px",
                borderRadius: 20,
                background: "rgba(6,11,24,.72)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,.18)",
                opacity: noteLoc,
                fontFamily: F.dev,
                color: "#fff",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 24, color: C.textDim }}>Operator को नोट</div>
              <div style={{ marginTop: 6, fontWeight: 800, fontSize: 30 }}>
                <span style={{ color: C.flow }}>✓</span> स्थान: पत्ता लाग्यो
              </div>
              {f >= c.danger && (
                <div style={{ marginTop: 4, fontWeight: 800, fontSize: 30, color: "#ffb4ae" }}>
                  खतरा: {dangerTxt}
                  <span style={{ opacity: f % 16 < 8 && dangerTxt.length < 24 ? 1 : 0 }}>|</span>
                </div>
              )}
              <div style={{ marginTop: 4, fontWeight: 800, fontSize: 30, color: "#bff2d3", opacity: decision }}>→ police पठाउने</div>
            </div>
          )}
        </div>
        {/* stage: back wall of the call room */}
        <svg width={1080} height={600} viewBox="0 0 1080 600" style={{ position: "absolute", left: 0, top: STAGE_Y }}>
          <defs>
            <linearGradient id="ds-floor" x1={0} x2={0} y1={0} y2={1}>
              <stop offset="0" stopColor="#0d1529" />
              <stop offset="1" stopColor="#060b18" />
            </linearGradient>
            <filter id="ds-depth">
              <feGaussianBlur stdDeviation={1.1} />
            </filter>
          </defs>
          <rect x={0} y={470} width={1080} height={130} fill="url(#ds-floor)" />
          {/* the operator (background, softer) */}
          <g transform="translate(930 490) scale(-0.74 0.74)" filter="url(#ds-depth)" opacity={0.95}>
            <g transform="translate(0 -200)">
              <Operator f={f} np={np} live={live} typing={typing} look={look} />
            </g>
          </g>
          {np && (
            <g opacity={swap}>
              <path d="M 612 262 L 612 196" stroke="#cfc7b4" strokeWidth={3} />
              <rect x={600} y={258} width={24} height={8} rx={3} fill="#2a3048" />
              <NepalFlag x={612} y={194} h={44} wave={f / 6} />
            </g>
          )}
          {/* signal: phone → headset */}
          <path d="M 360 140 C 520 30 660 10 800 96" fill="none" stroke={C.goldHi} strokeWidth={3} strokeDasharray="6 12" strokeDashoffset={-f * 2} opacity={0.75 * sig} />
          {sig > 0 && <circle cx={360 + ((f * 9) % 440)} cy={140 - ((f * 9) % 440) / 440 * 44 - Math.sin((((f * 9) % 440) / 440) * Math.PI) * 84} r={7} fill={C.goldHi} opacity={0.9 * sig} />}
        </svg>
        {/* the caller's phone (foreground) */}
        <svg width={1080} height={600} viewBox="0 0 1080 600" style={{ position: "absolute", left: 0, top: STAGE_Y, overflow: "visible" }}>
          <g transform={`translate(${sx + buzz} ${300 - 8}) rotate(-6) scale(2.05)`}>
            <CallPhone id={np ? "ph-np" : "ph-us"} number={np ? "१००" : "911"} label={np ? "प्रहरी" : "Emergency"} state={state} secs={secs} f={f} ring={ring} />
          </g>
        </svg>
      </AbsoluteFill>
      {/* Nepal: what the operator says */}
      {np && (
        <div
          style={{
            position: "absolute",
            right: 70,
            top: STAGE_Y - 120,
            opacity: ramp(f, c.other - 4, c.other + 6),
            transform: `scale(${0.85 + 0.15 * ramp(f, c.other - 4, c.other + 8, ease.snap)})`,
            transformOrigin: "80% 100%",
          }}
        >
          <div style={{ padding: "16px 26px 18px", borderRadius: 26, background: "rgba(255,253,248,.96)", color: "#0e1a33", fontFamily: F.dev, fontWeight: 800, fontSize: 40, boxShadow: "0 20px 50px -20px rgba(0,0,0,.7)" }}>
            “अर्को चौकीमा फोन गर्नुस्”
          </div>
          <div style={{ marginLeft: "auto", marginRight: 90, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: "22px solid rgba(255,253,248,.96)" }} />
        </div>
      )}
      {/* "EMERGENCY RESPONSE भन्ने?" */}
      <AbsoluteFill style={{ background: `rgba(4,7,15,${0.62 * where})`, pointerEvents: "none" }} />
      {where > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: where, transform: `scale(${1.12 - 0.12 * where})` }}>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 100, letterSpacing: -3, color: "#fff", lineHeight: 1.02 }}>EMERGENCY</div>
          <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 100, letterSpacing: -3, color: "#fff", lineHeight: 1.02 }}>RESPONSE</div>
          <div style={{ marginTop: 10, fontFamily: F.dev, fontWeight: 800, fontSize: 150, color: C.goldHi, lineHeight: 1, textShadow: "0 0 40px rgba(232,185,84,.35)" }}>भन्ने?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
