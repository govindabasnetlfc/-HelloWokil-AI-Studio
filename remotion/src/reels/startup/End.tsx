import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Glow, Sparks, sp } from "../internet-4g/EvParts";
import { L, MediaAt, Motes, Note, font } from "./kit";
import { Bulb, Kinetic } from "./Props";
import { at, atFrom, scenes } from "./timing";

// ---------- 11: the speech we have heard, and the people already doing it ----------
export const speechCues = () => ({
  in: scenes().speech, line: at("देशमै केही गर"), e: [at("भन्ने भाषण"), at("भाषण त"), at("त धेरै"), at("धेरै सुनियो"), at("सुनियो।")],
  now: at("अब केही"), khoj: at("खोज्नेको"), desh: atFrom("देश पनि", at("खोज्नेको पछाडि")), ubhi: at("उभिइदिए"), kasto: atFrom("कस्तो होला?", at("उभिइदिए")), out: scenes().again,
});
const Mic: React.FC<{ x: number; y: number; r: number; s?: number; c?: string }> = ({ x, y, r, s = 1, c = "#c8d2e4" }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M 0 60 C 4 190 -6 300 0 460" fill="none" stroke="#0a0f1c" strokeWidth={17} /><path d="M -4 60 C 0 190 -10 300 -4 460" fill="none" stroke="#6b7790" strokeWidth={4} />
    <rect x={-25} y={8} width={50} height={92} rx={16} fill="#151c2c" stroke="#3b4661" strokeWidth={3} />
    <rect x={-36} y={-74} width={72} height={92} rx={36} fill={c} /><path d="M -36 -36 H 36 M -36 -14 H 36 M -30 -56 H 30 M -14 -73 V 17 M 14 -73 V 17" stroke="#4b566e" strokeWidth={3} opacity={0.75} /><path d="M -22 -50 C -18 -62 -8 -68 2 -68" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
    <rect x={-40} y={2} width={80} height={14} rx={6} fill="#2a3450" />
  </g>
);
const Podium: React.FC = () => {
  const f = useCurrentFrame();
  const c = speechCues();
  const tired = ramp(f, c.e[3], c.e[4] + 6, ease.inOut);
  const n = c.e.filter((a) => f >= a).length;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(900px 900px at 50% 40%, #203a72, #0a1530 60%, #050b18)", filter: `saturate(${1 - 0.7 * tired})` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><linearGradient id="sp-r" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#dbe8ff" stopOpacity={0.36} /><stop offset="1" stopColor="#dbe8ff" stopOpacity={0} /></linearGradient><linearGradient id="sp-w" x1={0} x2={1}><stop offset="0" stopColor="#4a2f20" /><stop offset="0.5" stopColor="#8a5a3b" /><stop offset="1" stopColor="#3b2418" /></linearGradient></defs>
        <path d={`M 120 -60 L 180 -60 L ${620 + 40 * Math.sin(f / 22)} 1500 L 160 1500 Z`} fill="url(#sp-r)" /><path d={`M 960 -60 L 900 -60 L ${460 + 40 * Math.sin(f / 25 + 2)} 1500 L 930 1500 Z`} fill="url(#sp-r)" />
        <g transform={`translate(0 ${(1 - ramp(f, c.in - 7, c.in + 10)) * 160})`}>
          <Mic x={430} y={1130} r={-13} s={1.1} /><Mic x={650} y={1124} r={13} s={1.1} c="#e6b65a" /><Mic x={540} y={1090} r={0} s={1.34} />
          <path d="M 236 1420 H 844 L 800 2000 H 280 Z" fill="url(#sp-w)" /><path d="M 210 1384 H 870 L 850 1432 H 230 Z" fill="#a8714c" /><path d="M 210 1384 H 870" stroke="#e2b088" strokeWidth={5} />
        </g>
      </svg>
      {/* the same sentence again and again: an echo that gets fainter */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = i === 0 ? c.line : c.e[i - 1], p = ramp(f, a - 1, a + 7, ease.snap);
        if (f < a - 1) return null;
        const back = n + 1 - 1 - i + (i === 0 && n === 0 ? 0 : 0), d = Math.max(0, back);
        const y = 800 - d * 128, s = 1 - d * 0.115;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 142, lineHeight: 1.1, color: d ? "#a9bbdc" : "#fff", opacity: Math.min(1, p * 1.5) * Math.max(0.1, 1 - d * 0.24) * (1 - 0.35 * tired), transform: `scale(${s * (1.18 - 0.18 * p)})`, textShadow: d ? "none" : "0 10px 40px rgba(0,0,0,.6)" }}>“देशमै केही गर!”</div>;
      })}
    </AbsoluteFill>
  );
};

export const Speech: React.FC = () => {
  const f = useCurrentFrame();
  const c = speechCues();
  const m = c.now - 2, t1 = c.khoj + 4, t2 = c.desh - 3, t3 = c.kasto - 5;
  const clip = (src: string, a: number, b: number, from: number, first = false) => <MediaAt key={src} src={`startup/${src}-vertical.mp4`} a={a - 5} b={b + 5} from={from} fadeIn={first ? 9 : 8} zoom={[1.03, 1.12]} grade="warm" />;
  return (
    <AbsoluteFill style={{ background: L.night }}>
      {f < m + 10 && <Podium />}
      {clip("nepal-mask-painter", m, t1, 2.4, true)}
      {clip("thimi-woman-spinning-charkha", t1, t2, 1.4)}
      {clip("kathmandu-handicraft-shop-flag", t2, t3, 3.1)}
      {clip("kathmandu-vegetable-seller", t3, c.out + 8, 0.8)}
      {f >= m - 5 && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,24,.82) 0%, rgba(5,11,24,.35) 34%, transparent 52%, rgba(5,11,24,.75) 92%)", opacity: ramp(f, m - 5, m + 6) }} />}
      <Kinetic size={96} style={{ top: 262 }} words={[{ t: "केही गर्न", at: c.now }, { t: "खोज्नेको पछाडि", at: c.khoj }]} />
      <Kinetic size={150} style={{ top: 380 }} words={[{ t: "देश", at: c.desh, c: L.yellow }, { t: "पनि", at: c.desh + 8 }]} />
      <Kinetic size={124} style={{ top: 552 }} words={[{ t: "उभिइदिए?", at: c.ubhi, c: "#7df0c4" }]} />
      {f >= m && <Note at={m + 4} style={{ left: 60, top: 1486, fontSize: 28 }}>काम गरिरहेका नेपाली · Pexels</Note>}
    </AbsoluteFill>
  );
};

// ---------- 12: your turn ----------
export const askCues = () => ({ in: scenes().ask, you: at("तपाईंसँग पनि"), type: at("पनि त्यस्तो"), typeEnd: at("छ, जुन") + 4, idea: at("Idea छ,"), title: at("Investment नपाएकै"), chips: [at("नपाएकै कारण"), at("कारण आजसम्म"), at("आजसम्म"), at("Idea मै")], end: at("सीमित"), out: scenes().outro });
const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("ne", { granularity: "grapheme" }) : null;
const graphemes = (s: string) => (seg ? [...seg.segment(s)].map((x) => x.segment) : [...s]);
const TYPED = graphemes("मेरो पनि एउटा Idea छ…");
const CHIPS: [string, string][] = [["पैसा?", "#f0263a"], ["Investment?", "#3185FF"], ["सही Guidance?", "#8a5cf0"], ["पहिलो Customer?", "#12a878"]];
export const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const c = askCues();
  const n = Math.round(interpolate(f, [c.type, c.typeEnd], [0, TYPED.length], clamp));
  const q = ramp(f, c.title - 6, c.title + 6, ease.inOut);
  const glow = 0.35 + 0.65 * ramp(f, c.idea - 2, c.idea + 6) * (1 - 0.6 * ramp(f, c.title, c.title + 14)) + 0.42 * ramp(f, c.end, c.end + 10);
  const done = f > c.typeEnd + 4;
  const box = sp(f, c.in - 2, { damping: 16, stiffness: 150 });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(900px 900px at 50% 22%, #21417d, #0b1a38 55%, #060d1d)", overflow: "hidden" }}>
      <Glow x={540} y={430} r={620} c="rgba(255,196,60,.4)" o={glow} />
      <Motes n={18} amount={0.6} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform={`translate(540 ${308 + Math.sin(f / 18) * 5})`}><Bulb id="ask" size={172} on={glow} f={f} /></g></svg>
      <div style={{ position: "absolute", left: 40, right: 40, top: 566, textAlign: "center", fontFamily: F.dev, fontWeight: 800, color: "#fff", opacity: 1 - q, transform: `translateY(${-60 * q}px)` }}>
        <Kinetic size={104} style={{ top: 40, left: 0, right: 0 }} words={[{ t: "तपाईंसँग", at: c.you }, { t: "पनि", at: c.you + 14 }]} />
        <Kinetic size={190} style={{ top: 170, left: 0, right: 0 }} words={[{ t: "Idea", at: c.idea, c: L.yellow }, { t: "छ?", at: c.idea + 15 }]} />
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 548, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 112, lineHeight: 1.16, color: "#fff", opacity: q, transform: `scale(${1.12 - 0.12 * q})`, textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>तपाईंलाई<br /><span style={{ color: L.yellow }}>के ले रोक्यो?</span></div>
      <div style={{ position: "absolute", left: 50, width: 980, top: 838, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 26 }}>
        {CHIPS.map(([t, bg], i) => {
          const a = c.chips[i], s = sp(f, a - 2, { damping: 12, stiffness: 210 });
          return <div key={t} style={{ width: 476, height: 142, borderRadius: 44, background: `linear-gradient(140deg, ${bg}, ${bg}cc)`, border: "3px solid rgba(255,255,255,.5)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: F.dev, fontWeight: 800, fontSize: t.length > 13 ? 50 : 60, color: "#fff", whiteSpace: "nowrap", opacity: Math.min(1, s * 1.6), transform: `scale(${s}) translateY(${Math.sin(f / 16 + i) * 3}px)`, boxShadow: `0 24px 50px -18px ${bg}` }}>{t}</div>;
        })}
      </div>
      {/* the comment box */}
      <div style={{ position: "absolute", left: 50, top: 1222, width: 980, height: 292, borderRadius: 50, background: "#fff", boxShadow: "0 60px 130px -30px rgba(0,0,0,.9)", transform: `translateY(${(1 - box) * 700}px)`, padding: "26px 34px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 36, color: "#1a2747", display: "flex", justifyContent: "space-between" }}><span>Comments</span><span style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 32, color: "#6b7894" }}>तपाईंको पालो</span></div>
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 34, height: 150, borderRadius: 75, background: "#eef2f9", border: `4px solid ${done ? "#c6d1e4" : "#3185FF"}`, display: "flex", alignItems: "center", padding: "0 24px", gap: 22, boxSizing: "border-box" }}>
          <div style={{ width: 98, height: 98, borderRadius: 60, background: "linear-gradient(150deg,#ffc766,#d9851f)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={23} r={13} fill="#fff" /><path d="M8 60 C8 42 20 39 32 39 C44 39 56 42 56 60 Z" fill="#fff" /></svg></div>
          <div style={{ flex: 1, fontFamily: F.dev, fontWeight: 700, fontSize: 56, color: n ? "#111c36" : "#8a96ad", whiteSpace: "nowrap" }}>{n ? TYPED.slice(0, n).join("") : ""}<span style={{ display: "inline-block", width: 5, height: 62, marginLeft: 6, verticalAlign: "-12px", background: "#3185FF", opacity: f % 30 < 17 || !done ? 1 : 0 }} /></div>
          <div style={{ width: 98, height: 98, borderRadius: 60, background: done ? "#3185FF" : "#c6d1e4", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${done ? 1 + 0.06 * Math.sin(f / 5) : 1})` }}><svg width={54} height={54} viewBox="0 0 54 54"><path d="M6 27 L48 7 L36 48 L25 32 Z M25 32 L48 7" fill="#fff" stroke={done ? "#1c5fd0" : "#93a1ba"} strokeWidth={2.5} strokeLinejoin="round" /></svg></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- the end card ----------
const FEATURES = ["नीति AI", "नजिर खोज", "मस्यौदा", "मुद्दा व्यवस्थापन", "कानून खोज"];
const LOGO = "brand/hello-wokil-logo-clear.png";
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const a = scenes().outro;
  const logo = spring({ frame: f - a + 4, fps: 30, config: { damping: 13, stiffness: 180 } });
  const sh = interpolate(f, [a + 8, a + 32], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(760px 620px at 50% 30%, rgba(49,133,255,.42), rgba(0,0,0,0)), linear-gradient(180deg,#0b1f42,#050b18)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(540 540)">{[0, 1, 2, 3].map((i) => { const p = ((f - a + 40) / 40 + i / 4) % 1; return <circle key={i} r={210 + p * 520} fill="none" stroke={i % 2 ? L.red : L.cyan} strokeWidth={5 * (1 - p)} opacity={0.5 * (1 - p)} />; })}</g>
      </svg>
      <div style={{ position: "absolute", left: 270, top: 300, width: 540, transform: `scale(${0.7 + 0.3 * logo})`, opacity: Math.min(1, logo * 1.6) }}>
        <Img src={staticFile(LOGO)} style={{ width: "100%", filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 30px rgba(169,205,255,.5))" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sh - 14}%, rgba(255,255,255,.75) ${sh}%, transparent ${sh + 14}%)`, WebkitMaskImage: `url(${staticFile(LOGO)})`, WebkitMaskSize: "100% 100%", maskImage: `url(${staticFile(LOGO)})`, maskSize: "100% 100%" }} />
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 770, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 24 }}>
        {FEATURES.map((t, i) => {
          const p = spring({ frame: f - (a + 3 + i * 3), fps: 30, config: { damping: 13, stiffness: 220 } });
          return <div key={t} style={{ height: 112, padding: "0 42px", borderRadius: 34, display: "flex", alignItems: "center", background: "rgba(255,255,255,.09)", border: "2px solid rgba(169,205,255,.45)", color: "#fff", fontFamily: font(t), fontWeight: 800, fontSize: 52, whiteSpace: "nowrap", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>{t}</div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1210, display: "flex", flexDirection: "column", gap: 24 }}>
        {[["7 DAYS FREE TRIAL", L.red, "#fff"], ["BOOK A FREE DEMO", "transparent", "#fff"]].map(([t, bg, fg], i) => (
          <div key={t} style={{ height: 132, borderRadius: 40, display: "flex", alignItems: "center", justifyContent: "center", background: bg, border: i ? "3px solid rgba(255,255,255,.7)" : "none", color: fg, fontFamily: F.en, fontWeight: 800, fontSize: i ? 60 : 74, transform: `scale(${sp(f, a + 14 + i * 5, { damping: 11, stiffness: 230 })})`, boxShadow: i ? "none" : "0 0 70px rgba(240,38,58,.55)" }}>{t}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1540, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 88, color: "#fff", opacity: ramp(f, a + 20, a + 27), textShadow: "0 0 36px rgba(49,133,255,.8)" }}>hellowokil.com</div>
      <Sparks at={a + 1} x={540} y={520} n={26} v={26} />
    </AbsoluteFill>
  );
};
