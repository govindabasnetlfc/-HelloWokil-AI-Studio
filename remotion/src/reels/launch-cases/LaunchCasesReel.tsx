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
  LawBook,
  LogoReveal,
  NAVY,
  Phrase,
  PopOut,
  RED,
  ShotCard,
  StampMark,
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

// HelloWokil launch reel 4: मुद्दा र पेशी (v2, 9 Dec 2026). Old way (a diary, a wall calendar, the
// court website every morning, a missed deadline) -> the process in the real app (demo account):
// add a case once ("मुद्दा थप्नुहोस्": court, number, "अदालतमा भेटियो" with the parties and past
// hearings; shown for a public Supreme Court case, not added), the court history on a case page and
// "अदालतबाट जाँचियो", the B.S. calendar with the next dates (four clearly fictional "नमुना" demo
// cases were added on the owner's request so it looks like a working practice), the म्याद reminder,
// "सेवाग्राहीलाई पठाउनुहोस्" (Viber, WhatsApp, SMS; never sent) and "कागजात थप्नुहोस्" -> punch line.
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchCasesMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "punch"];

// A calm reminder card for the punch line (echoes the app's own म्याद card; illustration).
const Reminder: React.FC<{ f: number; at: number; leave: number }> = ({ f, at, leave }) => {
  if (f < at - 2 || f > leave + 6) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 150 } });
  const o = 1 - ramp(f, leave - 4, leave + 4);
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        top: 640,
        ...glass,
        borderRadius: 34,
        backgroundColor: "rgba(255,255,255,.12)",
        border: "1.5px solid rgba(255,255,255,.5)",
        padding: "28px 34px",
        display: "flex",
        alignItems: "center",
        gap: 26,
        transform: `translateY(${(1 - s) * -200}px) scale(${0.8 + 0.2 * Math.min(1, s)})`,
        opacity: Math.min(1, s * 1.5) * o,
        boxShadow: "0 30px 70px -20px rgba(0,0,0,.7), 0 0 50px -10px rgba(227,16,30,.5)",
        fontFamily: fonts.sans,
        color: "#fff",
      }}
    >
      <div style={{ width: 84, height: 84, borderRadius: 24, backgroundColor: RED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>⏳</div>
      <div>
        <div style={{ fontSize: 44, fontWeight: 800 }}>म्याद नजिकिँदैछ</div>
        <div style={{ fontSize: 32, fontWeight: 600, opacity: 0.85 }}>HelloWokil ले सम्झाइरहन्छ</div>
      </div>
    </div>
  );
};

export const LaunchCasesReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);
  const v2 = (p: string) => cap(`cases-v2/${p}`);
  const appFrom = w("c3", 2) - 2;
  const appTo = C.punch.start - 2;
  // the add dialog: court, then the number typed box by box, then the court's answer
  const num = ["num-y-1", "num-y-2", "num-y-3", "num-t-1", "num-t-2", "num-n-1", "num-n-2", "num-n-3", "num-n-4"];
  const numFrom = w("c4", 1);
  const numLen = w("c4", 5) - 6 - numFrom;
  const addShots = [
    { f: C.c4.start - 4, src: v2("add-dialog") },
    { f: w("c4", 0) + 4, src: v2("court-picked") },
    ...num.map((n, i) => ({ f: numFrom + Math.round((i * numLen) / num.length), src: v2(n) })),
    { f: w("c4", 5) - 4, src: v2("found-2"), fade: 4 },
    { f: w("c4", 6), src: v2("found-5") },
  ];

  const sfx: SfxCue[] = [
    { at: C.c1.start + 2, sfx: "pop", volume: 0.24 },
    { at: w("c1", 2), sfx: "pop", volume: 0.22 },
    { at: w("c1", 7), sfx: "swoosh", volume: 0.26 },
    ...Array.from({ length: 6 }).map((_, i) => ({ at: w("c1", 8) + i * 5, sfx: "tick" as const, volume: 0.12 })),
    { at: w("c2", 3), sfx: "hit", volume: 0.38 },
    { at: C.c3.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c3.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.3 },
    { at: w("c3", 5), sfx: "click", volume: 0.4 },
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.28 },
    ...addShots.slice(2, 2 + num.length).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.14 })),
    { at: w("c4", 5), sfx: "chime", volume: 0.3 },
    { at: C.c5.start - 4, sfx: "swoosh", volume: 0.28 },
    { at: w("c5", 2), sfx: "pop", volume: 0.2 },
    { at: w("c5", 3), sfx: "pop", volume: 0.2 },
    { at: w("c5", 5), sfx: "pop", volume: 0.2 },
    { at: w("c5", 7), sfx: "chime", volume: 0.22 },
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.3 },
    { at: w("c6", 4), sfx: "pop", volume: 0.22 },
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.28 },
    { at: w("c7", 1), sfx: "ring", volume: 0.18 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.28 },
    { at: w("c8", 1), sfx: "pop", volume: 0.22 },
    { at: w("c8", 3), sfx: "pop", volume: 0.22 },
    { at: w("c8", 5) - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c8", 8) - 4, sfx: "swoosh", volume: 0.26 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
    { at: w("punch", 3), sfx: "chime", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <LawBook f={f} at={C.c1.start} leave={C.c2.start + 4} title="डायरी २०८३" y={1150} x={360} color="#22396a" rot={-6} />
      <StickyNotes f={f} at={w("c1", 2)} leave={C.c2.start + 4} notes={["पेशी: मंसिर २५", "तारेख?"]} y={900} />
      <BrowserTabs f={f} at={w("c1", 7)} leave={C.c2.start + 4} y={1250} max={10} />
      <ClockFace f={f} at={C.c2.start} leave={C.c3.start} y={1120} size={360} />
      <StampMark f={f} at={w("c2", 3)} leave={C.c3.start + 2} text="म्याद गुज्रियो!" y={1150} />
      <GlowRing f={f} at={C.c3.start - 6} />
      <LogoReveal f={f} from={C.c3.start - 2} to={appFrom + 8} y={900} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={70} top={300} pills={[0, 1, 2, 3, 8, 9, 10]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={86} top={340} pills={[2, 3]} tone="pain" />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={64} top={232} align="left" pills={[0, 3, 4]} />
      {/* app */}
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={56} top={232} align="left" pills={[0, 2, 3, 5, 7, 8]} />
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={62} top={232} align="left" pills={[6, 7]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={66} top={232} align="left" pills={[3, 4]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={76} top={232} align="left" pills={[0, 1]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={54} top={232} align="left" display={["सेवाग्राहीलाई", "Viber", "वा", "WhatsApp मा", "अपडेट,", "कागजात", "मुद्दाकै", "फाइलमा,", "सबै", "एकै", "ठाउँमा।"]} pills={[1, 3, 8, 9, 10]} />
      <Chapter f={f} from={appFrom + 4} to={C.c4.start - 4} text="०१ · एकपटक मात्र थप्नुहोस्" />
      <Chapter f={f} from={C.c4.start} to={C.c5.start - 4} text="०२ · अदालतबाटै विवरण" />
      <Chapter f={f} from={C.c5.start} to={C.c6.start - 4} text="०३ · आफैँ अपडेट" />
      <Chapter f={f} from={C.c6.start} to={C.c7.start - 4} text="०४ · नेपाली पात्रो" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०५ · म्याद सम्झाउँछ" />
      <Chapter f={f} from={C.c8.start} to={appTo} text="०६ · सेवाग्राही र कागजात" />

      {/* 01 add once: the list and its button */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c4.start - 4}
        enter="rise"
        exit="zoomThrough"
        minX={272}
        shots={[{ f: appFrom, src: v2("list") }]}
        cams={[
          { f: appFrom, cx: 856, cy: 520, vw: 1080 },
          { f: w("c3", 4), cx: 1080, cy: 330, vw: 700 },
        ]}
        marks={[{ from: w("c3", 4), to: C.c4.start, r: { x: 1268, y: 265, w: 113, h: 38 }, kind: "ring" }]}
        cursor={[
          { f: appFrom + 6, x: 900, y: 500 },
          { f: w("c3", 5) - 2, x: 1324, y: 284 },
        ]}
        clicks={[w("c3", 5)]}
      />

      {/* 02 court and number -> found at the court */}
      <ShotCard
        f={f}
        from={C.c4.start - 4}
        to={C.c5.start - 4}
        enter="push"
        exit="whip"
        minX={272}
        shots={addShots}
        cams={[
          { f: C.c4.start - 4, cx: 720, cy: 240, vw: 620 },
          { f: w("c4", 5) - 6, cx: 720, cy: 240, vw: 620 },
          { f: w("c4", 5) + 4, cx: 720, cy: 470, vw: 620 },
        ]}
        marks={[
          { from: w("c4", 0), to: w("c4", 5), r: { x: 470, y: 151, w: 500, h: 47 }, kind: "ring" },
          { from: w("c4", 1), to: w("c4", 5), r: { x: 470, y: 245, w: 502, h: 48 }, kind: "ring" },
          { from: w("c4", 5), to: C.c5.start, r: { x: 484, y: 362, w: 126, h: 22 }, kind: "ring" },
          { from: w("c4", 5) + 6, to: C.c5.start, r: { x: 484, y: 393, w: 470, h: 80 } },
          { from: w("c4", 7), to: C.c5.start, r: { x: 484, y: 562, w: 76, h: 20 } },
        ]}
      />
      <PopOut f={f} from={w("c4", 6)} to={C.c5.start - 4} src={v2("found-5")} r={{ x: 470, y: 352, w: 500, h: 274 }} y={1250} width={980} label="अदालतमा भेटियो" />

      {/* 03 the court history, updated on its own */}
      <ShotCard
        f={f}
        from={C.c5.start - 4}
        to={C.c6.start - 4}
        enter="swing"
        exit="back"
        minX={272}
        shots={[{ f: C.c5.start - 4, src: v2("case-history-2") }]}
        cams={[
          { f: C.c5.start - 4, cx: 860, cy: 560, vw: 1080 },
          { f: w("c5", 1), cx: 640, cy: 640, vw: 640 },
        ]}
        marks={[
          { from: w("c5", 2), to: C.c6.start, r: { x: 493, y: 742, w: 442, h: 118 }, kind: "ring" },
          { from: w("c5", 3), to: C.c6.start, r: { x: 493, y: 487, w: 442, h: 102 } },
          { from: w("c5", 5), to: C.c6.start, r: { x: 510, y: 782, w: 410, h: 36 } },
        ]}
      />
      <PopOut f={f} from={w("c5", 6)} to={C.c6.start - 4} src={v2("today")} r={{ x: 1012, y: 690, w: 396, h: 26 }} y={1330} width={900} label="अदालतबाट आफैँ जाँचियो" />

      {/* 04 the B.S. calendar */}
      <ShotCard
        f={f}
        from={C.c6.start - 4}
        to={C.c7.start - 4}
        enter="rise"
        exit="fold"
        minX={272}
        shots={[{ f: C.c6.start - 4, src: v2("calendar") }]}
        cams={[
          { f: C.c6.start - 4, cx: 680, cy: 470, vw: 780 },
          { f: w("c6", 2), cx: 680, cy: 500, vw: 760 },
          { f: w("c6", 4), cx: 760, cy: 720, vw: 640 },
        ]}
        marks={[
          { from: w("c6", 0), to: w("c6", 4), r: { x: 384, y: 296, w: 150, h: 48 }, kind: "ring" },
          { from: w("c6", 4), to: C.c7.start, r: { x: 726, y: 702, w: 298, h: 104 }, kind: "ring" },
          { from: w("c6", 4) + 6, to: C.c7.start, r: { x: 333, y: 806, w: 97, h: 90 }, kind: "ring" },
        ]}
      />

      {/* 05 the reminder */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="zoomIn"
        exit="whip"
        minX={272}
        shots={[{ f: C.c7.start - 4, src: v2("today") }]}
        cams={[
          { f: C.c7.start - 4, cx: 860, cy: 360, vw: 1080 },
          { f: w("c7", 1), cx: 1200, cy: 330, vw: 520 },
        ]}
        marks={[
          { from: w("c7", 0), to: C.c8.start, r: { x: 304, y: 108, w: 430, h: 34 } },
          { from: w("c7", 1), to: C.c8.start, r: { x: 1298, y: 249, w: 76, h: 26 }, kind: "pulse" },
          { from: w("c7", 1), to: C.c8.start, r: { x: 1012, y: 222, w: 394, h: 84 }, kind: "ring" },
        ]}
      />

      {/* 06 send to the client, keep the papers, all in one place */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={w("c8", 5) - 2}
        enter="push"
        exit="fold"
        minX={272}
        shots={[{ f: C.c8.start - 4, src: v2("send-dialog") }]}
        cams={[
          { f: C.c8.start - 4, cx: 720, cy: 450, vw: 640 },
          { f: w("c8", 1), cx: 760, cy: 500, vw: 600 },
        ]}
        marks={[
          { from: C.c8.start, to: w("c8", 5), r: { x: 460, y: 383, w: 520, h: 177 } },
          { from: w("c8", 1), to: w("c8", 5), r: { x: 908, y: 593, w: 72, h: 40 }, kind: "ring" },
          { from: w("c8", 3), to: w("c8", 5), r: { x: 724, y: 593, w: 108, h: 40 }, kind: "ring" },
        ]}
      />
      <ShotCard
        f={f}
        from={w("c8", 5) - 4}
        to={w("c8", 8) - 2}
        enter="swing"
        exit="back"
        z={2}
        minX={272}
        shots={[{ f: w("c8", 5) - 4, src: v2("doc-dialog") }]}
        cams={[{ f: w("c8", 5) - 4, cx: 720, cy: 450, vw: 640 }]}
        marks={[
          { from: w("c8", 5), to: w("c8", 8), r: { x: 476, y: 282, w: 489, h: 136 }, kind: "ring" },
          { from: w("c8", 6), to: w("c8", 8), r: { x: 476, y: 483, w: 489, h: 38 } },
        ]}
      />
      <ShotCard
        f={f}
        from={w("c8", 8) - 4}
        to={appTo}
        enter="zoomIn"
        exit="drop"
        z={3}
        minX={272}
        shots={[{ f: w("c8", 8) - 4, src: v2("list") }]}
        cams={[
          { f: w("c8", 8) - 4, cx: 860, cy: 480, vw: 1100 },
          { f: appTo, cx: 860, cy: 500, vw: 1060 },
        ]}
        marks={[{ from: w("c8", 8), to: appTo, r: { x: 316, y: 104, w: 378, h: 30 }, kind: "ring" }]}
      />

      {/* punch */}
      <Reminder f={f} at={C.punch.start} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={96} top={1000} pills={[1, 2]} />
    </LaunchFrame>
  );
};
