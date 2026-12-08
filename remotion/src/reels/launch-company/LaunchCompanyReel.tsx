import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { fonts, glass, useBrandFonts } from "../../brand";
import type { SfxCue } from "../../components/SfxTrack";
import type { NarrationSpec } from "../narration-timing";
import {
  Calculator,
  Chapter,
  FPS,
  GlowRing,
  LaunchFrame,
  LawBook,
  LogoReveal,
  NAVY,
  PaperStack,
  Phrase,
  PopOut,
  RED,
  ShotCard,
  StampMark,
  cap,
  endAtOf,
  launchMetadata,
  ramp,
  wordAt,
  type Cues,
  type LaunchProps,
} from "../launch/kit";
import narrationJson from "./narration.json";

// HelloWokil launch reel 7: कम्पनी दर्ता. Old way (an old sample memorandum, renaming, the capital
// sums, one wrong figure) -> HelloWokil -> the real app (demo account, 8 Dec 2026): "प्राइभेट लिमिटेड
// कम्पनीको प्रबन्धपत्र र नियमावली", its three steps, "छिटो बाटो: कम्पनीबारे आफ्नै शब्दमा बताउनुहोस्"
// (बोलेर वा टाइप गरी), the sentence typed, "विवरणबाट फाराम भर्नुहोस्" -> "१२ वटा विवरण स्वतः भरिए",
// the filled name, address, capital and objectives, the two notes on what was not said, and the
// steps २ and ३ as the app lists them ("कानूनी जाँच गरी प्रबन्धपत्र र नियमावली Word मा निकाल्ने").
// Steps २ and ३ were not run in the demo (they need real founders' details); they are shown as listed.
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchCompanyMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "punch"];

// The punch: one sentence in, the app's own result out.
const OneLine: React.FC<{ f: number; at: number; leave: number }> = ({ f, at, leave }) => {
  if (f < at - 2 || f > leave + 6) return null;
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const s1 = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 160 } });
  const s2 = spring({ frame: f - at - 16, fps: FPS, config: { damping: 11, stiffness: 170 } });
  const arrow = ramp(f, at + 8, at + 18);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: o }}>
      <div
        style={{
          ...glass,
          borderRadius: 34,
          padding: "26px 36px 32px",
          backgroundColor: "rgba(255,255,255,.12)",
          border: "1.5px solid rgba(255,255,255,.5)",
          color: "#fff",
          fontFamily: fonts.sans,
          fontWeight: 600,
          fontSize: 38,
          lineHeight: 1.45,
          textAlign: "center",
          transform: `translateY(${(1 - s1) * 60}px) scale(${0.8 + 0.2 * Math.min(1, s1)})`,
          opacity: Math.min(1, s1 * 1.5),
        }}
      >
        “नमुना प्रविधि, ललितपुर, सफ्टवेयर बनाउने र बेच्ने, अधिकृत पूँजी १ करोड…”
      </div>
      <div style={{ color: "#fff", fontSize: 64, lineHeight: 1, opacity: arrow, transform: `translateY(${(1 - arrow) * -20}px)` }}>↓</div>
      <div
        style={{
          borderRadius: 40,
          padding: "20px 40px 26px",
          backgroundColor: RED,
          color: "#fff",
          fontFamily: fonts.sans,
          fontWeight: 800,
          fontSize: 50,
          boxShadow: "0 24px 60px rgba(227,16,30,.45)",
          transform: `translateY(${(1 - s2) * 70}px) scale(${0.7 + 0.3 * Math.min(1, s2)})`,
          opacity: Math.min(1, s2 * 1.5),
        }}
      >
        १२ वटा विवरण स्वतः भरिए ✓
      </div>
    </div>
  );
};

export const LaunchCompanyReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);
  const appFrom = C.c5.start - 4;
  const appTo = C.punch.start - 2;
  const T = (n: number) => cap(`company/${String(n).padStart(3, "0")}-type-${n - 1}`);
  const FILLED = cap("company/028-filling-16");

  const sfx: SfxCue[] = [
    { at: C.c1.start + 2, sfx: "swoosh", volume: 0.3 },
    { at: w("c2", 3), sfx: "pop", volume: 0.22 },
    { at: w("c2", 8), sfx: "pop", volume: 0.22 },
    ...Array.from({ length: 6 }).map((_, i) => ({ at: w("c2", 9) + i * 4, sfx: "tick" as const, volume: 0.12 })),
    { at: w("c3", 3), sfx: "hit", volume: 0.35 },
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c4.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    { at: w("c5", 1), sfx: "pop", volume: 0.2 },
    { at: w("c5", 6), sfx: "pop", volume: 0.22 },
    ...Array.from({ length: 14 }).map((_, i) => ({ at: C.c6.start + 4 + i * 11, sfx: "tick" as const, volume: 0.11 })),
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c7", 1), sfx: "click", volume: 0.42 },
    { at: w("c7", 3), sfx: "chime", volume: 0.26 },
    { at: w("c7", 5), sfx: "tick", volume: 0.18 },
    { at: w("c7", 6), sfx: "tick", volume: 0.18 },
    { at: w("c7", 7), sfx: "pop", volume: 0.22 },
    { at: w("c7", 8), sfx: "tick", volume: 0.18 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 2), sfx: "pop", volume: 0.22 },
    { at: C.c9.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c9", 1), sfx: "tick", volume: 0.2 },
    { at: w("c9", 7), sfx: "tick", volume: 0.2 },
    { at: w("c9", 11), sfx: "pop", volume: 0.22 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
    { at: C.punch.start + 16, sfx: "chime", volume: 0.28 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <LawBook f={f} at={C.c1.start} leave={C.c3.start + 4} title="प्रबन्धपत्र नमुना" x={400} y={1120} color="#22396a" rot={-5} />
      <PaperStack f={f} at={w("c2", 3)} leave={C.c4.start + 2} x={680} y={1230} n={8} dim={0.2} />
      <Calculator f={f} at={w("c2", 8)} leave={C.c4.start + 2} x={360} y={1260} text="?" />
      <StampMark f={f} at={w("c3", 3)} leave={C.c4.start + 2} text="गल्ती!" x={600} y={1080} />
      <GlowRing f={f} at={C.c4.start - 6} />
      <LogoReveal f={f} from={C.c4.start - 2} to={C.c5.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={92} top={340} pills={[1, 2]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={74} top={280} pills={[0, 4, 8]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={80} top={300} pills={[2, 3]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={80} top={1130} display={["HelloWokil मा", "", "भने"]} pills={[0]} />
      {/* app */}
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={64} top={232} align="left" pills={[1, 2, 4, 6]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={56} top={232} align="left" pills={[0, 1, 7, 8]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={60} top={232} align="left" pills={[0, 1, 3, 4]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={68} top={232} align="left" pills={[2]} />
      <Phrase
        f={f}
        cue={C.c9}
        exitAt={next("c9")}
        size={52}
        top={232}
        align="left"
        display={["त्यसपछि", "संस्थापक,", "साक्षी", "र", "सञ्चालकको", "विवरण,", "अनि", "कानूनी", "जाँच।", "तीन", "चरणमै", "प्रबन्धपत्र", "र", "नियमावली", "Word मा।"]}
        pills={[9, 10, 14]}
      />
      <Chapter f={f} from={appFrom} to={C.c7.start - 4} text="०१ · एक वाक्यमा भन्नुहोस्" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०२ · फाराम आफैँ भरिन्छ" />
      <Chapter f={f} from={C.c8.start} to={C.c9.start - 4} text="०३ · छुटेको कुरा पनि" />
      <Chapter f={f} from={C.c9.start} to={appTo} text="०४ · तीन चरण" />

      {/* 01 one sentence, typed or spoken */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c7.start - 4}
        enter="rise"
        exit="fold"
        minX={272}
        shots={[
          { f: appFrom, src: cap("company/001-step1") },
          { f: w("c6", 1), src: T(2) },
          { f: w("c6", 2), src: T(3) },
          { f: w("c6", 2) + 10, src: T(4) },
          { f: w("c6", 3), src: T(5) },
          { f: w("c6", 4), src: T(6) },
          { f: w("c6", 6), src: T(7) },
          { f: w("c6", 8), src: T(8) },
          { f: w("c6", 9), src: T(9) },
          { f: w("c6", 10), src: T(10) },
          { f: w("c6", 10) + 10, src: T(11) },
        ]}
        cams={[
          { f: appFrom, cx: 856, cy: 250, vw: 1060 },
          { f: w("c5", 1), cx: 856, cy: 250, vw: 1060 },
          { f: w("c5", 3), cx: 684, cy: 420, vw: 700 },
          { f: C.c6.start, cx: 684, cy: 445, vw: 650 },
        ]}
        marks={[
          { from: appFrom + 8, to: w("c5", 1), r: { x: 356, y: 195, w: 1000, h: 82 } },
          { from: w("c5", 1), to: C.c6.start, r: { x: 378, y: 315, w: 340, h: 24 } },
          { from: w("c5", 4), to: C.c6.start, r: { x: 378, y: 354, w: 322, h: 20 } },
          { from: w("c5", 6), to: C.c6.start + 6, r: { x: 906, y: 391, w: 32, h: 32 }, kind: "ring" },
          { from: C.c6.start, to: C.c7.start, r: { x: 379, y: 385, w: 611, h: 134 }, kind: "ring" },
        ]}
      />

      {/* 02 one click, the form fills itself */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="push"
        exit="whip"
        minX={272}
        shots={[
          { f: C.c7.start - 4, src: T(11) },
          { f: w("c7", 1) + 3, src: cap("company/013-filling-1") },
          { f: w("c7", 3), src: FILLED, fade: 6 },
          { f: w("c7", 5), src: cap("company/029-filled-2"), fade: 6 },
          { f: w("c7", 8), src: cap("company/030-filled-3"), fade: 6 },
        ]}
        cams={[
          { f: C.c7.start - 4, cx: 620, cy: 560, vw: 720 },
          { f: w("c7", 2), cx: 620, cy: 600, vw: 720 },
          { f: w("c7", 4), cx: 620, cy: 640, vw: 760 },
          { f: w("c7", 5), cx: 684, cy: 430, vw: 740 },
          { f: w("c7", 8), cx: 684, cy: 470, vw: 740 },
        ]}
        marks={[
          { from: C.c7.start, to: w("c7", 2), r: { x: 379, y: 588, w: 181, h: 38 }, kind: "ring" },
          { from: w("c7", 3) + 4, to: w("c7", 5), r: { x: 378, y: 637, w: 465, h: 22 } },
          { from: w("c7", 5), to: w("c7", 8), r: { x: 379, y: 358, w: 298, h: 42 }, kind: "ring" },
          { from: w("c7", 5) + 4, to: w("c7", 8), r: { x: 691, y: 385, w: 298, h: 42 }, kind: "ring" },
          { from: w("c7", 6), to: w("c7", 8), r: { x: 379, y: 460, w: 298, h: 42 }, kind: "ring" },
          { from: w("c7", 6) + 4, to: w("c7", 8), r: { x: 691, y: 492, w: 298, h: 42 }, kind: "ring" },
          { from: w("c7", 8) + 4, to: C.c8.start, r: { x: 426, y: 236, w: 508, h: 40 } },
          { from: w("c7", 8) + 8, to: C.c8.start, r: { x: 426, y: 395, w: 508, h: 40 } },
        ]}
        cursor={[
          { f: C.c7.start, x: 700, y: 480 },
          { f: w("c7", 1) - 2, x: 470, y: 606 },
          { f: w("c7", 3), x: 520, y: 640 },
        ]}
        clicks={[w("c7", 1)]}
      />
      <PopOut f={f} from={w("c7", 7)} to={w("c7", 8) + 4} src={FILLED} r={{ x: 1037, y: 298, w: 320, h: 246 }} y={1180} width={760} label="पूँजी" />

      {/* 03 what was not said */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={C.c9.start - 4}
        enter="swing"
        exit="back"
        minX={272}
        shots={[{ f: C.c8.start - 4, src: FILLED }]}
        cams={[
          { f: C.c8.start - 4, cx: 640, cy: 600, vw: 760 },
          { f: w("c8", 2), cx: 600, cy: 660, vw: 620 },
        ]}
        marks={[
          { from: w("c8", 2), to: C.c9.start, r: { x: 395, y: 664, w: 222, h: 22 } },
          { from: w("c8", 3), to: C.c9.start, r: { x: 395, y: 690, w: 265, h: 22 } },
        ]}
      />
      <PopOut f={f} from={w("c8", 3)} to={C.c9.start - 4} src={FILLED} r={{ x: 372, y: 630, w: 480, h: 88 }} y={1300} width={980} label="के भन्न छुट्यो" />

      {/* 04 the three steps */}
      <ShotCard
        f={f}
        from={C.c9.start - 4}
        to={appTo}
        enter="zoomIn"
        exit="drop"
        minX={272}
        shots={[{ f: C.c9.start - 4, src: FILLED }]}
        cams={[
          { f: C.c9.start - 4, cx: 856, cy: 300, vw: 1040 },
          { f: w("c9", 1), cx: 700, cy: 330, vw: 720 },
          { f: w("c9", 6), cx: 700, cy: 330, vw: 720 },
          { f: w("c9", 8), cx: 1010, cy: 330, vw: 720 },
        ]}
        marks={[
          { from: C.c9.start, to: appTo, r: { x: 356, y: 195, w: 327, h: 82 }, kind: "ring" },
          { from: w("c9", 1), to: appTo, r: { x: 693, y: 195, w: 327, h: 82 }, kind: "ring" },
          { from: w("c9", 7), to: appTo, r: { x: 1030, y: 195, w: 327, h: 82 }, kind: "ring" },
          { from: w("c9", 11), to: appTo, r: { x: 1088, y: 240, w: 218, h: 20 } },
        ]}
      />
      <PopOut f={f} from={w("c9", 9)} to={appTo} src={FILLED} r={{ x: 1037, y: 562, w: 320, h: 222 }} y={1250} width={760} label="यसपछि के हुन्छ" />

      {/* punch */}
      <OneLine f={f} at={C.punch.start} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={88} top={1110} pills={[3, 4]} />
    </LaunchFrame>
  );
};
