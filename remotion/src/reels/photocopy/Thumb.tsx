import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { useTrafficFonts } from "../traffic-jam/theme";
import { F, L } from "./kit";
import { FACE, Person, ps } from "./Person";
import { hipY } from "./Sets";

// Cover: the promise above (a phone that already knows you), the queue below (a real office line in Nepal), one torn page between them.
const EDGE = Array.from({ length: 28 }).map((_, i) => [(i / 27) * 1080, 905 - i * 5.2 + (i % 2 ? 11 : -9) + (i % 5 === 0 ? 8 : 0)] as const);
const top = `polygon(0 0, 1080px 0, ${[...EDGE].reverse().map(([x, y]) => `${x}px ${y}px`).join(", ")})`;
const Sheet: React.FC<{ x: number; y: number; r: number; w?: number; t: string }> = ({ x, y, r, w = 230, t }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 1.34, background: "#fffdf7", transform: `rotate(${r}deg)`, boxShadow: "0 26px 50px -18px rgba(0,0,0,.6)", borderRadius: 6, padding: 20, boxSizing: "border-box", fontFamily: F.dev, fontWeight: 800, fontSize: 25, color: L.ink }}>{t}{[0.9, 0.7, 0.85, 0.6, 0.8].map((k, i) => <div key={i} style={{ height: 9, width: `${k * 100}%`, background: "#cfd6e2", borderRadius: 5, marginTop: 17 }} />)}<div style={{ position: "absolute", right: 14, bottom: 16, border: `5px solid ${L.red}`, color: L.red, borderRadius: 10, padding: "2px 10px 6px", fontSize: 26, transform: "rotate(-9deg)" }}>प्रतिलिपि</div></div>
);
// a photocopier, mid-job
const Copier: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform="translate(26 1010)">
    <path d="M 40 -62 L 292 -112 L 304 -78 L 52 -10 Z" fill="#46536b" /><path d="M 52 -8 L 304 -76 L 300 6 H 52 Z" fill="#d9fff0" opacity={0.9} />
    <rect x={0} y={0} width={336} height={92} rx={16} fill="#e9edf4" /><rect x={214} y={18} width={100} height={46} rx={8} fill="#14315f" /><circle cx={236} cy={41} r={9} fill={L.green} /><rect x={254} y={30} width={46} height={9} rx={4} fill="#7fb0f0" /><rect x={254} y={46} width={30} height={9} rx={4} fill="#7fb0f0" />
    <rect x={14} y={92} width={308} height={400} rx={12} fill="#c4ccda" /><rect x={34} y={120} width={268} height={74} rx={10} fill="#26324a" />
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${70 + i * 9} ${150 + i * 26}) rotate(${-6 + i * 5})`}><rect width={190} height={132} fill="#fffdf7" stroke="#b4bdcc" strokeWidth={2} />{[0, 1, 2].map((k) => <rect key={k} x={20} y={26 + k * 26} width={150 - k * 26} height={9} rx={4} fill="#cfd6e2" />)}</g>)}
    <rect x={34} y={392} width={268} height={70} rx={10} fill="#aab4c6" />
  </g></svg>
);
export const PhotocopyThumb: React.FC = () => {
  useTrafficFonts();
  return (
    <AbsoluteFill style={{ background: L.navy, overflow: "hidden" }}>
      {/* below: the line */}
      <Img src={staticFile("footage/photocopy/stills/thumb-queue.jpg")} style={{ position: "absolute", left: 0, top: 800, width: 1080, height: 1120, objectFit: "cover", objectPosition: "50% 62%", filter: "contrast(1.08) saturate(.85) brightness(.7) blur(3px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 780, height: 1140, background: "linear-gradient(180deg, rgba(30,8,14,.35), rgba(9,23,47,.12) 40%, rgba(9,23,47,.86))" }} />
      {/* above: the screen */}
      <AbsoluteFill style={{ clipPath: top }}>
        <Img src={staticFile("footage/loadshedding/stills/kathmandu-singha-durbar-pm-office-facade-2014.jpg")} style={{ position: "absolute", width: 1080, height: 930, objectFit: "cover", opacity: 0.34, filter: "blur(3px) saturate(.6)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(760px 620px at 74% 52%, rgba(49,133,255,.62), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(8,26,66,.86), rgba(11,42,102,.8))" }} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={`M ${EDGE.map(([x, y]) => `${x} ${y}`).join(" L ")} L ${[...EDGE].reverse().map(([x, y], i) => `${x} ${y + 24 + (i % 3) * 7}`).join(" L ")} Z`} fill="#fffdf7" /></svg>
      <div style={{ position: "absolute", left: 706, top: 372, width: 310, height: 560, borderRadius: 48, background: "#0c1424", padding: 13, boxSizing: "border-box", transform: "rotate(7deg)", boxShadow: "0 0 90px rgba(90,170,255,.55), 0 50px 90px -30px rgba(0,0,0,.8)" }}><div style={{ height: "100%", borderRadius: 37, background: "linear-gradient(180deg,#f7fbff,#dcecff)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 56, boxSizing: "border-box" }}><svg width={170} height={170}><circle cx={85} cy={85} r={82} fill={L.green} /><path d="M 46 88 L 74 116 L 126 58" fill="none" stroke="#fff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" /></svg><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 46, color: "#0b6b45", marginTop: 18, letterSpacing: -1 }}>VERIFIED</div>{[0.74, 0.6, 0.68].map((k, i) => <div key={i} style={{ height: 14, width: `${k * 100}%`, borderRadius: 7, background: "#b9d2f2", marginTop: 20 }} />)}</div></div>
      <div style={{ position: "absolute", left: 54, top: 196, fontFamily: F.en, fontWeight: 800, letterSpacing: -7, lineHeight: 0.98, color: "#fff", fontSize: 186, textShadow: "0 16px 40px rgba(0,0,0,.55)" }}>DIGITAL<br /><span style={{ fontSize: 172 }}>NEPAL</span></div>
      <div style={{ position: "absolute", left: 60, top: 566, fontFamily: F.dev, fontWeight: 800, fontSize: 168, lineHeight: 1.15, color: L.ink, background: "#fff", padding: "0 44px 18px", borderRadius: 34, transform: "rotate(-4deg)", boxShadow: "0 30px 60px -22px rgba(0,0,0,.7)" }}>कि</div>
      <Copier /><Sheet x={846} y={1010} r={14} t="तस्बिर" w={214} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(0 0)"><Person id="tc" f={0} x={560} y={hipY(1.26) + 560} s={2.05} shadow={false} pose={ps({ n: { x: 92, y: 104, b: -1, h: "open", a: -90 }, f: { x: 104, y: 100, b: -1, h: "open", a: -90 }, tilt: -3, lean: 1 })} face={FACE.shock} /><g transform="translate(748 1448) scale(1.95)">{Array.from({ length: 17 }).map((_, i) => <rect key={i} x={-62 + ((i * 37) % 11) - 5} y={-10 - i * 7.4} width={126} height={6.8} rx={2} fill={i % 4 === 1 ? "#d9e0eb" : "#fffdf6"} stroke="#a9b3c4" strokeWidth={0.8} />)}<path d="M -70 -2 H 72 V 5 H -70 Z" fill={L.red} /></g></g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1452, textAlign: "center", fontFamily: F.en, fontWeight: 800, letterSpacing: -6, lineHeight: 1 }}>
        <div style={{ display: "inline-block", fontSize: 160, color: L.ink, background: L.yellow, padding: "12px 32px 24px", transform: "rotate(-2deg)", boxShadow: `14px 14px 0 ${L.red}` }}>PHOTOCOPY</div>
        <div style={{ fontSize: 172, color: "#fff", marginTop: 24, textShadow: "0 14px 36px rgba(0,0,0,.8)" }}>NEPAL?</div>
      </div>
      <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ position: "absolute", top: 64, right: 52, width: 150, filter: "drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 12px rgba(166,241,255,.5))" }} />
    </AbsoluteFill>
  );
};
