import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppClip, C, Chip, Clock, F, Foot, Laptop, List, Ring, SectionTag, Stage, User, ease, ramp } from "./kit";
import { S, at } from "./timing";

// 04 Activity Log, then Screenshot Protection: the real गतिविधि लग (who · when · what), and the real case page with
// the viewer's name and date across it; the screenshot keys cover the page ("यो पाना ढाकिएको छ").
const Key: React.FC<{ k: string; a: number; down: number; w?: number }> = ({ k, a, down, w = 96 }) => {
  const f = useCurrentFrame(); const p = ramp(f, a, a + 10, ease.back), d = f >= down && f < down + 10 ? 1 : 0;
  return <div style={{ width: w, height: 96, borderRadius: 18, background: "#fff", border: `2px solid ${C.line}`, boxShadow: `0 ${d ? 2 : 10}px 0 ${C.grey}, 0 20px 30px -16px rgba(14,26,51,.4)`, transform: `translateY(${d ? 8 : 0}px) scale(${p})`, opacity: p, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 40, color: C.ink }}>{k}</div>;
};

export const Activity: React.FC = () => {
  const f = useCurrentFrame();
  const who = S.who, when = at("समयमा"), what = at("गतिविधि"), admin = at("Admin"), shot = S.shot, key = S.shotKey;
  const toShot = ramp(f, shot - 8, shot + 8);
  const Q: [string, number, React.ReactNode, string][] = [["कसले?", who, <User s={46} c={C.navy} />, C.ink], ["कहिले?", when, <Clock s={46} c={C.navy} />, C.brass], ["के गर्‍यो?", what, <List s={46} c={C.navy} />, C.green]];
  return (
    <Stage>
      <SectionTag n="03" en="Activity Log" ne="हरेक गतिविधिको अभिलेख" a={S.log + 4} out={shot - 8} />
      <SectionTag n="03" en="Screenshot Protection" ne="गोप्य पाना जोगाउने व्यवस्था" a={shot} />
      {/* who · when · what */}
      <AbsoluteFill style={{ opacity: 1 - toShot }}>
        {Q.map(([t, a, icon, c], i) => { const p = ramp(f, a, a + 14, ease.back); return (
          <div key={i} style={{ position: "absolute", left: 130, top: 300 + i * 170, display: "flex", alignItems: "center", gap: 28, opacity: ramp(f, a, a + 8), transform: `translateX(${(1 - p) * -60}px)` }}>
            <div style={{ width: 110, height: 110, borderRadius: 30, background: "#fff", boxShadow: "0 16px 34px -16px rgba(14,26,51,.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: c }}>{t}</div>
          </div>
        ); })}
        <Chip a={admin} tone="ink" size={30} style={{ left: 130, top: 830 }}><span><span style={{ fontFamily: F.en }}>Admin</span> ले हेर्न सक्नुहुन्छ · <span style={{ fontFamily: F.en }}>CSV</span> मा पनि</span></Chip>
      </AbsoluteFill>
      {/* the laptop: activity log, then the protected page */}
      <div style={{ position: "absolute", left: 860, top: 200 }}>
        <Laptop w={940}>
          {f < shot + 8 && <AbsoluteFill style={{ opacity: 1 - toShot }}><AppClip name="actlog" w={940} /><Ring name="actlog" k="when" w={940} a={when} out={what + 30} /></AbsoluteFill>}
          {f >= shot - 8 && <AbsoluteFill style={{ opacity: toShot }}><AppClip name="cover" w={940} /><Ring name="cover" k="msg" w={940} a={key + 22} pad={14} /></AbsoluteFill>}
        </Laptop>
        <Foot a={S.log + 10} out={shot - 8} style={{ left: 0, top: 640, width: 960 }}>असली HelloWokil · गतिविधि लग (demo खाता)</Foot>
        <Foot a={shot + 4} style={{ left: 0, top: 640, width: 960 }}>असली HelloWokil · पानामा हेर्नेको नाम र मिति छापिन्छ; कपी र प्रिन्ट रोकिन्छ</Foot>
      </div>
      {/* the screenshot keys */}
      {f >= shot && (
        <AbsoluteFill style={{ opacity: toShot }}>
          <div style={{ position: "absolute", left: 130, top: 330, fontFamily: F.dev, fontWeight: 800, fontSize: 56, color: C.ink, lineHeight: 1.3, width: 660 }}><span style={{ fontFamily: F.en }}>Screenshot</span> लिन खोज्दा…</div>
          <div style={{ position: "absolute", left: 130, top: 500, display: "flex", gap: 18 }}><Key k="⌘" a={key - 14} down={key + 14} /><Key k="⇧" a={key - 10} down={key + 14} /><Key k="4" a={key - 6} down={key + 14} /></div>
          <div style={{ position: "absolute", left: 130, top: 660, fontFamily: F.dev, fontWeight: 800, fontSize: 64, color: C.green, opacity: ramp(f, at("छोपिने"), at("छोपिने") + 10), transform: `scale(${0.8 + 0.2 * ramp(f, at("छोपिने"), at("छोपिने") + 14, ease.back)})`, transformOrigin: "0 50%" }}>स्क्रिन छोपिन्छ</div>
          <Foot a={at("व्यवस्था")} style={{ left: 130, top: 790, width: 640, lineHeight: 1.45 }}>फोनको क्यामेराले स्क्रिनको फोटो खिच्न भने कुनै वेबसाइटले रोक्न सक्दैन।</Foot>
        </AbsoluteFill>
      )}
    </Stage>
  );
};
