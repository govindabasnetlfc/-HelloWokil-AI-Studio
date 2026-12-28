import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, CaseDoc, Check, Chip, Db, F, Foot, Link, Lock, Node, SectionTag, Stage, ease, ramp, scramble } from "./kit";
import { S, at } from "./timing";

// 02 Encryption. A familiar example first (a chat app's "end-to-end encrypted" notice, drawn, not the real app),
// then what encryption means (readable → unreadable), then the same paper in HelloWokil going to encrypted files
// and an encrypted backup. No protocol or standard is named.
const Chat: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const p = ramp(f, a, a + 16, ease.back);
  return (
    <div style={{ position: "absolute", left: 1080, top: 210, width: 430, height: 700, borderRadius: 54, background: "#0d1322", padding: 14, boxShadow: "0 40px 80px -30px rgba(14,26,51,.55)", transform: `translateY(${(1 - p) * 120}px) rotate(${3 - 3 * p}deg)`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", background: "#ece5dd", position: "relative" }}>
        <div style={{ height: 92, background: "#128c7e", display: "flex", alignItems: "flex-end", padding: "0 24px 16px", gap: 14 }}><div style={{ width: 44, height: 44, borderRadius: "50%", background: "#cfe9e4" }} /><div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 22, color: "#fff" }}>Chat</div></div>
        <div style={{ margin: "26px 34px", padding: "14px 18px", borderRadius: 14, background: "#fdf4c5", fontFamily: F.en, fontWeight: 600, fontSize: 17, color: "#54656f", textAlign: "center", lineHeight: 1.4, opacity: ramp(f, at("End-to-End"), at("End-to-End") + 10), transform: `scale(${0.8 + 0.2 * ramp(f, at("End-to-End"), at("End-to-End") + 14, ease.back)})` }}>🔒 Messages are end-to-end encrypted. No one outside of this chat can read them.</div>
        {[["नमस्ते सर, कागज पठाएँ।", 0, a + 18], ["ठिक छ, हेर्छु।", 1, a + 30]].map(([t, me, d], i) => <div key={i} style={{ margin: `10px ${me ? 24 : 90}px 0 ${me ? 90 : 24}px`, padding: "12px 16px", borderRadius: 14, background: me ? "#fff" : "#d9fdd3", fontFamily: F.dev, fontWeight: 600, fontSize: 21, color: "#111b21", opacity: ramp(f, d as number, (d as number) + 8) }}>{t as string}</div>)}
      </div>
    </div>
  );
};

export const Encrypt: React.FC = () => {
  const f = useCurrentFrame();
  const wa = S.wa, what = S.what, hw = S.hwEnc, files = at("कागजात", 2), backup = at("Backup"), safe = at("सुरक्षित");
  const chatOut = what - 4;
  // part 2: "readable → unreadable" demo line
  const plain = "बिगो रु. ५,००,०००/- · वादी: गीता देवी अधिकारी";
  const k = ramp(f, at("परिवर्तन"), at("परिवर्तन") + 24, ease.inOut);
  // part 3: the paper scrambles and splits into files + backup
  const enc = ramp(f, at("Encryption", 4), at("Encryption", 4) + 28, ease.inOut);
  const docX = 330, docY = 250;
  return (
    <Stage>
      <SectionTag n="01" en="Encryption" ne="जानकारीलाई गोप्य राख्ने प्रविधि" a={S.enc + 4} />
      {/* part 1: the familiar example */}
      {f < chatOut + 14 && (
        <AbsoluteFill style={{ opacity: 1 - ramp(f, chatOut, chatOut + 14) }}>
          <Chat f={f} a={S.enc + 12} />
          <div style={{ position: "absolute", left: 140, top: 380, width: 820 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 40, color: C.muted, opacity: ramp(f, S.enc + 20, S.enc + 32) }}>हजुरहरूले देख्नुभएकै होला</div>
            <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 92, color: C.ink, letterSpacing: -2, lineHeight: 1.05, marginTop: 12, opacity: ramp(f, at("End-to-End"), at("End-to-End") + 10), transform: `translateY(${(1 - ramp(f, at("End-to-End"), at("End-to-End") + 14, ease.back)) * 40}px)` }}>End-to-End<br /><span style={{ color: C.green }}>Encryption</span></div>
          </div>
          <Foot a={wa} style={{ left: 1080, top: 930, width: 460, textAlign: "center" }}>परिचित उदाहरणका लागि बनाइएको दृश्य</Foot>
        </AbsoluteFill>
      )}
      {/* part 2: what it means */}
      {f >= what - 6 && f < hw + 14 && (
        <AbsoluteFill style={{ opacity: Math.min(ramp(f, what - 6, what + 8), 1 - ramp(f, hw, hw + 14)) }}>
          <div style={{ position: "absolute", left: 140, top: 270, fontFamily: F.dev, fontWeight: 800, fontSize: 58, color: C.ink }}><span style={{ fontFamily: F.en }}>Encryption</span> भनेको…</div>
          <div style={{ position: "absolute", left: 140, top: 430, display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ width: 760, padding: "34px 40px", borderRadius: 26, background: "#fff", boxShadow: "0 24px 50px -24px rgba(14,26,51,.35)", border: `2px solid ${k > 0.5 ? C.green : C.line}` }}>
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: C.muted, marginBottom: 10 }}>{k < 0.5 ? "पढ्न सकिने जानकारी" : "अरूले पढ्न नसक्ने रूप"}</div>
              <div style={{ fontFamily: k > 0.4 ? F.en : F.dev, fontWeight: 700, fontSize: 36, color: k > 0.4 ? "#5a6a8a" : C.ink, whiteSpace: "nowrap", letterSpacing: k > 0.4 ? 2 : 0 }}>{k > 0.01 ? scramble(plain, k, 7) : plain}</div>
            </div>
            <div style={{ width: 130, height: 130, borderRadius: "50%", background: k > 0.5 ? C.greenHi : "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 40px -20px rgba(14,26,51,.4)", transform: `scale(${1 + 0.12 * Math.sin(Math.PI * k)})` }}><Lock s={70} c={k > 0.5 ? C.green : C.navy} /></div>
          </div>
          <div style={{ position: "absolute", left: 140, top: 680, display: "flex", gap: 22 }}>
            {[["अरूले", at("अरूले")], ["सजिलै पढ्न", at("सजिलै")], ["वा बुझ्न", at("वा")], ["नसक्ने", at("नसक्ने")]].map(([t, a], i) => <span key={i} style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: i === 3 ? C.green : C.ink2, opacity: ramp(f, a as number, (a as number) + 8), transform: `translateY(${(1 - ramp(f, a as number, (a as number) + 12, ease.back)) * 24}px)`, display: "inline-block" }}>{t as string}</span>)}
          </div>
        </AbsoluteFill>
      )}
      {/* part 3: HelloWokil */}
      {f >= hw - 6 && (
        <AbsoluteFill style={{ opacity: ramp(f, hw - 6, hw + 10) }}>
          <div style={{ position: "absolute", left: 150, top: 230, fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: C.ink, opacity: ramp(f, hw, hw + 10) }}><span style={{ fontFamily: F.en, color: C.navy }}>HelloWokil</span> मा पनि</div>
          <div style={{ position: "absolute", left: docX, top: docY + 60, transform: `scale(${0.9})`, transformOrigin: "0 0" }}><CaseDoc w={380} enc={enc} seed={3} glow={ramp(f, safe, safe + 20) * 0.6} /></div>
          <div style={{ position: "absolute", left: docX + 130, top: docY + 230, opacity: enc, transform: `scale(${0.6 + 0.4 * ramp(f, at("Encryption", 4) + 10, at("Encryption", 4) + 26, ease.back)})` }}><div style={{ width: 110, height: 110, borderRadius: "50%", background: "#fff", boxShadow: "0 18px 40px -16px rgba(14,26,51,.5)", display: "flex", alignItems: "center", justifyContent: "center" }}><Lock s={60} c={C.green} /></div></div>
          <Link a={[720, 520]} b={[1240, 400]} at={files} color={C.green} dots={3} bend={-0.08} />
          <Link a={[720, 620]} b={[1240, 760]} at={backup} color={C.green} dots={3} bend={0.08} />
          <Node x={1330} y={400} a={files} r={78} icon={<Lock s={58} c={C.navy} />} label="Encrypted Files" sub="फाइलहरू" on={safe} />
          <Node x={1330} y={760} a={backup} r={78} icon={<Db s={58} c={C.navy} />} label="Encrypted Backup" sub="ब्याकअप" on={safe + 6} />
          <Chip a={safe + 10} tone="green" size={30} style={{ left: 1500, top: 560 }} icon={<Check s={26} c={C.green} />}>सुरक्षित राखिन्छ</Chip>
          <Foot a={files} style={{ left: 150, top: 925 }}>WhatsApp माथि परिचित उदाहरण मात्र हो; HelloWokil मा फाइल र ब्याकअप encrypted राखिन्छन्।</Foot>
        </AbsoluteFill>
      )}
    </Stage>
  );
};
