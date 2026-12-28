import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppClip, C, Check, Chip, F, Finger, Foot, Key, Laptop, Lock, Ring, SectionTag, Stage, User, ease, ramp } from "./kit";
import { S, at } from "./timing";

// 05 Account security. The real sign-in page (demo address, dots only), "what if someone knows the password?",
// then the flow password → code → access, and the real 2FA and passkey panel. The code shown is not a working code.
const Step: React.FC<{ a: number; icon: React.ReactNode; t: string; sub: string; ok?: number; tone?: string }> = ({ a, icon, t, sub, ok = Infinity, tone = C.navy }) => {
  const f = useCurrentFrame(); const p = ramp(f, a, a + 14, ease.back), k = ramp(f, ok, ok + 10);
  if (p <= 0) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -50}px)` }}>
      <div style={{ width: 96, height: 96, borderRadius: 26, background: k ? C.greenHi : "#fff", boxShadow: "0 14px 30px -14px rgba(14,26,51,.4)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", color: tone }}>{icon}{k > 0 && <div style={{ position: "absolute", right: -8, top: -8, width: 34, height: 34, borderRadius: "50%", background: C.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}><Check s={20} /></div>}</div>
      <div><div style={{ fontFamily: /^[\x00-\x7F\s]+$/.test(t) ? F.en : F.dev, fontWeight: 800, fontSize: 36, color: C.ink }}>{t}</div><div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 23, color: C.muted }}>{sub}</div></div>
    </div>
  );
};
const Arrow: React.FC<{ a: number }> = ({ a }) => { const f = useCurrentFrame(); const p = ramp(f, a, a + 10); return <div style={{ width: 4, height: 40 * p, marginLeft: 46, background: C.line, borderRadius: 2 }} />; };

export const Auth: React.FC = () => {
  const f = useCurrentFrame();
  const q = S.auth + 6, pw = at("Password"), tfa = S.tfa, pk = S.pk, toPanel = ramp(f, at("त्यसका") - 6, at("त्यसका") + 10);
  const code = "४ ८ २ ● ● ●";
  const scan = ramp(f, pk + 10, pk + 40, ease.inOut);
  return (
    <Stage>
      <SectionTag n="04" en="Account Security" ne="थप सुरक्षा तह" a={S.auth + 4} />
      {/* question */}
      <div style={{ position: "absolute", left: 130, top: 250, width: 720, opacity: 1 - toPanel }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: C.ink, lineHeight: 1.3, opacity: ramp(f, q, q + 10) }}>कसैले हजुरको</div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 96, color: C.seal, letterSpacing: -2, opacity: ramp(f, pw, pw + 8), transform: `scale(${0.8 + 0.2 * ramp(f, pw, pw + 14, ease.back)})`, transformOrigin: "0 50%" }}>Password</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: C.ink, lineHeight: 1.3, opacity: ramp(f, at("थाहा"), at("थाहा") + 10) }}>नै थाहा पायो भने?</div>
      </div>
      {/* the flow */}
      <div style={{ position: "absolute", left: 130, top: 230, opacity: toPanel, display: "flex", flexDirection: "column", gap: 6 }}>
        <Step a={at("त्यसका") - 2} icon={<Key s={48} c={C.navy} />} t="Password" sub="पहिलो तह · सही भयो" ok={at("त्यसका") + 8} />
        <Arrow a={tfa - 6} />
        <Step a={tfa} icon={<Lock s={48} c={C.navy} />} t="Two-Factor Authentication" sub={`फोनको Authenticator कोड: ${code}`} ok={tfa + 34} />
        <Arrow a={pk - 6} />
        <Step a={pk} icon={<Finger s={52} c={C.navy} />} t="Passkey" sub="औँठाछाप · अनुहार · PIN" ok={pk + 44} />
        <Arrow a={pk + 46} />
        <Step a={pk + 48} icon={<User s={48} c={C.green} />} t="खाता खुल्यो" sub="पासवर्ड मात्र थाहा पाएर खाता खुल्दैन" ok={pk + 52} />
      </div>
      {/* fingerprint scan, over the flow's passkey step */}
      {f >= pk + 4 && f < pk + 60 && <div style={{ position: "absolute", left: 560, top: 610, width: 120, height: 120, borderRadius: 36, background: "#fff", boxShadow: "0 20px 40px -18px rgba(14,26,51,.45)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", opacity: 1 - ramp(f, pk + 50, pk + 60), zIndex: 5 }}>
        <Finger s={96} c={scan >= 1 ? C.green : C.navy} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 10 + 120 * scan, height: 4, background: C.green, boxShadow: `0 0 16px ${C.green}` }} />
      </div>}
      {/* the laptop: sign-in page, then the real 2FA + passkey panel */}
      <div style={{ position: "absolute", left: 900, top: 190 }}>
        <Laptop w={900}>
          {f < at("त्यसका") + 8 && <AbsoluteFill style={{ opacity: 1 - toPanel }}><AppClip name="login" w={900} /><Ring name="login" k="pw" w={900} a={pw + 10} color={C.seal} /></AbsoluteFill>}
          {f >= at("त्यसका") - 6 && <AbsoluteFill style={{ opacity: toPanel }}><AppClip name="twofa" w={900} /><Ring name="twofa" k="tfa" w={900} a={tfa} out={pk - 4} pad={10} /><Ring name="twofa" k="pk" w={900} a={pk} pad={10} /></AbsoluteFill>}
        </Laptop>
        <Foot a={S.auth + 10} style={{ left: 0, top: 610, width: 940 }}>असली HelloWokil · साइन इन र खाता सुरक्षा (demo खाता; पासवर्ड र कोड नमुना मात्र)</Foot>
      </div>
      <Chip a={at("थप")} tone="green" size={28} style={{ left: 900, top: 120 }} icon={<Check s={24} c={C.green} />}>फर्मले 2FA अनिवार्य पनि गर्न सक्छ</Chip>
    </Stage>
  );
};
