import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { fonts, glass, useBrandFonts } from "../../brand";
import type { SfxCue } from "../../components/SfxTrack";
import type { NarrationSpec } from "../narration-timing";
import {
  BrowserTabs,
  Chapter,
  ClockFace,
  FPS,
  GlowRing,
  LaunchFrame,
  LogoReveal,
  NAVY,
  PaperStack,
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

// HelloWokil launch reel 5: अनुसन्धान (बहसको तयारी). Old way (the night before a hearing: where is
// that judgment, twenty tabs, a pile of paper) -> HelloWokil -> the real app (demo account, 8 Dec
// 2026): "राख्नुहोस्" on a judgment ("राखिएको", the toast "अनुसन्धानमा राखियो", the अनुसन्धान badge),
// the "नयाँ अनुसन्धान" dialog with its name, the research file (कानून · नजिर counts, "यसै
// फाइलभित्र नजिर र कानून खोज्नुहोस्", the added judgment) and "लेख्नुहोस्: फिराद पत्र →".
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchResearchMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "punch"];

// Three ticks for the punch line (illustration).
const Ready: React.FC<{ f: number; at: number; leave: number }> = ({ f, at, leave }) => {
  if (f < at - 2 || f > leave + 6) return null;
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const items = ["नजिर ✓", "दफा ✓", "मस्यौदा ✓"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 22, opacity: o }}>
      {items.map((t, i) => {
        const s = spring({ frame: f - at - i * 6, fps: FPS, config: { damping: 12, stiffness: 170 } });
        return (
          <div
            key={t}
            style={{
              ...glass,
              borderRadius: 34,
              padding: "20px 30px 26px",
              backgroundColor: i === 2 ? RED : "rgba(255,255,255,.12)",
              border: i === 2 ? "none" : "1.5px solid rgba(255,255,255,.5)",
              color: "#fff",
              fontFamily: fonts.sans,
              fontWeight: 800,
              fontSize: 44,
              transform: `translateY(${(1 - s) * 80}px) scale(${0.7 + 0.3 * Math.min(1, s)})`,
              opacity: Math.min(1, s * 1.5),
            }}
          >
            {t}
          </div>
        );
      })}
    </div>
  );
};

export const LaunchResearchReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);
  const appFrom = C.c5.start - 4;
  const appTo = C.punch.start - 2;
  const FILE = cap("extras/006-research-open");

  const sfx: SfxCue[] = [
    { at: C.c1.start + 2, sfx: "hit", volume: 0.35 },
    { at: C.c2.start, sfx: "pop", volume: 0.22 },
    { at: w("c2", 5), sfx: "pop", volume: 0.22 },
    { at: C.c3.start, sfx: "swoosh", volume: 0.28 },
    ...Array.from({ length: 8 }).map((_, i) => ({ at: C.c3.start + 4 + i * 5, sfx: "tick" as const, volume: 0.12 })),
    { at: w("c3", 6), sfx: "hit", volume: 0.3 },
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c4.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    { at: w("c5", 7), sfx: "click", volume: 0.42 },
    { at: w("c5", 9), sfx: "chime", volume: 0.24 },
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c6", 3), sfx: "tick", volume: 0.2 },
    { at: w("c6", 8), sfx: "click", volume: 0.4 },
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c7", 9), sfx: "pop", volume: 0.22 },
    { at: w("c7", 12), sfx: "pop", volume: 0.22 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 1), sfx: "click", volume: 0.42 },
    { at: C.punch.start, sfx: "chime", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <ClockFace f={f} at={C.c1.start} leave={C.c2.start + 6} y={1050} size={380} />
      <StickyNotes f={f} at={C.c2.start} leave={C.c3.start + 4} notes={["त्यो नजिर?", "कुन दफा?", "कुन फोल्डर?"]} y={1000} />
      <BrowserTabs f={f} at={C.c3.start} leave={C.c4.start + 2} y={720} />
      <PaperStack f={f} at={w("c3", 5)} leave={C.c4.start + 2} y={1330} n={10} />
      <GlowRing f={f} at={C.c4.start - 6} />
      <LogoReveal f={f} from={C.c4.start - 2} to={C.c5.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={112} top={520} pills={[1]} tone="pain" />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={80} top={300} pills={[3, 7]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={76} top={300} display={["ब्राउजरमा", "२० वटा", "ट्याब", "खुला", "छन्,", "टेबलमा", "कागजको", "थुप्रो।"]} pills={[1, 2]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={80} top={1130} display={["HelloWokil मा", "", "भने"]} pills={[0]} />
      {/* app */}
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={58} top={232} align="left" pills={[7, 10]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={60} top={232} align="left" pills={[3, 6, 7]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={56} top={232} align="left" pills={[4, 6, 8, 12]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={62} top={232} align="left" pills={[1, 4]} />
      <Chapter f={f} from={appFrom} to={C.c6.start - 4} text="०१ · एक थिचाइमा राख्नुहोस्" />
      <Chapter f={f} from={C.c6.start} to={C.c7.start - 4} text="०२ · मुद्दाअनुसार फाइल" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०३ · सबै एउटै फाइलमा" />
      <Chapter f={f} from={C.c8.start} to={appTo} text="०४ · सिधै मस्यौदामा" />

      {/* 01 save a judgment */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c6.start - 4}
        enter="rise"
        exit="zoomThrough"
        minX={272}
        shots={[
          { f: appFrom, src: cap("research/001-list") },
          { f: w("c5", 8), src: cap("research/003-save-open"), fade: 4 },
        ]}
        cams={[
          { f: appFrom, cx: 860, cy: 450, vw: 1160 },
          { f: appFrom + 20, cx: 1000, cy: 470, vw: 880 },
          { f: w("c5", 9), cx: 940, cy: 520, vw: 900 },
        ]}
        marks={[
          { from: w("c5", 6), to: w("c5", 8), r: { x: 1167, y: 522, w: 90, h: 32 }, kind: "ring" },
          { from: w("c5", 8) + 2, to: C.c6.start, r: { x: 764, y: 320, w: 58, h: 42 }, kind: "ring" },
          { from: w("c5", 10), to: C.c6.start, r: { x: 1055, y: 222, w: 112, h: 32 }, kind: "ring" },
        ]}
        cursor={[
          { f: appFrom + 12, x: 1000, y: 700 },
          { f: w("c5", 7) - 2, x: 1212, y: 540 },
        ]}
        clicks={[w("c5", 7)]}
      />
      <PopOut f={f} from={w("c5", 9)} to={C.c6.start - 4} src={cap("research/003-save-open")} r={{ x: 586, y: 824, w: 268, h: 50 }} y={1330} width={760} label="एक थिचाइमा" />

      {/* 02 name a research file per case */}
      <ShotCard
        f={f}
        from={C.c6.start - 4}
        to={C.c7.start - 4}
        enter="swing"
        exit="whip"
        minX={272}
        shots={[{ f: C.c6.start - 4, src: cap("extras/009-new-open") }]}
        cams={[
          { f: C.c6.start - 4, cx: 760, cy: 420, vw: 980 },
          { f: w("c6", 3), cx: 720, cy: 450, vw: 640 },
        ]}
        marks={[
          { from: w("c6", 3), to: C.c7.start, r: { x: 476, y: 382, w: 488, h: 44 }, kind: "ring" },
          { from: w("c6", 7), to: C.c7.start, r: { x: 783, y: 605, w: 182, h: 42 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c6", 4)} to={C.c7.start - 4} src={cap("extras/009-new-open")} r={{ x: 466, y: 340, w: 508, h: 92 }} y={1330} width={940} label="अनुसन्धानको नाम" />

      {/* 03 the research file */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="push"
        exit="back"
        minX={272}
        shots={[{ f: C.c7.start - 4, src: FILE }]}
        cams={[
          { f: C.c7.start - 4, cx: 860, cy: 360, vw: 1080 },
          { f: w("c7", 4), cx: 760, cy: 360, vw: 880 },
          { f: w("c7", 12), cx: 1000, cy: 300, vw: 740 },
        ]}
        marks={[
          { from: w("c7", 4), to: C.c8.start, r: { x: 376, y: 238, w: 122, h: 26 } },
          { from: w("c7", 9), to: C.c8.start, r: { x: 740, y: 305, w: 614, h: 222 }, kind: "ring" },
          { from: w("c7", 12), to: C.c8.start, r: { x: 740, y: 204, w: 614, h: 40 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c7", 12)} to={C.c8.start - 4} src={FILE} r={{ x: 734, y: 156, w: 626, h: 92 }} y={1320} width={980} label="यसै फाइलभित्र खोज्नुहोस्" />

      {/* 04 straight into a draft */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={appTo}
        enter="rise"
        exit="drop"
        z={2}
        minX={272}
        shots={[{ f: C.c8.start - 4, src: FILE }]}
        cams={[
          { f: C.c8.start - 4, cx: 1000, cy: 460, vw: 880 },
          { f: w("c8", 2), cx: 1080, cy: 500, vw: 620 },
        ]}
        marks={[{ from: w("c8", 1), to: appTo, r: { x: 1176, y: 552, w: 172, h: 36 }, kind: "ring" }]}
        cursor={[
          { f: C.c8.start + 2, x: 980, y: 700 },
          { f: w("c8", 1) - 2, x: 1260, y: 570 },
        ]}
        clicks={[w("c8", 1)]}
      />
      <PopOut f={f} from={w("c8", 2)} to={appTo} src={FILE} r={{ x: 818, y: 542, w: 540, h: 56 }} y={1330} width={980} ring={{ x: 1176, y: 552, w: 172, h: 36 }} label="मस्यौदामा प्रयोग" />

      {/* punch */}
      <Ready f={f} at={C.punch.start} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={86} top={1000} pills={[5, 6]} />
    </LaunchFrame>
  );
};
