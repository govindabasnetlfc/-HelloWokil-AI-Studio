import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppClip, Ban, C, CaseDoc, Check, Chip, Cloud, Doc, F, Foot, Laptop, Link, Node, Ring, SectionTag, Stage, ease, ramp } from "./kit";
import { S, at, shiftSec, toFrame } from "./timing";

// 07 AI privacy. "Is my paper used to train AI?" → "दिइँदैन।" Path A: with AI features on, the needed text goes to an
// outside AI service and a draft comes back (not used for training; some services may keep text up to 30 days for
// abuse checks). Path B: the real "यो मुद्दा AI लाई नदेखाउने" switch; the line to AI is cut, the case keeps working.
export const AIPrivacy: React.FC = () => {
  const f = useCurrentFrame();
  const q = S.q, no = S.no, A = S.pathA, B = S.pathB, cutAt = at("अलग") - 4;
  const click = toFrame(shiftSec(105.83)); // the switch click in the recording (ai.json)
  const toPaths = ramp(f, A - 8, A + 10);
  const toB = ramp(f, B - 6, B + 14, ease.inOut);
  const stamp = ramp(f, no, no + 10, ease.back);
  return (
    <Stage>
      <SectionTag n="06" en="AI Privacy" ne="निर्णय हजुरकै हातमा" a={S.ai + 4} />
      {/* the question and the answer */}
      <AbsoluteFill style={{ opacity: 1 - toPaths }}>
        <div style={{ position: "absolute", left: 140, top: 260, fontFamily: F.dev, fontWeight: 700, fontSize: 36, color: C.muted, opacity: ramp(f, S.ai + 6, S.ai + 16) }}>धेरैले सोध्नुभएको प्रश्न</div>
        <div style={{ position: "absolute", left: 140, top: 330, width: 1100, fontFamily: F.dev, fontWeight: 800, fontSize: 70, color: C.ink, lineHeight: 1.3, opacity: ramp(f, q, q + 10) }}>मेरो कागजात प्रयोग गरेर <span style={{ fontFamily: F.en, color: C.navy }}>AI</span> लाई <span style={{ fontFamily: F.en, color: C.brass }}>Training</span> दिइन्छ?</div>
        <div style={{ position: "absolute", left: 140, top: 600, opacity: stamp, transform: `scale(${1.6 - 0.6 * stamp}) rotate(-4deg)`, transformOrigin: "0 50%", border: `6px solid ${C.green}`, borderRadius: 20, padding: "10px 40px", fontFamily: F.dev, fontWeight: 800, fontSize: 92, color: C.green }}>दिइँदैन।</div>
        <Chip a={no + 12} tone="green" size={32} style={{ left: 640, top: 640 }} icon={<Check s={28} c={C.green} />}>AI Training मा प्रयोग हुँदैन</Chip>
        <div style={{ position: "absolute", left: 1380, top: 300, opacity: ramp(f, q, q + 12) }}><CaseDoc w={330} /></div>
      </AbsoluteFill>
      {/* path A: AI features on */}
      {f >= A - 8 && (
        <AbsoluteFill style={{ opacity: toPaths }}>
          <div style={{ position: "absolute", left: 110, top: 215, fontFamily: F.en, fontWeight: 800, fontSize: 30, color: C.navy, opacity: 1 - 0.55 * toB }}>A · <span style={{ fontFamily: F.dev }}>AI सुविधा प्रयोग गर्दा</span></div>
          <div style={{ position: "absolute", left: 150, top: 290, opacity: 1 - 0.55 * toB }}><CaseDoc w={200} /></div>
          <Link a={[380, 420]} b={[700, 420]} at={A + 4} color={C.navy} dots={3} cut={cutAt} dim={0} />
          <Node x={800} y={420} a={A + 8} r={80} icon={<Cloud s={64} />} label="बाह्य AI सेवा" sub="आवश्यक विवरण मात्र" dim={toB * 0.5} />
          <Link a={[880, 440]} b={[1040, 440]} at={A + 26} color={C.green} dots={2} dim={toB * 0.5} />
          <div style={{ position: "absolute", left: 1060, top: 360, opacity: ramp(f, A + 30, A + 42) * (1 - 0.55 * toB), display: "flex", alignItems: "center", gap: 14 }}><div style={{ width: 96, height: 96, borderRadius: 24, background: "#fff", boxShadow: "0 14px 30px -14px rgba(14,26,51,.4)", display: "flex", alignItems: "center", justifyContent: "center" }}><Doc s={56} c={C.green} /></div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: C.ink }}>मस्यौदा फर्कन्छ</div></div>
          <Chip a={A + 40} tone="green" size={24} style={{ left: 690, top: 620, opacity: 1 - 0.5 * toB }} icon={<Check s={22} c={C.green} />}>Not used for AI training</Chip>
          <Foot a={A + 46} style={{ left: 110, top: 690, width: 760, lineHeight: 1.45, opacity: 1 - 0.4 * toB }}>केही बाह्य AI सेवाले दुरुपयोग जाँच्न पठाइएको text बढीमा ३० दिनसम्म राख्न सक्छन्।</Foot>
        </AbsoluteFill>
      )}
      {/* path B: keep this case away from AI (the real switch) */}
      {f >= B - 6 && (
        <AbsoluteFill style={{ opacity: toB }}>
          <div style={{ position: "absolute", left: 1010, top: 150, fontFamily: F.en, fontWeight: 800, fontSize: 30, color: C.navy }}>B · Keep this case away from AI</div>
          <div style={{ position: "absolute", left: 1000, top: 210 }}>
            <Laptop w={820}><AppClip name="ai" w={820} /><Ring name="ai" k="label" w={820} a={click - 20} pad={10} color={C.green} /></Laptop>
            <Foot a={B + 6} style={{ left: 0, top: 530, width: 860 }}>असली HelloWokil · "यो मुद्दा AI लाई नदेखाउने" (demo मुद्दा)</Foot>
          </div>
          <Node x={480} y={830} a={cutAt + 2} r={58} icon={<Ban s={50} c={C.seal} />} label="AI मा केही पठाइँदैन" />
          <Chip a={cutAt + 14} tone="grey" size={24} style={{ left: 640, top: 760 }}>मिति, फाइल र हातले लेखेको मस्यौदा चल्छन्</Chip>
          <div style={{ position: "absolute", left: 1010, top: 800, fontFamily: F.dev, fontWeight: 800, fontSize: 60, color: C.green, opacity: ramp(f, cutAt + 18, cutAt + 30), transform: `translateY(${(1 - ramp(f, cutAt + 18, cutAt + 34, ease.back)) * 30}px)` }}>निर्णय हजुरकै हातमा।</div>
        </AbsoluteFill>
      )}
    </Stage>
  );
};
