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

// HelloWokil launch reel 4: मुद्दा र पेशी. Old way (a diary, a wall calendar, phone reminders, the
// court website every morning, a missed deadline) -> HelloWokil -> the real app (demo account,
// 8 Dec 2026): the आज page (this week, पेशी · तारेख · म्याद, the म्याद card with days left, "आज
// बेलुका … अदालतबाट जाँचियो"), the B.S. calendar with holidays, "Google / फोन पात्रो", and the
// मुद्दाहरू · सेवाग्राही · कागजात tabs. The demo account's own demo case is shown (owner's OK).
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchCasesMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "punch"];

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
  const appFrom = C.c5.start - 4;
  const appTo = C.punch.start - 2;
  const TODAY = cap("extras/001-today");
  const CAL = cap("cases/002-calendar");

  const sfx: SfxCue[] = [
    { at: C.c1.start, sfx: "swoosh", volume: 0.3 },
    { at: w("c1", 2), sfx: "pop", volume: 0.22 },
    { at: w("c1", 4), sfx: "pop", volume: 0.22 },
    { at: C.c2.start, sfx: "swoosh", volume: 0.28 },
    ...Array.from({ length: 8 }).map((_, i) => ({ at: C.c2.start + 6 + i * 6, sfx: "tick" as const, volume: 0.12 })),
    { at: w("c3", 7), sfx: "hit", volume: 0.5 },
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c4.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    { at: w("c5", 4), sfx: "pop", volume: 0.22 },
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c6", 4), sfx: "pop", volume: 0.24 },
    { at: w("c6", 9), sfx: "chime", volume: 0.22 },
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 1), sfx: "click", volume: 0.42 },
    { at: C.c9.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c9", 1), sfx: "swoosh", volume: 0.22 },
    { at: w("c9", 3), sfx: "swoosh", volume: 0.22 },
    { at: C.punch.start, sfx: "chime", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <LawBook f={f} at={C.c1.start} leave={C.c2.start + 4} title="डायरी २०८३" y={1150} x={360} color="#22396a" rot={-6} />
      <StickyNotes f={f} at={w("c1", 2)} leave={C.c2.start + 4} notes={["भित्तामा पात्रो", "⏰ रिमाइन्डर"]} y={1050} />
      <BrowserTabs f={f} at={C.c2.start} leave={C.c3.start + 4} y={820} />
      <ClockFace f={f} at={C.c3.start} leave={C.c4.start} y={1000} size={400} />
      <StampMark f={f} at={w("c3", 7)} leave={C.c4.start} text="✕ म्याद नाघ्यो" y={1260} size={84} />
      <GlowRing f={f} at={C.c4.start - 6} />
      <LogoReveal f={f} from={C.c4.start - 2} to={C.c5.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={82} top={300} pills={[1, 3, 5]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={78} top={300} pills={[5, 6]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={76} top={300} pills={[6, 7]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={80} top={1130} display={["HelloWokil", "", "खोल्नासाथ"]} pills={[0]} />
      {/* app */}
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={60} top={232} align="left" pills={[0, 1, 6, 7, 9]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={58} top={232} align="left" pills={[3, 4, 5, 9]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={58} top={232} align="left" display={["वि.सं.", "", "पात्रोमा", "पेशी,", "तारेख", "र", "म्याद", "छुट्टाछुट्टै", "देखिन्छन्,", "अदालत", "बिदा", "चिनेरै।"]} pills={[0, 1, 9, 10]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={62} top={232} align="left" pills={[2, 3]} />
      <Phrase f={f} cue={C.c9} exitAt={next("c9")} size={64} top={232} align="left" pills={[0, 1, 3]} />
      <Chapter f={f} from={appFrom} to={C.c6.start - 4} text="०१ · आजको काम एकै पानामा" />
      <Chapter f={f} from={C.c6.start} to={C.c7.start - 4} text="०२ · म्याद सम्झाउँछ" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०३ · वि.सं. पेशी पात्रो" />
      <Chapter f={f} from={C.c8.start} to={C.c9.start - 4} text="०४ · फोनको पात्रोमा" />
      <Chapter f={f} from={C.c9.start} to={appTo} text="०५ · सबै एउटै ठाउँमा" />

      {/* 01 the आज page */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c6.start - 4}
        enter="rise"
        exit="whip"
        minX={272}
        shots={[{ f: appFrom, src: TODAY }]}
        cams={[
          { f: appFrom, cx: 860, cy: 320, vw: 1160 },
          { f: appFrom + 20, cx: 640, cy: 260, vw: 760 },
          { f: C.c6.start, cx: 650, cy: 280, vw: 740 },
        ]}
        marks={[
          { from: w("c5", 4), to: C.c6.start, r: { x: 304, y: 205, w: 674, h: 110 } },
          { from: w("c5", 7), to: C.c6.start, r: { x: 302, y: 324, w: 162, h: 20 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c5", 7)} to={C.c6.start - 4} src={TODAY} r={{ x: 300, y: 200, w: 680, h: 150 }} y={1290} width={980} ring={{ x: 302, y: 324, w: 162, h: 20 }} label="यो हप्ता · पेशी · तारेख · म्याद" />

      {/* 02 the deadline card and the court check */}
      <ShotCard
        f={f}
        from={C.c6.start - 4}
        to={C.c7.start - 4}
        enter="swing"
        exit="zoomThrough"
        minX={272}
        shots={[{ f: C.c6.start - 4, src: TODAY }]}
        cams={[
          { f: C.c6.start - 4, cx: 1100, cy: 300, vw: 760 },
          { f: w("c6", 7), cx: 1150, cy: 340, vw: 600 },
        ]}
        marks={[
          { from: w("c6", 0), to: C.c7.start, r: { x: 1006, y: 168, w: 402, h: 130 }, kind: "ring" },
          { from: w("c6", 3), to: C.c7.start, r: { x: 1296, y: 251, w: 74, h: 22 } },
          { from: w("c6", 9), to: C.c7.start, r: { x: 1020, y: 420, w: 230, h: 20 } },
        ]}
      />
      <PopOut f={f} from={w("c6", 3)} to={w("c6", 9) - 2} src={TODAY} r={{ x: 1006, y: 168, w: 402, h: 130 }} y={1270} width={900} ring={{ x: 1296, y: 251, w: 74, h: 22 }} label="म्याद · दिन बाँकी" />
      <PopOut f={f} from={w("c6", 9)} to={C.c7.start - 4} src={TODAY} r={{ x: 1008, y: 412, w: 400, h: 36 }} y={1330} width={900} label="अदालतबाट जाँचियो" />

      {/* 03 the B.S. calendar */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="zoomIn"
        exit="back"
        minX={272}
        shots={[{ f: C.c7.start - 4, src: CAL }]}
        cams={[
          { f: C.c7.start - 4, cx: 860, cy: 520, vw: 1100 },
          { f: w("c7", 3), cx: 680, cy: 520, vw: 760 },
          { f: w("c7", 9), cx: 700, cy: 560, vw: 760 },
        ]}
        marks={[
          { from: C.c7.start + 6, to: C.c8.start, r: { x: 390, y: 386, w: 128, h: 36 }, kind: "ring" },
          { from: w("c7", 3), to: C.c8.start, r: { x: 432, y: 320, w: 230, h: 36 } },
          { from: w("c7", 9), to: C.c8.start, r: { x: 336, y: 505, w: 44, h: 22 }, kind: "ring" },
          { from: w("c7", 10), to: C.c8.start, r: { x: 926, y: 444, w: 96, h: 444 } },
        ]}
      />
      <PopOut f={f} from={w("c7", 9)} to={C.c8.start - 4} src={CAL} r={{ x: 332, y: 440, w: 692, h: 100 }} y={1320} width={980} label="बिदा चिनेको पात्रो" />

      {/* 04 connect the phone calendar */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={C.c9.start - 4}
        enter="push"
        exit="zoomThrough"
        z={2}
        minX={272}
        shots={[
          { f: C.c8.start - 4, src: CAL },
          { f: w("c8", 4), src: cap("cases/006-sync-open"), fade: 6 },
        ]}
        cams={[
          { f: C.c8.start - 4, cx: 1120, cy: 300, vw: 760 },
          { f: w("c8", 4), cx: 720, cy: 440, vw: 760 },
        ]}
        marks={[
          { from: w("c8", 1), to: w("c8", 4), r: { x: 1228, y: 262, w: 152, h: 38 }, kind: "ring" },
          { from: w("c8", 4) + 4, to: C.c9.start, r: { x: 477, y: 435, w: 133, h: 40 }, kind: "ring" },
        ]}
        cursor={[
          { f: C.c8.start, x: 1000, y: 420 },
          { f: w("c8", 1) - 2, x: 1300, y: 282 },
          { f: w("c8", 4) + 6, x: 1300, y: 282 },
          { f: C.c9.start - 6, x: 545, y: 455 },
        ]}
        clicks={[w("c8", 2), C.c9.start - 8]}
      />
      <PopOut f={f} from={w("c8", 4) + 6} to={C.c9.start - 4} src={cap("cases/006-sync-open")} r={{ x: 460, y: 325, w: 520, h: 165 }} y={1300} width={940} label="Google / फोन पात्रो" />

      {/* 05 cases, clients, documents: a deck */}
      <ShotCard
        f={f}
        from={C.c9.start - 4}
        to={appTo}
        enter="swing"
        exit="fold"
        foldDelay={6}
        minX={272}
        pushed={[w("c9", 1) + 2, w("c9", 3) + 2]}
        shots={[{ f: C.c9.start - 4, src: cap("cases/007-cases") }]}
        cams={[{ f: C.c9.start - 4, cx: 800, cy: 360, vw: 1000 }]}
        marks={[{ from: C.c9.start, to: appTo, r: { x: 378, y: 104, w: 50, h: 28 }, kind: "ring" }]}
      />
      <ShotCard
        f={f}
        from={w("c9", 1) + 2}
        to={appTo}
        enter="slideRight"
        exit="fold"
        foldDelay={3}
        z={2}
        minX={272}
        pushed={[w("c9", 3) + 2]}
        box={{ x: 70, y: 640, w: 940, h: 800 }}
        shots={[{ f: w("c9", 1), src: cap("cases/011-clients") }]}
        cams={[{ f: w("c9", 1), cx: 800, cy: 360, vw: 1000 }]}
        marks={[{ from: w("c9", 1) + 4, to: appTo, r: { x: 452, y: 104, w: 56, h: 28 }, kind: "ring" }]}
      />
      <ShotCard
        f={f}
        from={w("c9", 3) + 2}
        to={appTo}
        enter="slideRight"
        exit="fold"
        z={3}
        minX={272}
        box={{ x: 100, y: 720, w: 880, h: 760 }}
        shots={[{ f: w("c9", 3), src: cap("cases/012-documents") }]}
        cams={[{ f: w("c9", 3), cx: 800, cy: 360, vw: 1000 }]}
        marks={[{ from: w("c9", 3) + 4, to: appTo, r: { x: 535, y: 104, w: 58, h: 28 }, kind: "ring" }]}
      />

      {/* punch */}
      <Reminder f={f} at={C.punch.start} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={96} top={1000} pills={[3, 4]} />
    </LaunchFrame>
  );
};
