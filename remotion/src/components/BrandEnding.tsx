import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { colors, easeInOut, easeOut, fonts } from "../brand";
import { Chips, LogoMark, logoStingSfx } from "../logo/LogoSting";
import endingJson from "../reels/brand-ending/narration.json";
import { loadNarrationTiming, type Cue, type NarrationSpec, type ResolvedTiming } from "../reels/narration-timing";
import { SfxTrack } from "./SfxTrack";

// The ending of every HelloWokil video (owner's request, 8 Dec 2026):
//   1. the logo sting, squeezed: the lawyer at his laptop, the pop-ups merge, H and W build, while the
//      voice says the slogan "नजिरदेखि मस्यौदासम्म, एकै ठाउँमा।" (built word by word under the logo)
//   2. "HelloWokil" types on exactly while the voice says "हेलो वकिल" (soft and confident)
//   3. CTA: "आजै Free Trial सुरु गर्नुहोस्" (red pill), "निःशुल्क Demo बुक गर्नुहोस्", hellowokil.com
// One shared voice take (Ananta, eleven_v4): public/narration/brand-ending/. Use it in a reel as
//   <Sequence from={endAt} durationInFrames={brandEndingFrames(ending)}><BrandEnding timing={ending} /></Sequence>
// with `ending = await loadBrandEnding(fps)` in calculateMetadata, and cut the reel's own voice before endAt.

const FPS = 30;
const PREROLL = 8; // frames of the office scene before the voice
const HOLD = 10; // frames after the last word
const RED = "#E3101E";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, b: number, ease = easeOut) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });

export const endingSpec = endingJson as unknown as NarrationSpec;
export const loadBrandEnding = (fps = FPS) => loadNarrationTiming(endingSpec, fps, staticFile);
export const brandEndingFrames = (t: ResolvedTiming) => PREROLL + Math.round(t.speechEndSec * FPS) + HOLD;

const SLOGAN = ["नजिरदेखि", "मस्यौदासम्म,", "एकै", "ठाउँमा।"];

export const BrandEnding: React.FC<{ timing: ResolvedTiming; cover?: boolean }> = ({ timing, cover }) => {
  const f = useCurrentFrame();
  const C = timing.cues as Record<string, Cue>;
  if (!C.name?.words) return null;
  const v = (fr: number) => PREROLL + fr; // voice frame -> ending frame
  const helloAt = v(C.name.words[0].start);
  const nameEnd = v(C.name.end);
  // sting frames (src/logo/LogoSting.tsx is 180 frames): office 0–46, build 46–108, typing 108–156, shine 156–180
  const buildAt = v(C.slogan.words![1].start);
  const sting = interpolate(f, [0, buildAt, helloAt, nameEnd, nameEnd + 10], [0, 46, 108, 156, 180], clamp);
  const stingAt = (g: number) => interpolate(g, [0, 46, 108, 156, 180], [0, buildAt, helloAt, nameEnd, nameEnd + 10], clamp);
  const sloganWords = C.slogan.words!;
  const trialAt = v(C.trial.start);
  const demoAt = v(C.demo.start);
  const urlAt = v(C.demo.end) - 6;
  const pill = (at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 150 } });
  const a = pill(trialAt);
  const b = pill(demoAt);
  const c = ramp(f, urlAt, urlAt + 14);
  const pulse = 1 + 0.025 * Math.sin((f - trialAt) / 6) * ramp(f, trialAt + 20, trialAt + 30);
  const sloganBar = ramp(f, v(sloganWords[2].start), v(sloganWords[3].end), easeInOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(70% 42% at 50% 33%, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 70%)", opacity: ramp(f, 0, 10) }} />
      <AbsoluteFill style={{ transform: "translateY(-360px) scale(0.78)" }}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <LogoMark frame={sting} />
        </AbsoluteFill>
        <Chips frame={sting} />
      </AbsoluteFill>
      {/* slogan, one word per spoken word */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 1010, textAlign: "center", fontFamily: fonts.sans, fontWeight: 700, fontSize: 58, lineHeight: 1.3, color: "#fff" }}>
        {SLOGAN.map((w, i) => {
          const at = v(sloganWords[i].start);
          const p = spring({ frame: f - at, fps: FPS, config: { damping: 15, stiffness: 180, mass: 0.7 } });
          const pc = Math.min(1, Math.max(0, p));
          const key = i >= 2;
          return (
            <span
              key={w}
              style={{
                display: "inline-block",
                margin: "0 0.14em",
                opacity: pc,
                transform: `translateY(${(1 - p) * 32}px)`,
                filter: `blur(${(1 - pc) * 8}px)`,
                color: key ? "#fff" : colors.onInk2,
              }}
            >
              {w}
            </span>
          );
        })}
        <div style={{ margin: "14px auto 0", height: 6, width: 420 * sloganBar, borderRadius: 3, backgroundColor: RED, boxShadow: "0 0 24px rgba(227,16,30,.7)" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 100,
          right: 100,
          top: 1170,
          textAlign: "center",
          padding: "30px 20px 36px",
          borderRadius: 40,
          backgroundColor: RED,
          color: "#fff",
          fontFamily: fonts.sans,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.2,
          transform: `scale(${(0.6 + 0.4 * Math.min(1, a)) * pulse})`,
          opacity: Math.min(1, a * 1.5),
          boxShadow: "0 30px 80px -20px rgba(227,16,30,.75)",
        }}
      >
        आजै Free Trial
        <br />
        सुरु गर्नुहोस्
      </div>
      <div
        style={{
          position: "absolute",
          left: 130,
          right: 130,
          top: 1430,
          textAlign: "center",
          padding: "24px 20px 28px",
          borderRadius: 34,
          border: "3px solid rgba(255,255,255,.9)",
          color: "#fff",
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 48,
          transform: `scale(${0.6 + 0.4 * Math.min(1, b)})`,
          opacity: Math.min(1, b * 1.5),
          backgroundColor: "rgba(255,255,255,.08)",
        }}
      >
        निःशुल्क Demo बुक गर्नुहोस्
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1610, textAlign: "center", fontFamily: fonts.sans, opacity: c, transform: `translateY(${(1 - c) * 20}px)` }}>
        <div style={{ fontSize: 54, fontWeight: 800, color: "#fff", letterSpacing: 1 }}>hellowokil.com</div>
      </div>
      {!cover && timing.audio ? (
        <Sequence from={PREROLL} layout="none" name="Ending voice (Ananta)">
          <Audio src={timing.audio} />
        </Sequence>
      ) : null}
      {!cover ? <SfxTrack cues={logoStingSfx(0, 0.9).map((s) => ({ ...s, at: Math.round(stingAt(s.at)) }))} /> : null}
      {!cover ? (
        <SfxTrack
          cues={[
            { at: trialAt, sfx: "pop", volume: 0.3 },
            { at: demoAt, sfx: "pop", volume: 0.26 },
          ]}
        />
      ) : null}
    </AbsoluteFill>
  );
};
