import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { L, Night, Paper } from "./ui";

// Scene 5: "हिजो … problem" over a frame of yesterday's reel (dark), then "आज solution": a light
// circle opens out of the centre and the reel turns ivory with a fine grid.

const StampWord: React.FC<{ text: string; at: number; color: string; rot: number; size?: number }> = ({ text, at: a, color, rot, size = 120 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < a) return null;
  const s = spring({ frame: f - a, fps, config: { damping: 11, stiffness: 240, mass: 0.6 } });
  return (
    <div
      style={{
        display: "inline-block",
        padding: `${size * 0.06}px ${size * 0.26}px ${size * 0.1}px`,
        border: `${size * 0.06}px solid ${color}`,
        borderRadius: size * 0.14,
        color,
        fontFamily: F.en,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 2,
        transform: `rotate(${rot}deg) scale(${interpolate(s, [0, 1], [2, 1])})`,
        opacity: Math.min(1, s * 2),
      }}
    >
      {text}
    </div>
  );
};

export const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const s = scenes();
  const hijo = at("हिजो");
  const prob = at("problem");
  const aaja = at("आज solution");
  const sol = at("solution");
  const end = s.map + 4;
  const cardIn = ramp(f, s.turn, s.turn + 14);
  const wipe = ramp(f, aaja - 2, aaja + 16, ease.inOut);
  const out = interpolate(f, [end - 8, end], [1, 0], clamp);
  const hz = ramp(f, hijo, hijo + 10, ease.snap);
  const az = ramp(f, aaja, aaja + 10, ease.snap);
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, s.turn, s.turn + 6), out) }}>
      <Night glow="rgba(229,56,59,.10)" />
      {/* yesterday's reel, as a desaturated still */}
      <div style={{ position: "absolute", left: 230, top: 470, width: 620, height: 1100, opacity: cardIn, transform: `rotate(${-4 + (1 - cardIn) * -6}deg) translateY(${(1 - cardIn) * 80}px) scale(${1 - wipe * 0.1})` }}>
        <div style={{ position: "absolute", inset: 0, padding: 10, background: "#1b2133", borderRadius: 22, boxShadow: "0 60px 120px -30px rgba(0,0,0,.9)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 14, overflow: "hidden" }}>
            <Img src={staticFile("reels/emergency-response/prev-reel-100.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(.85) brightness(.7) contrast(1.1)" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 24, bottom: -54, fontFamily: F.dev, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,.7)" }}>हाम्रो अघिल्लो भिडियो</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: hz }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 170, color: "#fff", lineHeight: 1, transform: `translateY(${(1 - hz) * 40}px)`, textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>हिजो</div>
        <div style={{ marginTop: 26 }}>
          <StampWord text="PROBLEM" at={prob} color={C.redSoft} rot={-5} size={92} />
        </div>
      </div>

      {/* the light opens out of the centre */}
      {wipe > 0 ? (
        <AbsoluteFill style={{ clipPath: `circle(${wipe * 125}% at 50% 52%)` }}>
          <Paper drift={(f - aaja) * 0.6} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center" }}>
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 230, color: L.ink, lineHeight: 1, opacity: az, transform: `translateY(${(1 - az) * 50}px)` }}>आज</div>
            <div style={{ marginTop: 40 }}>
              <StampWord text="SOLUTION" at={sol} color={L.green} rot={-3} size={104} />
            </div>
          </div>
          {/* the brand line: a thin gold rule drawing under */}
          <div style={{ position: "absolute", left: 540 - 220 * ramp(f, sol + 6, sol + 20), top: 1180, width: 440 * ramp(f, sol + 6, sol + 20), height: 6, borderRadius: 6, background: `linear-gradient(90deg, ${L.goldSoft}, ${L.gold})` }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
