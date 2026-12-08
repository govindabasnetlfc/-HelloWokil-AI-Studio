import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useBrandFonts } from "../../brand";
import type { SfxCue } from "../../components/SfxTrack";
import type { NarrationSpec } from "../narration-timing";
import {
  Chapter,
  GlowRing,
  LaunchFrame,
  LawBook,
  LogoReveal,
  NAVY,
  PaperStack,
  Phrase,
  PopOut,
  SearchBar,
  ShotCard,
  StickyNotes,
  cap,
  endAtOf,
  launchMetadata,
  wordAt,
  type Cues,
  type LaunchProps,
} from "../launch/kit";
import narrationJson from "./narration.json";

// HelloWokil launch reel 6: कानून. Old way (the act book, the gazette with the amendment, the doubt:
// is this section still the same?) -> HelloWokil -> the real app (demo account, 8 Dec 2026): the
// कानून tabs (संविधान, ऐन, नियमावली, राजपत्र, अदालत सूचना र फाराम) and the acts by section, the
// Gazette rows, the constitution's "प्रचलित पाठ · स्रोत: नेपाल कानून आयोग · अन्तिम जाँच", the in-law
// search "२०" -> "धारा २० न्याय सम्बन्धी हक", and the "मूल PDF हेर्नुहोस्" and "नीति AI लाई सोध्नुहोस्"
// buttons. The Gazette page's own notice ("स्वचालित जाँच केही समयदेखि रोकिएको छ") is kept out of shot.
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchLawsMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "punch"];

export const LaunchLawsReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);
  const appFrom = C.c5.start - 4;
  const appTo = C.punch.start - 2;
  const ACTS = cap("extras/002-acts");
  const CONST = cap("extras/003-constitution");
  const tabs = [
    { x: 316, y: 104, w: 56, h: 28 },
    { x: 397, y: 104, w: 28, h: 28 },
    { x: 449, y: 104, w: 66, h: 28 },
    { x: 541, y: 104, w: 50, h: 28 },
    { x: 616, y: 104, w: 140, h: 28 },
  ];

  const sfx: SfxCue[] = [
    { at: C.c1.start, sfx: "swoosh", volume: 0.3 },
    { at: C.c2.start, sfx: "hit", volume: 0.25 },
    { at: w("c2", 5), sfx: "hit", volume: 0.25 },
    { at: C.c3.start, sfx: "pop", volume: 0.22 },
    { at: w("c3", 12), sfx: "pop", volume: 0.22 },
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c4.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    ...[0, 1, 2, 3, 4].map((i) => ({ at: w("c5", i), sfx: "tick" as const, volume: 0.2 })),
    { at: w("c5", 3) + 4, sfx: "swoosh", volume: 0.22 },
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c6", 0), sfx: "pop", volume: 0.22 },
    { at: w("c6", 3), sfx: "pop", volume: 0.22 },
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c7", 3), sfx: "tick", volume: 0.2 },
    { at: w("c7", 5), sfx: "tick", volume: 0.2 },
    { at: w("c7", 6), sfx: "pop", volume: 0.24 },
    { at: w("c7", 8), sfx: "chime", volume: 0.22 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 6), sfx: "click", volume: 0.42 },
    { at: w("c9", 4), sfx: "click", volume: 0.42 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <LawBook f={f} at={C.c1.start} leave={C.c3.start + 6} title="ऐन संग्रह" x={420} y={1120} rot={-5} />
      <LawBook f={f} at={w("c2", 5)} leave={C.c3.start + 6} title="नेपाल राजपत्र" x={680} y={1180} color="#22396a" rot={6} />
      <PaperStack f={f} at={C.c3.start} leave={C.c4.start + 2} y={1250} n={7} dim={0.3} />
      <StickyNotes f={f} at={C.c3.start} leave={C.c4.start + 2} notes={["संशोधन भयो?", "अहिले लागू छ?"]} y={980} />
      <GlowRing f={f} at={C.c4.start - 6} />
      <LogoReveal f={f} from={C.c4.start - 2} to={C.c5.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={92} top={340} pills={[1, 2]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={80} top={300} pills={[1, 5]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={76} top={300} pills={[3, 12]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={78} top={1130} display={["HelloWokil को", "", "कानून", "खण्डमा"]} pills={[0]} />
      {/* app */}
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={58} top={232} align="left" pills={[9, 10]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={62} top={232} align="left" pills={[0, 1, 8]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={60} top={232} align="left" pills={[2, 3, 9]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={62} top={232} align="left" display={["नेपाल", "कानून", "आयोगको", "मूल", "PDF", "पनि", "एक", "थिचाइमै।"]} pills={[3, 4]} />
      <Phrase f={f} cue={C.c9} exitAt={next("c9")} size={62} top={232} align="left" display={["कुरा", "बुझिएन", "भने", "त्यहीँबाट", "नीति", "AI लाई", "सोध्नुहोस्।"]} pills={[4, 5]} />
      <Chapter f={f} from={appFrom} to={C.c6.start - 4} text="०१ · सबै कानून एकै ठाउँमा" />
      <Chapter f={f} from={C.c6.start} to={C.c7.start - 4} text="०२ · प्रचलित पाठ, जाँचेको मिति" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०३ · सिधै दफामा" />
      <Chapter f={f} from={C.c8.start} to={C.c9.start - 4} text="०४ · मूल PDF" />
      <Chapter f={f} from={C.c9.start} to={appTo} text="०५ · नीति AI लाई सोध्नुहोस्" />

      {/* 01 the tabs and the acts by section */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c6.start - 4}
        enter="rise"
        exit="whip"
        minX={272}
        shots={[{ f: appFrom, src: ACTS }]}
        cams={[
          { f: appFrom, cx: 560, cy: 200, vw: 640 },
          { f: w("c5", 4) + 6, cx: 560, cy: 200, vw: 640 },
          { f: w("c5", 8), cx: 860, cy: 600, vw: 1000 },
        ]}
        marks={[
          ...tabs.map((r, i) => ({ from: w("c5", i), to: w("c5", 8), r, kind: "ring" as const })),
          { from: w("c5", 8), to: C.c6.start, r: { x: 350, y: 476, w: 1012, h: 400 } },
        ]}
      />
      <PopOut f={f} from={w("c5", 3)} to={w("c5", 8)} src={cap("laws/003-rajpatra")} r={{ x: 350, y: 560, w: 1015, h: 245 }} y={1270} width={980} label="नेपाल राजपत्र" />

      {/* 02 the current text and when it was last checked */}
      <ShotCard
        f={f}
        from={C.c6.start - 4}
        to={C.c7.start - 4}
        enter="swing"
        exit="zoomThrough"
        minX={80}
        shots={[{ f: C.c6.start - 4, src: CONST }]}
        cams={[
          { f: C.c6.start - 4, cx: 640, cy: 330, vw: 1000 },
          { f: w("c6", 1), cx: 420, cy: 250, vw: 640 },
        ]}
        marks={[
          { from: w("c6", 0), to: C.c7.start, r: { x: 104, y: 140, w: 72, h: 20 }, kind: "ring" },
          { from: w("c6", 3), to: C.c7.start, r: { x: 326, y: 140, w: 134, h: 20 } },
        ]}
      />
      <PopOut f={f} from={w("c6", 3)} to={C.c7.start - 4} src={CONST} r={{ x: 96, y: 112, w: 372, h: 54 }} y={1300} width={980} label="प्रचलित पाठ · अन्तिम जाँच" />

      {/* 03 type a section number, land on it */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="rise"
        exit="back"
        minX={80}
        shots={[
          { f: C.c7.start - 4, src: cap("laws/005-constitution") },
          { f: w("c7", 3), src: cap("laws/006-type-1") },
          { f: w("c7", 5), src: cap("laws/007-type-2") },
          { f: w("c7", 6), src: cap("laws/008-suggest") },
          { f: w("c7", 8), src: cap("laws/009-article-20"), fade: 6 },
        ]}
        cams={[
          { f: C.c7.start - 4, cx: 660, cy: 220, vw: 760 },
          { f: w("c7", 6), cx: 660, cy: 220, vw: 700 },
          { f: w("c7", 8) + 4, cx: 420, cy: 330, vw: 700 },
        ]}
        marks={[
          { from: w("c7", 2), to: w("c7", 8), r: { x: 474, y: 120, w: 378, h: 38 }, kind: "ring" },
          { from: w("c7", 6), to: w("c7", 8), r: { x: 480, y: 172, w: 365, h: 40 }, kind: "ring" },
          { from: w("c7", 9), to: C.c8.start, r: { x: 92, y: 415, w: 265, h: 34 }, kind: "ring" },
          { from: w("c7", 9), to: C.c8.start, r: { x: 382, y: 182, w: 290, h: 20 } },
        ]}
      />
      <PopOut f={f} from={w("c7", 6)} to={w("c7", 8)} src={cap("laws/008-suggest")} r={{ x: 470, y: 116, w: 386, h: 102 }} y={1300} width={900} ring={{ x: 480, y: 172, w: 365, h: 40 }} label="२० → धारा २०" />

      {/* 04 the official PDF, 05 ask Niti AI */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={appTo}
        enter="push"
        exit="drop"
        z={2}
        minX={80}
        shots={[{ f: C.c8.start - 4, src: CONST }]}
        cams={[
          { f: C.c8.start - 4, cx: 1000, cy: 250, vw: 840 },
          { f: w("c8", 3), cx: 1150, cy: 220, vw: 600 },
          { f: C.c9.start, cx: 1150, cy: 220, vw: 600 },
          { f: w("c9", 3), cx: 1000, cy: 380, vw: 900 },
        ]}
        marks={[
          { from: w("c8", 0), to: C.c9.start, r: { x: 182, y: 140, w: 138, h: 20 } },
          { from: w("c8", 3), to: C.c9.start, r: { x: 1055, y: 120, w: 130, h: 38 }, kind: "ring" },
          { from: w("c9", 4), to: appTo, r: { x: 1200, y: 120, w: 165, h: 38 }, kind: "ring" },
          { from: w("c9", 1), to: appTo, r: { x: 570, y: 410, w: 665, h: 205 } },
        ]}
        cursor={[
          { f: C.c8.start + 2, x: 900, y: 400 },
          { f: w("c8", 6) - 2, x: 1120, y: 140 },
          { f: w("c9", 4) - 2, x: 1282, y: 140 },
        ]}
        clicks={[w("c8", 6), w("c9", 4)]}
      />
      <PopOut f={f} from={w("c8", 3)} to={appTo} src={CONST} r={{ x: 1050, y: 114, w: 378, h: 50 }} y={1330} width={900} ring={{ x: 1055, y: 120, w: 130, h: 38 }} label="मूल PDF · नीति AI" />

      {/* punch */}
      <SearchBar f={f} at={C.punch.start} leave={endAt} y={700} text="धारा २०" />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={92} top={1000} pills={[3, 4]} />
    </LaunchFrame>
  );
};
