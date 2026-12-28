import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, Phone, Tick, boing, ease, ramp, rand, type Fx } from "./kit";
import { FACE, LOOK, Person, PhoneInHand, mixFace, mixPose, ps, talk, track, type Look } from "./Person";
import { FLOOR, OfficeBack, Shelf } from "./Sets";
import { Big, Svg, Tag, Tx, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 10: a Rs 200 parcel can be followed on a map; a government file can't. Then the proposed tracker.
const w = (p: string, m = S.order - 4) => atFrom(p, m), M = S.file - 6;
const T = { sarkar: w("सरकार"), dui: w("दुई"), saya: w("सय"), saman: w("सामान"), online: w("Online"), magauda: w("मगाउँदा"), kaha: w("कहाँ"), aipugyo: w("आइपुग्यो"), bhanera: w("भनेर"), track: w("Track"), milcha: w("मिल्छ"), office: w("कार्यालयमा", M), bujha: w("बुझाएको", M), file: w("File", M), kaha2: w("कहाँ", M), pugyo: w("पुग्यो", M), thaha: w("थाहा", M), ajhai: w("अझै", M), chineko: w("चिनेको", M), manche: w("मान्छे", M), khoj: w("खोज्नुपर्ने", M) };

// ---------- 1. "सरकार," he speaks up, politely ----------
const Address: React.FC = () => {
  const f = useCurrentFrame(), a = S.order - 8, k = ramp(f, T.sarkar - 4, T.sarkar + 7, ease.inOut);
  const calm = ps({ turn: 0.12, n: { x: -12, y: 216, b: -1, h: "rest" }, f: { x: 12, y: 217, b: 1, h: "rest" }, tilt: 2 }), raise = ps({ turn: 0.16, tilt: -4, nod: -2, lean: 1.5, n: { x: -14, y: 206, b: -1, h: "rest" }, f: { x: 74, y: -34 + Math.sin(f * 0.5) * 5, b: -1, h: "open", a: 176 + Math.sin(f * 0.5) * 6 } });
  return (
    <AbsoluteFill>
      <Clip src="loadshedding/stills/kathmandu-singha-durbar-gate-traffic-light-2017.jpg" a={a} b={T.dui + 12} zoom={[1.02, 1.12]} pos="50% 50%" grade="day" />
      <Dark top={0.45} bottom={0.4} />
      <Svg><Person id="ad" f={f} x={530} y={1480} s={2.3} shadow={false} pose={mixPose(calm, raise, k)} face={talk(FACE.hope, f >= T.sarkar && f < T.dui - 8 ? 0.3 + 0.3 * Math.sin(f * 1.2) : 0)} /></Svg>
      <Big rows={[[["सरकार,", T.sarkar, L.yellow]]]} top={236} size={220} st="pop" />
      <Tag style={{ left: 54, top: 1838 }} size={25}>तस्बिर: Janak Bhatta, CC BY-SA 4.0</Tag>
    </AbsoluteFill>
  );
};

// ---------- 2. a pair of socks for Rs 200 ----------
const Sock: React.FC<{ c?: string }> = ({ c = L.yellow }) => <g><path d="M -52 -150 H 46 V 20 C 46 40 60 52 88 62 C 140 80 150 140 96 148 H -4 C -44 148 -58 118 -56 84 Z" fill={c} /><path d="M -52 -150 H 46 V -112 H -53 Z" fill="#fff" /><path d="M -53 -84 H 46 V -62 H -53 Z M -54 -40 H 46 V -18 H -54 Z" fill={L.red} /><path d="M 92 62 C 146 80 152 142 96 148 H 66 C 104 130 108 92 74 56 Z" fill={L.red} /><path d="M -56 78 C -58 122 -44 148 -4 148 H 14 C -14 136 -22 104 -20 70 Z" fill={L.red} /></g>;
const Shop: React.FC = () => {
  const f = useCurrentFrame(), a = T.dui - 6, tag = boing(f, T.dui, 15), sw = Math.sin((f - T.dui) * 0.33) * 13 * Math.exp(-Math.max(0, f - T.dui) / 26), hop = boing(f, T.saman, 14), tap = f - T.online, done = boing(f, T.online + 5, 10), tilt = 10 * Math.cos((f - a) / 17);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(1100px 900px at 50% 42%, #2b6fe0, #143a86 62%, #0c2352)" }}>
      {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: rand(i * 3) * 1000, top: 300 + rand(i * 7) * 1300 - (f - a) * (0.6 + rand(i)), width: 26 + rand(i) * 40, height: 26 + rand(i) * 40, borderRadius: 14, background: "rgba(255,255,255,.09)", transform: `rotate(${f * (0.6 + rand(i)) + i * 40}deg)` }} />)}
      <div style={{ position: "absolute", inset: 0, perspective: 2000 }}><div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "50% 55%", transform: `rotateY(${tilt}deg) rotateX(${4 + 2 * Math.sin(f / 12)}deg)` }}>
        <Phone w={640} h={1080} style={{ left: 220, top: 478 }} bg="#fff">
          <div style={{ height: 118, paddingTop: 48, boxSizing: "border-box", textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: L.ink }}>Online पसल</div>
          <div style={{ margin: "14px 28px 0", height: 480, borderRadius: 34, background: "#e6efff" }} />
          <div style={{ margin: "20px 36px 0", fontFamily: F.dev, fontWeight: 800, fontSize: 52, lineHeight: 1.25, color: L.ink }}>मोजा, १ जोडी</div>
          <div style={{ margin: "0 36px", fontFamily: F.dev, fontWeight: 800, fontSize: 64, lineHeight: 1.25, color: L.red }}>रु. २००</div>
          <div style={{ position: "absolute", left: 28, right: 28, bottom: 36, height: 122, borderRadius: 34, background: done > 0 ? L.green : L.blue, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: F.dev, fontWeight: 800, fontSize: 52, transform: `scale(${1 - 0.07 * Math.max(0, 1 - Math.abs(tap - 1) / 4)})`, overflow: "hidden" }}>{done > 0 ? "Order भयो" : "Order गर्नुहोस्"}{tap >= 0 && tap < 14 && <div style={{ position: "absolute", left: 292 - tap * 26, top: 61 - tap * 26, width: tap * 52, height: tap * 52, borderRadius: 999, background: "rgba(255,255,255,.35)", opacity: 1 - tap / 14 }} />}</div>
        </Phone>
        <Svg>{[[-118, -10, L.yellow], [66, 8, "#8fd0ff"]].map(([dx, r, c], i) => <g key={i} transform={`translate(${528 + (dx as number)} ${880 - Math.abs(Math.sin(hop * 3.1)) * 90}) scale(${1.06 + 0.22 * hop}) rotate(${(r as number) + Math.sin(f / 6 + i) * 4})`}><Sock c={c as string} /></g>)}</Svg>
      </div></div>
      {tag > 0 && <div style={{ position: "absolute", left: 250, top: 204, transformOrigin: "50% -30%", transform: `scale(${tag}) rotate(${sw}deg)` }}><svg width={580} height={236} viewBox="0 0 580 236"><path d="M 290 0 V 36" stroke="#fff" strokeWidth={7} /><path d="M 40 60 Q 40 34 66 34 H 514 Q 540 34 540 60 V 204 Q 540 230 514 230 H 66 Q 40 230 40 204 Z" fill={L.yellow} /><circle cx={290} cy={56} r={13} fill="#143a86" /><Tx x={290} y={194} s={138}>रु. २००</Tx></svg></div>}
      <Tag style={{ left: 60, top: 1748 }} size={28}>काल्पनिक उदाहरण</Tag>
    </AbsoluteFill>
  );
};

// ---------- 3. the parcel on the map, word by word ----------
const PATH: [number, number][] = [[330, 560], [690, 600], [780, 860], [1170, 920], [1240, 1180], [1620, 1230]];
const SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
const along = (u: number): [number, number, number] => { let d = Math.max(0, Math.min(1, u)) * LEN; for (let i = 0; i < SEG.length; i++) { if (d <= SEG[i] || i === SEG.length - 1) { const t = d / SEG[i], a = PATH[i], b = PATH[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= SEG[i]; } return [0, 0, 0]; };
const RIDER: Look = { ...LOOK.worker, top: "jacket", c1: "#f28a2e", c1Sh: "#c4661a", c2: "#26303f", leg: "#3a4662", legSh: "#28314a" };
export const Scooter: React.FC<{ f: number; run?: number }> = ({ f, run = 1 }) => {
  const spin = f * 33 * run, bob = Math.sin(f * 1.4) * 3 * run, wheel = (x: number) => <g transform={`translate(${x} 262)`}><circle r={74} fill="#1a1e28" /><circle r={46} fill="#c9d1de" /><g transform={`rotate(${spin})`}>{[0, 60, 120].map((d) => <path key={d} d="M 0 -44 V 44" stroke="#6b7486" strokeWidth={9} transform={`rotate(${d})`} />)}</g><circle r={13} fill="#1a1e28" /></g>;
  return (
    <g>
      <ellipse cx={60} cy={338} rx={360} ry={26} fill="rgba(8,12,26,.3)" />{wheel(-170)}{wheel(292)}
      <g transform={`translate(0 ${bob})`}>
        <path d="M 292 262 L 214 -60" stroke="#3a4152" strokeWidth={22} strokeLinecap="round" />
        <path d="M -262 60 C -200 20 -60 14 40 28 C 66 70 60 150 46 214 H 170 C 196 150 176 40 188 -30 L 236 -40 C 262 60 262 150 236 250 C 190 268 40 266 -60 262 C -80 200 -200 180 -258 200 Z" fill={L.blue} /><path d="M -262 60 C -200 20 -60 14 40 28 C 48 44 50 62 50 78 C -60 62 -180 74 -262 104 Z" fill="#1b2130" /><path d="M 188 -30 L 236 -40 C 262 60 262 150 236 250 L 210 254 C 226 150 214 40 204 -34 Z" fill="#1f63c9" /><circle cx={246} cy={-18} r={22} fill="#fff6c9" stroke="#1b2130" strokeWidth={6} />
        <Person id="rd" look={RIDER} f={f} seed={5} x={-8} y={6} s={1} shadow={false} pack={false} pose={ps({ turn: 0.9, lean: 7, hturn: 0.95, ln: [96, 208], lf: [118, 208], n: { x: 176, y: 120, b: -1, h: "grip", a: -78 }, f: { x: 122, y: 118, b: -1, h: "grip", a: -78 } })} face={FACE.smile} />
        {/* open helmet, over the head of the rig */}
        <g transform="translate(26 -248) rotate(7)"><path d="M -48 -30 C -58 -92 -34 -126 4 -128 C 40 -128 52 -100 46 -72 L 14 -74 C -2 -74 -10 -62 -12 -46 L -14 -22 C -26 -14 -44 -16 -48 -30 Z" fill="#f4f6fb" stroke="#c3cad8" strokeWidth={3} /><path d="M 46 -72 L 14 -74 C 4 -74 -4 -70 -8 -62 L 62 -62 C 62 -70 56 -72 46 -72 Z" fill="#1b2130" /><path d="M -40 -96 C -20 -116 10 -118 36 -106" stroke={L.red} strokeWidth={10} fill="none" strokeLinecap="round" /></g>
        <path d="M 156 -66 L 218 -78" stroke="#1b2130" strokeWidth={17} strokeLinecap="round" /><path d="M 206 -78 L 194 -132" stroke="#1b2130" strokeWidth={6} /><ellipse cx={192} cy={-142} rx={20} ry={14} fill="#1b2130" />
        <rect x={-300} y={-142} width={196} height={180} rx={12} fill="#c98e55" stroke="#93602f" strokeWidth={5} /><rect x={-222} y={-142} width={40} height={180} fill="#ead3ac" /><rect x={-286} y={-22} width={66} height={42} rx={5} fill="#fffaf0" />
      </g>
    </g>
  );
};
const Pagoda: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy={6} rx={78} ry={16} fill="rgba(8,12,26,.2)" /><rect x={-60} y={-20} width={120} height={24} fill="#c9a27c" /><rect x={-38} y={-66} width={76} height={48} fill="#a2543a" /><path d="M -84 -58 L -30 -96 H 30 L 84 -58 Z" fill="#8a3f2c" /><rect x={-22} y={-116} width={44} height={24} fill="#a2543a" /><path d="M -58 -108 L -18 -144 H 18 L 58 -108 Z" fill="#8a3f2c" /><path d="M 0 -174 V -144" stroke={L.yellow} strokeWidth={9} strokeLinecap="round" /></g>;
const STEPS: [string, number][] = [["Confirmed", T.magauda - 2], ["Packed", T.kaha], ["Shipped", T.aipugyo + 4], ["Out for Delivery", T.bhanera + 3], ["Delivered", T.milcha + 2]];
const MapRide: React.FC = () => {
  const f = useCurrentFrame(), go = T.aipugyo - 1, end = T.milcha + 2, u = ramp(f, go, end, (t) => t < 0.5 ? 1.7 * t * t + 0.15 * t : 1 - (1.7 * (1 - t) * (1 - t) + 0.15 * (1 - t))), [x, y] = along(u), cur = STEPS.filter(([, q]) => f >= q).length - 1, z = 1.2 - 0.18 * Math.sin(Math.PI * u) + 0.12 * ramp(f, end, end + 10), pin = boing(f, end, 13);
  const pts = PATH.map((p) => p.join(" ")).join(" L "), run = f >= go && f < end ? 1 : 0.15;
  const lanes = ["M 60 300 L 330 560 L 240 900 L 420 1300 L 300 1800", "M 690 600 L 900 380 L 1300 420 L 1800 300", "M 780 860 L 560 1080 L 640 1500 L 520 1900", "M 1170 920 L 1420 760 L 1900 820", "M 1240 1180 L 1000 1400 L 1080 1800", "M 1620 1230 L 1500 1560 L 1720 1900 M 1620 1230 L 1960 1120", "M 330 560 L 120 700 M 640 1500 L 1040 1580 L 1500 1560"];
  return (
    <AbsoluteFill style={{ background: "#dfe7ee" }}>
      <Svg><g transform={`translate(540 1130) scale(${z}) translate(${-x} ${-y})`}>
        <rect x={-900} y={-700} width={3800} height={3600} fill="#e3e8df" />
        <path d="M -400 1180 C 100 1240 300 1010 700 1240 C 1000 1420 1300 1330 1500 1420 C 1800 1540 2100 1380 2600 1500" fill="none" stroke="#8fc4e8" strokeWidth={74} />
        {/* roofs, packed the way the old lanes are */}
        {Array.from({ length: 15 * 14 }).map((_, i) => { const c = i % 15, r = Math.floor(i / 15), bx = -500 + c * 176 + (rand(i) - 0.5) * 40, by = -300 + r * 172 + (rand(i + 90) - 0.5) * 36, bw = 104 + rand(i * 3) * 44, bh = 88 + rand(i * 5) * 44; if (Math.abs(bx + bw / 2 - x) > 760 || Math.abs(by + bh / 2 - y) > 1240 || rand(i * 11) > 0.9) return null; const rf = ["#cf8a63", "#e6d3b4", "#b9c4d0", "#d9a27b", "#efe6d2", "#c06f4e"][Math.floor(rand(i * 7) * 6)]; return <g key={i}><rect x={bx} y={by + 24} width={bw} height={bh} rx={5} fill="#7d6a58" opacity={0.85} /><rect x={bx} y={by} width={bw} height={bh} rx={5} fill={rf} /><path d={`M ${bx + 12} ${by + 12} H ${bx + bw - 12} V ${by + bh - 12} H ${bx + 12} Z`} fill="none" stroke="rgba(60,40,20,.18)" strokeWidth={5} />{rand(i * 13) > 0.6 && <rect x={bx + bw * 0.58} y={by + 14} width={30} height={26} rx={7} fill="#20242e" />}</g>; })}
        {lanes.map((d) => <path key={d} d={d} fill="none" stroke="#fdfdfb" strokeWidth={50} strokeLinejoin="round" strokeLinecap="round" />)}
        <path d={`M ${pts}`} fill="none" stroke="#fff" strokeWidth={84} strokeLinejoin="round" strokeLinecap="round" /><path d={`M ${pts}`} fill="none" stroke="#c8d3e2" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 40" /><path d={`M ${pts}`} fill="none" stroke={L.blue} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />
        <Pagoda x={500} y={800} s={1.1} /><Pagoda x={1420} y={1060} s={1.2} /><Pagoda x={1000} y={700} s={0.9} />
        {/* shop and door */}
        <g transform="translate(236 520)"><rect x={-96} y={-96} width={150} height={130} fill="#fff" stroke="#c3cad8" strokeWidth={4} /><path d="M -108 -96 H 66 L 54 -52 H -96 Z" fill={L.red} /><rect x={-40} y={-30} width={42} height={64} fill={L.woodDeep} /></g>
        <g transform="translate(1880 1190)"><path d="M -110 -70 L 0 -150 L 110 -70 V 64 H -110 Z" fill="#fff4dc" stroke="#c9a27c" strokeWidth={5} /><path d="M -130 -62 L 0 -160 L 130 -62" fill="none" stroke="#a9523a" strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" /><rect x={-34} y={-30} width={68} height={94} fill={L.woodDeep} /></g>
        <g transform={`translate(${x} ${y - 106}) scale(0.4)`}><Scooter f={f} run={run} /></g>
        {f < go + 2 && (() => { const c = ramp(f, T.kaha - 4, T.kaha + 3); return <g transform={`translate(${196 + 60 * ramp(f, go - 6, go + 2)} ${330 + 100 * ramp(f, go - 6, go + 2) - 12 * Math.sin(f / 5)}) scale(${1 - 0.6 * ramp(f, go - 5, go + 2)})`} opacity={1 - ramp(f, go - 2, go + 2)}><rect x={-70} y={-60} width={140} height={116} rx={8} fill="#c98e55" stroke="#93602f" strokeWidth={5} /><path d={`M -70 -60 L ${-120 + 120 * c} ${-104 + 44 * c} M 70 -60 L ${120 - 120 * c} ${-104 + 44 * c}`} stroke="#93602f" strokeWidth={14} strokeLinecap="round" /></g>; })()}
        {pin > 0 && <g transform={`translate(1880 996) scale(${pin})`}><path d="M 0 40 C -70 -40 -84 -70 -84 -104 A 84 84 0 1 1 84 -104 C 84 -70 70 -40 0 40 Z" fill={L.green} /><path d="M -38 -104 L -10 -76 L 42 -130" fill="none" stroke="#fff" strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" /></g>}
      </g></Svg>
      <div style={{ position: "absolute", left: 50, right: 50, top: 226, height: 262, borderRadius: 40, background: "rgba(255,255,255,.96)", boxShadow: "0 30px 70px -26px rgba(5,11,24,.6)", overflow: "hidden" }}>
        {cur >= 0 && (() => { const [t, q] = STEPS[cur], p = ramp(f, q, q + 6, ease.out); return <div style={{ position: "absolute", left: 44, right: 30, top: 14, fontFamily: F.en, fontWeight: 800, fontSize: 104, letterSpacing: -4, lineHeight: "138px", color: cur === 4 ? L.green : L.ink, whiteSpace: "nowrap", transform: `translateY(${(1 - p) * 90}px)`, opacity: p }}>{t}</div>; })()}
        <svg width={980} height={86} style={{ position: "absolute", left: 0, bottom: 14 }}><path d="M 82 42 H 898" stroke="#dbe2ec" strokeWidth={14} strokeLinecap="round" /><path d={`M 82 42 H ${82 + 204 * Math.max(0, cur - 1 + (cur > 0 ? ramp(f, STEPS[cur][1], STEPS[cur][1] + 7) : 0))}`} stroke={L.green} strokeWidth={14} strokeLinecap="round" />{STEPS.map(([t, q], i) => { const p = boing(f, q, 11); return <g key={t} transform={`translate(${82 + i * 204} 42)`}><circle r={24} fill="#dbe2ec" /><g transform={`scale(${p})`}><circle r={33} fill={L.green} /><path d="M -14 1 L -4 11 L 15 -10" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g></g>; })}</svg>
      </div>
      <Tag style={{ left: 54, top: 1748 }} size={28}>दृश्यात्मक प्रस्तुति</Tag>
    </AbsoluteFill>
  );
};

// ---------- 4. the file goes from desk to desk, and nobody outside can see where ----------
const OFF: Look[] = [LOOK.officer, { ...LOOK.didi, badge: true, c1: "#4d5f96", c1Sh: "#384775", c2: "#c8304a" }, { ...LOOK.officer, hair: "crop", glasses: false, age: 0.2, c1: "#6a5a48", c1Sh: "#4c4033", skin: "#a96f49", skinSh: "#875333" }];
const DX = [360, 1040, 1720], HOP: [number, number, number][] = [[T.office + 2, 470, 1130], [T.bujha + 8, 1130, 1810], [T.kaha2 - 7, 1810, 2400]]; // frame, from x, to x
const filePos = (f: number): [number, number, number] => { let x = 470, y = 1112, r = 0; HOP.forEach(([q, a, b], i) => { const p = ramp(f, q, q + 12, ease.inOut); if (f >= q) { x = a + (b - a) * p; y = 1112 - Math.sin(p * Math.PI) * 210 - (i === 2 ? p * 130 : 0); r = Math.sin(p * Math.PI) * 16; } }); return [x, y, r]; };
const GovFile: React.FC<{ hot?: boolean }> = ({ hot = true }) => <g><rect x={-104} y={-26} width={208} height={26} rx={4} fill="#e8dcc0" /><rect x={-110} y={-58} width={220} height={36} rx={5} fill={hot ? "#e0a24a" : "#d9b98a"} stroke="#8a6a48" strokeWidth={4} /><path d="M -30 -58 V 0 M 34 -58 V 0" stroke={L.red} strokeWidth={10} /></g>;
const DeskToDesk: React.FC = () => {
  const f = useCurrentFrame(), [fx, fy, fr] = filePos(f), cam = Math.max(-60, filePos(f - 3)[0] - 540), gone = ramp(f, HOP[2][0] + 12, HOP[2][0] + 17), stage = HOP.filter(([q]) => f >= q + 6).length, glitch = f % 7 < 2 ? (rand(f) - 0.5) * 22 : 0;
  return (
    <AbsoluteFill style={{ background: "#e6dcc4" }}>
      <Svg><g transform={`translate(${-cam} 40)`}>
        <rect x={-300} y={-100} width={3700} height={2100} fill="#e9dfc7" /><rect x={-300} y={940} width={3700} height={600} fill="#b5cdc2" /><rect x={-300} y={928} width={3700} height={14} fill={L.mintDeep} /><rect x={-300} y={FLOOR} width={3700} height={500} fill="#c7b493" />
        {DX.map((d, i) => <g key={d}>{i < 3 && <Shelf x={d + 190} y={640} w={250} rows={2} rh={124} />}<rect x={d - 330} y={760} width={200} height={76} rx={8} fill="#1c4f94" /><Tx x={d - 230} y={813} s={50} c="#fff">{["दर्ता", "शाखा", "प्रमुख"][i]}</Tx></g>)}
        {DX.map((d, i) => { const q = HOP[i][0], here = i === 0 ? S.file - 10 : HOP[i - 1][0] + 12, push = ramp(f, q - 5, q, ease.in) * (1 - ramp(f, q + 5, q + 16, ease.inOut)), rd = ramp(f, here, here + 6) * (1 - ramp(f, q + 4, q + 12)); return (
          <g key={i}><Person id={`of-${i}`} look={OFF[i]} f={f} seed={i * 5 + 2} x={d} y={1140} s={1.42} hideLegs shadow={false} pack={false} pose={mixPose(ps({ nod: 2 + rd * 13, lean: Math.sin(f / 9 + i) * 1.5 + rd * 2, tilt: rd * 3, n: { x: 62, y: 146, b: -1, h: "rest" }, f: { x: 62, y: 150, b: -1, h: "rest" } }), ps({ lean: 11, nod: 3, n: { x: 158, y: 118, b: -1, h: "open", a: -86 }, f: { x: 112, y: 140, b: -1, h: "open", a: -80 } }), push)} face={push > 0.4 ? FACE.calm : rd > 0.4 ? FACE.look : FACE.flat} />
            <rect x={d - 210} y={1150} width={560} height={32} rx={6} fill="#c48b55" /><rect x={d - 190} y={1182} width={520} height={318} fill={L.wood} /><rect x={d - 160} y={1214} width={200} height={250} rx={6} fill="none" stroke={L.woodDeep} strokeWidth={5} opacity={0.6} />
            <g transform={`translate(${d - 130} 1150) scale(.8)`}><GovFile hot={false} /><g transform="translate(8 -58)"><GovFile hot={false} /></g></g></g>); })}
        {/* the record room: it goes in, and looks like every other file */}
        <Shelf x={2160} y={600} w={560} rows={7} rh={126} />
        <g transform={`translate(${fx} ${fy + 38}) rotate(${fr})`} opacity={1 - gone}><GovFile /></g>
        {f < HOP[2][0] + 14 && <g transform={`translate(${fx} ${fy - 60 + Math.sin(f / 4) * 7})`}><path d="M 0 34 C -40 -14 -52 -34 -52 -58 A 52 52 0 1 1 52 -58 C 52 -34 40 -14 0 34 Z" fill={L.red} /><Tx x={0} y={-34} s={74} c="#fff">?</Tx></g>}
        {gone > 0 && [0, 1, 2, 3, 4].map((i) => { const p = boing(f, HOP[2][0] + 10 + i * 1.5, 9); return <g key={i} transform={`translate(${[2300, 2600, 2420, 2650, 2260][i]} ${[790, 860, 1050, 1240, 1290][i]}) scale(${p}) rotate(${(i % 2 ? 1 : -1) * 10 + Math.sin(f / 5 + i) * 5})`}><circle r={82} fill={L.red} stroke="#fff" strokeWidth={8} /><Tx x={0} y={42} s={128} c="#fff">?</Tx></g>; })}
      </g></Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 700, background: "linear-gradient(180deg,rgba(9,23,47,.94) 0 62%,rgba(9,23,47,0))" }} />
      <Big rows={[[["सामानको", S.file], ["Tracking", S.file + 5], ["हुन्छ।", S.file + 10]], [["File", T.file, L.yellow], ["को", T.file + 3, L.yellow], ["किन", T.file + 7, L.yellow], ["नहुने?", T.file + 11, L.yellow]]]} top={222} size={[74, 100]} st="flip" lh={1.2} />
      <div style={{ position: "absolute", left: 230, top: 476, width: 620, height: 130, borderRadius: 30, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 26, fontFamily: F.en, fontWeight: 800, fontSize: 56, letterSpacing: -1, color: L.ink, boxShadow: "0 26px 60px -20px rgba(0,0,0,.6)" }}>File Status<span style={{ color: L.red, fontSize: 92, minWidth: 150, transform: `translateX(${glitch}px) skewX(${glitch}deg) scale(${1 + 0.12 * boing(f, HOP[Math.max(0, stage - 1)][0] + 6, 10)})`, display: "inline-block" }}>???</span></div>
    </AbsoluteFill>
  );
};

// ---------- 5. so he looks for somebody he knows ----------
const NAMES = ["आमा", "भाइ", "मिल्ने साथी", "Plumber दाइ", "घरबेटी", "काका", "Bike बनाउने दाइ", "Office मा चिनेको दाइ", "फुपू", "छिमेकी"], PICK = 7;
const Contacts: React.FC = () => {
  const f = useCurrentFrame(), a = T.thaha - 6, o = track(f, [[0, 0], [a + 2, 2.6, 11], [T.ajhai - 7, 4.6, 9], [T.chineko - 9, PICK, 9]] as [number, number, number?][], (x, y, t) => x + (y - x) * t), hit = ramp(f, T.chineko - 1, T.chineko + 4), fl = [a + 2, T.ajhai - 7, T.chineko - 9].reduce((m, q) => (f >= q - 2 && f < q + 6 ? Math.max(m, Math.sin(((f - q + 2) / 8) * Math.PI)) : m), 0);
  const look = ps({ n: { x: 42, y: 100 - fl * 5, b: -1, h: "grip", a: -160 }, f: { x: 30, y: 108 - fl * 40, b: -1, h: "point", a: -150 - fl * 26 }, nod: 12, tilt: fl * 2, lean: 2 }), found = ps({ n: { x: 48, y: 88, b: -1, h: "grip", a: -160 }, f: { x: 20, y: 130, b: -1, h: "open", a: -60 }, nod: 3, tilt: -7, lean: -3 });
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <Svg style={{ filter: "blur(7px) brightness(.62)" }}><g transform="translate(-160 -120) scale(1.3)"><OfficeBack f={f} clock={1005} token="४७" dusk={1} /></g></Svg>
      <AbsoluteFill style={{ background: "linear-gradient(90deg,rgba(9,23,47,.72),rgba(9,23,47,.12))" }} />
      <Svg><Person id="ct" f={f} x={842} y={1520} s={2.3} flip shadow={false} pose={mixPose(look, found, hit)} face={mixFace(FACE.look, FACE.worry, hit)} propN={<PhoneInHand />} /></Svg>
      <div style={{ position: "absolute", left: 44, top: 470, width: 640, height: 1060, perspective: 1500, perspectiveOrigin: "50% 50%" }}>
        {NAMES.map((n, i) => { const an = (i - o) * 0.36, on = i === PICK ? hit : 0; if (Math.abs(an) > 1.35) return null; return (
          <div key={n} style={{ position: "absolute", left: 0, top: 455, width: 640, height: 146, transform: `translateY(${Math.sin(an) * 520}px) translateZ(${(Math.cos(an) - 1) * 420}px) rotateX(${(-an * 180) / Math.PI * 0.8}deg) scale(${1 + 0.05 * on})`, opacity: Math.cos(an) * (i === PICK ? 1 : 1 - 0.45 * hit), borderRadius: 34, background: on > 0 ? L.yellow : "#fff", display: "flex", alignItems: "center", gap: 24, padding: "0 26px", boxSizing: "border-box", boxShadow: "0 26px 50px -22px rgba(0,0,0,.7)", fontFamily: F.dev, fontWeight: 800, fontSize: 49, color: L.ink, whiteSpace: "nowrap", zIndex: Math.round(Math.cos(an) * 100) }}><div style={{ flex: "none", width: 90, height: 90, borderRadius: 45, background: ["#7fb0a4", "#c98e55", "#5d86c9", "#a9523a", "#8f7bc4"][i % 5], display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={18} r={12} fill="#fff" /><path d="M 5 52 C 6 30 48 30 49 52 Z" fill="#fff" /></svg></div>{i === PICK ? "Office मा चिनेको दाइ" : n}</div>); })}
      </div>
      <Big rows={[[["चिनेको", T.chineko, L.yellow], ["मान्छे?", T.manche - 5, L.yellow]]]} top={262} size={150} st="swing" />
      <Tag style={{ left: 54, top: 1748 }} size={28}>काल्पनिक उदाहरण</Tag>
    </AbsoluteFill>
  );
};

// ---------- 6. what we ask for: the same kind of tracking for a file (proposed) ----------
const Tracker: React.FC = () => {
  const f = useCurrentFrame(), a = T.khoj - 6, rows = ["Received", "Under Review", "Approved", "Ready for Collection"], r = 15 * (1 - ramp(f, a, a + 26, ease.out));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(1000px 900px at 50% 46%, #1f5a4d, #0f3140 60%, #09172F)" }}>
      <Big rows={[[["File", a + 3], ["पनि", a + 5], ["Track!", a + 7, L.greenHi]]]} top={236} size={140} st="blur" />
      <div style={{ position: "absolute", inset: 0, perspective: 2000 }}><div style={{ position: "absolute", inset: 0, transformOrigin: "50% 50%", transform: `rotateY(${-r}deg) rotateX(${r * 0.4}deg)` }}>
        <Phone w={760} h={1090} style={{ left: 160, top: 454 }} bg="#f4f6fb">
          <div style={{ height: 190, background: "#14315f", color: "#fff", padding: "62px 36px 0", boxSizing: "border-box", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.en, fontWeight: 800, fontSize: 52 }}><span>File Tracker</span><span style={{ background: L.yellow, color: L.ink, borderRadius: 18, padding: "4px 24px 10px", fontFamily: F.dev, fontSize: 42 }}>प्रस्तावित</span></div>
          <div style={{ margin: "26px 30px 0", borderRadius: 26, background: "#fff", padding: "14px 30px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: F.en, fontWeight: 700, fontSize: 42, color: L.ink }}><span>Application ID</span><span style={{ fontFamily: F.dev, fontWeight: 800, color: L.blue }}>नमुना</span></div>
          <svg width={14} height={480} style={{ position: "absolute", left: 76, top: 400 }}><path d="M 7 0 V 470" stroke="#dbe2ec" strokeWidth={12} strokeLinecap="round" /><path d={`M 7 0 V ${470 * ramp(f, a + 3, a + 14, (t) => t)}`} stroke={L.green} strokeWidth={12} strokeLinecap="round" /></svg>
          {rows.map((t, i) => { const q = a + 3 + i * 3, p = ramp(f, q - 2, q + 5), last = i === 3 && f >= q; return <div key={t} style={{ position: "absolute", left: 40, right: 26, top: 352 + i * 158, height: 116, display: "flex", alignItems: "center", gap: 28, fontFamily: F.en, fontWeight: 800, fontSize: 54, letterSpacing: -1.5, color: p > 0.4 ? L.ink : "#a7b1c4", whiteSpace: "nowrap" }}><div style={{ flex: "none", width: 84, height: 84, borderRadius: 42, background: "#dbe2ec" }}><Tick a={q} s={84} /></div><span style={last ? { background: "#d5f6e6", borderRadius: 20, padding: "6px 18px 10px", marginLeft: -12, color: "#0d7d4f" } : undefined}>{t}</span></div>; })}
        </Phone>
      </div></div>
    </AbsoluteFill>
  );
};

export const orderShots = (): Cut[] => [
  { a: S.order, how: "iris", at: [540, 900], el: <Address /> },
  { a: T.dui - 5, how: "push", half: 6, el: <Shop /> },
  { a: T.magauda - 4, how: "dive", at: [540, 1200], half: 6, punch: [T.milcha + 2], el: <MapRide /> },
  { a: S.file, how: "fold", half: 7, el: <DeskToDesk /> },
  { a: T.thaha - 3, how: "stack", half: 7, el: <Contacts /> },
  { a: T.khoj - 3, how: "flip", half: 5, el: <Tracker /> },
];
export const orderFx = (): Fx[] => [
  { f: T.dui, s: "coin", v: 0.7 }, { f: T.saman, s: "pop", v: 0.6 }, { f: T.online, s: "click" }, { f: T.online + 5, s: "confirm", v: 0.7 },
  { f: T.kaha, s: "paper", v: 0.6 }, { f: T.aipugyo, s: "scooter", v: 0.7 }, ...STEPS.slice(1, 4).map(([, q]) => ({ f: q, s: "track", v: 0.6 })), { f: T.milcha + 2, s: "ding" },
  ...HOP.map(([q]) => ({ f: q, s: "paper", v: 0.7 })), ...HOP.map(([q]) => ({ f: q + 12, s: "thud", v: 0.5 })), { f: HOP[2][0] + 15, s: "buzz", v: 0.5 },
  ...[T.thaha - 4, T.ajhai - 7, T.chineko - 9].map((q) => ({ f: q, s: "scroll", v: 0.7 })), { f: T.chineko, s: "click", v: 0.7 },
  ...[0, 1, 2, 3].map((i) => ({ f: T.khoj - 3 + i * 3, s: i === 3 ? "verify" : "tick", v: 0.6 })),
];
