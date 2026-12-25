import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { F, useTrafficFonts } from "../traffic-jam/theme";
import { L } from "../holidays/kit";
import { EX } from "../holidays/People";
import { Bulb, Founder, G, Purja, Svg } from "./art";

const out = (w: number, c = "#071226") => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" as const });
export const StartupThumb: React.FC = () => {
  useTrafficFonts();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(100% 60% at 50% 44%, #a3263c 0%, #43132a 52%, #0c0a18 100%)", overflow: "hidden", fontFamily: F.dev }}>
      <Svg>
        {Array.from({ length: 24 }).map((_, i) => <path key={i} d="M540 900 L496 -1000 L584 -1000 Z" fill="rgba(255,255,255,.055)" transform={`rotate(${i * 15} 540 900)`} />)}
        <Bulb id="tb" x={235} y={730} r={140} on={0.12} crack={1} label rot={-10} />
        <g transform="translate(765 830) rotate(8) scale(.86)"><Purja id="tp" /></g>
        <Founder id="tf" x={330} y={1910} k={2.15} f={40} hideLegs rim="#ff9aa0" e={{ ...EX.startle, gx: 0.8, gy: -0.7 }} pose={{ yaw: 0.25, headYaw: 0.4, head: 3 }} />
      </Svg>
      <div style={{ position: "absolute", left: 56, top: 96, fontFamily: F.en, fontWeight: 800, fontSize: 168, lineHeight: 1, letterSpacing: -5, color: "#fff", ...out(16) }}>STARTUP</div>
      <div style={{ position: "absolute", left: 56, top: 268, fontWeight: 800, fontSize: 190, lineHeight: 1.15, color: "#fff", whiteSpace: "nowrap", ...out(18) }}>खोल्ने?</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1370, textAlign: "center" }}><span style={{ display: "inline-block", padding: "0 52px 26px", borderRadius: 50, background: G, color: L.ink, fontWeight: 800, fontSize: 228, lineHeight: 1.22, transform: "rotate(-4deg)", boxShadow: "0 40px 90px -10px rgba(0,0,0,.85), inset 0 6px 0 rgba(255,255,255,.45)", whiteSpace: "nowrap" }}>जग्गा छ?</span></div>
      <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ position: "absolute", right: 44, top: 60, width: 150, filter: "drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff)" }} />
    </AbsoluteFill>
  );
};
