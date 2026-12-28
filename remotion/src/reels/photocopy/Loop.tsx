import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, GLASS, L, boing, ease, ramp, rand, type Fx } from "./kit";
import { Big, Bubble, Svg, Tag, Tx, np, type Cut } from "./Days";
import { FACE, Person, mixFace, mixPose as mixP, ps, track, walk } from "./Person";
import { CopyShop, GovBuilding, hipY } from "./Sets";
import { S, atFrom } from "./timing";

// Scene 02: the state makes the papers, then asks for copies of the same papers. A small planet of offices and copy shops that never ends.
const w = (p: string) => atFrom(p, S.loop), T = { nag: w("नागरिकता"), n2: w("बनाइदिन्छ"), nid: w("राष्ट्रिय"), n3: atFrom("बनाइदिन्छ", w("राष्ट्रिय")), ani: w("अनि"), tyahi: w("त्यही"), ma: w("म को"), pra: w("प्रमाणित"), kati: w("कति"), photo: atFrom("Photocopy", w("कति")), bujh: w("बुझाउनुपर्ने") };
const PASS = atFrom("सरकारले", w("राष्ट्रिय")) - 2, WALK = T.ani - 4, PLANET = T.pra - 12;

// three made-up documents: no real person, no number
type D = { a: number; stamp: number; x: number; y: number; r: number; w: number; h: number; name: string; el: React.ReactNode };
const face = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-42} y={-52} width={84} height={104} rx={6} fill="#cfdcef" /><circle cx={0} cy={-10} r={21} fill="#8f9bb8" /><path d="M -34 52 C -32 20 32 20 34 52 Z" fill="#8f9bb8" /></g>;
const bars = (x: number, y: number, n: number, W: number, c = "#aeb8c8") => Array.from({ length: n }).map((_, i) => <rect key={i} x={x} y={y + i * 27} width={W * (0.6 + rand(i * 3.3 + x) * 0.4)} height={12} rx={6} fill={c} />);
const DOCS: D[] = [
  { a: T.nag, stamp: T.n2, x: 296, y: 610, r: -4, w: 440, h: 300, name: "नागरिकता", el: <g><rect width={440} height={300} rx={14} fill="#f6efdc" /><rect x={10} y={10} width={420} height={280} rx={8} fill="none" stroke="#b69b62" strokeWidth={3} /><Tx x={220} y={52} s={32} c="#7a2f2a">नेपाली नागरिकताको प्रमाणपत्र</Tx>{face(82, 160, 1.05)}{bars(150, 104, 5, 250)}<Tx x={82} y={262} s={20} c="#8b7a55">नमुना</Tx></g> },
  { a: T.nid, stamp: T.n3 - 10, x: 776, y: 850, r: 4, w: 440, h: 278, name: "राष्ट्रिय परिचयपत्र", el: <g><rect width={440} height={278} rx={22} fill="#e2ecfb" /><path d="M 0 60 V 22 A 22 22 0 0 1 22 0 H 418 A 22 22 0 0 1 440 22 V 60 Z" fill="#1c4f94" /><Tx x={220} y={42} s={30} c="#fff">राष्ट्रिय परिचयपत्र</Tx><rect x={24} y={84} width={62} height={46} rx={8} fill="#d8b25a" /><path d="M 24 107 H 86 M 45 84 V 130 M 65 84 V 130" stroke="#9b7a2c" strokeWidth={2.4} />{face(362, 160, 1.05)}{bars(112, 96, 3, 180, "#9fb3d3")}{bars(24, 186, 2, 260, "#9fb3d3")}<Tx x={362} y={250} s={20} c="#5d7298">नमुना</Tx></g> },
  { a: PASS, stamp: T.n3, x: 330, y: 1110, r: -3, w: 290, h: 390, name: "राहदानी", el: <g><rect width={290} height={390} rx={18} fill="#174a37" /><rect x={14} y={14} width={262} height={362} rx={10} fill="none" stroke="#d8b25a" strokeWidth={2.6} opacity={0.7} /><Tx x={145} y={78} s={40} c="#e7c877">राहदानी</Tx><Tx x={145} y={330} s={30} c="#e7c877" en>PASSPORT</Tx><circle cx={145} cy={190} r={58} fill="none" stroke="#e7c877" strokeWidth={5} /><path d="M 97 206 L 126 164 L 144 190 L 162 158 L 194 206 Z" fill="#e7c877" /><Tx x={145} y={362} s={20} c="#e7c877">नमुना</Tx></g> },
];
const Card: React.FC<{ d: D; i: number }> = ({ d, i }) => {
  const f = useCurrentFrame(), p = boing(f, d.a - 3, 18), st = boing(f, d.stamp, 10), go = ramp(f, WALK - 4 + i * 2, WALK + 14 + i * 2, ease.inOut), x = 540 + (d.x - 540) * p, y = 1290 + (d.y - 1290) * p;
  if (p <= 0 || go >= 1) return null;
  const X = x + (540 - x) * go, Y = y + (1230 - y) * go + Math.sin(f / 16 + i * 2) * 7, k = (0.24 + 0.76 * p) * (1 - 0.8 * go);
  return (
    <div style={{ position: "absolute", left: X - d.w / 2 - 26, top: Y - d.h / 2 - 26, width: d.w + 52, height: d.h + 104, transform: `rotate(${d.r * p + (1 - p) * 20 + Math.sin(f / 21 + i) * 1.2}deg) scale(${k})`, opacity: 1 - ramp(go, 0.8, 1) }}>
      <div style={{ ...GLASS, position: "absolute", inset: 0, background: "rgba(255,255,255,.18)", border: "2px solid rgba(255,255,255,.6)" }} />
      <svg width={d.w} height={d.h} style={{ position: "absolute", left: 26, top: 26, borderRadius: 16, boxShadow: "0 24px 46px -22px rgba(5,11,24,.7)" }}>{d.el}</svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,.5)", whiteSpace: "nowrap" }}>{d.name}</div>
      {st > 0 && <div style={{ position: "absolute", right: -30, bottom: 66, transform: `rotate(9deg) scale(${2 - Math.min(1, st)})`, opacity: Math.min(1, st * 2), background: L.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 32, padding: "4px 20px 9px", borderRadius: 12, whiteSpace: "nowrap", boxShadow: "0 14px 30px -10px rgba(0,0,0,.6)" }}>सरकारले बनाएको</div>}
    </div>
  );
};
const City: React.FC<{ x?: number }> = ({ x = 0 }) => <g transform={`translate(${x} 0)`}>{Array.from({ length: 30 }).map((_, i) => { const W = 54 + rand(i * 1.7) * 46, h = 100 + rand(i * 2.9) * 240, X = -60 + i * 48; return <g key={i}><rect x={X} y={1500 - h} width={W} height={h} fill={["#16315c", "#1b3a6b", "#122a51"][i % 3]} />{Array.from({ length: Math.floor(h / 44) }).map((_, r) => <rect key={r} x={X + 12} y={1514 - h + r * 44} width={12} height={16} fill={rand(i * 9 + r) > 0.55 ? "#ffd98a" : "#26487f"} opacity={0.85} />)}</g>; })}</g>;
const Made: React.FC = () => {
  const f = useCurrentFrame(), lit = [T.nag, T.nid, PASS].some((q) => f >= q - 4 && f < q + 8) ? 1 : 0;
  const mv = f >= WALK, x = -140 + 560 * ramp(f, WALK, T.ma - 2, ease.out), stop = f >= T.ma - 4;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0c2145 0%,#1a3f78 55%,#4a6fa5 78%)" }}>
      <Svg><City /><rect y={1492} width={1080} height={428} fill="#23314e" /><rect y={1492} width={1080} height={14} fill="#46587d" />
        <GovBuilding x={mv ? 540 + 170 * ramp(f, WALK, T.ma, ease.inOut) : 540} y={1500} s={1.12} lit={lit} />
        {mv && <Person id="lp" f={f} x={x} y={hipY(1.22)} s={1.22} pose={stop ? track(f, [[0, ps({ n: { x: 58, y: 118, b: -1, h: "open", a: -84 } })], [T.ma, ps({ n: { x: 40, y: 60, b: -1, h: "open", a: -165 }, f: { x: 92, y: 96, b: -1, h: "open", a: -112 }, tilt: -5, lean: -2 }), 10]], mixP) : walk((f - WALK) / 9, { n: { x: 52, y: 128, b: -1, h: "grip", a: -84 } })} face={stop ? FACE.huh : FACE.look} propN={<DocFan />} />}
      </Svg>
      {DOCS.map((d, i) => <Card key={i} d={d} i={i} />)}
      <Big rows={[[["नागरिकता", T.nag - 2, L.yellow]]]} top={250} size={132} out={T.nid - 6} st="swing" />
      <Big rows={[[["राष्ट्रिय परिचयपत्र", T.nid - 2, L.yellow]]]} top={250} size={112} out={WALK - 2} st="swing" />
      <Big rows={[[["त्यही", T.tyahi - 2]], [["सरकारलाई…", T.tyahi + 6, L.yellow]]]} top={222} size={[126, 146]} st="swing" />
      <Bubble a={T.ma - 1} text="म को हुँ?" size={92} style={{ left: 470, top: 610 }} />
    </AbsoluteFill>
  );
};
const DocFan: React.FC = () => <g transform="rotate(-10 0 20)">{[["#174a37", 14], ["#e2ecfb", 0], ["#f6efdc", -14]].map(([c, r], i) => <g key={i} transform={`rotate(${r} 0 60)`}><rect x={-38} y={-48} width={76} height={104} rx={6} fill={c as string} stroke="rgba(10,20,40,.25)" strokeWidth={2} />{i === 2 && <><rect x={-28} y={-34} width={24} height={30} fill="#a9b7cc" /><path d="M 4 -28 H 28 M 4 -16 H 24 M -28 10 H 28 M -28 24 H 20" stroke="#9aa6ba" strokeWidth={5} strokeLinecap="round" /></>}</g>)}</g>;

// ---------- the little planet ----------
const LABEL = ["सरकारी कार्यालय", "फोटोकपी पसल", "अर्को सरकारी कार्यालय", "फेरि Photocopy", "सरकारी कार्यालय", "फोटोकपी पसल"];
const Pile: React.FC<{ n: number }> = ({ n }) => <g transform="translate(-6 24)">{Array.from({ length: n }).map((_, i) => <rect key={i} x={-46 + (rand(i * 3) - 0.5) * 12} y={-8 - i * 7.5} width={104} height={7} rx={2} fill={i % 3 ? "#fffdf6" : "#dfe5ee"} stroke="#b9c1cf" strokeWidth={0.8} transform={`rotate(${(rand(i * 7) - 0.5) * 5})`} />)}</g>;
const Planet: React.FC = () => {
  const f = useCurrentFrame(), a = PLANET, R = 560, cx = 540, cy = 1800, t = f - a, spin = -(t * 1.0 + 0.012 * t * t), n = Math.min(34, Math.floor(4 + Math.max(0, t) * 0.33)), step = 60;
  const hits = [0, 1, 2, 3, 4].map((i) => i);
  const cnt = Math.max(1, Math.floor(-spin / step) + 1), kick = boing(f, T.photo, 14);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%,#2d62ad 0%,#12294f 46%,#070f22 100%)" }}>
      <Svg>
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rand(i * 1.3) * 1080} cy={rand(i * 2.7) * 1100} r={1.4 + rand(i) * 2.4} fill="#cfe2ff" opacity={0.35 + 0.4 * Math.sin(f / 9 + i)} />)}
        <g transform={`rotate(${spin} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={R + 10} fill="#79a98b" /><circle cx={cx} cy={cy} r={R - 26} fill="#5f8f74" /><circle cx={cx} cy={cy} r={R - 150} fill="#4b7860" /><circle cx={cx} cy={cy} r={R - 86} fill="none" stroke="#e9f1dc" strokeWidth={9} strokeDasharray="46 34" opacity={0.75} />
          {LABEL.map((_, i) => <g key={i} transform={`rotate(${i * step + 24} ${cx} ${cy})`}>{i % 2 ? <CopyShop x={cx} y={cy - R - 4} s={0.66} flash={(f + i * 5) % 14 < 7 ? 1 : 0.15} /> : <GovBuilding x={cx} y={cy - R - 4} s={0.5} />}</g>)}
          {Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`rotate(${i * step + 54} ${cx} ${cy})`}><rect x={cx - 6} y={cy - R - 70} width={12} height={70} fill="#6b4a2c" /><circle cx={cx} cy={cy - R - 96} r={42} fill="#3f8a5c" /><circle cx={cx + 22} cy={cy - R - 76} r={28} fill="#4d9d6b" /></g>)}
        </g>
        <Person id="pl" f={f} x={500} y={cy - R - 378 * 0.88 + 11} s={0.88} shadow={false} pose={walk(t / (8 - Math.min(2.6, t * 0.03)), { lean: 5, n: { x: 72, y: 104, b: -1, h: "open", a: -88 }, f: { x: 82, y: 104, b: -1, h: "open", a: -88 }, tilt: 3 }, 84)} face={mixFace(FACE.look, FACE.tired, ramp(f, T.kati, T.photo))} propN={<g transform="rotate(88) translate(14 -20)"><Pile n={n} /></g>} />
      </Svg>
      <Big rows={[[["कति पटक", T.kati - 2]], [["Photocopy?", T.photo - 2, L.yellow]]]} top={214} size={[142, 164]} st="echo" lh={1.06} />
      <div style={{ position: "absolute", right: 62, top: 720, transform: `scale(${0.85 + 0.15 * kick}) rotate(5deg)`, background: L.ivory, borderRadius: 24, padding: "10px 30px 16px", fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: L.ink, boxShadow: "0 24px 50px -20px rgba(0,0,0,.7)", opacity: ramp(f, PLANET + 8, PLANET + 14) }}>Copy <span style={{ color: L.red }}>× {np(cnt * 3)}</span></div>
      {hits.length > 0 && <Tag style={{ left: 62, top: 742 }} size={34} a={PLANET + 4} tone="light">{LABEL[Math.min(5, Math.max(0, Math.floor((-spin + 14) / step)))]}</Tag>}
    </AbsoluteFill>
  );
};
export const loopShots = (): Cut[] => [
  { a: S.loop, how: "stack", type: "swing", punch: [T.nag, T.nid], half: 7, el: <Made /> },
  { a: PLANET, how: "iris", at: [520, 1180], type: "echo", punch: [T.photo], el: <Planet /> },
];
export const loopFx = (): Fx[] => [
  { f: T.nag - 2, s: "pop", v: 0.7 }, { f: T.n2, s: "stamp", v: 0.7 }, { f: T.nid - 2, s: "pop", v: 0.7 }, { f: T.n3 - 10, s: "stamp", v: 0.7 }, { f: PASS - 2, s: "pop", v: 0.6 }, { f: T.n3, s: "stamp", v: 0.7 }, { f: WALK + 2, s: "paper", v: 0.6 },
  ...[0, 9, 18, 27].map((k) => ({ f: WALK + 4 + k, s: "step", v: 0.4 })), { f: T.ma, s: "pop", v: 0.7 },
  { f: PLANET + 4, s: "copier", v: 0.55 }, { f: T.kati, s: "eject", v: 0.5 }, { f: T.photo, s: "copier", v: 0.7 }, { f: T.photo + 14, s: "eject", v: 0.5 }, { f: T.bujh, s: "folder", v: 0.6 },
];
