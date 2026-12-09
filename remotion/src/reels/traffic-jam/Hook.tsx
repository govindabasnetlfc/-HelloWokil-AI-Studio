import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FOOT } from "./foot";
import { FullBleed } from "./Footage";
import { GlassQuestion, MaskWords, Slam, Underline } from "./Type";
import { C, clamp } from "./theme";

// S1 (0 → "Office मै सुत्ने"): real Kathmandu traffic from frame 0 with a fast push-in;
// "काठमाडौंको / TRAFFIC JAM" then "एउटै OPTION?" with a glass question mark.
export const Hook: React.FC<{ trafficJam: number; option: number; dur: number }> = ({ trafficJam, option, dur }) => {
  const f = useCurrentFrame();
  // handheld micro-shake that grows a little with the frustration
  const shake = (k: number) => Math.sin(f * 1.7 + k) * 2 + Math.sin(f * 0.9 + k * 2) * 1.5;
  const optionIn = f >= option;
  const blurBg = interpolate(f, [option, option + 10], [0, 5], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${shake(1)}px, ${shake(2)}px)`, filter: blurBg ? `blur(${blurBg}px)` : undefined }}>
        <FullBleed {...FOOT.hook} dur={dur} zoom={[1.02, 1.24]} darken={0.22} />
      </AbsoluteFill>
      {/* red rush tint grows */}
      <AbsoluteFill style={{ background: `radial-gradient(80% 60% at 50% 70%, rgba(227,20,31,${interpolate(f, [0, dur], [0.05, 0.18], clamp)}) 0%, rgba(227,20,31,0) 70%)` }} />
      <div style={{ position: "absolute", left: 60, top: 300, right: 60 }}>
        <MaskWords words={[{ t: "काठमाडौंको", at: -9, color: C.goldHi }]} size={92} align="left" />
        <div style={{ marginTop: -6, transform: `translateY(${optionIn ? interpolate(f, [option, option + 8], [0, -30], clamp) : 0}px)` }}>
          <Slam text="TRAFFIC JAM" at={trafficJam} size={150} style={{ letterSpacing: -5 }} />
          <div style={{ marginTop: 6 }}>
            <Underline at={trafficJam + 4} width={640} />
          </div>
        </div>
      </div>
      {optionIn && (
        <div style={{ position: "absolute", left: 60, top: 760, display: "flex", alignItems: "flex-end", gap: 20 }}>
          <Slam text="एउटै" at={option} size={150} color="#fff" />
          <Slam text="OPTION" at={option + 4} size={150} color={C.goldHi} style={{ letterSpacing: -4 }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 610, top: 880 }}>
        <GlassQuestion at={option + 8} size={380} />
      </div>
    </AbsoluteFill>
  );
};
