import React from "react";
import { AbsoluteFill } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { F, useTrafficFonts } from "../traffic-jam/theme";
import { A } from "./assets";
import { Bridge } from "./Hook";
import { DataLines, Media, TechBg, V } from "./kit";

// Thumbnail (v3.1b), matching the hook: top, "सरकारको सपना · अर्बौँको DATA CENTER" over the data-centre
// aisle (AI-generated stock, labelled); bottom, "जनताको सपना · एउटा सानो पुल। बस्!" over the owner's Herne
// Katha tuin clip (credited). The two halves meet at the same jagged gold crack as the reel's transition,
// with a VS badge. Everything that matters sits inside the centre 1080×1440 (y 240–1680) for the 3:4 grid.

const CRACK: [number, number][] = [0, 135, 270, 405, 540, 675, 810, 945, 1080].map((x, i) => [x, 850 + [10, -30, 26, -22, 0, -26, 22, -30, 8][i]]);
const poly = (top: boolean) =>
  top
    ? `polygon(0px 0px, 1080px 0px, ${[...CRACK].reverse().map(([x, y]) => `${x}px ${y}px`).join(", ")})`
    : `polygon(${CRACK.map(([x, y]) => `${x}px ${y}px`).join(", ")}, 1080px 1920px, 0px 1920px)`;

const Chip: React.FC<{ children: React.ReactNode; color: string; bg: string; border: string; size?: number }> = ({ children, color, bg, border, size = 58 }) => (
  <div style={{ padding: "4px 30px 12px", borderRadius: 16, background: bg, border: `3px solid ${border}`, fontFamily: F.dev, fontWeight: 800, fontSize: size, color, boxShadow: "0 12px 30px rgba(0,0,0,.5)" }}>{children}</div>
);

export const Thumb: React.FC = () => {
  useTrafficFonts();
  const cyanGlow = "0 0 40px rgba(52,214,255,.85), 0 0 100px rgba(52,214,255,.4), 0 10px 30px rgba(0,0,0,.7)";
  const pts = CRACK.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <AbsoluteFill style={{ background: V.techBg, overflow: "hidden" }}>
      {/* TOP: the government's dream */}
      <AbsoluteFill style={{ clipPath: poly(true) }}>
        <AbsoluteFill style={{ height: 890 }}>
          <TechBg glow={1.3} />
          <Media src={A.dcDolly} from={2.0} dur={1} zoom={[1.12, 1.12]} grade="cool" />
          <AbsoluteFill style={{ background: "radial-gradient(85% 60% at 50% 55%, rgba(2,8,20,.2), rgba(2,8,20,.75) 100%)" }} />
          <AbsoluteFill style={{ background: "rgba(20,90,160,.18)", mixBlendMode: "screen" }} />
          <DataLines speed={0} opacity={0.5} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* BOTTOM: the people's dream */}
      <AbsoluteFill style={{ clipPath: poly(false) }}>
        <AbsoluteFill style={{ top: 810, height: 1110 }}>
          <Media src={A.uTuin} from={0.2} dur={1} zoom={[1.0, 1.0]} grade="warm" pos="50% 50%" />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,10,20,.72) 0%, rgba(4,10,20,.35) 26%, rgba(4,10,20,0) 36%, rgba(4,10,20,0) 56%, rgba(4,10,20,.6) 68%, rgba(4,10,20,.85) 100%)" }} />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* the crack between the two dreams */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <polyline points={pts} fill="none" stroke="rgba(232,185,84,.6)" strokeWidth={46} strokeLinejoin="round" style={{ filter: "blur(16px)" }} />
        <polyline points={pts} fill="none" stroke="#FFF6DA" strokeWidth={9} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 16px #FFE2A0)" }} />
      </svg>
      <div style={{ position: "absolute", left: 540 - 64, top: 850 - 64, width: 128, height: 128, borderRadius: 64, background: "#0b1224", border: "6px solid #FFE2A0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 54, color: "#fff", boxShadow: "0 0 40px rgba(232,185,84,.7)" }}>
        VS
      </div>

      {/* top text */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 248, display: "flex", justifyContent: "center" }}>
        <Chip color={V.cyanHi} bg="rgba(3,20,40,.75)" border={V.cyan}>सरकारको सपना</Chip>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 196, lineHeight: 1.2 }}>
        <span style={{ backgroundImage: "linear-gradient(180deg, #FFF1C9, #E8B954 55%, #B8862F)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 26px rgba(232,185,84,.6)) drop-shadow(0 10px 20px rgba(0,0,0,.7))" }}>अर्बौँको</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: 146, lineHeight: 1, letterSpacing: 2, color: "#eafcff", textShadow: cyanGlow, whiteSpace: "nowrap" }}>
        DATA <span style={{ color: V.cyan }}>CENTER</span>
      </div>
      <div style={{ position: "absolute", left: 36, top: 752, padding: "4px 14px 6px", borderRadius: 10, background: "rgba(6,11,24,.62)", border: "1px solid rgba(255,255,255,.2)", color: "#C9D3E6", fontFamily: F.dev, fontWeight: 600, fontSize: 24 }}>
        AI-निर्मित दृश्य · प्रतिनिधिमूलक
      </div>

      {/* bottom text */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 918, display: "flex", justifyContent: "center" }}>
        <Chip color={V.warm} bg="rgba(40,20,6,.78)" border={V.amber}>जनताको सपना</Chip>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 80, color: "#fff", textShadow: "0 8px 26px rgba(0,0,0,.9)" }}>
        खोला तर्न एउटा
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1478, display: "flex", justifyContent: "center", alignItems: "center", gap: 34 }}>
        <div style={{ padding: "4px 34px 16px", background: V.yellow, borderRadius: 18, transform: "rotate(-2deg)", fontFamily: F.dev, fontWeight: 800, fontSize: 104, color: "#2a1a05", boxShadow: "0 14px 34px rgba(0,0,0,.55)" }}>सानो पुल</div>
        <div style={{ padding: "0 34px 12px", borderRadius: 20, border: "8px solid #ff5a4f", color: "#ff5a4f", background: "rgba(20,4,6,.7)", fontFamily: F.dev, fontWeight: 800, fontSize: 112, lineHeight: 1.15, transform: "rotate(-8deg)", textShadow: "0 0 24px rgba(255,90,79,.5)" }}>बस्!</div>
      </div>
      <Bridge p={1} top={1716} />
      <div style={{ position: "absolute", left: 36, top: 1688, padding: "4px 14px 6px", borderRadius: 10, background: "rgba(6,11,24,.62)", border: "1px solid rgba(255,255,255,.2)", color: "#C9D3E6", fontFamily: F.dev, fontWeight: 600, fontSize: 22 }}>
        स्रोत: हेर्ने कथा (विद्या चापागाईं)
      </div>

      <Logo />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
