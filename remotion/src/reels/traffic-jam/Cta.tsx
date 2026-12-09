import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LOGO_SRC } from "./Chrome";
import { C, F, clamp, ease, ramp } from "./theme";

// 3.5 s brand end card. No voice. Only confirmed offers (from the owner's brief):
// launch on 16 December, 14-day free trial, free demo, hellowokil.com.
const CHIPS = ["नजिर खोज", "कानुनी अनुसन्धान", "मस्यौदा", "मुद्दा व्यवस्थापन"];

export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = ramp(f, 0, 10);
  const logo = spring({ frame: f - 2, fps, config: { damping: 12, stiffness: 140, mass: 0.8 } });
  const sweep = interpolate(f, [8, 40], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{ fontFamily: F.dev, opacity: bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(90% 55% at 50% 34%, rgba(32,53,102,.95) 0%, rgba(14,26,51,.98) 55%, ${C.ink950} 100%)`,
        }}
      />
      {/* soft gold light beams */}
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) ${sweep - 12}%, rgba(255,226,160,.16) ${sweep}%, rgba(232,185,84,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * logo}) translateY(${(1 - logo) * 40}px)`, opacity: Math.min(1, logo * 1.5) }}>
          <Img src={LOGO_SRC} style={{ width: 560, height: "auto", filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
        {CHIPS.map((c, i) => {
          const p = spring({ frame: f - 14 - i * 4, fps, config: { damping: 15, stiffness: 200 } });
          return (
            <div
              key={c}
              style={{
                padding: "14px 30px",
                borderRadius: 999,
                background: "rgba(255,255,255,.1)",
                border: "1.5px solid rgba(232,185,84,.55)",
                color: C.goldHi,
                fontWeight: 700,
                fontSize: 40,
                transform: `translateY(${(1 - p) * 30}px)`,
                opacity: Math.min(1, p * 1.4),
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, textAlign: "center" }}>
        <Line at={30} text="Launching December 16" size={58} color="#fff" font={F.en} weight={800} />
        <Line at={36} text="14 Days Free Trial" size={52} color={C.goldHi} font={F.en} weight={800} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center" }}>
        <Btn at={44} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1410, textAlign: "center" }}>
        <Line at={50} text="hellowokil.com" size={56} color="#fff" font={F.en} weight={800} />
      </div>
    </AbsoluteFill>
  );
};

const Line: React.FC<{ at: number; text: string; size: number; color: string; font: string; weight: number }> = ({ at, text, size, color, font, weight }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10, ease.out);
  return (
    <div style={{ overflow: "hidden", paddingBottom: 10 }}>
      <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, color, letterSpacing: -0.5, transform: `translateY(${(1 - p) * 100}%)`, opacity: p }}>{text}</div>
    </div>
  );
};

const Btn: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 180 } });
  const pulse = 1 + 0.025 * Math.sin(Math.max(0, f - at - 12) / 4);
  return (
    <div
      style={{
        padding: "26px 64px",
        borderRadius: 999,
        background: `linear-gradient(135deg, #ff4b3e, ${C.red})`,
        color: "#fff",
        fontFamily: F.en,
        fontWeight: 800,
        fontSize: 50,
        boxShadow: "0 24px 60px -16px rgba(227,20,31,.7), inset 0 1px 0 rgba(255,255,255,.35)",
        transform: `scale(${(0.7 + 0.3 * s) * pulse})`,
        opacity: Math.min(1, s * 1.5),
      }}
    >
      Book a Free Demo
    </div>
  );
};
