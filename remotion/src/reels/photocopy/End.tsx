import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Clip, Dark, F, L, Tick, boing, clamp, ease, font, ramp, rand, type Fx } from "./kit";
import { Big, Bubble, Svg, Tag, Tx, type Cut } from "./Days";
import { FACE, Person, mixFace, mixPose, ps, talk, track, walk } from "./Person";
import { Counter, Monitor, OfficeBack, hipY } from "./Sets";
import { S, VOICE_END, atFrom } from "./timing";

// Scene 11: the day it works. The same citizen, the same counter; this time the papers go back.
const w = (p: string) => atFrom(p, S.dream), T = { digital: w("Digital"), nepal: w("Nepal"), mahasus: w("महसुस"), din: w("दिन"), jun: w("जुन"), karya: w("कार्यालयमा"), karma: w("कर्मचारीले"), bhan: w("भन्नुहुनेछ"), photo: w("“Photocopy"), kina: w("किन"), lya: w("ल्याउनुभएको"), sys: w("System"), chha: w("छ त") };

const Dawn: React.FC = () => {
  const f = useCurrentFrame(), a = S.dream;
  return (
    <AbsoluteFill>
      <Clip src="photocopy/kathmandu-junction-morning-sun-traffic-vertical.mp4" a={a - 10} b={T.jun + 12} from={0.5} zoom={[1.02, 1.14]} grade="warm" />
      <Dark top={0.55} bottom={0.6} all={0.12} />
      <Big rows={[[["DIGITAL", T.digital - 2]], [["NEPAL", T.nepal - 2, L.yellow]]]} top={270} size={[196, 220]} lh={1.02} st="rise" />
      <Big rows={[[["महसुस हुने दिन", T.mahasus - 2]]]} top={760} size={120} st="rise" />
      {Array.from({ length: 14 }).map((_, i) => { const p = ((f - a) / 90 + rand(i)) % 1; return <div key={i} style={{ position: "absolute", left: rand(i * 3) * 1080, top: 1700 - p * 1100, width: 9, height: 9, borderRadius: 5, background: L.yellow, opacity: 0.7 * Math.sin(p * 3.14) }} />; })}
    </AbsoluteFill>
  );
};
const ROWS = ["नागरिकता", "राष्ट्रिय परिचयपत्र", "ठेगाना"];
const Counter2: React.FC = () => {
  const f = useCurrentFrame(), a = T.jun - 4, put = T.karya + 4, push = T.photo - 4, ok = T.sys - 2, arrive = ramp(f, a - 6, put - 6, ease.out), cx = -190 + 500 * arrive, moving = f < put - 6;
  const sx = 560 - 96 * ramp(f, push, push + 16, ease.inOut), onDesk = f >= put, drop = ramp(f, put - 2, put + 5, ease.in), lit = ramp(f, ok, ok + 14), zoom = 1 + 0.1 * ramp(f, T.karma, T.sys + 30, ease.inOut);
  const hold = { n: { x: 66, y: 112, b: -1 as const, h: "open" as const, a: -88 }, f: { x: 80, y: 110, b: -1 as const, h: "open" as const, a: -88 } };
  const cPose = moving ? walk((f - a + 6) / 8.6, { ...hold, lean: 2 }) : track(f, [[0, ps(hold)], [put - 4, ps({ n: { x: 128, y: 92, b: -1, h: "open", a: -92 }, f: { x: 120, y: 96, b: -1, h: "open", a: -92 }, lean: 5 }), 7], [put + 8, ps({ n: { x: 16, y: 196, b: -1, h: "rest" } }), 10], [push + 6, ps({ n: { x: 78, y: 96, b: -1, h: "open", a: -120 }, tilt: 4 }), 10], [ok + 6, ps({ n: { x: 62, y: 44, b: -1, h: "open", a: -168 }, tilt: 5, nod: -4, lean: -3 }), 11], [ok + 40, ps({ n: { x: 20, y: 190, b: -1, h: "rest" }, tilt: 3, nod: 2 }), 14]], mixPose);
  const oPose = track(f, [[0, ps({ n: { x: 58, y: 136, b: -1, h: "rest", a: -80 }, f: { x: 70, y: 138, b: -1, h: "rest", a: -80 }, nod: 7 })], [put + 4, ps({ n: { x: 70, y: 132, b: -1, h: "rest", a: -80 }, f: { x: 74, y: 138, b: -1, h: "rest", a: -80 }, nod: 9, hturn: 0.9 }), 10], [push - 2, ps({ n: { x: 176, y: 96, b: -1, h: "open", a: -88 }, f: { x: 70, y: 138, b: -1, h: "rest", a: -80 }, nod: -2, lean: 6 }), 9], [push + 16, ps({ n: { x: 214, y: 86, b: -1, h: "open", a: -88 }, f: { x: 70, y: 138, b: -1, h: "rest", a: -80 }, lean: 12, nod: -2 }), 12], [ok - 4, ps({ n: { x: 106, y: 26, b: -1, h: "point", a: -112 }, f: { x: 70, y: 138, b: -1, h: "rest", a: -80 }, nod: -3, tilt: -3 }), 10]], mixPose);
  const mouth = (a0: number, b: number) => (f >= a0 && f < b ? 0.16 + 0.3 * Math.abs(Math.sin(f * 0.62)) : 0);
  const oFace = talk(track(f, [[0, FACE.calm], [put + 2, FACE.look, 8], [push - 4, FACE.smile, 10]], mixFace), mouth(T.photo, T.lya + 26) + mouth(T.sys, VOICE_END));
  const cFace = track(f, [[0, FACE.worry], [push + 4, FACE.huh, 8], [ok + 6, FACE.hope, 8], [ok + 20, FACE.laugh, 12], [ok + 46, FACE.smile, 12]], mixFace);
  return (
    <AbsoluteFill style={{ background: L.cream }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "560px 1010px" }}>
        <Svg>
          <OfficeBack f={f} clock={625} token="०१" sign="डिजिटल सेवा" day="१" />
          <rect width={1080} height={1920} fill="#fff6d8" opacity={0.22} />
          <Person id="eo" look="officer" f={f} seed={4} x={920} y={1070} s={1.32} flip hideLegs pose={oPose} face={oFace} />
          <Counter x={470} glass={false} label="" />
          <Tx x={776} y={1300} s={44} c="#fff3dc">कागज होइन, सेवा</Tx>
          {/* the screen everyone can see */}
          <Monitor x={650} y={878} s={1.12}><rect width={218} height={132} fill={lit > 0 ? "#e7fbf1" : "#eef4fd"} />{lit > 0 ? <><circle cx={104} cy={50} r={32 * Math.min(1, lit * 1.3)} fill={L.green} /><path d="M 88 51 L 100 62 L 122 38" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lit} /><Tx x={104} y={110} s={26} c="#0b6b45" en>VERIFIED</Tx></> : <><rect x={16} y={16} width={120} height={14} rx={7} fill="#c6d5ea" />{[0, 1, 2].map((i) => <rect key={i} x={16} y={44 + i * 24} width={(80 + i * 22) * ramp(f, put + 10 + i * 8, put + 22 + i * 8)} height={11} rx={5} fill="#7fb0f0" />)}</>}</Monitor>
          <g transform={`translate(${cx} 0)`}>{!onDesk && <g transform={`translate(${108} ${hipY(1.26) - 104 * 1.26 + 24 + drop * 24}) scale(1.2)`}><Thick /></g>}</g>
          {onDesk && <g transform={`translate(${sx} 1088) scale(1.2)`}><Thick /></g>}
          <Person id="ec" f={f} x={cx} y={hipY(1.26)} s={1.26} pose={cPose} face={cFace} />
          {!onDesk && <g transform={`translate(${cx + 108} ${hipY(1.26) - 104 * 1.26 + 24 + drop * 24}) scale(1.2)`}><Thick /></g>}
        </Svg>
      </AbsoluteFill>
      <Bubble a={T.photo - 2} b={T.sys - 6} text={"Photocopy किन\nल्याउनुभएको?"} size={76} tail="right" style={{ left: 330, top: 300 }} />
      {/* what the system already has */}
      {f > ok && <div style={{ position: "absolute", left: 566, top: 1182, width: 460, transformOrigin: "40% -60%", transform: `scale(${boing(f, ok, 16)})`, borderRadius: 34, background: "rgba(255,255,255,.94)", boxShadow: "0 40px 90px -30px rgba(5,11,24,.6), inset 0 0 0 4px rgba(23,185,120,.55)", padding: "12px 26px 16px", boxSizing: "border-box" }}>{ROWS.map((r, i) => <div key={r} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 800, fontSize: 42, color: L.ink, height: 62, whiteSpace: "nowrap", opacity: ramp(f, ok + 3 + i * 5, ok + 9 + i * 5) }}>{r}<Tick a={ok + 5 + i * 5} s={46} /></div>)}<div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 26, color: "#5b6b88", marginTop: 4 }}>System मा पहिल्यै भएको विवरण</div></div>}
      {f > T.sys - 5 && <div style={{ position: "absolute", left: -40, right: -40, top: 276, height: 236, transform: `rotate(-2deg) scaleX(${ramp(f, T.sys - 5, T.sys + 3, ease.out)})`, transformOrigin: "0 50%", background: L.green, boxShadow: "0 34px 70px -26px rgba(5,60,40,.7)" }} />}
      <div style={{ position: "absolute", inset: 0, transform: "rotate(-2deg)" }}><Big rows={[[["System मै", T.sys - 2], ["छ त!", T.chha - 2, "#fff6c9"]]]} top={290} size={166} st="slam" /></div>
      <Tag style={{ left: 54, top: 1560 }} size={26}>हामीले देखेको भोलि</Tag>
    </AbsoluteFill>
  );
};
// the thick folder: a pile of copies in a clear file
const Thick: React.FC = () => <g>{Array.from({ length: 13 }).map((_, i) => <rect key={i} x={-58 + (rand(i * 2) - 0.5) * 12} y={-12 - i * 7} width={118} height={6.4} rx={2} fill={i % 3 ? "#fffdf6" : "#dfe5ee"} stroke="#b4bdcc" strokeWidth={0.8} />)}<path d="M -66 -4 H 68 V 2 H -66 Z" fill="#5aa9df" /><path d="M -66 -104 H 60 L 68 -98 V 0 H -66 Z" fill="rgba(150,205,240,.3)" stroke="rgba(90,150,200,.8)" strokeWidth={3} strokeLinejoin="round" /><rect x={-20} y={-108} width={44} height={14} rx={4} fill={L.red} /></g>;

const LOGO = "brand/hello-wokil-logo-light-edge.png", FEATURES = ["नीति AI", "नजिर खोज", "कानून खोज", "मस्यौदा", "मुद्दा व्यवस्थापन"];
export const Outro: React.FC = () => {
  const f = useCurrentFrame(), a = S.outro, p = boing(f, a - 4, 18), sh = interpolate(f, [a + 8, a + 32], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(760px 640px at 50% 28%, rgba(49,133,255,.42), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#050b18)" }}>
      {/* pages turn into light */}
      {Array.from({ length: 12 }).map((_, i) => { const t = ramp(f, a - 2 + i, a + 26 + i, ease.out), an = (i / 12) * 6.28; return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(an) * (120 + 560 * t) - 50, top: 520 + Math.sin(an) * (120 + 620 * t) - 66, width: 100, height: 132, borderRadius: 8, background: "rgba(255,255,255,.5)", opacity: 0.55 * (1 - t), transform: `rotate(${an * 57 + t * 60}deg)` }} />; })}
      <div style={{ position: "absolute", left: 280, top: 270, width: 520, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.6) }}>
        <Img src={staticFile(LOGO)} style={{ width: "100%", filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 30px rgba(169,205,255,.5))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sh - 14}%, rgba(255,255,255,.75) ${sh}%, transparent ${sh + 14}%)`, WebkitMaskImage: `url(${staticFile(LOGO)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(LOGO)})`, maskSize: "100% 100%" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 800, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22 }}>{FEATURES.map((t, i) => { const q = boing(f, a + 4 + i * 3, 13); return <div key={t} style={{ height: 108, padding: "0 40px", borderRadius: 32, display: "flex", alignItems: "center", background: "rgba(255,255,255,.09)", border: "2px solid rgba(169,205,255,.45)", color: "#fff", fontFamily: font(t), fontWeight: 800, fontSize: 50, whiteSpace: "nowrap", opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 60}px)` }}>{t}</div>; })}</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1224, display: "flex", flexDirection: "column", gap: 24 }}>{[["7 DAYS FREE TRIAL", L.red], ["BOOK A FREE DEMO", "transparent"]].map(([t, bg], i) => <div key={t} style={{ height: 130, borderRadius: 40, display: "flex", alignItems: "center", justifyContent: "center", background: bg, border: i ? "3px solid rgba(255,255,255,.7)" : "none", color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: i ? 60 : 74, transform: `scale(${boing(f, a + 16 + i * 5, 14)})`, boxShadow: i ? "none" : "0 0 70px rgba(240,38,58,.55)" }}>{t}</div>)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1556, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 88, color: "#fff", opacity: ramp(f, a + 22, a + 29), textShadow: "0 0 36px rgba(49,133,255,.8)" }}>hellowokil.com</div>
    </AbsoluteFill>
  );
};
export const endShots = (): Cut[] => [
  { a: S.dream, how: "fade", type: "rise", el: <Dawn /> },
  { a: T.jun - 4, how: "doors", type: "slam", punch: [T.sys + 2], half: 10, el: <Counter2 /> },
  { a: S.outro, how: "iris", at: [700, 940], el: <Outro /> },
];
export const endFx = (): Fx[] => [
  { f: T.digital, s: "data", v: 0.35 }, ...[0, 9, 18].map((k) => ({ f: T.jun + k, s: "step", v: 0.4 })), { f: T.karya + 8, s: "folder", v: 0.8 }, { f: T.karma + 2, s: "key", v: 0.6 }, { f: T.photo - 4, s: "paper", v: 0.8 }, { f: T.sys - 2, s: "verify", v: 0.95 }, { f: T.sys + 10, s: "tick", v: 0.5 }, { f: T.sys + 15, s: "tick", v: 0.5 }, { f: T.chha, s: "stamp", v: 0.5 },
  { f: S.outro, s: "confirm", v: 0.8 }, ...[0, 1, 2, 3, 4].map((i) => ({ f: S.outro + 5 + i * 3, s: "tick", v: 0.5 })), { f: S.outro + 17, s: "click", v: 0.6 },
];
