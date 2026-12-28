import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, boing, ease, ramp, rand, type Fx } from "./kit";
import { Big, Svg, Tag, Tx, type Cut } from "./Days";
import { S, atFrom } from "./timing";

// Scene 05: one picture for the whole comparison. Us above, the government below; only the second line of each half changes.
// Then the real line, once more.
const w = (p: string, m = S.fine - 4) => atFrom(p, m);
const T = { hami: w("हामीले"), sar: w("सरकारलाई"), tax: w("Tax"), dhilo: w("ढिलो"), fine: w("Fine"), sarle: w("सरकारले"), dhilo2: w("ढिलो", w("काम")), ni: w("नि"), arko: w("अर्को", S.again - 6), din: w("दिन", S.again - 6), feri: w("फेरि", S.again - 6), line: w("लाइन", S.again - 6) };
const A = S.fine + 8, B = S.again + 14;

const Cobweb: React.FC<{ p: number }> = ({ p }) => <g stroke="rgba(255,255,255,.7)" strokeWidth={3} fill="none">{[0, 18, 38, 60, 80].map((d) => { const r = (d * Math.PI) / 180; return <path key={d} d={`M 0 0 L ${-Math.cos(r) * 330 * p} ${Math.sin(r) * 330 * p}`} />; })}{[90, 160, 230, 300].filter((r) => r < 330 * p).map((r) => <path key={r} d={[0, 18, 38, 60, 80].map((d, i) => { const q = (d * Math.PI) / 180, m = i ? ((([0, 18, 38, 60, 80][i - 1] + d) / 2) * Math.PI) / 180 : 0; return i ? `Q ${-Math.cos(m) * r * 0.86} ${Math.sin(m) * r * 0.86} ${-Math.cos(q) * r} ${Math.sin(q) * r}` : `M ${-r} 0`; }).join(" ")} />)}</g>;
// the same file, never opened, tied in red tape, dust settling on it
const TiedFile: React.FC<{ x: number; y: number; s: number; age: number }> = ({ x, y, s, age }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={138} rx={410} ry={26} fill="rgba(20,12,4,.4)" />{[4, 3, 2, 1, 0].map((i) => <rect key={i} x={-330 + rand(i + 2) * 16} y={96 - i * 30} width={650} height={34} rx={5} fill={["#d9b98a", "#e8dcc0", "#c9a873", "#e8dcc0", "#d3b27e"][i]} stroke="#8a6a48" strokeWidth={3} />)}
    <path d="M -340 -30 L -300 -76 H 300 L 340 -30 Z" fill="#c9a873" stroke="#8a6a48" strokeWidth={3} /><path d="M -60 -76 L -76 -30 V 130 M 76 -76 L 84 -30 V 130" stroke={L.red} strokeWidth={15} fill="none" /><path d="M 4 -54 c -44 -42 -78 -10 -8 6 c 70 -16 46 -50 8 -6 l 26 40 m -30 -40 l -26 42" stroke={L.red} strokeWidth={11} fill="none" strokeLinecap="round" />
    <rect x={-216} y={2} width={432} height={86} rx={8} fill="#fffaf0" stroke="#8a6a48" strokeWidth={3} /><Tx x={0} y={64} s={58}>सेवाग्राहीको File</Tx>
    <path d={`M -338 -34 C -200 ${-54 - age * 12} -120 -34 -20 ${-46 - age * 10} C 90 ${-60 - age * 8} 200 -36 338 -34 L 300 -78 C 100 ${-92 - age * 12} -140 ${-88 - age * 10} -300 -78 Z`} fill="#d8d2c2" opacity={0.75 * age} /></g>
);
const row: React.CSSProperties = { position: "absolute", left: 64, display: "flex", alignItems: "center", gap: 26, fontFamily: F.dev, fontWeight: 800, color: "#fff", whiteSpace: "nowrap", textShadow: "0 5px 22px rgba(0,0,0,.6)" };
const Compare: React.FC = () => {
  const f = useCurrentFrame(), rib = ramp(f, T.tax - 4, T.tax + 8, ease.out), gone = 1 - ramp(f, T.dhilo - 2, T.dhilo + 10, ease.inOut);
  const l1 = ramp(f, T.dhilo - 2, T.dhilo + 8, ease.out), fine = boing(f, T.fine - 1, 18), red = ramp(f, T.fine, T.fine + 16), file = ramp(f, T.sarle - 2, T.sarle + 18, ease.out), l2 = ramp(f, T.dhilo2 - 2, T.dhilo2 + 8, ease.out), q = boing(f, T.ni - 2, 18), age = ramp(f, T.sarle, T.ni + 10, (t) => t);
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      {/* us */}
      <Clip src="loadshedding/kathmandu-market-street-shoppers-overhead-wires.mp4" a={A - 10} b={B} from={1.5} zoom={[1.02, 1.1]} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg,rgba(5,11,24,.74),rgba(5,11,24,.12) 78%)" }} />
      <Dark top={0.4} bottom={0} />
      <AbsoluteFill style={{ background: `rgba(196,18,40,${0.34 * red})` }} />
      <Big rows={[[["हामी", T.hami, L.white]]]} top={262} left={64} align="left" size={186} st="rise" />
      <div style={{ ...row, top: 486, fontSize: 118, opacity: l1, transform: `translateY(${(1 - l1) * 26}px)` }}>ढिलो →{fine > 0 && <span style={{ transform: `scale(${fine})`, transformOrigin: "0 60%", background: L.yellow, color: L.ink, borderRadius: 26, padding: "0 40px 8px", fontFamily: F.en, fontSize: 124, lineHeight: 1.2, letterSpacing: -4, textShadow: "none", boxShadow: "0 26px 54px -20px rgba(0,0,0,.7)" }}><span style={{ color: L.red }}>+</span> Fine</span>}</div>
      {/* the government */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 960, overflow: "hidden", borderTop: `10px solid ${L.white}` }}>
        <div style={{ position: "absolute", left: 0, top: -480, width: 1080, height: 1920 }}><Clip src="loadshedding/stills/kathmandu-singha-durbar-pm-office-facade-2014.jpg" a={A - 10} b={B} zoom={[1.02, 1.1]} pan={[24, -24]} grade="day" style={{ top: 480, height: 960 }} /></div>
        <AbsoluteFill style={{ background: `linear-gradient(90deg,rgba(5,11,24,.72),rgba(5,11,24,${0.1 + 0.3 * file}) 80%)` }} /><AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(5,11,24,0) 55%,rgba(5,11,24,.6))" }} />
        <svg width={1080} height={950} viewBox="0 0 1080 950" style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(0 ${(1 - file) * 640})`}><rect y={548} width={1080} height={402} fill="#6f4a2b" /><rect y={548} width={1080} height={16} fill="#8d6239" /><TiedFile x={806} y={462} s={0.66} age={age} /></g>
          <g transform="translate(1080 0)" opacity={file}><Cobweb p={0.2 + 0.8 * age} /></g>
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920 }}>
        <Big rows={[[["सरकार", T.sar, L.white]]]} top={1006} left={64} align="left" size={172} st="rise" />
        <div style={{ ...row, top: 1212, fontSize: 118, opacity: l2, transform: `translateY(${(1 - l2) * 26}px)` }}>ढिलो →</div>
        {q > 0 && <div style={{ position: "absolute", left: 430, top: 1130, fontFamily: F.en, fontWeight: 800, fontSize: 290, lineHeight: 1, color: L.yellow, transform: `scale(${q})`, transformOrigin: "50% 80%", textShadow: "0 16px 44px rgba(0,0,0,.65)" }}>?</div>}
      </div>
      {/* tax goes down the arrow */}
      {gone > 0 && <><Svg style={{ opacity: gone }}>
        <g opacity={rib}><path d="M 850 440 V 1130" stroke={L.yellow} strokeWidth={24} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rib} /><path d="M 784 1096 L 850 1180 L 916 1096" fill="none" stroke={L.yellow} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" opacity={ramp(f, T.tax + 4, T.tax + 9)} /></g>
      </Svg>
      {f >= T.tax - 1 && <div style={{ position: "absolute", left: 540, top: 700, opacity: gone, transformOrigin: "100% 50%", transform: `scale(${boing(f, T.tax - 1, 16)})`, background: L.yellow, color: L.ink, borderRadius: 24, padding: "2px 40px 10px", fontFamily: F.en, fontWeight: 800, fontSize: 120, letterSpacing: -3, boxShadow: "0 24px 50px -18px rgba(0,0,0,.6)" }}>Tax</div>}</>}
      <Tag a={T.sar + 6} style={{ left: 54, top: 1838 }} size={25}>सिंहदरबार · तस्बिर: Krish Dulal, CC BY-SA 3.0</Tag>
    </AbsoluteFill>
  );
};

// ---------- the real line, again ----------
const RealLine: React.FC = () => (
  <AbsoluteFill style={{ background: L.navy }}>
    <Clip src="silicon-valley/user/office-queue-nepal.mp4" a={S.again - 12} b={S.law + 14} from={0.4} zoom={[1.03, 1.1]} grade="day" />
    <Dark top={0.72} bottom={0.5} />
    <Big rows={[[["अर्को", T.arko], ["दिन", T.din]], [["फेरि", T.feri, L.yellow], ["लाइन!", T.line, L.yellow]]]} top={236} size={[112, 168]} st="rise" />
    <Tag style={{ left: 60, top: 1490 }} size={28}>सामाजिक सञ्जालबाट · प्रतिनिधिमूलक दृश्य</Tag>
  </AbsoluteFill>
);

export const fineShots = (): Cut[] => [
  { a: A, how: "fade", half: 9, el: <Compare /> },
  { a: S.again, how: "fade", half: 9, el: <RealLine /> },
];
export const fineFx = (): Fx[] => [
  { f: T.tax, s: "pay", v: 0.7 }, { f: T.fine, s: "stamp", v: 0.8 }, { f: T.sarle + 6, s: "folder", v: 0.6 }, { f: T.ni + 6, s: "thud", v: 0.55 }, { f: S.again - 2, s: "copier", v: 0.5 },
];
