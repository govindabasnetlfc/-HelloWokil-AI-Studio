import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppClip, Ban, C, CaseDoc, Chip, Eye, F, Foot, Laptop, Pen, Ring, SectionTag, Stage, ease, ramp, type XY } from "./kit";
import { S, at } from "./timing";

// 03 Access Control. One sensitive case file in the middle of a ten-person firm; only two get a line to it
// (one may view and edit, one may only view), eight stay disconnected. Then the real "भूमिका र अनुमति" screen,
// where the same three levels are set (छैन / हेर्न मात्र / हेर्ने र बदल्ने).
const NAMES = ["अधिवक्ता क", "सहायक", "कर्मचारी", "अधिवक्ता ख", "अधिवक्ता ग", "सहायक", "कर्मचारी", "अधिवक्ता घ", "प्रशिक्षार्थी", "लेखा"];
const Avatar: React.FC<{ x: number; y: number; a: number; tone: string; name: string; dim: number; i: number }> = ({ x, y, a, tone, name, dim, i }) => {
  const f = useCurrentFrame(); const p = ramp(f, a, a + 12, ease.back);
  if (p <= 0) return null;
  const skin = ["#c58b62", "#b57a52", "#bd8258", "#a86e49", "#c78d63"][i % 5];
  return (
    <div style={{ position: "absolute", left: x - 46, top: y - 46, width: 92, opacity: Math.min(1, p * 1.4) * (1 - dim * 0.55), transform: `scale(${0.5 + 0.5 * p})` }}>
      <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#fff", border: `4px solid ${tone}`, overflow: "hidden", boxShadow: "0 12px 26px -12px rgba(14,26,51,.45)" }}>
        <svg width={84} height={84} viewBox="0 0 84 84"><rect width={84} height={84} fill="#eef2f8" /><circle cx={42} cy={34} r={15} fill={skin} /><path d={i % 3 === 1 ? "M24 30c0-14 36-16 36 0v-6c0-10-36-10-36 0z" : "M27 28c2-12 28-12 30 0-6-5-24-5-30 0z"} fill="#1c1a1f" /><path d="M14 84c3-18 14-26 28-26s25 8 28 26z" fill={["#1f2b47", "#7d2b3a", "#2f5d50", "#3c4a6b"][i % 4]} /><path d="M36 58l6 10 6-10z" fill="#fff" /></svg>
      </div>
      <div style={{ marginTop: 8, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 19, color: C.ink2, whiteSpace: "nowrap", marginLeft: -40, width: 172 }}>{name}</div>
    </div>
  );
};

export const Access: React.FC = () => {
  const f = useCurrentFrame();
  const ten = S.ten, two = S.two, poss = S.possible, view = S.view, edit = S.edit, none = S.none;
  const O: XY = [520, 590], R = 330;
  const pos = (i: number): XY => { const t = -Math.PI / 2 + (i / 10) * Math.PI * 2; return [O[0] + Math.cos(t) * R, O[1] + Math.sin(t) * R * 0.86]; };
  const lit = ramp(f, two, two + 16);
  const toApp = ramp(f, poss - 6, poss + 18, ease.inOut);
  const dx = -40 * toApp, sc = 1 - 0.18 * toApp;
  return (
    <Stage>
      <SectionTag n="02" en="Access Control" ne="कसले हेर्ने, कसले बदल्ने" a={S.acc + 4} />
      <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${sc})`, transformOrigin: "20% 55%" }}>
        {/* lines from the file to the ten people */}
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const [x, y] = pos(i), a = ten + i * 2, d = ramp(f, a, a + 14), mine = i === 0 || i === 3;
            const col = mine && lit ? (i === 0 ? C.green : C.blue) : C.grey;
            const len = Math.hypot(x - O[0], y - O[1]);
            const cut = !mine && lit > 0;
            return <line key={i} x1={O[0]} y1={O[1]} x2={O[0] + (x - O[0]) * d} y2={O[1] + (y - O[1]) * d} stroke={col} strokeWidth={mine && lit ? 5 : 3} strokeDasharray={cut ? "4 12" : `${len}`} opacity={cut ? 0.55 - 0.25 * lit : 0.9} strokeLinecap="round" />;
          })}
          {/* packets on the two live lines */}
          {lit >= 1 && [0, 3].map((i) => [0, 0.5].map((o, k) => { const [x, y] = pos(i); const t = ((f / 40 + o) % 1); return <circle key={`${i}${k}`} cx={O[0] + (x - O[0]) * t} cy={O[1] + (y - O[1]) * t} r={7} fill={i === 0 ? C.green : C.blue} opacity={Math.sin(Math.PI * t)} />; }))}
        </svg>
        {Array.from({ length: 10 }).map((_, i) => { const [x, y] = pos(i), mine = i === 0 || i === 3; return <Avatar key={i} i={i} x={x} y={y} a={ten + i * 2} name={NAMES[i]} tone={mine && lit ? (i === 0 ? C.green : C.blue) : C.line} dim={!mine ? lit : 0} />; })}
        <div style={{ position: "absolute", left: O[0] - 88, top: O[1] - 116 }}><CaseDoc w={176} glow={lit * 0.5} /></div>
        <div style={{ position: "absolute", left: O[0] - 120, top: O[1] + 128, width: 240, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 22, color: C.seal, opacity: ramp(f, at("संवेदनशील"), at("संवेदनशील") + 10) }}>संवेदनशील मुद्दा</div>
        {/* the two people with access, and the eight without */}
        <Chip a={two + 10} tone="green" size={24} style={{ left: pos(0)[0] + 60, top: pos(0)[1] - 30 }} icon={<Pen s={22} c={C.green} />}>हेर्ने र बदल्ने</Chip>
        <Chip a={two + 16} tone="blue" size={24} style={{ left: pos(3)[0] + 60, top: pos(3)[1] - 26 }} icon={<Eye s={22} c={C.blue} />}>हेर्न मात्र</Chip>
        <Chip a={two + 24} tone="grey" size={24} style={{ left: O[0] - 150, top: O[1] + R * 0.86 + 96 }} icon={<Ban s={22} c={C.muted} />}>बाँकी ८ जना: पहुँच छैन</Chip>
        <div style={{ position: "absolute", left: 120, top: 210, fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: C.ink, opacity: ramp(f, ten - 6, ten + 6) * (1 - toApp) }}>फर्ममा <span style={{ color: C.brass }}>१० जना</span> · फाइल <span style={{ color: C.green }}>२ जनालाई</span> मात्र</div>
      </AbsoluteFill>
      {/* the real roles screen */}
      {f >= poss - 6 && (
        <div style={{ position: "absolute", left: 1000, top: 190, opacity: toApp, transform: `translateX(${(1 - toApp) * 200}px)` }}>
          <Laptop w={820}>
            <AppClip name="roles" w={820} />
            <Ring name="roles" k="view" w={820} a={view} out={edit - 2} color={C.blue} />
            <Ring name="roles" k="edit" w={820} a={edit} out={none - 2} color={C.green} />
            <Ring name="roles" k="none" w={820} a={none} out={none + 50} color={C.muted} />
          </Laptop>
          <div style={{ position: "absolute", left: 0, top: 560, display: "flex", gap: 16 }}>
            <Chip a={view} tone="blue" size={30} style={{ position: "relative" }} icon={<Eye s={26} c={C.blue} />}>हेर्न पाउने</Chip>
            <Chip a={edit} tone="green" size={30} style={{ position: "relative" }} icon={<Pen s={26} c={C.green} />}>सम्पादन गर्न पाउने</Chip>
            <Chip a={none} tone="grey" size={30} style={{ position: "relative" }} icon={<Ban s={26} c={C.muted} />}>पहुँच नपाउने</Chip>
          </div>
          <Foot a={view} style={{ left: 0, top: 650, width: 860 }}>असली HelloWokil · भूमिका र अनुमति (demo खाता) · पहुँच भूमिका र व्यक्ति अनुसार मिलाइन्छ</Foot>
        </div>
      )}
    </Stage>
  );
};
