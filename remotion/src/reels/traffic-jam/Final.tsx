import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "./theme";
import { Stamp } from "./Type";

// S9b — the final question as the strongest type moment, each word landing as it is spoken:
// "हरेक दिन हामीले मात्रै ALARM [CHANGE?]" … "कि अब सरकारले पनि TIMING [CHANGE?]". Clean navy, one
// gold clock that ticks from the first frame, rings on ALARM and swings on TIMING.
// Local cues (0 = "हरेक दिन").
export const Final: React.FC<{
  hamile: number;
  alarm: number;
  change1: number;
  ki: number;
  sarkar: number;
  timing: number;
  change2: number;
  end: number;
}> = ({ hamile, alarm, change1, ki, sarkar, timing, change2, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inBg = ramp(f, 0, 8);
  const a = spring({ frame: f - alarm, fps, config: { damping: 12, stiffness: 200, mass: 0.7 } });
  const k = spring({ frame: f - ki - 5, fps, config: { damping: 14, stiffness: 180 } });
  const g = spring({ frame: f - sarkar, fps, config: { damping: 12, stiffness: 170 } });
  const tm = spring({ frame: f - timing, fps, config: { damping: 10, stiffness: 220, mass: 0.7 } });
  // first line shrinks up once the second question starts
  const up = ramp(f, ki - 2, ki + 10, ease.inOut);
  const shake = f >= alarm && f < alarm + 16 ? Math.sin((f - alarm) * 2.4) * (16 - (f - alarm)) * 0.6 : 0;
  // clock: the alarm hand rings, then the hands swing to office time on "TIMING"
  const hourAngle = interpolate(f, [timing, timing + 16], [195, 270], { ...clamp, easing: ease.out });
  const minAngle = interpolate(f, [timing, timing + 16], [0, 360 + 0], { ...clamp, easing: ease.out });
  const outro = ramp(f, end - 10, end, ease.in);
  const clockIn = spring({ frame: f - 2, fps, config: { damping: 14, stiffness: 160 } });
  const tick = Math.floor(f / 15) * 30 + 30 * ramp(f % 15, 0, 4, ease.out);
  return (
    <AbsoluteFill style={{ opacity: inBg }}>
      <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 42%, #18284f 0%, ${C.ink900} 55%, ${C.ink950} 100%)` }} />
      {/* clock */}
      <div style={{ position: "absolute", left: 540 - 170, top: 1420 - 170, width: 340, height: 340, transform: `scale(${(0.82 + 0.18 * Math.min(1, a + 0.0001)) * clockIn * (1 + outro * 4)}) rotate(${shake}deg)`, opacity: Math.min(1, clockIn * 1.5) * (1 - outro) }}>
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
          <line x1={0} y1={12} x2={0} y2={-62} stroke={C.redSoft} strokeWidth={2} strokeLinecap="round" transform={`rotate(${tick})`} opacity={1 - ramp(f, timing, timing + 6)} />
          <circle r={6} fill={C.gold} />
        </svg>
      </div>
      {/* line 1 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(up, [0, 1], [470, 250]),
          textAlign: "center",
          transformOrigin: "50% 0",
          transform: `scale(${interpolate(up, [0, 1], [1, 0.62])})`,
          opacity: interpolate(up, [0, 1], [1, 0.55]),
        }}
      >
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 70, color: C.text }}>
          <span style={{ opacity: ramp(f, 1, 7) }}>हरेक दिन </span>
          <span style={{ color: "#fff", opacity: ramp(f, hamile - 1, hamile + 5), display: "inline-block", transform: `translateY(${(1 - ramp(f, hamile - 1, hamile + 6, ease.out)) * 24}px)` }}>
            हामीले मात्रै
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26, marginTop: 6 }}>
          <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: 190, color: "#fff", letterSpacing: -6, display: "inline-block", transform: `scale(${interpolate(a, [0, 1], [1.6, 1])}) translateX(${shake}px)`, opacity: Math.min(1, a * 2) }}>ALARM</span>
        </div>
        <div style={{ marginTop: 4, height: 110 }}>
          <Stamp text="CHANGE?" at={change1} size={84} color={C.redSoft} rotate={-5} />
        </div>
      </div>
      {/* line 2 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: ramp(f, ki + 4, ki + 9) }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 110, color: C.text, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px)` }}>
          कि अब <span style={{ color: "#fff", opacity: Math.min(1, g * 1.5) }}>सरकारले पनि</span>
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
          TIMING
        </div>
        <div style={{ marginTop: 8, height: 110 }}>
          <Stamp text="CHANGE?" at={change2} size={92} color={C.goldHi} rotate={-5} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
