import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FACE, LOOK, Person, mixFace, mixPose, ps, track, type Look } from "../photocopy/Person";
import { C, CaseDoc, Chip, F, Kinetic, Lock, ramp, ease } from "./kit";
import { S, at } from "./timing";

// 01 Opening: a Nepali law office. The client hands over a confidential paper, the lawyer uploads it to HelloWokil,
// and the paper lifts out of the laptop into a clean digital workspace where the question appears.
export const LAWYER: Look = { ...LOOK.officer, top: "coat", c1: "#1f2b47", c1Sh: "#141d33", c2: "#f4f6fb", leg: "#1f2b47", legSh: "#141d33", glasses: false, hair: "side", age: 0.35, mous: 0.6, topi: undefined, badge: false };
const CLIENT: Look = { ...LOOK.didi };

export const Office: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={1920} height={1080} fill="#efe7d8" />
    <rect y={780} width={1920} height={300} fill="#d9c9ae" />
    {/* bookshelf of law books, a window with Kathmandu hills, a framed certificate */}
    <g transform="translate(120 170)">{Array.from({ length: 3 }).map((_, r) => <g key={r} transform={`translate(0 ${r * 150})`}><rect width={420} height={14} y={128} fill="#8a6a45" />{Array.from({ length: 11 }).map((_, i) => <rect key={i} x={10 + i * 37} y={20 + ((i * 7) % 3) * 6} width={30} height={108 - ((i * 7) % 3) * 6} rx={3} fill={["#7b2d2a", "#1f3a5f", "#2f5d50", "#8a6a2c", "#3c2e4f"][(i + r) % 5]} />)}</g>)}</g>
    <g transform="translate(1270 140)"><rect width={420} height={300} rx={10} fill="#bcd3e6" /><path d="M0 230 L90 150 L170 200 L260 120 L340 180 L420 140 L420 300 L0 300z" fill="#8ea9a0" /><path d="M0 260 L120 210 L230 250 L330 215 L420 240 L420 300 L0 300z" fill="#6f8f7c" /><rect width={420} height={300} rx={10} fill="none" stroke="#fff" strokeWidth={16} /><path d="M210 0V300M0 150H420" stroke="#fff" strokeWidth={8} /></g>
    <g transform="translate(700 180)"><rect width={230} height={170} rx={6} fill="#fffaf0" stroke="#b8975a" strokeWidth={10} /><rect x={36} y={44} width={158} height={10} rx={5} fill="#d8c9a7" /><rect x={56} y={70} width={118} height={8} rx={4} fill="#e6dcc4" /><circle cx={115} cy={118} r={18} fill="#c9a25c" /></g>
    <ellipse cx={960} cy={1040} rx={900} ry={60} fill="#00000010" />
  </g>
);

export const Open: React.FC = () => {
  const f = useCurrentFrame();
  const give = 10, take = 66, close = at("मुद्दाका") - 6, upload = at("राख्नुहुन्छ") + 4, lift = S.title - 10, title = S.title, come = at("आउनुस्");
  // camera: wide office → push to the paper → back to the laptop → into the screen
  const cam = track(f, [[0, { s: 1, x: 0, y: 0 }], [close, { s: 1.25, x: 0, y: -60 }, 18], [upload - 34, { s: 1.6, x: -420, y: -160 }, 18], [lift, { s: 1, x: 0, y: 0 }, 22]], (a, b, t) => ({ s: a.s + (b.s - a.s) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }));
  const office = 1 - ramp(f, lift, lift + 24);
  const cPose = track(f, [[0, ps({ turn: 0.7 })], [give, ps({ turn: 0.7, lean: 4, n: { x: 150, y: 40, b: -1, h: "grip", a: -95 } }), 16], [take + 10, ps({ turn: 0.7, n: { x: 10, y: 205, b: -1, h: "rest" } }), 14]], mixPose);
  const lType = (i: number) => ({ x: 70 + 8 * Math.sin(f * 0.9 + i * 2), y: 120 + 4 * Math.cos(f * 1.3 + i), b: -1 as const, h: "rest" as const, a: -76 });
  const lPose = track(f, [[0, ps({ turn: 0.72, nod: 4 })], [take - 14, ps({ turn: 0.72, n: { x: 150, y: 40, b: -1, h: "open", a: -95 } }), 12], [take + 8, ps({ turn: 0.72, n: { x: 90, y: 110, b: -1, h: "grip", a: -80 } }), 12], [upload - 30, ps({ turn: 0.72, nod: 7, lean: 3, n: lType(0), f: lType(1) }), 14]], mixPose);
  const paperX = track(f, [[0, 690], [give + 10, 780, 22], [take + 6, 1190, 20], [upload - 34, 1150, 16]], (a, b, t) => a + (b - a) * t);
  const paperY = track(f, [[0, 700], [give + 10, 660, 22], [take + 6, 670, 20], [upload - 34, 742, 16]], (a, b, t) => a + (b - a) * t);
  const paperOn = f < upload - 20 ? 1 : 1 - ramp(f, upload - 20, upload - 6);
  const up = ramp(f, upload - 10, lift - 6, ease.inOut);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {office > 0 && (
        <AbsoluteFill style={{ opacity: office, transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, transformOrigin: "50% 60%" }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <Office f={f} />
            <Person id="cl" look={CLIENT} f={f} x={600} y={850} s={1.15} hideLegs shadow={false} pose={cPose} face={track(f, [[0, FACE.worry], [take, FACE.calm, 12]], mixFace)} />
            <Person id="lw" look={LAWYER} f={f} x={1400} y={850} s={1.15} flip hideLegs shadow={false} pose={lPose} face={track(f, [[0, FACE.calm], [take, FACE.look, 10], [upload, FACE.calm, 10]], mixFace)} seed={4} />
            {/* desk */}
            <rect x={380} y={770} width={1160} height={34} rx={8} fill="#7a5a3a" /><rect x={420} y={804} width={1080} height={300} fill="#8c6a47" />
            {/* the laptop, open towards the camera */}
            <g transform="translate(1010 560)"><path d="M-20 214 L300 214 L320 232 L-40 232z" fill="#a9b3c4" /><rect x={0} y={0} width={280} height={206} rx={12} fill="#1a2236" /><rect x={12} y={12} width={256} height={182} rx={6} fill={f > upload - 30 ? "#f3f6fb" : "#2a3550"} /></g>
          </svg>
          {/* the paper on its way across the desk */}
          {paperOn > 0 && <div style={{ position: "absolute", left: paperX - 70, top: paperY - 90, opacity: paperOn, transform: `rotate(${-6 + 6 * ramp(f, take, take + 16)}deg)` }}><CaseDoc w={140} /></div>}
          {/* close-up card of the paper while the camera is pushed in */}
          {false && <div style={{ position: "absolute", left: 790, top: 360, opacity: Math.min(ramp(f, close - 6, close + 8), 1 - ramp(f, upload - 14, upload)), transform: `scale(${0.5 + 0.08 * ramp(f, close, upload)}) rotate(-3deg)`, transformOrigin: "0 0" }}><CaseDoc w={420} /></div>}
          {/* the laptop screen: HelloWokil upload */}
          {f >= upload - 30 && <div style={{ position: "absolute", left: 1030, top: 584, width: 236, opacity: ramp(f, upload - 30, upload - 18) * office }}>
            <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 20px 40px -18px rgba(14,26,51,.5)" }}>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 16, color: C.ink }}>HelloWokil · <span style={{ fontFamily: F.dev }}>कागजात थप्नुहोस्</span></div>
              <div style={{ marginTop: 10, height: 10, borderRadius: 6, background: C.bg2 }}><div style={{ width: `${100 * ramp(f, upload - 16, upload + 22)}%`, height: "100%", borderRadius: 6, background: C.green }} /></div>
              <div style={{ marginTop: 8, fontFamily: F.dev, fontWeight: 600, fontSize: 14, color: C.muted }}>{f > upload + 22 ? "✓ सुरक्षित रूपमा थपियो" : "थप्दै…"}</div>
              <div style={{ marginTop: 6, fontFamily: F.dev, fontSize: 11, color: C.muted }}>प्रतीकात्मक दृश्य</div>
            </div>
          </div>}
        </AbsoluteFill>
      )}
      {f >= close - 6 && f < upload && <AbsoluteFill style={{ opacity: Math.min(ramp(f, close - 6, close + 8), 1 - ramp(f, upload - 14, upload)), backdropFilter: "blur(10px)", background: "rgba(244,246,250,.45)" }}>
        <div style={{ position: "absolute", left: 1010, top: 110, transform: `rotate(${-3 + 2 * ramp(f, close, upload)}deg) scale(${0.95 + 0.06 * ramp(f, close, upload)})` }}><CaseDoc w={600} /></div>
        <div style={{ position: "absolute", left: 140, top: 420, fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: C.ink, lineHeight: 1.3, opacity: ramp(f, close + 4, close + 16) }}>मुद्दाका विवरण,<br /><span style={{ color: C.brass }}>कानुनी कागजात</span><br />र क्लाइन्टका <span style={{ color: C.seal }}>गोप्य</span> जानकारी</div>
      </AbsoluteFill>}
      {/* the digital workspace: the paper rises out of the laptop and the question appears */}
      {f >= upload && (
        <AbsoluteFill style={{ opacity: ramp(f, lift - 10, lift + 10) }}>
          <AbsoluteFill style={{ background: `radial-gradient(60% 60% at 70% 45%, #ffffff 0%, ${C.bg} 60%, ${C.bg2} 100%)` }} />
          <div style={{ position: "absolute", left: 1180 - 0, top: 560 - 380 * up, transform: `scale(${0.4 + 0.6 * up}) rotate(${-8 + 8 * up}deg)`, transformOrigin: "50% 100%" }}>
            <CaseDoc w={420} glow={ramp(f, come, come + 20) * 0.8} />
            <div style={{ position: "absolute", left: 170, top: -70, opacity: ramp(f, come, come + 12), transform: `scale(${ramp(f, come, come + 14, ease.back)})` }}><div style={{ width: 80, height: 80, borderRadius: "50%", background: "#fff", boxShadow: "0 14px 30px -12px rgba(14,26,51,.4)", display: "flex", alignItems: "center", justifyContent: "center" }}><Lock s={44} c={C.green} /></div></div>
          </div>
        </AbsoluteFill>
      )}
      <Kinetic y={300} x={120} size={104} rows={[[["हजुरहरूको", title + 4, C.ink], ["डेटा", title + 16, C.brass]], [["कति", title + 30, C.ink], ["सुरक्षित", title + 40, C.green], ["छ?", title + 54, C.ink]]]} out={S.enc - 6} />
      <Chip a={come} out={S.enc - 6} tone="ink" size={32} style={{ left: 124, top: 620 }}>आउनुस्, आज सरल भाषामा बुझौँ</Chip>
    </AbsoluteFill>
  );
};
