import React from "react";
import { AbsoluteFill } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { C, F, useTrafficFonts } from "../traffic-jam/theme";
import { BOX, NotebookCam, focusOn } from "./Notebook";

// Cover / thumbnail: the handwritten call times (private numbers blurred in the file), the five
// times circled, and the question the reel asks. Rendered as a still at frame 40.
export const Cover: React.FC = () => {
  useTrafficFonts();
  const marks = ["t347", "t348a", "t353", "t354a", "t355"].map((k, i) => ({ box: BOX[k], at: i * 3, circle: true }));
  return (
    <AbsoluteFill style={{ background: "#060b18" }}>
      <NotebookCam keys={[focusOn("t353", 0, 1.22, { sy: 960, rot: -4 })]} marks={marks} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(6,11,24,.92) 0%, rgba(6,11,24,.55) 26%, rgba(6,11,24,0) 42%, rgba(6,11,24,0) 70%, rgba(6,11,24,.85) 100%)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, textAlign: "center" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 92, lineHeight: 1.12, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>एउटा ज्यान बचाउन</div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 132, lineHeight: 1.1, color: C.goldHi, textShadow: "0 6px 30px rgba(0,0,0,.7)" }}>यति धेरै फोन?</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 190, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ padding: "14px 34px 18px", borderRadius: 999, background: "#d6332b", fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: "#fff", boxShadow: "0 20px 50px -18px rgba(214,51,43,.8)" }}>
          १०० लाई एउटै राष्ट्रिय प्रणाली बनाऔँ
        </div>
        <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,.8)" }}>दिदीले सार्वजनिक गरेको हस्तलिखित विवरण · नम्बरहरू धमिलो पारिएको</div>
      </div>
      <Logo />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
