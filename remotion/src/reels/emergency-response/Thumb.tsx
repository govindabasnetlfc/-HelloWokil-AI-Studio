import React from "react";
import { AbsoluteFill } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { C, F, useTrafficFonts } from "../traffic-jam/theme";
import { BOX, NotebookCam, focusOn } from "./Notebook";

// Thumbnail v2 (bold): the handwritten call times circled in red behind, the five times from the
// notebook cascading as call chips, and the question in very large type. Everything that matters sits
// inside the centre 1080×1440 so the 3:4 grid crop keeps it. No victim photo; private numbers are
// blurred in the notebook file itself.
const TIMES = ["३:४७", "३:४८", "३:५३", "३:५४", "३:५५"];

const Handset: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"
      fill="#fff"
    />
  </svg>
);

export const Thumb: React.FC = () => {
  useTrafficFonts();
  const marks = ["t347", "t348a", "t353", "t354a", "t355"].map((k, i) => ({ box: BOX[k], at: i * 3, circle: true }));
  return (
    <AbsoluteFill style={{ background: "#050914", overflow: "hidden" }}>
      {/* the notebook, tilted, behind everything */}
      <AbsoluteFill style={{ transform: "translateY(120px) scale(1.08) rotate(-3deg)" }}>
        <NotebookCam keys={[focusOn("t353", 0, 1.3, { sy: 980, rot: -4 })]} marks={marks} />
      </AbsoluteFill>
      {/* emergency light: red left, blue right */}
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 0% 30%, rgba(255,40,40,.55), rgba(255,40,40,0) 70%), radial-gradient(60% 40% at 100% 30%, rgba(40,110,255,.55), rgba(40,110,255,0) 70%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(5,9,20,.96) 0%, rgba(5,9,20,.82) 30%, rgba(5,9,20,.25) 46%, rgba(5,9,20,.15) 62%, rgba(5,9,20,.9) 80%, rgba(5,9,20,.98) 100%)" }} />

      {/* headline */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "8px 26px 12px", borderRadius: 14, background: "#e3141f", fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: "#fff", transform: "rotate(-2deg)", boxShadow: "0 18px 40px -14px rgba(227,20,31,.9)" }}>
          एउटा ज्यान बचाउन
        </div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 168, lineHeight: 1.08, color: "#fff", marginTop: 18, textShadow: "0 10px 40px rgba(0,0,0,.8)", letterSpacing: -1 }}>
          यति धेरै
        </div>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 270, lineHeight: 0.98, marginTop: -6, transform: "rotate(-3deg)" }}>
          <span style={{ background: `linear-gradient(180deg, ${C.goldHi} 0%, #f5c862 55%, #c3922f 100%)`, WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 36px rgba(255,196,80,.6)) drop-shadow(0 12px 24px rgba(0,0,0,.7))" }}>फोन?</span>
        </div>
      </div>

      {/* the five call times, cascading */}
      <div style={{ position: "absolute", right: 46, top: 930, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-end", transform: "rotate(-4deg)" }}>
        {TIMES.map((t, i) => (
          <div
            key={t}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "12px 26px 12px 14px",
              marginRight: i * 34,
              borderRadius: 999,
              background: "rgba(14,20,40,.82)",
              border: "2px solid rgba(255,90,82,.85)",
              boxShadow: "0 16px 36px -12px rgba(0,0,0,.8), 0 0 24px rgba(255,60,50,.35)",
              backdropFilter: "blur(6px)",
            }}
          >
            <div style={{ width: 58, height: 58, borderRadius: 999, background: "#e3141f", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Handset />
            </div>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 54, color: "#fff", lineHeight: 1 }}>{t}</div>
          </div>
        ))}
      </div>
      {/* the number everyone knows, with the question */}
      <div style={{ position: "absolute", left: 54, top: 1000, width: 250, height: 250, borderRadius: 999, background: "rgba(5,9,20,.78)", border: "5px solid #e3141f", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 60px rgba(227,20,31,.55)", transform: "rotate(-6deg)" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 118, lineHeight: 1, color: "#fff" }}>
          १००<span style={{ color: C.goldHi }}>?</span>
        </div>
      </div>

      {/* the ask */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1452, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{ padding: "14px 34px 18px", borderRadius: 999, background: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 54, color: "#0e1a33", boxShadow: "0 20px 50px -18px rgba(0,0,0,.9)" }}>
          <span style={{ color: "#e3141f" }}>१००</span> लाई एउटै राष्ट्रिय प्रणाली
        </div>
        <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,.75)" }}>दिदीले सार्वजनिक गरेको हस्तलिखित विवरण · नम्बरहरू धमिलो पारिएको</div>
      </div>
      <Logo />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
