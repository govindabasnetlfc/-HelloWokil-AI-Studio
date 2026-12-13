import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { F, useTrafficFonts } from "../traffic-jam/theme";
import { K, NightBg } from "./kit";
import { pageSrc } from "./NoticeDoc";

// Thumbnail / cover: "फाँसी दिन नमिल्ने नेपालमा / बलात्कार कसरी रोक्ने?"
export const Thumb: React.FC = () => {
  useTrafficFonts();
  return (
    <AbsoluteFill style={{ background: K.night, overflow: "hidden" }}>
      <NightBg pulse={0.9} y={46} />
      {/* the Ministry notice, faint and tilted behind the type */}
      <Img src={pageSrc(1)} style={{ position: "absolute", left: 140, top: 760, width: 900, height: "auto", transform: "rotate(-8deg)", opacity: 0.16, filter: "grayscale(1) contrast(1.2)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,.65) 100%)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: F.dev, fontWeight: 800, color: "#fff", lineHeight: 1.05 }}>
        <div style={{ fontSize: 120, position: "relative", display: "inline-block" }}>
          <span style={{ color: "#ff3b30" }}>फाँसी</span> दिन
          <div style={{ position: "absolute", left: -10, right: "42%", top: "54%", height: 16, borderRadius: 8, background: "#fff", transform: "rotate(-8deg)" }} />
        </div>
        <div style={{ fontSize: 120 }}>नमिल्ने नेपालमा</div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 760, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "26px 44px 36px", borderRadius: 40, background: K.goldHi, color: K.ink, fontFamily: F.dev, fontWeight: 800, fontSize: 150, lineHeight: 1.05, boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)", transform: "rotate(-2deg)" }}>
          बलात्कार
          <br />
          कसरी रोक्ने?
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 52, color: "rgba(255,255,255,.9)" }}>
        सरकारका लागि ५ उपाय · कानुन HelloWokil app मा
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 300, height: "auto", filter: "drop-shadow(0 16px 30px rgba(0,0,0,.6))" }} />
      </div>
    </AbsoluteFill>
  );
};
