import React from "react";
import { AbsoluteFill } from "remotion";
import { F, useTrafficFonts } from "../traffic-jam/theme";
import { HAND } from "../traffic-jam/RigHand";
import { Hero, type Pose } from "./HeroRig";
import { HX } from "./HeroFace";
import { freeHang, phoneHigh } from "./moves";
import { RoofWorld, SignalBubble } from "./Film";
import { BrandLogo, L } from "./kit";

// Cover: him on the roof, phone held up, 4G full and a spinner, the tower behind him.
export const Internet4GThumb: React.FC = () => {
  useTrafficFonts();
  const stroke = { WebkitTextStroke: "16px #09172F", paintOrder: "stroke" as const };
  return (
    <AbsoluteFill style={{ background: L.navy }}>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="thd" x1={0} x2={0} y1={0} y2={1}><stop offset="0" stopColor="#050b18" stopOpacity={0.85} /><stop offset="0.42" stopColor="#050b18" stopOpacity={0.15} /><stop offset="0.7" stopColor="#050b18" stopOpacity={0} /><stop offset="1" stopColor="#050b18" stopOpacity={0.6} /></linearGradient></defs>
        <RoofWorld f={12} cam={{ x: 540, y: 960, z: 1 }} id="th" dawn={0.55} lights={0.05} tower={{ x: 250, y: 1430, h: 900 }}>{null}</RoofWorld>
        <rect width={1080} height={1920} fill="url(#thd)" />
        <g transform="translate(520 1930) scale(2.1)">
          <Hero id="thh" f={12} e={{ ...HX.annoyed, gx: 0.7, gy: -0.8, mo: 4, mcL: 2.6, mcR: 2.6 }} buds light={1} rim="#ffc08a" glow={0.15}
            pose={{ yaw: 0.18, spine: -2, head: -6, headYaw: 0.34, nod: -4, handR: HAND.relaxed, handL: HAND.relaxed, legR: [2, 0, 0], legL: [-2, 0, 0], shoulderUp: 8, armL: [0, 0, 0], ...freeHang(12), ...phoneHigh(12, () => 0.1, 1, -424) } as Pose} hairLag={-3} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 50, right: 50, top: 262, textAlign: "center", fontFamily: F.dev, fontWeight: 800, lineHeight: 1.06 }}>
        <div style={{ fontSize: 196, color: "#fff", ...stroke }}>बत्ती गयो,</div>
        <div style={{ fontSize: 146, marginTop: 12, color: L.yellow, whiteSpace: "nowrap", ...stroke }}><span style={{ fontFamily: F.en }}>DATA</span> पनि गयो?</div>
      </div>
      <SignalBubble x={880} y={716} at={-60} f={12} s={1.15} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1660, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "14px 44px 24px", borderRadius: 34, background: L.red, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 92, transform: "rotate(-2deg)", boxShadow: "0 26px 70px rgba(0,0,0,.55)", whiteSpace: "nowrap" }}>4G छ, Internet खै?</div>
      </div>
      <BrandLogo />
    </AbsoluteFill>
  );
};
