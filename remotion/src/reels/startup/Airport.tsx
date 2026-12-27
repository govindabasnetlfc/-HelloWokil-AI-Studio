import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { lerp } from "../internet-4g/HeroFace";
import { SKIN } from "../internet-4g/HeroFace";
import { EX, FIST, HX, STAND, blinkAt, exprAt } from "./Folk";
import { Founder, type Pose } from "./Founder";
import { L, MediaAt, Motes, Note } from "./kit";
import { at, endOf, scenes } from "./timing";

// ---------- 10: he closes the laptop, leaves the notebook, takes the suitcase ----------
export const leaveCues = () => ({
  in: scenes().leave, shut: at("साथ") - 2, shutEnd: at("नपाएर") + 14, up: at("कति युवाहरू") + 2, walk: at("आफ्नो Idea यहीँ") - 4,
  idea: at("Idea यहीँ"), chod: at("छोडेर"), door: at("विदेश"), dark: at("गइरहेका"), out: scenes().airport,
});

// The page he leaves behind: his own pencil sketch of the idea.
const Notebook: React.FC<{ id: string; w: number; f: number; lit: number }> = ({ id, w, f, lit }) => (
  <g transform={`scale(${w / 620})`}>
    <defs>
      <linearGradient id={`${id}-pg`} x1={0} x2={1}><stop offset="0" stopColor="#f7efdc" /><stop offset="0.47" stopColor="#efe3c8" /><stop offset="0.5" stopColor="#c9b78f" /><stop offset="0.53" stopColor="#f1e6cd" /><stop offset="1" stopColor="#fbf5e6" /></linearGradient>
      <radialGradient id={`${id}-gw`}><stop offset="0" stopColor="#ffd447" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb020" stopOpacity={0} /></radialGradient>
    </defs>
    <path d="M -322 -186 L 322 -186 L 338 214 L -338 214 Z" fill="#16213c" />
    <path d="M -308 -192 C -200 -206 -80 -206 0 -184 C 80 -206 200 -206 308 -192 L 324 200 C 210 184 90 186 0 206 C -90 186 -210 184 -324 200 Z" fill={`url(#${id}-pg)`} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 34 ${-96 + i * 46} C 120 ${-104 + i * 46} 220 ${-104 + i * 46} ${290 + i * 3} ${-98 + i * 46}`} stroke="#9db0cc" strokeWidth={2} fill="none" opacity={0.6} />)}
    {/* left page: the bulb, in pencil, still warm */}
    <circle cx={-160} cy={-10} r={230} fill={`url(#${id}-gw)`} opacity={lit * (0.92 + 0.08 * Math.sin(f / 3))} />
    <g transform="translate(-160 -30) rotate(-5)" fill="none" stroke="#2b3550" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -34 78 C -36 52 -72 34 -72 -14 C -72 -58 -40 -86 0 -86 C 40 -86 72 -58 72 -14 C 72 34 36 52 34 78 Z" fill={lit > 0.05 ? "#ffd447" : "none"} fillOpacity={0.75 * lit} />
      <path d="M -30 94 H 30 M -24 110 H 24 M -14 126 H 14 M -20 74 L -26 14 L -8 34 L 8 14 L 26 34 L 20 74" strokeWidth={6} />
      <path d="M 0 -112 V -138 M 76 -74 L 96 -94 M -76 -74 L -96 -94 M 100 -14 H 126 M -100 -14 H -126" strokeWidth={6} opacity={0.4 + 0.6 * lit} />
    </g>
    {/* right page */}
    <text x={164} y={-118} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={66} fill="#b5172a" transform="rotate(-3 164 -118)">मेरो Idea</text>
    <path d="M 84 -92 C 130 -86 200 -92 248 -98" stroke="#b5172a" strokeWidth={5} fill="none" strokeLinecap="round" />
    <g fontFamily={F.dev} fontWeight={600} fontSize={35} fill="#2b3550"><text x={48} y={-28}>☐ पहिलो Product</text><text x={48} y={34}>☐ पहिलो Customer</text><text x={48} y={96}>☐ २ जनालाई काम</text></g>
    <g transform="translate(186 150) rotate(-14)"><rect x={-110} y={-8} width={196} height={16} rx={5} fill={L.yellow} /><rect x={-110} y={-8} width={196} height={6} rx={3} fill="#fff2b0" /><path d="M 86 -8 L 116 0 L 86 8 Z" fill="#e8c9a0" /><path d="M 106 -3 L 116 0 L 106 3 Z" fill="#222" /><rect x={-124} y={-8} width={16} height={16} rx={3} fill="#ef6a76" /></g>
  </g>
);

// four fingertips over the top edge of the laptop lid
const Tips: React.FC<{ x: number; y: number; m: 1 | -1 }> = ({ x, y, m }) => (
  <g transform={`translate(${x} ${y}) scale(${m} 1) rotate(-4)`}>
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${-48 + i * 31} ${[6, 0, 1, 9][i]})`}><rect x={-14.5} y={-30} width={29} height={[62, 70, 68, 54][i]} rx={14} fill={SKIN.base} stroke={SKIN.deep} strokeWidth={1.6} /><path d={`M -7 ${[22, 30, 28, 14][i]} q 7 7 14 0`} stroke="#fff" strokeOpacity={0.35} strokeWidth={7} fill="none" strokeLinecap="round" /></g>)}
  </g>
);

const DeskShot: React.FC = () => {
  const f = useCurrentFrame();
  const c = leaveCues();
  const shut = ramp(f, c.shut, c.shutEnd, ease.inOut);
  const lidH = lerp(300, 16, shut), top = 1372 - lidH;
  const z = 1.02 + 0.1 * ramp(f, c.in - 8, c.up + 14, (t) => t);
  const rx = 540, ry = 1392, sc = 2.02;
  const breath = Math.sin(f / 15) * 0.8;
  const sad = ramp(f, c.shut - 4, c.shut + 16, ease.inOut);
  const tgt = (x: number, y: number): [number, number] => [(x - rx) / sc, (y - ry) / sc];
  const [hx, hy] = tgt(400, top + 34), [ix, iy] = tgt(680, top + 34);
  const pose: Pose = {
    ...STAND, yaw: 0.02, spine: 1.5 * shut, head: 2 + 5 * sad + breath * 0.4, headYaw: -0.12 - 0.2 * sad, nod: 0.35 + 0.42 * sad,
    ikR: [hx, hy, 1], ikL: [ix, iy, -1], handAbsR: -4, handAbsL: 4, handR: FIST, handL: FIST, shoulderUp: -3 * sad,
  };
  const e = exprAt(f, [[c.in - 8, HX.worry], [c.shut, EX.sigh, 10], [c.shutEnd + 4, HX.worry, 10]]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${z})`, transformOrigin: "50% 42%" }}>
      <defs>
        <linearGradient id="ds-w" x1={0} x2={0.4} y1={0} y2={1}><stop offset="0" stopColor="#1b2748" /><stop offset="0.6" stopColor="#111b36" /><stop offset="1" stopColor="#0a1124" /></linearGradient>
        <linearGradient id="ds-d" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#7a5138" /><stop offset="0.12" stopColor="#5a3927" /><stop offset="1" stopColor="#23150f" /></linearGradient>
        <linearGradient id="ds-l" x1={0} x2={1} y1={0} y2={1}><stop offset="0" stopColor="#c5cddb" /><stop offset="0.5" stopColor="#8f99ab" /><stop offset="1" stopColor="#5d6679" /></linearGradient>
        <radialGradient id="ds-s"><stop offset="0" stopColor="#8fbcff" stopOpacity={0.85} /><stop offset="1" stopColor="#3d6fc8" stopOpacity={0} /></radialGradient>
        <radialGradient id="ds-lamp"><stop offset="0" stopColor="#ffcf84" stopOpacity={0.5} /><stop offset="1" stopColor="#ffb35a" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-200} y={-200} width={1500} height={2400} fill="url(#ds-w)" />
      {/* the plan on the wall: notes and strings, going grey */}
      <g opacity={0.9}>
        <rect x={86} y={300} width={300} height={400} rx={10} fill="#0d1a36" stroke="#3b4c78" strokeWidth={8} />
        <g filter="blur(0.6px)">{Array.from({ length: 26 }).map((_, i) => <rect key={i} x={104 + ((i * 47) % 260)} y={520 + ((i * 31) % 160)} width={9} height={12} fill={i % 3 ? "#ffd58c" : "#9cc8ff"} opacity={0.55} />)}<path d="M 94 560 L 150 500 L 196 540 L 262 462 L 330 530 L 378 500 V 692 H 94 Z" fill="#0a1430" opacity={0.75} /></g>
        <path d="M 236 304 V 696 M 90 470 H 382" stroke="#3b4c78" strokeWidth={6} />
        {[["#ffd447", 760, 392, -5, "PLAN"], ["#9cd6ff", 896, 470, 4, "MVP"], ["#ff9aa5", 772, 560, 3, "₹ ?"]].map(([col, x, y, r, t]) => <g key={t as string} transform={`translate(${x} ${y}) rotate(${r})`} opacity={0.5}><rect x={-54} y={-54} width={108} height={108} fill={col as string} /><text y={14} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={34} fill="#1a2440">{t === "₹ ?" ? "Fund?" : t}</text></g>)}
      </g>
      <ellipse cx={210} cy={1180} rx={420} ry={420} fill="url(#ds-lamp)" />
      <g transform={`translate(${rx} ${ry}) scale(${sc})`}>
        <Founder id="lv" f={f} pose={pose} e={{ ...e, gy: 0.75, gx: -0.1 - 0.2 * sad, lid: e.lid * 0.9 * blinkAt(f, 3) }} hideLegs hairLag={breath} light={-1} rim="#8fb8ff" glow={0.42 * (1 - shut)} glowColor="#9cc8ff" />
      </g>
      <ellipse cx={540} cy={1150} rx={560} ry={460} fill="url(#ds-s)" opacity={0.5 * (1 - shut)} style={{ mixBlendMode: "screen" }} />
      <rect x={-200} y={1378} width={1500} height={900} fill="url(#ds-d)" /><rect x={-200} y={1376} width={1500} height={6} fill="#a87450" opacity={0.7} />
      {/* laptop from behind, the lid coming down */}
      <ellipse cx={540} cy={1398} rx={350} ry={24} fill="#000" opacity={0.45} />
      <path d="M 224 1370 L 856 1370 L 874 1394 L 206 1394 Z" fill="#6b7486" /><path d="M 224 1370 H 856" stroke="#dfe7f3" strokeWidth={3} opacity={0.7} />
      <path d={`M ${lerp(262, 236, shut)} ${top + 16} Q ${lerp(262, 236, shut)} ${top} ${lerp(278, 250, shut)} ${top} L ${lerp(802, 830, shut)} ${top} Q ${lerp(818, 844, shut)} ${top} ${lerp(818, 844, shut)} ${top + 16} L 832 1372 L 248 1372 Z`} fill="url(#ds-l)" stroke="#dce6f5" strokeWidth={3} strokeOpacity={0.7} />
      {lidH > 90 && <circle cx={540} cy={top + lidH * 0.5} r={24} fill="#eef3fb" opacity={0.7 * Math.min(1, (lidH - 90) / 80)} transform={`translate(0 ${(top + lidH * 0.5) * (1 - lidH / 300)}) scale(1 ${lidH / 300})`} />}
      <Tips x={414} y={top + 6} m={1} /><Tips x={666} y={top + 6} m={-1} />
    </svg>
  );
};

// ankle path of a calm walk; u = cycles, returns root units
const step = (u: number, S: number, lift: number, ground: number): [number, number] => {
  const p = ((u % 1) + 1) % 1, st = 0.6;
  if (p < st) return [lerp(S, -S, p / st), ground];
  const t = (p - st) / (1 - st), m = t * t * (3 - 2 * t);
  return [lerp(-S, S, m), ground - lift * Math.sin(Math.PI * t)];
};

const Suitcase: React.FC<{ tilt: number; spin: number; s?: number }> = ({ tilt, spin, s = 1 }) => (
  <g transform={`scale(${s}) rotate(${tilt})`}>
    <path d="M -34 -262 V -396 M 34 -262 V -396" stroke="#c4ccd9" strokeWidth={8} /><rect x={-44} y={-410} width={88} height={20} rx={10} fill="#20283a" />
    <defs><linearGradient id="suit" x1={0} x2={1}><stop offset="0" stopColor="#a5182b" /><stop offset="0.35" stopColor="#e8384c" /><stop offset="1" stopColor="#7e0f1e" /></linearGradient></defs>
    <rect x={-90} y={-268} width={180} height={250} rx={24} fill="url(#suit)" stroke="#5c0a16" strokeWidth={3} />
    {[-54, -18, 18, 54].map((x) => <path key={x} d={`M ${x} -250 V -36`} stroke="#5c0a16" strokeWidth={5} opacity={0.5} />)}
    <rect x={-60} y={-176} width={54} height={34} rx={5} fill="#ffd447" transform="rotate(-6 -33 -160)" /><rect x={-28} y={-282} width={56} height={16} rx={8} fill="#20283a" />
    {[-62, 62].map((x) => <g key={x} transform={`translate(${x} -8)`}><circle r={17} fill="#141a27" /><circle r={7} fill="#8f99ab" /><path d="M -12 0 H 12 M 0 -12 V 12" stroke="#5d6679" strokeWidth={3} transform={`rotate(${spin})`} /></g>)}
  </g>
);

const LeaveShot: React.FC = () => {
  const f = useCurrentFrame();
  const c = leaveCues();
  const sc = 1.16, S = 74, P = 30, v = ((2 * S) / (0.6 * P)) * sc;
  const t = f - c.walk, u = t / P, x = 330 + t * v, bob = Math.abs(Math.sin(u * Math.PI * 2)) * 5;
  const floor = 1236, ry = floor - (372 + 26) * sc + bob;
  const sw = Math.sin(u * Math.PI * 2);
  const A = step(u, S, 24, 368 - bob / sc), B = step(u + 0.5, S, 24, 368 - bob / sc);
  const hand: [number, number] = [-104, 26];
  const sp = (5 * Math.PI) / 180;
  const hw: [number, number] = [x + (hand[0] * Math.cos(sp) - hand[1] * Math.sin(sp)) * sc, ry + (hand[0] * Math.sin(sp) + hand[1] * Math.cos(sp)) * sc];
  const pose: Pose = {
    ...STAND, yaw: 0.62, headYaw: 0.62, spine: 5, head: 5, nod: 0.45, behindR: false, behindL: true,
    ikR: [hand[0], hand[1], 1], handR: FIST, armL: [-20 * sw, -18, 0], xL: { k: "rest", curl: 0.6, lag: 6 * sw },
    legR: [0, 0, 0], legL: [0, 0, 0], ikLegR: [A[0], A[1], -1], ikLegL: [B[0], B[1], -1],
  };
  const open = ramp(f, c.door - 16, c.door + 6, ease.inOut) * (1 - ramp(f, c.dark + 2, c.dark + 13, ease.inOut));
  const lit = 1 - 0.94 * ramp(f, c.dark - 4, c.dark + 13, ease.inOut);
  const push = ramp(f, c.up, c.out + 8, ease.inOut);
  const e = { ...HX.worry, gx: 0.5, gy: 0.5 };
  const tilt = 24;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.16 * push})`, transformOrigin: "36% 74%" }}>
      <defs>
        <linearGradient id="lv-w" x1={0} x2={1}><stop offset="0" stopColor="#0f1a36" /><stop offset="1" stopColor="#1c2a4e" /></linearGradient>
        <linearGradient id="lv-f" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#1f2947" /><stop offset="1" stopColor="#0d1428" /></linearGradient>
        <linearGradient id="lv-out" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#ffe9c4" /><stop offset="0.6" stopColor="#ffc58a" /><stop offset="1" stopColor="#f3996a" /></linearGradient>
        <linearGradient id="lv-d" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#80563b" /><stop offset="0.1" stopColor="#5f3d2a" /><stop offset="1" stopColor="#20130e" /></linearGradient>
        <linearGradient id="lv-ray" x1={1} x2={0}><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.5} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0} /></linearGradient>
        <clipPath id="lv-clip"><path d="M -200 -200 H 1012 V 1262 H -200 Z" /></clipPath>
      </defs>
      <rect x={-200} y={-200} width={1500} height={1420} fill="url(#lv-w)" /><rect x={-200} y={1206} width={1500} height={500} fill="url(#lv-f)" /><rect x={-200} y={1190} width={1500} height={18} fill="#2b3a63" />
      <g transform="translate(120 420)" opacity={0.6}><rect width={250} height={330} rx={8} fill="#0a1430" stroke="#33446f" strokeWidth={8} /><path d="M 125 0 V 330 M 0 140 H 250" stroke="#33446f" strokeWidth={6} />{Array.from({ length: 16 }).map((_, i) => <rect key={i} x={16 + ((i * 53) % 214)} y={190 + ((i * 37) % 120)} width={8} height={11} fill="#ffd58c" opacity={0.6} />)}</g>
      {/* the door */}
      <g transform="translate(706 384)">
        <rect x={-22} y={-22} width={344} height={852} fill="#3a4a78" /><rect width={300} height={824} fill="#0b1226" />
        <g opacity={open}><rect width={300} height={824} fill="url(#lv-out)" /><path d="M 0 560 L 60 470 L 110 520 L 180 410 L 240 500 L 300 440 V 824 H 0 Z" fill="#c9825f" opacity={0.55} /><path d="M 40 210 l 46 -14 l 60 -34 q 14 -6 16 4 l -40 40 l 26 40 l -16 4 l -36 -28 l -34 12 z" fill="#fff" opacity={0.85} /></g>
        <path d={`M 300 0 L ${lerp(0, 246, open)} ${26 * open} L ${lerp(0, 246, open)} ${824 + 24 * open} L 300 824 Z`} fill="#54688f" stroke="#7d92bd" strokeWidth={4} /><circle cx={lerp(34, 256, open)} cy={430} r={11} fill="#ffd447" />
      </g>
      <path d="M 706 1208 L 1006 1208 L 700 1700 L 60 1700 Z" fill="url(#lv-ray)" opacity={open} /><path d="M 706 384 L 706 1208 L -80 1208 L -80 860 Z" fill="url(#lv-ray)" opacity={0.5 * open} />
      <g clipPath="url(#lv-clip)" opacity={1 - ramp(f, c.dark + 4, c.dark + 12)}>
        <ellipse cx={x - 60} cy={floor + 4} rx={210} ry={16} fill="#000" opacity={0.4} />
        {/* backpack behind him, then the suitcase he pulls */}
        <g transform={`translate(${x - 62 * sc} ${ry - 128 * sc}) rotate(7)`}><rect x={-62} y={-96} width={104} height={190} rx={42} fill="#28406e" stroke="#15233f" strokeWidth={4} /><rect x={-56} y={6} width={60} height={72} rx={18} fill="#1d3158" /></g>
        <g transform={`translate(${x} ${ry}) scale(${sc})`}><Founder id="lw" f={f} pose={pose} e={e} shoes walk hairLag={4 + 2 * sw} light={1} rim="#ffd9a8" glow={0.2 + 0.3 * open} glowColor="#ffd9a8" cordSway={6 * sw} /></g>
        <g transform={`translate(${hw[0] - Math.sin((tilt * Math.PI) / 180) * 400 * 0.92} ${floor - 6})`}><Suitcase tilt={tilt} spin={f * 26} s={0.92} /></g>
      </g>
      <rect x={-200} y={-200} width={1500} height={2300} fill="#050a18" opacity={0.42 * (1 - lit)} />
      {/* the desk he leaves, close to us */}
      <path d="M -200 1330 L 1300 1330 L 1300 2300 L -200 2300 Z" fill="url(#lv-d)" /><rect x={-200} y={1328} width={1500} height={7} fill="#b9835c" opacity={0.7} />
      <g transform="translate(866 1392) skewX(-12)"><rect x={-170} y={-24} width={360} height={24} rx={10} fill="#a9b3c4" /><rect x={-170} y={-8} width={360} height={10} rx={5} fill="#5d6679" /></g>
      <g transform="translate(384 1398) rotate(-4) skewX(-6)"><Notebook id="nb" w={660} f={f} lit={lit} /></g>
    </svg>
  );
};

export const Leave: React.FC = () => {
  const f = useCurrentFrame();
  const c = leaveCues();
  const k = ramp(f, c.up, c.up + 12, ease.inOut);
  return (
    <AbsoluteFill style={{ background: "#0a1124", overflow: "hidden" }}>
      {k < 1 && <AbsoluteFill><DeskShot /></AbsoluteFill>}
      {k > 0 && <AbsoluteFill style={{ opacity: k }}><LeaveShot /></AbsoluteFill>}
      <Motes n={14} color="rgba(190,214,255,.5)" amount={0.5} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 1200px at 50% 45%, transparent 55%, rgba(3,7,18,.75))" }} />
    </AbsoluteFill>
  );
};

// ---------- 10b: the airport ----------
export const airportCues = () => ({ in: scenes().airport, wave: at("युवालाई Airport") - 2, sil: at("गएर सोध्छौँ") + 1, q: at("“नेपालमै"), kehi: at("केही गरे हुँदैन"), hun: at("हुँदैन"), end: endOf("हुँदैन"), out: scenes().speech });
export const Airport: React.FC = () => {
  const f = useCurrentFrame();
  const c = airportCues();
  const line = (a: number): React.CSSProperties => { const p = ramp(f, a - 1, a + 10, ease.inOut); return { opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: `blur(${(1 - p) * 8}px)` }; };
  return (
    <AbsoluteFill style={{ background: "#0a1124" }}>
      <MediaAt src="startup/nepal-airport-waiting-backs.mp4" a={c.in - 8} b={c.wave + 8} from={0.1} zoom={[1.22, 1.3]} blur={26} grade="cool" />
      <Backs a={c.in - 8} b={c.wave + 8} />
      <MediaAt src="startup/nepal-mountain-airport-watchers-vertical.mp4" a={c.wave - 5} b={c.sil + 9} from={3.4} fadeIn={10} zoom={[1.06, 1.14]} grade="cool" />
      {f >= c.wave && f < c.sil + 5 && <Note at={c.wave + 2} style={{ left: 60, top: 268, fontSize: 28 }}>नेपालको विमानस्थल · Pexels</Note>}
      <MediaAt src="startup/traveller-silhouette-airport-window-vertical.mp4" a={c.sil - 5} b={c.out + 12} from={0.4} fadeIn={12} zoom={[1.04, 1.1]} panY={[520, 500]} grade="day" style={{ background: "#bbb3ac" }} />
      {f >= c.sil && <>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(9,17,40,.66) 0%, rgba(9,17,40,.3) 46%, transparent 60%, rgba(5,10,24,.72) 90%)", opacity: ramp(f, c.sil, c.sil + 10) }} />
        <Plane f={f - c.sil} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 176, textAlign: "center", fontFamily: F.dev, fontWeight: 800, color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,.6)" }}>
          <div style={{ fontSize: 200, lineHeight: 1.1, ...line(c.q) }}>नेपालमै</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 34, fontSize: 138, lineHeight: 1.2 }}><span style={line(c.kehi)}>केही गरे</span><span style={{ color: L.yellow, ...line(c.hun) }}>हुँदैन?</span></div>
        </div>
        <Note at={c.sil + 8} style={{ left: 60, top: 1500, fontSize: 26 }}>प्रतीकात्मक दृश्य</Note>
      </>}
    </AbsoluteFill>
  );
};
const Backs: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ramp(f, a, a + 14, ease.inOut);
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(5,10,24,.45)" }} />
      <div style={{ position: "absolute", left: 40, top: 470, width: 1000, height: 836, borderRadius: 40, overflow: "hidden", boxShadow: "0 60px 140px -30px #000, 0 0 0 3px rgba(255,255,255,.35)", transform: `scale(${1.1 - 0.1 * p})` }}>
        <MediaAt src="startup/nepal-airport-waiting-backs.mp4" a={a} b={b} from={0.1} zoom={[1.03, 1.1]} grade="day" style={{ position: "absolute", inset: 0 }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 300, height: 120, padding: "0 40px", borderRadius: 30, background: "#10151f", border: "2px solid rgba(255,212,71,.6)", display: "flex", alignItems: "center", gap: 30, opacity: p }}>
        <svg width={64} height={64} viewBox="0 0 64 64"><path d="M4 40 L14 36 L30 40 L52 22 Q60 16 62 22 Q62 26 56 30 L16 52 Q10 54 8 50 Z M22 34 L12 14 L20 12 L40 28 Z" fill={L.yellow} /></svg>
        <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 60, color: L.yellow, letterSpacing: 3 }}>DEPARTURES</span>
      </div>
      <Note at={a + 6} style={{ left: 60, top: 1336, fontSize: 28 }}>नेपालको विमानस्थल · प्रतीकात्मक दृश्य</Note>
    </>
  );
};
// a small original plane that climbs through the window light
const Plane: React.FC<{ f: number }> = ({ f }) => {
  const p = interpolate(f, [4, 70], [0, 1], clamp);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform={`translate(${700 + p * 330} ${1180 - p * 250}) rotate(-20) scale(1.15)`} opacity={0.85 * Math.min(1, f / 10)}><path d="M -66 6 L -50 -4 L 40 -10 Q 66 -10 70 -2 Q 66 6 40 8 L -50 12 Z M -58 0 L -76 -28 L -62 -28 L -42 -4 Z M 4 4 L -24 38 L -8 38 L 28 4 Z M 6 -8 L -10 -28 L 0 -28 L 24 -9 Z" fill="#1a2138" /><path d={`M -70 4 h ${-60 - p * 160}`} stroke="#fff" strokeWidth={4} opacity={0.35} /></g></svg>;
};
