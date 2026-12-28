import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Big as KBig, Bubble as KBubble, Clip, Dark, F, L, Sheet, Tag as KTag, Tick, boing, ease, ramp, rand, shake, type Fx, type TypeStyle } from "./kit";
import type { How } from "./shot";
import { FACE, Person, PhoneInHand, mixFace, mixPose, ps, talk, track, walk, type Pose } from "./Person";
import { Charter, Clock, Counter, Monitor, NoticeBoard, OfficeBack, hipY } from "./Sets";
import { S, atFrom } from "./timing";

// Scene 04: day one (leave, line, one paper short) and day two (everything ready, server down).
export type Cut = { a: number; how: How; at?: [number, number]; type?: TypeStyle; punch?: number[]; half?: number; el: React.ReactNode };
// the kit's open-ended defaults (Infinity) can't be interpolated, so an end far past the film is always passed
const END = 99999;
export const Big: typeof KBig = (p) => <KBig out={END} {...p} />;
export const Bubble: typeof KBubble = (p) => <KBubble b={END} {...p} />;
export const Tag: typeof KTag = (p) => <KTag b={END} {...p} />;
export const np = (n: number | string) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[+d]);
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, ...style }}>{children}</svg>;
export const Tx: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "middle" | "start" | "end"; en?: boolean; children: React.ReactNode; o?: number }> = ({ x, y, s, c = L.ink, w = 800, a = "middle", en, children, o = 1 }) => <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={en ? F.en : F.dev} opacity={o}>{children}</text>;
const d1 = (p: string) => atFrom(p, S.day1 - 6), d2 = (p: string) => atFrom(p, S.day2 - 6);
const T = { bida: d1("बिदा"), milayo: d1("मिलायो"), bihan: d1("बिहानै"), line: d1("लाइन"), basyo: d1("बस्यो"), balla: d1("बल्ल"), palo: d1("पालो"), euta: d1("एउटा"), doc: d1("Document"), pugena: d1("पुगेन"), bholi: d2("भोलिपल्ट"), sabai: d2("सबै"), liera: d2("लिएर"), gayo: d2("गयो"), server: d2("Server"), down: d2("Down") };

// What one job really costs, with no amounts: one mark per day, and patience running out.
const ROWS = ["यातायात खर्च", "खाजा खर्च", "Office Leave", "समय"];
export const Receipt: React.FC<{ a: number; first: number[]; second?: number[]; patience: [number, number, number, number] }> = ({ a, first, second, patience }) => {
  const f = useCurrentFrame(), h = 402 * ramp(f, a, a + 12), pt = patience[2] + (patience[3] - patience[2]) * ramp(f, patience[0], patience[1], ease.inOut);
  if (h <= 0) return null;
  const mark = (at: number, x: number) => { const p = ramp(f, at, at + 5); return p <= 0 ? null : <path d={`M ${x} 2 L ${x - 7} ${2 + 30 * p}`} stroke={L.red} strokeWidth={6} strokeLinecap="round" />; };
  return (
    <div style={{ position: "absolute", left: 54, top: 222, width: 440, height: h, overflow: "hidden", filter: "drop-shadow(0 18px 26px rgba(5,11,24,.42))" }}>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 440, height: 402, background: L.ivory, clipPath: "polygon(0 0,100% 0,100% 97%,95% 100%,90% 97%,85% 100%,80% 97%,75% 100%,70% 97%,65% 100%,60% 97%,55% 100%,50% 97%,45% 100%,40% 97%,35% 100%,30% 97%,25% 100%,20% 97%,15% 100%,10% 97%,5% 100%,0 97%)", padding: "20px 28px", boxSizing: "border-box", fontFamily: F.dev, color: L.ink }}>
        <div style={{ fontWeight: 800, fontSize: 35, lineHeight: 1.25, borderBottom: `3px dashed ${L.line}`, paddingBottom: 8 }}>एउटा कामको हिसाब</div>
        {ROWS.map((r, i) => <div key={r} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 55, opacity: ramp(f, first[i] - 3, first[i] + 3), fontWeight: 700, fontSize: 35, whiteSpace: "nowrap" }}><span>{r}</span><svg width={60} height={36} viewBox="0 0 60 36">{mark(first[i], 24)}{second && mark(second[i], 46)}</svg></div>)}
        <div style={{ display: "flex", alignItems: "center", gap: 18, height: 60, borderTop: `3px dashed ${L.line}`, marginTop: 4, fontWeight: 800, fontSize: 35 }}><span>धैर्य</span><div style={{ flex: 1, height: 30, borderRadius: 9, border: `4px solid ${L.ink}`, padding: 3, boxSizing: "border-box" }}><div style={{ height: "100%", width: `${pt * 100}%`, borderRadius: 4, background: pt > 0.55 ? L.green : pt > 0.3 ? "#f0a52a" : L.red }} /></div></div>
      </div>
    </div>
  );
};

// ---------- 1. the message, on a rooftop at first light (real Kathmandu behind him) ----------
const Leave: React.FC = () => {
  const f = useCurrentFrame(), a = S.day1, send = T.milayo - 4, reply = T.milayo + 4;
  const words = ["आज", "सरकारी", "काम", "छ,", "Leave", "चाहियो।"], shown = words.filter((_, i) => f >= a + 1 + i * 3.6), sent = boing(f, send, 11), rep = boing(f, reply, 11), open = ramp(f, a - 8, a + 6, ease.out);
  const tap = f < send + 2 ? Math.max(0, Math.sin((f - a) * 1.75)) : 0, up = ramp(f, reply + 2, reply + 12, ease.inOut);
  const look = ps({ n: { x: 46, y: 104 + tap * 4, b: -1, h: "grip", a: -158 + tap * 4 }, nod: 11 - tap, lean: Math.sin(f / 13) * 0.8, tilt: 1 }), lift = ps({ n: { x: 58, y: 142, b: -1, h: "grip", a: -128 }, nod: -3, lean: -2, hturn: 0.55 });
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <Clip src="emergency-response/kathmandu-aerial-rooftops-hills-morning.mp4" a={a - 10} b={T.bihan + 12} from={2} zoom={[1.06, 1.14]} pos="62% 50%" grade="warm" blur={3} />
      <Dark top={0.3} bottom={0.72} />
      <Svg><Person id="lv" f={f} x={286} y={1490} s={2.42} shadow={false} pose={mixPose(look, lift, up)} face={mixFace(FACE.look, FACE.hope, up)} propN={<PhoneInHand on={sent ? "#bff0d8" : "#dfeaff"} />} /></Svg>
      <div style={{ position: "absolute", left: 492, top: 560, width: 540, height: 800, transformOrigin: "-20% 90%", transform: `scale(${0.3 + 0.7 * open}) rotate(${(1 - open) * -14 + 2.5}deg)`, opacity: open, borderRadius: 46, background: "#eef2f8", overflow: "hidden", boxShadow: "0 50px 100px -30px rgba(0,0,0,.75), 0 0 0 10px #10141d" }}>
        <div style={{ height: 118, background: "#14315f", display: "flex", alignItems: "center", gap: 20, padding: "0 30px", color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 40 }}><div style={{ width: 66, height: 66, borderRadius: 33, background: "#5d86c9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>HR</div>Office HR</div>
        {sent > 0 && <div style={{ position: "absolute", right: 24, top: 168, width: 420, padding: "18px 26px 22px", borderRadius: "30px 30px 8px 30px", background: "#cdf3dc", fontFamily: F.dev, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: L.ink, transformOrigin: "100% 100%", transform: `translateY(${(1 - Math.min(1, sent)) * 330}px) scale(${0.6 + 0.4 * sent})` }}>आज सरकारी काम छ,<br />Leave चाहियो।<svg width={46} height={26} style={{ position: "absolute", right: 16, bottom: 10 }}><path d="M 3 13 L 11 21 L 26 4 M 18 18 L 21 21 L 37 4" fill="none" stroke={L.blue} strokeWidth={4} strokeLinecap="round" /></svg></div>}
        {rep > 0 && <div style={{ position: "absolute", left: 24, top: 400, padding: "16px 30px 20px", borderRadius: "30px 30px 30px 8px", background: "#fff", fontFamily: F.dev, fontWeight: 700, fontSize: 46, color: L.ink, transformOrigin: "0 100%", transform: `scale(${rep})`, boxShadow: "0 8px 22px -12px rgba(5,11,24,.5)" }}>ठिक छ।</div>}
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, minHeight: 92, borderRadius: 34, background: "#fff", padding: "14px 96px 16px 28px", boxSizing: "border-box", fontFamily: F.dev, fontWeight: 700, fontSize: 42, lineHeight: 1.3, color: sent ? L.dim : L.ink }}>{sent ? "Message" : shown.join(" ")}{!sent && <span style={{ display: "inline-block", width: 4, height: 40, marginLeft: 6, verticalAlign: "middle", background: L.blue, opacity: f % 10 < 6 ? 1 : 0 }} />}
          <div style={{ position: "absolute", right: 12, bottom: 12, width: 70, height: 70, borderRadius: 35, background: L.green, transform: `scale(${1 - 0.22 * Math.max(0, 1 - Math.abs(f - send) / 4)})` }}><svg width={70} height={70}><path d="M 22 21 L 52 35 L 22 49 L 27 35 Z" fill="#fff" /></svg></div></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. morning Kathmandu ----------
const Morning: React.FC = () => (
  <AbsoluteFill>
    <Clip src="loadshedding/kathmandu-street-cycle-vendor-pedestrians-vertical.mp4" a={T.bihan - 14} b={T.line + 10} from={6} zoom={[1.16, 1.04]} grade="warm" />
    <Dark top={0.62} bottom={0.5} />
    <Big rows={[[["DAY", T.bihan - 2], ["01", T.bihan + 2, L.yellow]]]} top={250} size={220} st="rise" />
  </AbsoluteFill>
);

// ---------- 3. the real line, and his token ----------
const RealLine: React.FC = () => {
  const f = useCurrentFrame(), k = f - T.basyo + 5, fall = Math.min(1, Math.max(0, k / 11)), sw = Math.sin(k * 0.42) * 9 * Math.exp(-Math.max(0, k) / 15);
  return (
    <AbsoluteFill>
      <Clip src="silicon-valley/user/office-queue-nepal.mp4" a={T.line - 4} b={T.balla + 14} from={0.5} zoom={[1.1, 1.02]} pan={[-30, 20]} grade="day" />
      <Dark top={0.35} bottom={0.55} />
      {k > 0 && <div style={{ position: "absolute", left: 330, top: 240 - (1 - fall * fall) * 620, width: 420, height: 300, transformOrigin: "50% -40%", transform: `rotate(${sw - 4}deg)`, background: L.ivory, borderRadius: 10, boxShadow: "0 30px 60px -20px rgba(0,0,0,.7)", textAlign: "center", fontFamily: F.dev, color: L.ink, clipPath: "polygon(0 4%,4% 0,8% 4%,12% 0,16% 4%,20% 0,24% 4%,28% 0,32% 4%,36% 0,40% 4%,44% 0,48% 4%,52% 0,56% 4%,60% 0,64% 4%,68% 0,72% 4%,76% 0,80% 4%,84% 0,88% 4%,92% 0,96% 4%,100% 0,100% 100%,0 100%)" }}><div style={{ fontWeight: 800, fontSize: 46, marginTop: 34 }}>टोकन नं.</div><div style={{ fontWeight: 800, fontSize: 150, lineHeight: 1.12, color: L.red }}>४७</div></div>}
      <Tag style={{ left: 60, top: 1490 }} size={28}>सामाजिक सञ्जालबाट · प्रतिनिधिमूलक दृश्य</Tag>
    </AbsoluteFill>
  );
};

// ---------- 4. the wait in fast time, his turn, and one paper short ----------
const SearchFolder: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  const on = f >= a && f < b, k = (f - a) / 5.5;
  return (
    <g transform="rotate(4 0 20)">
      <rect x={-62} y={-10} width={120} height={140} rx={7} fill="#2f6fc0" />
      {[4, 3, 2, 1, 0].map((i) => { const u = on ? ((k - i * 0.5) % 2.5 + 2.5) % 2.5 : 9, r = u < 1 ? Math.sin(u * Math.PI) * -46 : 0; return <g key={i} transform={`translate(0 ${-i * 2}) rotate(${r} -54 124)`}><rect x={-52 + i} y={-22 - i * 2} width={100} height={138} rx={2} fill={i % 2 ? "#fbfaf5" : "#edf0f5"} stroke="#c3cad8" /><path d={`M ${-40 + i} 4 H 30 M ${-40 + i} 20 H 38 M ${-40 + i} 36 H 18 M ${-40 + i} 52 H 34 M ${-40 + i} 68 H 26`} stroke="#9aa6ba" strokeWidth={4} strokeLinecap="round" /></g>; })}
      <path d="M -62 70 H 58 V 123 Q 58 130 51 130 H -55 Q -62 130 -62 123 Z" fill="#3f86dd" /><path d="M -62 70 H 58" stroke="#8fc0ff" strokeWidth={3} />
    </g>
  );
};
const Turn: React.FC = () => {
  const f = useCurrentFrame(), a = T.balla - 2, go = T.palo + 7, s = 1.3, hy = hipY(s);
  const sw = [a - 20, a + 6, a + 11, a + 16], n = sw.filter((q) => f >= q).length, tok = 43 + n - 1 + (f >= go - 3 ? 1 : 0), who = (["student", "baje", "worker", "didi"] as const)[n - 1];
  const clock = 425 + 345 * ramp(f, a - 6, go + 4, ease.inOut);
  const x0 = 290, x1 = 556, wp = ramp(f, go, go + 20, (t) => t), wx = x0 + (x1 - x0) * wp, steps = ((x1 - x0) / (78 * s)) * wp, walking = f >= go && f < go + 24;
  const wait = track(f, [[0, ps({ n: { x: 44, y: 112, b: -1, h: "grip", a: -158 }, nod: 9 })], [sw[1], ps({ lean: -5, tilt: -5, nod: -4, n: { x: 6, y: 206, b: -1, h: "rest" }, f: { x: 40, y: 128, b: -1, h: "fist" }, ln: [-34, 366] }), 4], [sw[2], ps({ lean: 3, nod: 12, n: { x: 66, y: 86, b: -1, h: "fist", a: -100 }, lf: [36, 366] }), 4], [sw[3], ps({ lean: 5, nod: 17, hy: 5, tilt: 4 }), 4]] as [number, Pose, number?][], mixPose);
  const rum = Math.sin(f * 1.1);
  const hold: Pose = ps({ lean: 2, nod: 0, n: { x: 34, y: 142, b: -1, h: "grip", a: -14 }, f: { x: 74, y: 110, b: -1, h: "open", a: -70 } });
  const dig: Pose = ps({ lean: 6, nod: 17, tilt: rum * 1.6, n: { x: 34, y: 140, b: -1, h: "grip", a: -14 }, f: { x: 24 + rum * 26, y: 128 + Math.cos(f * 0.9) * 15, b: -1, h: "grip", a: 20 + rum * 16 } });
  const sad: Pose = ps({ lean: -3, nod: 15, tilt: 5, hy: 8, n: { x: 20, y: 172, b: -1, h: "grip", a: -8 }, f: { x: 22, y: 214, b: -1, h: "rest" } });
  let pose: Pose = wait;
  if (f >= go) pose = mixPose(walking ? walk(steps, { n: { x: 30, y: 150, b: -1, h: "grip", a: -14 } }) : hold, hold, ramp(f, go + 16, go + 24, ease.inOut));
  pose = mixPose(pose, dig, ramp(f, T.euta + 7, T.euta + 14, ease.inOut)); pose = mixPose(pose, sad, ramp(f, T.pugena, T.pugena + 10, ease.inOut));
  let face = track(f, [[0, FACE.look], [sw[1], FACE.annoyed, 4], [sw[2], FACE.look, 4], [sw[3], FACE.tired, 4], [go, FACE.hope, 6], [T.euta + 8, FACE.worry, 8], [T.pugena + 1, FACE.tired, 9]] as [number, typeof FACE.look, number?][], mixFace);
  const z = ramp(f, go + 10, go + 26, ease.inOut), k = 1 + 0.42 * z, cx = 560 + (300 - 560) * z, cy = 715 + (900 - 715) * z;
  const speak = f >= T.euta && f < T.pugena + 6 ? 0.25 + 0.25 * Math.sin(f * 1.3) : 0, miss = boing(f, T.doc + 1, 12) * (1 - ramp(f, T.pugena + 14, T.pugena + 20));
  return (
    <AbsoluteFill style={{ background: L.cream }}>
      <Svg>
        <g transform={`translate(${cx} ${cy}) scale(${k}) translate(-560 -619)`}>
          <OfficeBack f={f} clock={clock} token={np(Math.min(47, tok))} dusk={0} />
          <Person id="t-o" look="officer" f={f} seed={4} x={934} y={1060} s={1.3} flip hideLegs pose={track(f, [[0, ps({ nod: 9, n: { x: 50, y: 152, b: -1, h: "rest" }, f: { x: 60, y: 150, b: -1, h: "rest" } })], [T.euta - 1, ps({ nod: -1, lean: 3, n: { x: 74, y: 108, b: -1, h: "open", a: -96 }, f: { x: 60, y: 150, b: -1, h: "rest" } }), 9], [T.pugena + 4, ps({ nod: 4, tilt: 4, n: { x: 60, y: 146, b: -1, h: "open", a: -50 }, f: { x: 60, y: 150, b: -1, h: "rest" } }), 9]] as [number, Pose, number?][], mixPose)} face={talk(FACE.flat, speak)} />
          <Counter><Monitor x={880} y={920} s={0.95} back /></Counter>
          {f < go - 1 && who && <g opacity={sw.includes(f) ? 0.5 : 1}><Person id={`t-${who}`} look={who} f={f} seed={n + 6} x={568} y={hipY(1.24)} s={1.24} pose={ps({ lean: 2 + Math.sin(f * 0.7) * 1.4, nod: Math.sin(f * 0.8) * 4, n: { x: 72 + Math.sin(f * 0.9) * 10, y: 118, b: -1, h: "open", a: -84 }, f: { x: 60, y: 140, b: -1, h: "rest" } })} face={talk(FACE.calm, 0.2 + 0.2 * Math.sin(f))} /></g>}
          <Person id="t-b" look="baje" f={f} seed={9} x={60} y={hipY(1.2)} s={1.2} pose={ps({ lean: Math.sin(f / 9) * 1.8, nod: 5 })} face={FACE.tired} />
          <Person id="t-c" f={f} x={wx} y={hy} s={s} pose={pose} face={face} propN={f < sw[1] + 1 ? <PhoneInHand /> : f >= go ? <SearchFolder f={f} a={T.euta + 8} b={T.pugena + 2} /> : undefined} />
        </g>
        {miss > 0 && <g transform={`translate(${548} ${1170 - miss * 46}) scale(${miss}) rotate(${6 + Math.sin(f * 0.5) * 3})`}><rect x={-78} y={-104} width={156} height={208} rx={8} fill="rgba(255,255,255,.72)" stroke={L.red} strokeWidth={7} strokeDasharray="18 13" strokeDashoffset={-f * 1.6} /><Tx x={0} y={44} s={126} c={L.red}>?</Tx></g>}
      </Svg>
      <Receipt a={a - 2} first={[a + 6, a + 11, a + 16, a + 21]} patience={[a, T.pugena + 8, 1, 0.5]} />
      <Bubble a={T.euta} text={"एउटा Document\nपुगेन।"} size={52} tail="right" style={{ left: 566, top: 646 }} />
    </AbsoluteFill>
  );
};

// ---------- 5. the page of the calendar comes off ----------
const NextDay: React.FC = () => {
  const f = useCurrentFrame(), a = T.bholi - 1, k = Math.max(0, f - a), peel = ramp(f, a, a + 9, ease.in), drop = Math.max(0, k - 7);
  const page = (n: string) => <><div style={{ height: 168, background: L.red, borderRadius: "14px 14px 0 0", color: "#fff", textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 92, lineHeight: "168px" }}>पुस</div><div style={{ textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 400, lineHeight: 1.18, color: L.ink }}>{n}</div><div style={{ display: "grid", gridTemplateColumns: "repeat(7, 48px)", gap: "16px 24px", justifyContent: "center", marginTop: 8 }}>{Array.from({ length: 21 }).map((_, i) => <div key={i} style={{ height: 26, borderRadius: 6, background: i % 7 === 6 ? L.red : "#c3cad8", opacity: 0.8 }} />)}</div></>;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${L.cream} 0 58%, ${L.mintDeep} 58% 59%, ${L.mint} 59%)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 170, letterSpacing: -5, color: L.ink }}>DAY <span style={{ display: "inline-block", color: L.red, transform: `rotateX(${f < a + 8 ? ramp(f, a + 4, a + 8) * 90 : (1 - ramp(f, a + 8, a + 13)) * -90}deg)` }}>{f < a + 8 ? "01" : "02"}</span></div>
      <div style={{ position: "absolute", left: 220, top: 500, width: 640, height: 900, perspective: 1900, ...shake(f, a + 9, 7) }}>
        <div style={{ position: "absolute", left: 306, top: -34, width: 28, height: 44, borderRadius: 14, background: "#5b4a3a" }} />
        {[3, 2, 1].map((i) => <div key={i} style={{ position: "absolute", inset: 0, transform: `translate(${i * 4}px,${i * 7}px)`, background: "#e9e2d2", borderRadius: 14, boxShadow: i === 3 ? "0 40px 80px -30px rgba(5,11,24,.55)" : undefined }} />)}
        <div style={{ position: "absolute", inset: 0, background: L.ivory, borderRadius: 14 }}>{page("११")}</div>
        <div style={{ position: "absolute", inset: 0, background: L.ivory, borderRadius: 14, transformOrigin: "50% 0", transform: `translate(${drop * 16}px,${drop * drop * 5.4}px) rotateX(${peel * 64}deg) rotate(${drop * 3.2}deg)`, boxShadow: `0 ${30 * peel}px 60px -20px rgba(5,11,24,.6)` }}>{page("१०")}<div style={{ position: "absolute", inset: 0, borderRadius: 14, background: `linear-gradient(180deg, rgba(5,11,24,0), rgba(5,11,24,${0.32 * peel}))` }} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6. every paper, in order, ticked ----------
const DOCS = ["निवेदन", "नागरिकता", "सिफारिस", "रसिद", "फोटो", "प्रमाणपत्र"];
const AllSet: React.FC = () => {
  const f = useCurrentFrame(), a = T.sabai - 3, close = ramp(f, T.gayo - 3, T.gayo + 5, ease.inOut);
  return (
    <AbsoluteFill style={{ background: "#8d5c34" }}>
      <Svg>{Array.from({ length: 9 }).map((_, i) => <g key={i}><rect y={i * 214} width={1080} height={210} fill={i % 2 ? "#99663b" : "#a06d40"} /><path d={`M 0 ${i * 214 + 60 + rand(i) * 60} C 300 ${i * 214 + 40} 700 ${i * 214 + 130} 1080 ${i * 214 + 70}`} stroke="rgba(70,40,15,.18)" strokeWidth={5} fill="none" /></g>)}<rect x={46} y={452} width={988} height={1060} rx={26} fill="#2a63ae" /><rect x={46} y={420} width={330} height={80} rx={22} fill="#2a63ae" /><rect x={64} y={472} width={952} height={1022} rx={18} fill="#3b7fd2" /></Svg>
      <Big rows={[[["सबै", T.sabai, L.yellow], ["Document", T.liera], ["तयार", T.liera + 5]]]} top={236} size={96} st="wipe" />
      {DOCS.map((d, i) => { const q = a - 6 + i * 2.6, p = ramp(f, q, q + 8, ease.out), x = 88 + (i % 3) * 308, y = 500 + Math.floor(i / 3) * 492, r0 = (rand(i + 2) - 0.5) * 70; return p <= 0 ? null : (
        <div key={d} style={{ position: "absolute", left: x, top: y, width: 288, height: 460, transform: `translate(${(1 - p) * (i % 3 - 1) * 500}px,${(1 - p) * 1100}px) rotate(${(1 - p) * r0}deg)` }}>
          <Sheet w={288} h={460} lines={d === "फोटो" ? 0 : 6} title={d} style={{ position: "relative" }}>{d === "फोटो" && <svg width={288} height={330} style={{ display: "block" }}><g transform="translate(64 40)"><rect width={160} height={190} fill="#cfe2f5" stroke="#9fb3cf" strokeWidth={3} /><circle cx={80} cy={78} r={32} fill="#8fa5c2" /><path d="M 22 190 C 24 128 136 128 138 190 Z" fill="#8fa5c2" /></g></svg>}</Sheet>
          <Tick a={q + 9} s={96} style={{ position: "absolute", right: -14, bottom: -8 }} />
        </div>); })}
      {close > 0 && <div style={{ position: "absolute", left: 46, top: 452, width: 988, height: 1060, perspective: 2600 }}><div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "linear-gradient(90deg,#255a9f,#2f6fc0)", transformOrigin: "0 50%", transform: `rotateY(${(1 - close) * -112}deg)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 40px 80px -20px rgba(0,0,0,.6)" }}><div style={{ padding: "30px 60px", background: L.ivory, borderRadius: 10, fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: L.ink }}>मेरो File</div></div></div>}
      <Tag style={{ left: 60, top: 1748 }} size={28}>काल्पनिक उदाहरण</Tag>
    </AbsoluteFill>
  );
};

const WristWatch = () => <g><rect x={-15} y={1} width={30} height={17} rx={4} fill="#1b202c" /><circle cx={0} cy={9.5} r={12} fill="#f7f9fd" stroke="#1b202c" strokeWidth={3.4} /><path d="M 0 3 V 10 L 5 12" fill="none" stroke={L.red} strokeWidth={2.4} strokeLinecap="round" /></g>;
// ---------- 7. seen from behind the counter: he walks up sure of himself, and the screen goes down ----------
const ServerDown: React.FC = () => {
  const f = useCurrentFrame(), a = T.gayo + 6, near = ramp(f, a - 8, a + 14, ease.out), down = f >= T.down, s = 1.2 + 0.85 * near, y = 1030 + 350 * near, st = (f - a) * 0.21;
  const step = near < 0.98 ? Math.abs(Math.sin(st * Math.PI)) * 9 : 0, sway = near < 0.98 ? Math.sin(st * Math.PI) * 2.6 : 0;
  const pose = track(f, [
    [0, ps({ turn: 0.12, tilt: sway, lean: sway * 0.5, hy: -step, n: { x: -10 + sway * 6, y: 206, b: -1, h: "rest" }, f: { x: -26, y: 146, b: 1, h: "grip", a: 60 } })],
    [a + 10, ps({ turn: 0.1, lean: 2, nod: -2, n: { x: -46, y: 184, b: -1, h: "rest", a: -10 }, f: { x: 46, y: 184, b: 1, h: "rest", a: 10 } }), 9],
    [T.down + 1, ps({ turn: 0.2, lean: -5, nod: -7, hy: -4, n: { x: -34, y: 168, b: -1, h: "rest", a: -14 }, f: { x: 112, y: 118, b: -1, h: "open", a: -100 } }), 6],
    [T.down + 8, ps({ turn: 0.35, lean: 1, nod: 15, tilt: 4, n: { x: 62, y: 92, b: -1, h: "fist", a: -98 }, f: { x: 10, y: 190, b: -1, h: "rest" } }), 6],
    [T.down + 15, ps({ turn: 0.5, hturn: 0.95, lean: -3, nod: 0, n: { x: 26, y: 160, b: -1, h: "open", a: -40 }, f: { x: 14, y: 200, b: -1, h: "rest" } }), 6],
  ] as [number, Pose, number?][], mixPose);
  const face = track(f, [[0, FACE.smile], [T.server + 6, FACE.huh, 6], [T.down, FACE.shock, 4], [T.down + 8, FACE.look, 5], [T.down + 15, FACE.annoyed, 5]] as [number, typeof FACE.look, number?][], mixFace);
  const fl = down ? 0.75 + 0.25 * Math.sin((f - T.down) * 1.9) : 1, watch = f >= T.down + 5;
  return (
    <AbsoluteFill style={{ background: L.cream }}>
      <div style={{ position: "absolute", inset: 0, ...shake(f, T.down, 16) }}>
        <Svg>
          <rect width={1080} height={1920} fill={L.cream} /><rect y={900} width={1080} height={420} fill={L.mint} /><rect y={888} width={1080} height={14} fill={L.mintDeep} /><path d="M 0 1290 H 1080 V 1920 H 0 Z" fill="#cbb899" />
          {/* the entrance, with daylight, and the line behind him */}
          <rect x={680} y={400} width={330} height={892} fill={L.woodDeep} /><g transform="translate(40 0)"><rect x={660} y={420} width={290} height={872} fill="#d9eef8" /><path d="M 660 900 L 760 820 L 850 870 L 950 790 V 1292 H 660 Z" fill="#b9cfd6" /><path d="M 660 1292 V 1080 H 730 V 1030 H 800 V 1100 H 880 V 1050 H 950 V 1292 Z" fill="#c98663" opacity={0.75} /></g><path d="M 845 420 V 1292" stroke={L.woodDeep} strokeWidth={10} />
          <Clock x={590} y={560} r={56} m={712 + Math.max(0, f - T.down) * 1.6} /><NoticeBoard x={42} y={660} w={210} /><Charter x={474} y={650} w={170} />
          {(["didi", "worker", "baje"] as const).map((w, i) => <Person key={w} id={`sd-${w}`} look={w} f={f} seed={i + 3} x={[470, 1000, 330][i]} y={[1000, 1030, 1010][i]} s={[1, 1.08, 1.02][i]} flip={i === 1} dim={0.08} pose={ps({ turn: 0.25, lean: Math.sin(f / (8 + i) + i) * 2, nod: down ? -3 : 4, tilt: down ? 4 - i * 4 : 0 })} face={down ? FACE.annoyed : FACE.tired} />)}
          <Person id="sd-c" f={f} x={760} y={y} s={s} pose={pose} face={face} shadow={false} propN={watch ? <WristWatch /> : undefined} propF={f < a + 11 ? <g transform="rotate(-60 0 20)"><rect x={-56} y={-8} width={112} height={140} rx={8} fill="#2f6fc0" /><rect x={-34} y={26} width={68} height={24} fill="#fff" /></g> : undefined} />
          {/* counter top and his folder on it */}
          <path d="M -20 1398 H 1100 V 1470 H -20 Z" fill="#c48b55" /><rect y={1466} width={1080} height={460} fill={L.wood} /><rect y={1466} width={1080} height={16} fill={L.woodDeep} opacity={0.7} />
          {f >= a + 10 && (() => { const p = ramp(f, a + 10, a + 18, ease.out); return <g transform={`translate(${800} ${1374 + p * 26})`}><path d="M -140 -22 L 140 -22 L 172 44 L -172 44 Z" fill="#3f86dd" /><path d="M -120 -34 L 122 -34 L 150 24 L -148 24 Z" fill="#fbfaf5" /><path d="M -100 -22 H 104 M -108 -8 H 90 M -118 6 H 122" stroke="#aab4c6" strokeWidth={5} /><path d="M -172 44 H 172 V 54 H -172 Z" fill="#255a9f" /></g>; })()}
          <Monitor x={48} y={986} s={2.36}>
            <rect x={4} y={4} width={204} height={130} rx={4} fill={down ? "#2a0a12" : "#eaf2ff"} />
            {!down ? <><rect x={4} y={4} width={204} height={22} fill="#1c4f94" /><Tx x={106} y={20} s={12} c="#fff">सेवा प्रणाली</Tx><g transform={`translate(106 66) rotate(${f * 11})`}><circle r={17} fill="none" stroke="#c6d5ec" strokeWidth={6} /><path d="M 0 -17 A 17 17 0 0 1 17 0" fill="none" stroke={L.blue} strokeWidth={6} strokeLinecap="round" /></g><Tx x={106} y={112} s={17} en>Server …</Tx></>
              : <g opacity={fl}><path d="M 106 16 L 132 60 H 80 Z" fill="none" stroke={L.red} strokeWidth={5.5} strokeLinejoin="round" /><path d="M 106 32 V 46 M 106 52 V 53" stroke={L.red} strokeWidth={5.5} strokeLinecap="round" /><Tx x={106} y={90} s={27} c="#fff" en>SERVER</Tx><Tx x={106} y={123} s={35} c="#ff5a68" en>DOWN</Tx></g>}
          </Monitor>
          {down && <rect x={34} y={972} width={530} height={360} fill="none" stroke={L.red} strokeWidth={6} opacity={Math.max(0, 1 - (f - T.down) / 12)} transform={`translate(330 1130) scale(${1 + (f - T.down) * 0.02}) translate(-330 -1130)`} />}
        </Svg>
      </div>
      <Receipt a={a - 8} first={[0, 0, 0, 0]} second={[a + 2, a + 7, a + 12, a + 17]} patience={[T.server, T.down + 10, 0.5, 0.14]} />
      <Tag style={{ left: 54, top: 1486 }} size={29}>दृश्यात्मक प्रस्तुति</Tag>
    </AbsoluteFill>
  );
};

export const daysShots = (): Cut[] => [
  { a: S.day1, how: "stack", el: <Leave /> },
  { a: T.bihan - 5, how: "iris", at: [760, 960], half: 6, el: <Morning /> },
  { a: T.line - 2, how: "cut", el: <RealLine /> },
  { a: T.balla - 1, how: "doors", half: 7, punch: [T.pugena], el: <Turn /> },
  { a: S.day2 - 3, how: "fold", half: 6, el: <NextDay /> },
  { a: T.sabai - 5, how: "sheet", half: 6, el: <AllSet /> },
  { a: T.gayo + 6, how: "push", half: 7, el: <ServerDown /> },
];
export const daysFx = (): Fx[] => [
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: Math.round(S.day1 + 1 + i * 3.6), s: "key", v: 0.45 })), { f: T.milayo - 4, s: "upload", v: 0.7 }, { f: T.milayo + 4, s: "pop", v: 0.6 },
  { f: T.basyo - 5, s: "paper", v: 0.7 }, { f: T.basyo + 5, s: "token", v: 0.7 },
  ...[4, 9, 14, 19].map((d) => ({ f: T.balla + d, s: "token", v: 0.45 })), ...[2, 6, 11, 16, 20].map((d) => ({ f: T.balla + d, s: "tick", v: 0.4 })), { f: T.palo + 7, s: "step", v: 0.6 }, { f: T.palo + 16, s: "step", v: 0.6 }, { f: T.palo + 25, s: "step", v: 0.5 },
  { f: T.euta, s: "pop", v: 0.6 }, { f: T.euta + 8, s: "folder", v: 0.8 }, { f: T.euta + 14, s: "paper", v: 0.6 }, { f: T.euta + 20, s: "paper", v: 0.5 }, { f: T.pugena, s: "thud", v: 0.7 },
  { f: T.bholi, s: "flip" }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: Math.round(T.sabai - 1 + i * 2.6), s: i % 2 ? "confirm" : "paper", v: 0.4 })), { f: T.gayo + 2, s: "folder", v: 0.8 },
  { f: T.gayo + 6, s: "step", v: 0.6 }, { f: T.gayo + 11, s: "step", v: 0.6 }, { f: T.gayo + 16, s: "thud", v: 0.5 }, { f: T.server, s: "click", v: 0.6 }, { f: T.down, s: "error" }, { f: T.down + 8, s: "tick", v: 0.6 }, { f: T.down + 12, s: "tick", v: 0.6 },
];
