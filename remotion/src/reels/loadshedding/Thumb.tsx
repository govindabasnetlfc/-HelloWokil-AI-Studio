import React from "react";
import { AbsoluteFill } from "remotion";
import { F, useTrafficFonts } from "../traffic-jam/theme";
import { BrandLogo, L, Neon } from "./kit";
import { Valley } from "./Valley";
import { Bulb } from "./Middle";

// Cover: the valley at night with half the neighbourhoods dark, the neon word and the three "न".
export const LoadsheddingThumb: React.FC = () => {
  useTrafficFonts();
  const lvl = [1, 1, 0, 0, 0, 0, 0, 1];
  return (
    <AbsoluteFill style={{ background: "#040914" }}>
      <Valley lvl={lvl} cam={{ s: 1.25, fx: 560, fy: 1120 }} showPole={false} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,14,.78) 0%, rgba(2,5,14,.2) 42%, rgba(2,5,14,.1) 60%, rgba(2,5,14,.85) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 170, color: "#fff", lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,.7)" }}>फेरि</div>
        <Neon text="LOADSHEDDING?" at={-30} size={104} color={L.cyan} />
        <div style={{ marginTop: 18, fontFamily: F.dev, fontWeight: 800, fontSize: 84, color: L.yellow, textShadow: "0 0 30px rgba(255,207,74,.5), 0 8px 30px rgba(0,0,0,.7)" }}>बेलुका झ्याप्प!</div>
      </div>
      {/* seven evenings, seven dark bulbs */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 1130, padding: "22px 26px 18px", borderRadius: 30, background: "rgba(6,11,24,.62)", border: "1.5px solid rgba(255,255,255,.14)", backdropFilter: "blur(8px)" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: "#c9d3e6", marginBottom: 10 }}>हाम्रो टोल · पछिल्लो ७ दिन</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"].map((d) => (
            <div key={d} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <Bulb on={0} size={84} />
              <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 28, color: "#c9d3e6" }}>{d}</div>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 26, color: L.red }}>गयो</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 300, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "16px 34px 22px", borderRadius: 24, background: "rgba(196,22,35,.95)", color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 62, boxShadow: "0 20px 60px rgba(0,0,0,.6)", transform: "rotate(-2deg)" }}>न Notice · न Update · न फोन</div>
      </div>
      <BrandLogo />
    </AbsoluteFill>
  );
};
