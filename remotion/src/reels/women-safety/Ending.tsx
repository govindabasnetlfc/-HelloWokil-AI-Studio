import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LOGO_SRC } from "../traffic-jam/Chrome";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { Shot } from "./Footage";
import { at } from "./timing";
import { DemoTag } from "./ui";

// Ending: the same street as the opening (later in the clip: people walking away, no faces), the
// first question shown whole at once; then the last line alone on a steady frame of the street's
// lights (no people, so "अपराधी" is never over a stranger). Frames ABSOLUTE.
export const Ending: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const f = useCurrentFrame();
  const q = at("महिलाले नेपालमा");
  const last = at("यहाँ खुलेर");
  const cut = last - 6;
  const inP = ramp(f, from, from + 10);
  const qP = ramp(f, q - 2, q + 8);
  const qOut = interpolate(f, [cut - 6, cut], [1, 0], clamp);
  const lastP = ramp(f, last - 2, last + 10);
  const fadeBlack = interpolate(f, [end - 12, end], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < cut + 2 && (
        <AbsoluteFill style={{ opacity: inP * qOut }}>
          <Sequence from={from} layout="none">
            <Shot name="kathmandu-night-street-lights-crowd-from-behind" from={4.6} dur={cut - from} rate={0.8} zoom={[1.08, 1.14]} grade="contrast(1.06) saturate(.6) brightness(.62)" />
          </Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,5,11,.6), rgba(2,5,11,.25) 40%, rgba(2,5,11,.7))" }} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 690, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 86, lineHeight: 1.25, color: "#fff", opacity: qP, textShadow: "0 8px 40px rgba(0,0,0,.65)" }}>
            महिलाले नेपालमा खुलेर बाँच्न <span style={{ color: C.goldHi }}>कहिले</span> पाउने?
          </div>
        </AbsoluteFill>
      )}
      {f >= cut - 2 && (
        <AbsoluteFill style={{ opacity: ramp(f, cut - 2, cut + 6) }}>
          <Sequence from={cut - 2} layout="none">
            <Shot name="kathmandu-night-street-lights-crowd-from-behind" from={0.3} dur={1} zoom={[1.05, 1.05]} freezeAt={0} grade="contrast(1.05) saturate(.5) brightness(.45) blur(3px)" />
          </Sequence>
          <AbsoluteFill style={{ background: "rgba(2,5,11,.45)" }} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 720, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 80, lineHeight: 1.3, color: "#fff", opacity: lastP, textShadow: "0 8px 40px rgba(0,0,0,.65)" }}>
            यहाँ खुलेर बाँच्ने त
            <br />
            <span style={{ color: "#ff8a80" }}>अपराधीहरू</span> पो छन् नेपालमा।
          </div>
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: 44, top: 1470, opacity: 1 - ramp(f, end - 14, end - 4) }}>
        <DemoTag at={from + 6}>काठमाडौं · फाइल फुटेज (Pexels)</DemoTag>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fadeBlack }} />
    </AbsoluteFill>
  );
};

// Silent logo reveal after the half-second of silence.
export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: { damping: 18, stiffness: 120 } });
  const sweep = interpolate(f, [6, 40], [-30, 130], clamp);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(80% 50% at 50% 46%, rgba(32,53,102,.85), ${C.ink950} 75%)`, opacity: ramp(f, 0, 8, ease.out) }}>
      <AbsoluteFill style={{ background: `linear-gradient(115deg, rgba(232,185,84,0) ${sweep - 12}%, rgba(255,226,160,.14) ${sweep}%, rgba(232,185,84,0) ${sweep + 12}%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
        <Img src={LOGO_SRC} style={{ width: 520, height: "auto", opacity: Math.min(1, s * 1.4), transform: `scale(${0.86 + 0.14 * s})`, filter: "drop-shadow(0 24px 50px rgba(0,0,0,.55))" }} />
      </div>
    </AbsoluteFill>
  );
};
