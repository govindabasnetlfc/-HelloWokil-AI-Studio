import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { Clip, F, L, Phone, Tick, boing, ease, ramp, rand, shake, url, type Fx } from "./kit";
import { Big, Bubble, Svg, Tag, type Cut } from "./Days";
import { FACE, FolderInHand, Person, PhoneInHand, mixFace, mixPose, ps, talk, track, walk } from "./Person";
import { FLOOR, hipY } from "./Sets";
import { S, atFrom } from "./timing";

// Scene 03: a real online form, four strips (form, upload, print, line), and a sign that loses two letters.
const o = (p: string) => atFrom(p, S.online), l = (p: string) => atFrom(p, S.line);
const T = { online: o("Online"), service: o("Service"), gaj: o("गजबको"), form: o("Form"), bharne: o("भर्ने"), doc: o("Document"), up: o("Upload"), ani: o("अनि"), print: o("Print"), pheri: o("फेरि"), line: o("लाइन"), basne: o("बस्ने") };
const U = { akhir: l("आखिर"), line: l("लाइनमै"), bas: l("बस्नुपर्ने"), online: l("Online"), kay: l("केका"), lagi: l("लागि"), gareko: l("गरेको") };

const Great: React.FC = () => {
  const f = useCurrentFrame(), p = boing(f, S.online - 2, 20), sh = ((f - T.gaj) * 60), g = boing(f, T.gaj, 14);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 40%,#2f6fd0 0%,#123063 52%,#071427 100%)" }}>
      {Array.from({ length: 12 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 640, top: 900, width: 6, height: 1500, background: "linear-gradient(180deg,rgba(169,205,255,0),rgba(169,205,255,.22))", transformOrigin: "50% 0", transform: `rotate(${i * 30 + f * 0.5}deg)` }} />)}
      <Phone w={600} h={1180} style={{ left: 420, top: 400 + (1 - p) * 1300, transform: `perspective(1800px) rotateY(${-14 + 5 * Math.sin(f / 18)}deg) rotateZ(2deg)` }}>
        <Img src={url("photocopy/cap/np-nid-top-phone.jpg")} style={{ position: "absolute", left: 0, top: 26, width: "100%" }} />
        {f > T.gaj - 2 && <div style={{ position: "absolute", top: -200, bottom: -200, left: -500 + sh, width: 150, transform: "rotate(18deg)", background: "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.75),rgba(255,255,255,0))" }} />}
      </Phone>
      <Svg><Person id="og" f={f} x={222} y={1520} s={1.72} shadow={false} pose={track(f, [[0, ps({ n: { x: 44, y: 128, b: -1, h: "grip", a: -150 }, nod: 4 })], [T.gaj - 3, ps({ n: { x: 44, y: 128, b: -1, h: "grip", a: -150 }, f: { x: 96, y: 40, b: -1, h: "open", a: -140 }, tilt: 5, lean: -2 }), 10]], mixPose)} face={track(f, [[0, FACE.look], [T.gaj - 4, FACE.laugh, 8]], mixFace)} propN={<PhoneInHand />} /></Svg>
      <Big rows={[[["ONLINE", T.online - 3], ["SERVICE", T.service - 3]]]} top={232} size={118} st="wipe" />
      {g > 0 && <div style={{ position: "absolute", left: 70, top: 470, transform: `rotate(-8deg) scale(${g})`, background: L.yellow, color: L.ink, borderRadius: 26, padding: "2px 34px 14px", fontFamily: F.dev, fontWeight: 800, fontSize: 98, boxShadow: "0 26px 50px -18px rgba(0,0,0,.6)" }}>गजबको!</div>}
      <Tag style={{ left: 480, top: 1600 }} size={24}>enrollment.donidcr.gov.np</Tag>
    </AbsoluteFill>
  );
};

// four strips of real footage: the one being spoken opens up
const BEAT = [T.form - 5, T.doc - 5, T.ani + 4, T.pheri - 4];
const NAMES: [string, string][] = [["FORM", "आफैँ भर्ने"], ["UPLOAD", "आफैँ गर्ने"], ["PRINT", "त्यही Form"], ["LINE", "फेरि बस्ने"]];
const Strips: React.FC = () => {
  const f = useCurrentFrame(), TOP = 190, H = 1350, GAP = 14, small = 176;
  const w = BEAT.map((b, i) => ramp(f, b, b + 9, ease.inOut) * (1 - (BEAT[i + 1] ? ramp(f, BEAT[i + 1], BEAT[i + 1] + 9, ease.inOut) : 0))), big = H - 3 * small - 3 * GAP;
  let y = TOP;
  const up = ramp(f, T.doc, T.up + 12, ease.inOut);
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      {NAMES.map(([n, sub], i) => {
        const on = ramp(f, BEAT[i] - 2, BEAT[i] + 7), h = small + (big - small) * w[i], top = y; y += h + GAP; const k = w[i], red = i === 3;
        return (
          <div key={n} style={{ position: "absolute", left: 40, width: 1000, top, height: h, borderRadius: 34, overflow: "hidden", background: "#0f2447", border: `3px solid ${red ? "rgba(240,38,58,.9)" : "rgba(169,205,255,.35)"}`, boxSizing: "border-box", ...(red ? shake(f, T.line, 14, 9) : {}) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: (h - big) / 2, height: big, opacity: 0.25 + 0.75 * on, filter: k > 0.5 || f > BEAT[i] ? undefined : "grayscale(1)" }}>
              {i === 0 && <><Clip src="photocopy/hands-typing-keyboard-close-vertical-not-nepal.mp4" a={T.form - 16} b={S.line + 12} from={0.2} rate={1} zoom={[1.02, 1.1]} pos="50% 62%" /><div style={{ position: "absolute", left: 430, top: 44, width: 520, borderRadius: 22, background: "#fff", padding: "22px 26px 26px", boxShadow: "0 30px 60px -22px rgba(0,0,0,.7)", opacity: k }}>{["नाम", "ठेगाना", "जन्म मिति"].map((q, r) => { const tp = ramp(f, T.form + r * 7, T.form + 12 + r * 7); return <div key={q} style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: "#5b6b88", marginTop: r ? 10 : 0 }}>{q}<div style={{ height: 50, borderRadius: 10, border: `3px solid ${tp > 0 && tp < 1 ? L.blue : "#cfd7e4"}`, display: "flex", alignItems: "center", padding: "0 14px" }}><div style={{ height: 14, width: `${tp * 82}%`, background: L.ink, opacity: 0.75, borderRadius: 7 }} /></div></div>; })}</div></>}
              {i === 1 && <><Clip src="photocopy/hands-using-phone-close-vertical-not-nepal.mp4" a={T.doc - 20} b={S.line + 12} from={1} zoom={[1.02, 1.12]} pos="50% 55%" /><div style={{ position: "absolute", left: 190, right: 190, top: 70, borderRadius: 26, background: "rgba(255,255,255,.96)", padding: "26px 34px 30px", opacity: k, boxShadow: "0 30px 60px -22px rgba(0,0,0,.7)" }}><div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: L.ink }}><span>नागरिकता.jpg</span><span style={{ fontFamily: F.en }}>{Math.round(up * 100)}%</span></div><div style={{ height: 26, borderRadius: 13, background: "#dfe6f1", marginTop: 14, overflow: "hidden" }}><div style={{ height: "100%", width: `${up * 100}%`, background: up >= 1 ? L.green : L.blue, borderRadius: 13 }} /></div></div>{up >= 1 && <Tick a={T.up + 12} s={150} style={{ position: "absolute", left: 425, top: 300, opacity: k }} />}</>}
              {i === 2 && <Clip src="photocopy/printer-page-coming-out-vertical-not-nepal.mp4" a={T.ani - 6} b={S.line + 12} from={1.6} rate={1.4} zoom={[1.02, 1.14]} pos="50% 30%" />}
              {i === 3 && <Clip src="silicon-valley/user/office-queue-nepal.mp4" a={T.pheri - 14} b={S.line + 12} from={1} zoom={[1.04, 1.12]} pos="50% 62%" />}
              <AbsoluteFill style={{ background: "linear-gradient(0deg,rgba(5,11,24,.82) 0%,rgba(5,11,24,.1) 46%,rgba(5,11,24,0) 100%)" }} />
            </div>
            <AbsoluteFill style={{ background: `rgba(9,23,47,${0.5 * (1 - k)})` }} />
            <div style={{ position: "absolute", left: 30, bottom: 22 + 10 * k, display: "flex", alignItems: "baseline", gap: 24, opacity: 0.4 + 0.6 * on }}>
              <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 78 + 82 * k, lineHeight: 1, letterSpacing: -3, color: red ? (f >= T.line - 2 ? "#ff5563" : "#fff") : k > 0.4 ? L.yellow : "#fff", textShadow: "0 5px 20px rgba(0,0,0,.6)" }}>{n}</span>
              <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 44 + 16 * k, color: "#fff", opacity: Math.max(0.0, k * 1.4 - 0.4), whiteSpace: "nowrap", textShadow: "0 4px 14px rgba(0,0,0,.7)" }}>{sub}</span>
            </div>
            {f > BEAT[i + 1] && i < 3 && <div style={{ position: "absolute", right: 34, top: "50%", marginTop: -34 }}><Tick a={BEAT[i + 1]} s={68} /></div>}
          </div>
        );
      })}
      <Tag style={{ left: 60, top: 128 }} size={24}>सामाजिक सञ्जाल र Stock दृश्य · प्रतिनिधिमूलक</Tag>
    </AbsoluteFill>
  );
};

// ---------- ONLINE → LINE ----------
const LETTER = 262, CW = [204, 196, 152, 74, 196, 156]; // advance of O N L I N E at this size
const QUEUE = [["didi", 1], ["worker", 2], ["baje", 3], ["student", 4]] as const;
const Sign: React.FC = () => {
  const f = useCurrentFrame(), f0 = U.line - 3, total = CW.reduce((a, b) => a + b, 0), x0 = (1080 - total) / 2, xs = CW.map((_, i) => x0 + CW.slice(0, i).reduce((a, b) => a + b, 0));
  const hang = ramp(f, U.akhir + 2, f0, ease.in), t = Math.max(0, f - f0), base = 610, land = 13, fall = Math.min(1, t / land), drop = fall * fall * 816, bounce = t > land ? Math.abs(Math.sin((t - land) * 0.36)) * 70 * Math.exp(-(t - land) / 8) : 0;
  const slide = ramp(f, f0 + 5, f0 + 18, ease.inOut), red = ramp(f, f0 + 6, f0 + 12), kick = t > 0 ? 9 * Math.exp(-t / 7) * Math.cos(t * 0.8) : 0;
  const lineX = -(CW[0] + CW[1]) / 2 * slide, lineK = 1 + 0.24 * slide, pick = f >= U.online - 6;
  const glow = f < f0 && f % 13 < 2 && f > U.akhir ? 0.5 : 1;
  const ph = 10 + 20 * Math.sin(Math.min(1, t / 10) * 1.57);
  const letter = (c: string, i: number, extra = "") => <text key={i} x={xs[i]} y={base} fontFamily={F.en} fontWeight={800} fontSize={LETTER} fill="inherit" {...(extra ? { transform: extra } : {})}>{c}</text>;
  const who = track(f, [[0, ps({ n: { x: 40, y: 150, b: -1, h: "grip", a: -30 } })], [f0 + 4, ps({ n: { x: 40, y: 150, b: -1, h: "grip", a: -30 }, nod: -12, lean: -3 }), 6], [U.online - 4, ps({ n: { x: 40, y: 150, b: -1, h: "grip", a: -30 }, f: { x: 96, y: 70, b: -1, h: "open", a: -120 }, nod: 8, lean: 3 }), 10], [U.lagi - 2, ps({ n: { x: 40, y: 150, b: -1, h: "grip", a: -30 }, f: { x: 104, y: 20, b: -1, h: "open", a: -150 }, tilt: -6, hturn: 0.25 }), 9]], mixPose);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0a1c3a 0%,#173869 60%,#2b4f82 78%)" }}>
      <Svg>
        {Array.from({ length: 30 }).map((_, i) => { const W = 60 + rand(i * 2.2) * 40, h = 130 + rand(i * 4.1) * 330, X = -40 + i * 40; return <rect key={i} x={X} y={FLOOR - h} width={W} height={h} fill={["#122a52", "#0f2446", "#163361"][i % 3]} />; })}
        <rect y={FLOOR - 6} width={1080} height={440} fill="#2a3346" /><rect y={FLOOR - 6} width={1080} height={14} fill="#54617c" />
        {/* the sign's frame */}
        <path d="M 60 638 H 1020 M 170 638 V 1500 M 910 638 V 1500" stroke="#0b1527" strokeWidth={18} /><path d="M 170 690 L 250 638 M 910 690 L 830 638" stroke="#0b1527" strokeWidth={10} />
        <g transform={`translate(0 ${kick})`}>
          <g transform={`translate(${540 + lineX} 0) scale(${lineK}) translate(-540 0)`} style={{ transformOrigin: "0 0" }}>
            <g transform={`translate(0 ${base - base * 1}) `} fill={red > 0 ? L.red : "#7fc4ff"} style={{ filter: `drop-shadow(0 0 ${red > 0 ? 34 : 24}px ${red > 0 ? "rgba(240,38,58,.75)" : "rgba(90,170,255,.8)"})`, opacity: glow }}>{["L", "I", "N", "E"].map((c, i) => <g key={i} transform={`translate(0 ${-(1 - 1 / lineK) * base})`}>{letter(c, i + 2)}</g>)}</g>
          </g>
        </g>
        {/* ON swings on its last screw, then drops */}
        <g transform={t <= 0 ? `rotate(${hang * 9 + (hang > 0.2 ? Math.sin(f * 1.1) * 2.4 * hang : 0)} ${xs[0]} ${base - 180})` : `translate(${24 * Math.min(1, t / 20)} ${drop - bounce}) rotate(${Math.min(1, t / land) * -17 + (t > land ? 5 * Math.exp(-(t - land) / 6) * Math.sin(t) : 0)} ${xs[0] + 180} ${base})`} fill={t > 6 ? "#8fa3c4" : "#7fc4ff"} style={{ filter: t > 6 ? "drop-shadow(0 16px 12px rgba(0,0,0,.45))" : "drop-shadow(0 0 24px rgba(90,170,255,.8))" }}>{letter("O", 0)}{letter("N", 1)}</g>
        {t > land && t < land + 18 && <g opacity={1 - (t - land) / 18}>{Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={xs[0] + 40 + i * 36} cy={FLOOR - 10 - (t - land) * (2 + rand(i) * 4)} r={8 + rand(i * 3) * 14} fill="#a9b6cf" opacity={0.6} />)}</g>}
        {t > 0 && t < 10 && Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${xs[1] + 170 + Math.cos(i) * ph} ${500 + Math.sin(i * 2) * ph} l ${Math.cos(i * 0.8) * 26} ${Math.sin(i * 0.8) * 26}`} stroke={L.yellow} strokeWidth={5} strokeLinecap="round" />)}
        {/* the line under LINE */}
        {QUEUE.map(([k, n], i) => { const s0 = f0 + 8 + i * 4, x1 = 690 + i * 150, p = ramp(f, s0, s0 + 20, ease.out), x = 1240 + i * 120 + (x1 - 1240 - i * 120) * p; return <Person key={k} id={`oq${i}`} look={k} f={f} seed={n * 3} x={x} y={hipY(0.98)} s={0.98} flip pack={k !== "student"} pose={p < 0.97 ? walk((f - s0) / 7) : ps({ lean: Math.sin(f / 9 + n) * 1.6, nod: 5 })} face={[FACE.annoyed, FACE.tired, FACE.flat, FACE.worry][i]} />; })}
        <Person id="oc" f={f} x={520} y={hipY(1.04)} s={1.04} headFlip={f >= U.online - 2 && f < U.kay} pose={who} face={pick ? talk(FACE.huh, 0.25 * Math.abs(Math.sin(f * 0.7))) : f > f0 ? FACE.shock : FACE.tired} propN={<FolderInHand s={0.8} />} />
      </Svg>
      <Big rows={[[["आखिर", U.akhir - 2]]]} top={214} size={128} out={f0 + 2} st="blur" />
      <Big rows={[[["लाइनमै!", U.line + 3, L.yellow]]]} top={214} size={150} st="slam" />
      <Bubble a={U.kay - 2} text="केका लागि?" size={88} style={{ left: 560, top: 668 }} />
    </AbsoluteFill>
  );
};
export const onlineShots = (): Cut[] => [
  { a: S.online, how: "sheet", type: "wipe", punch: [T.gaj], el: <Great /> },
  { a: T.form - 8, how: "fold", type: "pop", punch: [T.form, T.doc, T.print, T.line], half: 6, el: <Strips /> },
  { a: S.line, how: "dive", at: [540, 640], type: "slam", punch: [U.line + 10], half: 6, el: <Sign /> },
];
export const onlineFx = (): Fx[] => [
  { f: S.online, s: "eject", v: 0.5 }, { f: T.gaj, s: "coin", v: 0.6 }, { f: T.form - 4, s: "key", v: 0.9 }, { f: T.form + 8, s: "key", v: 0.8 }, { f: T.form + 20, s: "key", v: 0.7 }, { f: T.doc, s: "click", v: 0.8 }, { f: T.doc + 6, s: "upload", v: 0.8 }, { f: T.up + 12, s: "confirm", v: 0.6 },
  { f: T.ani + 6, s: "printer", v: 0.9 }, { f: T.print + 8, s: "eject", v: 0.6 }, { f: T.pheri, s: "thud", v: 0.6 }, { f: T.line, s: "token", v: 0.7 },
  { f: U.line - 3, s: "buzz", v: 0.6 }, { f: U.line + 10, s: "thud", v: 1 }, { f: U.line + 22, s: "tick", v: 0.5 }, ...[0, 6, 12, 18, 24].map((k) => ({ f: U.line + 14 + k, s: "step", v: 0.35 })), { f: U.kay, s: "pop", v: 0.7 },
];
