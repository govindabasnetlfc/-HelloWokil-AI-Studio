import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { fonts, glass, useBrandFonts } from "../../brand";
import type { SfxCue } from "../../components/SfxTrack";
import type { NarrationSpec } from "../narration-timing";
import {
  Calculator,
  Chapter,
  ClockFace,
  FPS,
  GlowRing,
  LaunchFrame,
  LawBook,
  LogoReveal,
  NAVY,
  Phrase,
  PopOut,
  RED,
  ShotCard,
  StickyNotes,
  cap,
  endAtOf,
  launchMetadata,
  ramp,
  wordAt,
  type Cues,
  type LaunchProps,
} from "../launch/kit";
import narrationJson from "./narration.json";

// HelloWokil launch reel 8: उपकरण. Old way (the fee on a 5 lakh claim, a ropani in the Terai,
// the last day to appeal: a calculator, an old chart, a guess) -> HelloWokil -> the real app (demo
// account, 8 Dec 2026): the tools page (अदालती शुल्क, ब्याज हिसाब, जग्गा क्षेत्रफल, म्याद गणना, मिति
// रूपान्तरण, कागजात चेकलिस्ट), the court fee typed 50 -> 5000 -> 500000 with its rows by दफा, 1 रोपनी
// in बिघा-कट्ठा-धुर, the civil-appeal deadline card (अन्तिम मिति, बाँकी दिन, कानूनी आधार), the date
// converter and the civil checklist. No figure is read aloud: the fee rows carry the app's own
// "कानूनी जाँच बाँकी" note.
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchToolsMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "punch"];

// The punch: the tools as chips (illustration of the page's own names).
const ToolChips: React.FC<{ f: number; at: number; leave: number }> = ({ f, at, leave }) => {
  if (f < at - 2 || f > leave + 6) return null;
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const items = ["अदालती शुल्क", "ब्याज", "जग्गा", "म्याद", "मिति", "चेकलिस्ट"];
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 560, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20, opacity: o }}>
      {items.map((t, i) => {
        const s = spring({ frame: f - at - i * 4, fps: FPS, config: { damping: 12, stiffness: 170 } });
        const hot = i === 0;
        return (
          <div
            key={t}
            style={{
              ...glass,
              borderRadius: 32,
              padding: "16px 30px 22px",
              backgroundColor: hot ? RED : "rgba(255,255,255,.12)",
              border: hot ? "none" : "1.5px solid rgba(255,255,255,.5)",
              color: "#fff",
              fontFamily: fonts.sans,
              fontWeight: 800,
              fontSize: 44,
              transform: `translateY(${(1 - s) * 70}px) scale(${0.7 + 0.3 * Math.min(1, s)})`,
              opacity: Math.min(1, s * 1.5),
            }}
          >
            {t} ✓
          </div>
        );
      })}
    </div>
  );
};

export const LaunchToolsReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);
  const appFrom = C.c5.start - 4;
  const appTo = C.punch.start - 2;
  const tl = (p: string) => cap(`tools/${p}`);
  const tiles = [
    { x: 333, y: 248, w: 338, h: 190 },
    { x: 687, y: 248, w: 338, h: 190 },
    { x: 1041, y: 248, w: 340, h: 190 },
    { x: 333, y: 506, w: 338, h: 190 },
    { x: 687, y: 506, w: 338, h: 190 },
  ];
  const tileAt = [w("c5", 0), w("c5", 2), w("c5", 3), w("c5", 5), w("c5", 7)];

  const sfx: SfxCue[] = [
    { at: C.c1.start + 2, sfx: "pop", volume: 0.24 },
    ...Array.from({ length: 6 }).map((_, i) => ({ at: w("c1", 3) + i * 4, sfx: "tick" as const, volume: 0.12 })),
    { at: w("c2", 1), sfx: "pop", volume: 0.22 },
    { at: w("c2", 6), sfx: "pop", volume: 0.22 },
    { at: C.c3.start, sfx: "swoosh", volume: 0.26 },
    { at: w("c3", 6), sfx: "hit", volume: 0.3 },
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c4.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    ...tileAt.map((at) => ({ at, sfx: "tick" as const, volume: 0.2 })),
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c6", 0), sfx: "tick", volume: 0.16 },
    { at: w("c6", 1), sfx: "tick", volume: 0.16 },
    { at: w("c6", 2), sfx: "chime", volume: 0.24 },
    { at: w("c6", 5), sfx: "pop", volume: 0.2 },
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c7", 4), sfx: "pop", volume: 0.22 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 1), sfx: "pop", volume: 0.22 },
    { at: w("c8", 6), sfx: "pop", volume: 0.22 },
    { at: C.c9.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c9", 7) - 4, sfx: "swoosh", volume: 0.24 },
    { at: w("c9", 11), sfx: "tick", volume: 0.2 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <Calculator f={f} at={C.c1.start} leave={C.c3.start + 4} x={380} y={1200} text="?" />
      <LawBook f={f} at={w("c2", 1)} leave={C.c4.start + 2} title="जग्गा नाप चार्ट" x={720} y={1180} color="#22396a" rot={6} />
      <ClockFace f={f} at={w("c2", 6)} leave={C.c4.start + 2} x={400} y={1200} size={300} />
      <StickyNotes f={f} at={C.c3.start} leave={C.c4.start + 2} notes={["मिल्यो कि?", "अनुमान…"]} y={900} />
      <GlowRing f={f} at={C.c4.start - 6} />
      <LogoReveal f={f} from={C.c4.start - 2} to={C.c5.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={86} top={320} pills={[3, 4]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={74} top={280} pills={[1, 2, 7, 8]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={80} top={300} pills={[6]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={80} top={1130} display={["HelloWokil को", "", "उपकरणमा"]} pills={[0]} />
      {/* app */}
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={60} top={232} align="left" pills={[9, 10]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={60} top={232} align="left" pills={[3, 7, 8]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={66} top={232} align="left" pills={[4, 5, 6]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={60} top={232} align="left" pills={[1, 2, 6, 7]} />
      <Phrase f={f} cue={C.c9} exitAt={next("c9")} size={54} top={232} align="left" pills={[0, 1, 3, 11]} />
      <Chapter f={f} from={appFrom} to={C.c6.start - 4} text="०१ · सबै उपकरण एकै ठाउँमा" />
      <Chapter f={f} from={C.c6.start} to={C.c7.start - 4} text="०२ · अदालती शुल्क" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०३ · जग्गा क्षेत्रफल" />
      <Chapter f={f} from={C.c8.start} to={C.c9.start - 4} text="०४ · म्याद गणना" />
      <Chapter f={f} from={C.c9.start} to={w("c9", 7) - 4} text="०५ · मिति रूपान्तरण" />
      <Chapter f={f} from={w("c9", 7)} to={appTo} text="०६ · कागजात चेकलिस्ट" />

      {/* 01 the tools page */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c6.start - 4}
        enter="rise"
        exit="whip"
        minX={272}
        shots={[{ f: appFrom, src: tl("001-grid") }]}
        cams={[
          { f: appFrom, cx: 856, cy: 470, vw: 1080 },
          { f: w("c5", 0), cx: 700, cy: 360, vw: 780 },
          { f: w("c5", 3), cx: 990, cy: 360, vw: 780 },
          { f: w("c5", 5), cx: 700, cy: 560, vw: 780 },
          { f: w("c5", 8), cx: 856, cy: 470, vw: 1080 },
        ]}
        marks={tiles.map((r, i) => ({ from: tileAt[i], to: C.c6.start, r, kind: "ring" as const }))}
      />

      {/* 02 the court fee, by section */}
      <ShotCard
        f={f}
        from={C.c6.start - 4}
        to={C.c7.start - 4}
        enter="push"
        exit="fold"
        minX={272}
        shots={[
          { f: C.c6.start - 4, src: tl("003-fee-1") },
          { f: w("c6", 0) + 6, src: tl("004-fee-2") },
          { f: w("c6", 1), src: tl("005-fee-3") },
          { f: w("c6", 2), src: tl("006-fee-result"), fade: 4 },
        ]}
        cams={[
          { f: C.c6.start - 4, cx: 620, cy: 560, vw: 700 },
          { f: w("c6", 1), cx: 700, cy: 520, vw: 820 },
          { f: w("c6", 3), cx: 1120, cy: 560, vw: 640 },
        ]}
        marks={[
          { from: C.c6.start, to: w("c6", 3), r: { x: 369, y: 601, w: 478, h: 58 }, kind: "ring" },
          { from: w("c6", 5), to: C.c7.start, r: { x: 913, y: 512, w: 430, h: 24 } },
          { from: w("c6", 5) + 4, to: C.c7.start, r: { x: 913, y: 582, w: 430, h: 24 } },
          { from: w("c6", 6), to: C.c7.start, r: { x: 913, y: 625, w: 430, h: 24 } },
          { from: w("c6", 6) + 4, to: C.c7.start, r: { x: 913, y: 667, w: 430, h: 24 } },
        ]}
      />
      <PopOut f={f} from={w("c6", 7)} to={C.c7.start - 4} src={tl("006-fee-result")} r={{ x: 905, y: 500, w: 450, h: 240 }} y={1240} width={980} label="हरेक हरफमा दफा" />

      {/* 03 land area */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="swing"
        exit="zoomThrough"
        minX={272}
        shots={[{ f: C.c7.start - 4, src: tl("008-land-area") }]}
        cams={[
          { f: C.c7.start - 4, cx: 860, cy: 480, vw: 1060 },
          { f: w("c7", 1), cx: 1125, cy: 520, vw: 560 },
        ]}
        marks={[
          { from: w("c7", 1), to: C.c8.start, r: { x: 915, y: 438, w: 340, h: 38 }, kind: "ring" },
          { from: w("c7", 4), to: C.c8.start, r: { x: 915, y: 575, w: 365, h: 38 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c7", 4)} to={C.c8.start - 4} src={tl("008-land-area")} r={{ x: 898, y: 527, w: 456, h: 108 }} y={1300} width={980} label="१ रोपनी, तराईमा" />

      {/* 04 the deadline */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={C.c9.start - 4}
        enter="rise"
        exit="back"
        minX={272}
        shots={[{ f: C.c8.start - 4, src: tl("009-deadlines") }]}
        cams={[
          { f: C.c8.start - 4, cx: 860, cy: 520, vw: 1060 },
          { f: w("c8", 1), cx: 1125, cy: 500, vw: 560 },
        ]}
        marks={[
          { from: C.c8.start, to: w("c8", 1), r: { x: 333, y: 574, w: 510, h: 98 }, kind: "ring" },
          { from: w("c8", 1), to: C.c9.start, r: { x: 912, y: 413, w: 420, h: 76 } },
          { from: w("c8", 3), to: C.c9.start, r: { x: 912, y: 527, w: 120, h: 22 }, kind: "ring" },
          { from: w("c8", 6), to: C.c9.start, r: { x: 906, y: 595, w: 432, h: 64 } },
        ]}
      />
      <PopOut f={f} from={w("c8", 6)} to={C.c9.start - 4} src={tl("009-deadlines")} r={{ x: 900, y: 590, w: 445, h: 72 }} y={1300} width={980} label="कानूनी आधार" />

      {/* 05 the date converter */}
      <ShotCard
        f={f}
        from={C.c9.start - 4}
        to={w("c9", 7) - 2}
        enter="zoomIn"
        exit="fold"
        minX={272}
        shots={[{ f: C.c9.start - 4, src: tl("010-date") }]}
        cams={[
          { f: C.c9.start - 4, cx: 860, cy: 440, vw: 1060 },
          { f: w("c9", 0), cx: 866, cy: 450, vw: 1000 },
        ]}
        marks={[
          { from: w("c9", 0), to: w("c9", 7), r: { x: 885, y: 428, w: 150, h: 44 }, kind: "ring" },
          { from: w("c9", 3), to: w("c9", 7), r: { x: 380, y: 431, w: 440, h: 58 }, kind: "ring" },
        ]}
      />

      <PopOut f={f} from={w("c9", 0) + 2} to={w("c9", 7) - 4} src={tl("010-date")} r={{ x: 360, y: 380, w: 994, h: 130 }} y={1300} width={1000} label="ई.सं. → वि.सं." />

      {/* 06 the checklist */}
      <ShotCard
        f={f}
        from={w("c9", 7) - 4}
        to={appTo}
        enter="push"
        exit="drop"
        z={2}
        minX={272}
        shots={[{ f: w("c9", 7) - 4, src: tl("011-checklist") }]}
        cams={[
          { f: w("c9", 7) - 4, cx: 680, cy: 520, vw: 760 },
          { f: w("c9", 11), cx: 680, cy: 560, vw: 720 },
        ]}
        marks={[
          { from: w("c9", 8), to: appTo, r: { x: 740, y: 330, w: 258, h: 34 }, kind: "ring" },
          { from: w("c9", 10), to: appTo, r: { x: 372, y: 520, w: 280, h: 24 } },
          { from: w("c9", 10) + 4, to: appTo, r: { x: 372, y: 603, w: 290, h: 24 } },
          { from: w("c9", 10) + 8, to: appTo, r: { x: 372, y: 686, w: 140, h: 24 } },
        ]}
      />

      {/* punch */}
      <ToolChips f={f} at={C.punch.start} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={92} top={1060} pills={[2, 3]} />
    </LaunchFrame>
  );
};
