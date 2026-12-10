import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Logo } from "../traffic-jam/Chrome";
import { C, F } from "../traffic-jam/theme";
import { MemorialFrame } from "./Photo";
import { Backdrop } from "./ui";

// Cover / thumbnail (one still, 1080×1920). Everything important sits inside the middle 4:5 crop
// (y 285–1635) that Instagram shows on the profile grid.
export const WomenSafetyCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#03060e" }}>
    <Backdrop glow="rgba(255,170,60,.16)" y={38} />
    {/* the spoken line that opens the reel */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 82, color: "#fff", lineHeight: 1.1, textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>
      “मलाई डर लागिराको छ”
    </div>
    <div style={{ position: "absolute", left: 300, top: 430 }}>
      <MemorialFrame at={-90} width={480} name="" garland={false} photo="reels/women-safety/photos/aakriti.jpg" credit="फोटो: सामाजिक सञ्जाल" />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1125, textAlign: "center", fontFamily: F.dev, lineHeight: 1.05 }}>
      <div style={{ fontWeight: 700, fontSize: 66, color: C.text }}>कारबाही सुरु हुन</div>
      <div style={{ fontWeight: 800, fontSize: 124, color: C.goldHi, textShadow: "0 0 60px rgba(232,185,84,.35)" }}>headline कुर्नुपर्ने?</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1470, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 36px 18px 18px", borderRadius: 999, background: "rgba(6,11,24,.8)", border: `3px solid ${C.goldHi}`, boxShadow: "0 0 60px rgba(232,185,84,.28)" }}>
        <Img src={staticFile("reels/women-safety/photos/aakriti.jpg")} style={{ width: 86, height: 86, borderRadius: "50%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1)", border: "3px solid #fff" }} />
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 58, letterSpacing: -1, color: C.goldHi }}>Justice for Aakriti Shah</div>
      </div>
    </div>
    <Logo />
  </AbsoluteFill>
);
