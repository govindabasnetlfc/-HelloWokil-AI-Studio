import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { FACE, Person, ps } from "../photocopy/Person";
import { Ban, C, CaseDoc, Clock, Cloud, Db, Eye, F, Finger, Key, Lock, Shield, Stage, ease, ramp, type XY } from "./kit";
import { LAWYER, Office } from "./Open";
import { S, at } from "./timing";

// 09 Closing: the whole system around the same paper, then the lawyer back at work, then the logo card
// "हजुरहरूको विश्वास, हाम्रो जिम्मेवारी।" held for 3.5 s after the last word.
const LAYERS: [string, React.ReactNode][] = [
  ["Encryption", <Lock key="l" s={40} />], ["Access Control", <Eye key="e" s={40} />], ["Activity Log", <Clock key="c" s={40} />],
  ["Screenshot Protection", <Ban key="b" s={40} />], ["2FA", <Key key="k" s={40} />], ["Passkey", <Finger key="p" s={42} />],
  ["Secure Storage", <Db key="d" s={40} />], ["Network Protection", <Shield key="s" s={40} />], ["AI Privacy", <Cloud key="a" s={40} />],
];
export const Close: React.FC = () => {
  const f = useCurrentFrame();
  const a = S.close + 4, trust = S.trust, work = at("जोगाउने"), end = S.end - 8;
  const O: XY = [960, 470];
  const zoom = ramp(f, a, a + 60, ease.inOut);
  const toWork = ramp(f, work - 10, work + 10), toEnd = ramp(f, end - 6, end + 14);
  return (
    <AbsoluteFill>
      {/* the ecosystem */}
      {f < work + 12 && <Stage>
        <AbsoluteFill style={{ opacity: 1 - toWork, transform: `scale(${1.25 - 0.25 * zoom})` }}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {LAYERS.map((_, i) => { const t = -Math.PI / 2 + (i / 9) * Math.PI * 2, x = O[0] + Math.cos(t) * 400, y = O[1] + Math.sin(t) * 290, d = ramp(f, a + i * 4, a + i * 4 + 16); return <line key={i} x1={O[0]} y1={O[1]} x2={O[0] + (x - O[0]) * d} y2={O[1] + (y - O[1]) * d} stroke={f >= trust ? C.green : C.navy} strokeWidth={3} opacity={0.6} />; })}
            {f >= trust && [0, 1].map((k) => { const r = 150 + 260 * (((f - trust) / 45 + k / 2) % 1); return <circle key={k} cx={O[0]} cy={O[1]} r={r} fill="none" stroke={C.green} strokeWidth={3} opacity={1 - (r - 150) / 260} />; })}
          </svg>
          {LAYERS.map(([t, icon], i) => { const ang = -Math.PI / 2 + (i / 9) * Math.PI * 2, x = O[0] + Math.cos(ang) * 400, y = O[1] + Math.sin(ang) * 290, p = ramp(f, a + 6 + i * 4, a + 20 + i * 4, ease.back); return (
            <div key={t} style={{ position: "absolute", left: x - 48, top: y - 48, width: 96, opacity: Math.min(1, p * 1.4), transform: `scale(${0.5 + 0.5 * p})` }}>
              <div style={{ width: 96, height: 96, borderRadius: "50%", background: "#fff", border: `2px solid ${f >= trust ? C.green : C.line}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.navy, boxShadow: "0 14px 30px -14px rgba(14,26,51,.4)" }}>{icon}</div>
              <div style={{ position: "absolute", top: 104, left: -100, width: 296, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 21, color: C.ink }}>{t}</div>
            </div>
          ); })}
          <div style={{ position: "absolute", left: O[0] - 105, top: O[1] - 140 }}><CaseDoc w={210} glow={ramp(f, trust, trust + 16)} /></div>
        </AbsoluteFill>
      </Stage>}
      {/* the lawyer back at work, calm */}
      {f >= work - 10 && f < end + 16 && <AbsoluteFill style={{ opacity: Math.min(toWork, 1 - toEnd) }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ transform: `scale(${1.1 - 0.05 * ramp(f, work, end)})`, transformOrigin: "60% 60%" }}>
          <Office f={f} />
          <Person id="lw2" look={LAWYER} f={f} x={1180} y={850} s={1.2} hideLegs shadow={false} flip pose={ps({ turn: 0.72, nod: 6, lean: 2, n: { x: 70 + 8 * Math.sin(f * 0.9), y: 120, b: -1, h: "rest", a: -76 }, f: { x: 70 + 8 * Math.sin(f * 0.9 + 2), y: 122, b: -1, h: "rest", a: -76 } })} face={FACE.smile} seed={4} />
          <rect x={560} y={770} width={1000} height={34} rx={8} fill="#7a5a3a" /><rect x={600} y={804} width={920} height={300} fill="#8c6a47" />
          <g transform="translate(820 560)"><path d="M-20 214 L300 214 L320 232 L-40 232z" fill="#a9b3c4" /><rect width={280} height={206} rx={12} fill="#1a2236" /><rect x={12} y={12} width={256} height={182} rx={6} fill="#f3f6fb" /><rect x={30} y={34} width={120} height={12} rx={6} fill={C.navy} /><rect x={30} y={60} width={210} height={8} rx={4} fill="#d8dfeb" /><rect x={30} y={76} width={180} height={8} rx={4} fill="#d8dfeb" /><circle cx={232} cy={160} r={18} fill={C.green} /><path d="M224 160l6 6 10-11" stroke="#fff" strokeWidth={4} fill="none" /></g>
        </svg>
      </AbsoluteFill>}
      {/* the logo card */}
      {f >= end - 6 && <AbsoluteFill style={{ opacity: toEnd, background: `radial-gradient(70% 70% at 50% 40%, #ffffff 0%, ${C.bg} 70%, ${C.bg2} 100%)`, alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ width: 300, transform: `scale(${0.85 + 0.15 * ramp(f, end, end + 20, ease.back)})`, filter: "drop-shadow(0 18px 30px rgba(14,26,51,.18))" }} />
        <div style={{ marginTop: 40, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 72, color: C.ink, lineHeight: 1.3 }}>
          <div style={{ opacity: ramp(f, at("हजुरहरूको", 6) - 2, at("हजुरहरूको", 6) + 10) }}>हजुरहरूको <span style={{ color: C.brass }}>विश्वास,</span></div>
          <div style={{ opacity: ramp(f, at("हाम्रो", 3) - 2, at("हाम्रो", 3) + 10) }}>हाम्रो <span style={{ color: C.green }}>जिम्मेवारी।</span></div>
        </div>
        <div style={{ marginTop: 34, padding: "14px 40px", borderRadius: 999, background: C.navy, color: "#fff", fontFamily: F.en, fontWeight: 800, fontSize: 36, opacity: ramp(f, S.end + 60, S.end + 72) }}>hellowokil.com</div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};
