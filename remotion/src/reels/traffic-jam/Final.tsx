import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "./theme";

// S9b — the final question as the strongest type moment:
// "हामीले ALARM सार्ने?" … beat … "कि सरकारले TIMING?". Clean navy, one gold clock that ticks
// (the alarm) and then becomes the office clock. Local cues (0 = "हरेक दिन").
export const Final: React.FC<{ alarm: number; ki: number; sarkar: number; timing: number; end: number }> = ({ alarm, ki, sarkar, timing, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inBg = ramp(f, 0, 8);
  const a = spring({ frame: f - alarm, fps, config: { damping: 12, stiffness: 200, mass: 0.7 } });
  const k = spring({ frame: f - ki, fps, config: { damping: 14, stiffness: 180 } });
  const g = spring({ frame: f - sarkar, fps, config: { damping: 12, stiffness: 170 } });
  const tm = spring({ frame: f - timing, fps, config: { damping: 10, stiffness: 220, mass: 0.7 } });
  // first line shrinks up once the second question starts
  const up = ramp(f, ki, ki + 12, ease.inOut);
  const shake = f >= alarm && f < alarm + 16 ? Math.sin((f - alarm) * 2.4) * (16 - (f - alarm)) * 0.6 : 0;
  // clock: the alarm hand rings, then the hands swing to office time on "TIMING"
  const hourAngle = interpolate(f, [timing, timing + 16], [195, 270], { ...clamp, easing: ease.out });
  const minAngle = interpolate(f, [timing, timing + 16], [0, 360 + 0], { ...clamp, easing: ease.out });
  const outro = ramp(f, end - 10, end, ease.in);
  return (
    <AbsoluteFill style={{ opacity: inBg }}>
      <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 42%, #18284f 0%, ${C.ink900} 55%, ${C.ink950} 100%)` }} />
      {/* clock */}
      <div style={{ position: "absolute", left: 540 - 170, top: 1330 - 170, width: 340, height: 340, transform: `scale(${(0.6 + 0.4 * Math.min(1, a + 0.0001)) * (1 + outro * 4)}) rotate(${shake}deg)`, opacity: f < alarm - 6 ? 0 : 1 - outro }}>
        <svg viewBox="-100 -100 200 200" width="100%" height="100%">
          <defs>
            <radialGradient id="fq-face" cx="40%" cy="35%" r="75%">
              <stop offset="0" stopColor="#25396a" />
              <stop offset="1" stopColor="#0b1428" />
            </radialGradient>
          </defs>
          {/* bells */}
          <circle cx={-52} cy={-72} r={20} fill={C.gold} transform={`rotate(${shake * 2} -52 -72)`} />
          <circle cx={52} cy={-72} r={20} fill={C.gold} transform={`rotate(${-shake * 2} 52 -72)`} />
          <circle r={84} fill="url(#fq-face)" stroke={C.gold} strokeWidth={8} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={0} y1={-70} x2={0} y2={i % 3 === 0 ? -58 : -63} stroke={C.goldHi} strokeWidth={i % 3 === 0 ? 5 : 3} transform={`rotate(${i * 30})`} strokeLinecap="round" />
          ))}
          <line x1={0} y1={0} x2={0} y2={-38} stroke="#fff" strokeWidth={7} strokeLinecap="round" transform={`rotate(${hourAngle})`} />
          <line x1={0} y1={0} x2={0} y2={-56} stroke="#fff" strokeWidth={4} strokeLinecap="round" transform={`rotate(${minAngle})`} />
          <circle r={6} fill={C.gold} />
        </svg>
      </div>
      {/* line 1 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(up, [0, 1], [560, 330]),
          textAlign: "center",
          transform: `scale(${interpolate(up, [0, 1], [1, 0.62])})`,
          opacity: interpolate(up, [0, 1], [1, 0.55]),
        }}
      >
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 70, color: C.text, opacity: ramp(f, 2, 10) }}>हरेक दिन हामीले मात्रै</div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26, marginTop: 6 }}>
          <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 190, color: "#fff", letterSpacing: -6, display: "inline-block", transform: `scale(${interpolate(a, [0, 1], [1.6, 1])}) translateX(${shake}px)`, opacity: Math.min(1, a * 2) }}>ALARM</span>
          <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 120, color: "#fff", opacity: ramp(f, alarm + 8, alarm + 16) }}>सार्ने?</span>
        </div>
      </div>
      {/* line 2 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 110, color: C.text, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px)` }}>
          कि <span style={{ color: "#fff", opacity: Math.min(1, g * 1.5) }}>सरकारले</span>
        </div>
        <div
          style={{
            fontFamily: F.en,
            fontWeight: 800,
            fontSize: 230,
            letterSpacing: -8,
            lineHeight: 1,
            marginTop: 10,
            background: `linear-gradient(180deg, ${C.goldHi}, ${C.gold} 60%, ${C.goldDeep})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: "drop-shadow(0 10px 40px rgba(232,185,84,.35))",
            transform: `scale(${interpolate(tm, [0, 1], [1.8, 1])})`,
            opacity: Math.min(1, tm * 2),
          }}
        >
          TIMING?
        </div>
      </div>
    </AbsoluteFill>
  );
};
