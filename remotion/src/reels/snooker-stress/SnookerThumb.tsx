import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, staticFile } from "remotion";

// Cover / thumbnail: a real frame (eye contact before the brown pot), no invented imagery.
// Text stays inside the centre 4:5 area so it also works in the Instagram profile grid.
const FONT = "Barlow Condensed";

export const SnookerThumb: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(0.8) contrast(1.08)", transform: "scale(1.12)", transformOrigin: "50% 38%" }}>
        <Freeze frame={28}>
          <OffthreadVideo src={staticFile("snooker/media/pot6_face.mp4")} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
        </Freeze>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(40,110,190,0.18)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.78) 80%, rgba(0,0,0,0.9) 100%)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 1140, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 84, letterSpacing: 18, color: "#fff" }}>STRESS LEVEL</div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 300,
            lineHeight: "290px",
            color: "#fff",
            textShadow: "0 0 60px rgba(255,40,40,0.9), 0 0 120px rgba(200,20,30,0.6)",
          }}
        >
          100<span style={{ fontSize: 170 }}>%</span>
        </div>
        <div style={{ display: "flex", gap: 9, justifyContent: "center", marginTop: 26 }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              style={{
                width: 82,
                height: 30,
                borderRadius: 9,
                background: "linear-gradient(90deg, #d0141e, #ff5a4a)",
                boxShadow: "0 0 22px rgba(255,40,40,0.8)",
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
