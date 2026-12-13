import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { FOOT } from "./foot";
import { DiagonalReveal, FullBleed, GlassWindow } from "./Footage";
import { Chip, MaskWords, Slam } from "./Type";
import { C, clamp, ease, ramp } from "./theme";

// S2 ("दशैंपछि … के भएको हो?"): three quick documentary cuts of real rush-hour footage with
// frustrated handheld movement and a red accent; S3 starts with a freeze of the last cut.
// Cues are local frames (0 = "दशैंपछि").
export const Reality: React.FC<{ last: number; what: number; think: number; dur: number }> = ({ last, what, think, dur }) => {
  const f = useCurrentFrame();
  const shake = Math.sin(f * 1.3) * 3 + Math.sin(f * 2.7) * 1.5;
  const cutB = last - 3;
  const cutC = what - 3;
  // S3 freeze: desaturate and pull back while the map takes over
  const freezeP = ramp(f, think, think + 14, ease.inOut);
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [dur - 10, dur], [1, 0], clamp) }}>
      <Sequence durationInFrames={cutB} layout="none">
        <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px) rotate(${shake * 0.05}deg)` }}>
          <FullBleed {...FOOT.rushA} dur={cutB} zoom={[1.15, 1.32]} pan={[-30, 30]} darken={0.25} whip />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 60, top: 330 }}>
          <Slam text="दशैंपछि" at={0} size={170} color="#fff" />
        </div>
        <div style={{ position: "absolute", left: 66, top: 540 }}>
          <MaskWords words={[{ t: "काठमाडौंको", at: 8 }, { t: "traffic", at: 14, color: C.goldHi }, { t: "notice?", at: 42 }]} size={64} align="left" />
        </div>
      </Sequence>
      <Sequence from={cutB} durationInFrames={cutC - cutB} layout="none">
        <GlassWindow {...FOOT.rushB} dur={cutC - cutB} zoom={[1.05, 1.2]} box={{ x: 70, y: 600, w: 940, h: 820 }} at={0} tilt={4} />
        <div style={{ position: "absolute", left: 60, top: 300 }}>
          <Slam text="LAST 1 WEEK?" at={3} size={150} color={C.redSoft} style={{ letterSpacing: -5 }} glow="0 0 40px rgba(227,20,31,.45), 0 10px 40px rgba(0,0,0,.6)" />
        </div>
        <div style={{ position: "absolute", left: 66, top: 470 }}>
          <Chip at={10} tone="red" size={36}>
            अझ झन्…
          </Chip>
        </div>
      </Sequence>
      <Sequence from={cutC} layout="none">
        <AbsoluteFill style={{ filter: `saturate(${1 - freezeP * 0.85}) brightness(${1 - freezeP * 0.35})`, transform: `scale(${1 - freezeP * 0.08})` }}>
          <DiagonalReveal {...FOOT.rushC} dur={dur - cutC} zoom={[1.1, 1.22]} at={0} freezeAt={think - cutC} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,11,24,.55) 0%, rgba(6,11,24,.1) 35%, rgba(6,11,24,.55) 100%)" }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", opacity: 1 - freezeP }}>
          <MaskWords words={[{ t: "के", at: 3 }, { t: "भइरहेको", at: 7 }, { t: "छ?", at: 12, color: C.redSoft }]} size={120} />
        </div>
      </Sequence>
      {/* thin red frame accent */}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 0 ${interpolate(f, [0, 8], [0, 10], clamp)}px rgba(227,20,31,.55)`, opacity: 1 - freezeP }} />
    </AbsoluteFill>
  );
};

