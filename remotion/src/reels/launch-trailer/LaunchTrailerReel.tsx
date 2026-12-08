import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { fonts, glass, useBrandFonts } from "../../brand";
import type { SfxCue } from "../../components/SfxTrack";
import type { NarrationSpec } from "../narration-timing";
import {
  Chapter,
  ClockFace,
  FPS,
  GlowRing,
  LaunchFrame,
  LawBook,
  LogoReveal,
  NAVY,
  PaperStack,
  Phrase,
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
  type Enter,
  type Exit,
  type Mark,
  type Shot,
  type CamKey,
} from "../launch/kit";
import narrationJson from "./narration.json";

// HelloWokil launch trailer: the old way in four quick beats (volumes, a whole evening, the diary,
// the missed deadline), the logo, then one real app moment per feature on each spoken line (the
// same demo-account captures as reels 1-8), the audience, and the punch line.
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchTrailerMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "c6", "punch"];

const Audience: React.FC<{ f: number; at: number[]; leave: number }> = ({ f, at, leave }) => {
  if (f < at[0] - 2 || f > leave + 6) return null;
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const items = ["अधिवक्ता", "ल फर्म", "कानूनका विद्यार्थी"];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, opacity: o }}>
      {items.map((t, i) => {
        const s = spring({ frame: f - at[i], fps: FPS, config: { damping: 12, stiffness: 170 } });
        return (
          <div
            key={t}
            style={{
              ...glass,
              borderRadius: 40,
              padding: "22px 48px 30px",
              backgroundColor: i === 2 ? RED : "rgba(255,255,255,.12)",
              border: i === 2 ? "none" : "1.5px solid rgba(255,255,255,.5)",
              color: "#fff",
              fontFamily: fonts.sans,
              fontWeight: 800,
              fontSize: 64,
              transform: `translateX(${(1 - s) * (i % 2 ? 160 : -160)}px) scale(${0.75 + 0.25 * Math.min(1, s)})`,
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

type Beat = {
  id: string;
  label: string;
  enter: Enter;
  exit: Exit;
  minX: number;
  shots: (w: (i: number) => number, from: number) => Shot[];
  cams: (w: (i: number) => number, from: number) => CamKey[];
  marks: (w: (i: number) => number, to: number) => Mark[];
  pills: number[];
  display?: string[];
};

const BEATS: Beat[] = [
  {
    id: "f1",
    label: "०१ · नजिर खोज",
    enter: "rise",
    exit: "whip",
    minX: 272,
    shots: (w, from) => [
      { f: from, src: cap("najir/008-type-7") },
      { f: w(2), src: cap("najir/001-list"), fade: 4 },
    ],
    cams: (w, from) => [
      { f: from, cx: 560, cy: 200, vw: 620 },
      { f: w(2), cx: 600, cy: 330, vw: 820 },
    ],
    marks: (w, to) => [
      { from: w(0), to: w(2), r: { x: 292, y: 128, w: 470, h: 50 }, kind: "ring" },
      { from: w(2) + 4, to, r: { x: 286, y: 259, w: 116, h: 24 } },
    ],
    pills: [1, 2],
  },
  {
    id: "f2",
    label: "०२ · नीति AI र कागजात",
    enter: "push",
    exit: "fold",
    minX: 340,
    shots: (w, from) => [
      { f: from, src: cap("niti/042-answer-final") },
      { f: w(5), src: cap("doc/016-summary-9"), fade: 4 },
    ],
    cams: (w, from) => [
      { f: from, cx: 890, cy: 300, vw: 820 },
      { f: w(3), cx: 760, cy: 400, vw: 680 },
      { f: w(5), cx: 890, cy: 400, vw: 820 },
    ],
    marks: (w, to) => [
      { from: w(2), to: w(5), r: { x: 740, y: 455, w: 137, h: 32 }, kind: "ring" },
      { from: w(6), to, r: { x: 530, y: 362, w: 732, h: 112 } },
    ],
    pills: [0, 1, 6],
    display: ["नीति", "AI सँग", "कानूनी", "प्रश्न", "सोध्नुहोस्,", "र", "कागज", "बुझ्नुहोस्,"],
  },
  {
    id: "f3",
    label: "०३ · मस्यौदा",
    enter: "swing",
    exit: "zoomThrough",
    minX: 620,
    shots: (_w, from) => [{ f: from, src: cap("draft/064-draft-44") }],
    cams: (w, from) => [
      { f: from, cx: 1030, cy: 560, vw: 820 },
      { f: w(1), cx: 1030, cy: 440, vw: 780 },
    ],
    marks: (w, to) => [{ from: w(1), to, r: { x: 836, y: 580, w: 534, h: 92 } }],
    pills: [0, 1],
  },
  {
    id: "f4",
    label: "०४ · मुद्दा र पेशी",
    enter: "rise",
    exit: "back",
    minX: 272,
    shots: (w, from) => [
      { f: from, src: cap("extras/001-today") },
      { f: w(2), src: cap("cases/002-calendar"), fade: 4 },
    ],
    cams: (w, from) => [
      { f: from, cx: 640, cy: 260, vw: 760 },
      { f: w(2), cx: 680, cy: 520, vw: 760 },
    ],
    marks: (w, to) => [
      { from: w(0), to: w(2), r: { x: 304, y: 205, w: 674, h: 110 } },
      { from: w(2) + 4, to, r: { x: 390, y: 386, w: 128, h: 36 }, kind: "ring" },
      { from: w(3), to, r: { x: 432, y: 320, w: 230, h: 36 } },
    ],
    pills: [0, 2, 3],
    display: ["पेशी", "र", "म्यादको", "चिन्ता", "HelloWokil", "लाई", "छोड्नुहोस्,"],
  },
  {
    id: "f5",
    label: "०५ · अनुसन्धान",
    enter: "zoomIn",
    exit: "whip",
    minX: 272,
    shots: (_w, from) => [{ f: from, src: cap("extras/006-research-open") }],
    cams: (w, from) => [
      { f: from, cx: 860, cy: 360, vw: 1080 },
      { f: w(1), cx: 1000, cy: 360, vw: 760 },
    ],
    marks: (w, to) => [{ from: w(2), to, r: { x: 740, y: 305, w: 614, h: 222 }, kind: "ring" }],
    pills: [1, 2, 3],
  },
  {
    id: "f6",
    label: "०६ · कानून",
    enter: "push",
    exit: "fold",
    minX: 80,
    shots: (_w, from) => [{ f: from, src: cap("laws/009-article-20") }],
    cams: (w, from) => [
      { f: from, cx: 600, cy: 300, vw: 900 },
      { f: w(2), cx: 420, cy: 330, vw: 680 },
    ],
    marks: (w, to) => [
      { from: w(0), to, r: { x: 382, y: 182, w: 290, h: 20 } },
      { from: w(2), to, r: { x: 92, y: 415, w: 265, h: 34 }, kind: "ring" },
    ],
    pills: [0, 2, 3],
  },
  {
    id: "f7",
    label: "०७ · कम्पनी दर्ता",
    enter: "rise",
    exit: "drop",
    minX: 272,
    shots: (w, from) => [
      { f: from, src: cap("company/011-type-10") },
      { f: w(5), src: cap("company/028-filling-16"), fade: 4 },
    ],
    cams: (w, from) => [
      { f: from, cx: 684, cy: 450, vw: 700 },
      { f: w(5), cx: 640, cy: 560, vw: 760 },
    ],
    marks: (w, to) => [
      { from: w(0), to: w(5), r: { x: 379, y: 385, w: 611, h: 134 }, kind: "ring" },
      { from: w(5) + 4, to, r: { x: 378, y: 637, w: 465, h: 22 } },
    ],
    pills: [3, 4],
  },
  {
    id: "f8",
    label: "०८ · उपकरण",
    enter: "swing",
    exit: "zoomThrough",
    minX: 272,
    shots: (w, from) => [
      { f: from, src: cap("tools/006-fee-result") },
      { f: w(3), src: cap("tools/009-deadlines"), fade: 4 },
    ],
    cams: (w, from) => [
      { f: from, cx: 1120, cy: 560, vw: 640 },
      { f: w(3), cx: 1125, cy: 500, vw: 560 },
    ],
    marks: (w, to) => [
      { from: w(1), to: w(3), r: { x: 913, y: 512, w: 430, h: 24 } },
      { from: w(1) + 4, to: w(3), r: { x: 913, y: 582, w: 430, h: 24 } },
      { from: w(3) + 4, to, r: { x: 912, y: 413, w: 420, h: 76 } },
    ],
    pills: [1, 3, 5, 6],
  },
];

export const LaunchTrailerReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);

  const sfx: SfxCue[] = [
    { at: C.c1.start + 2, sfx: "hit", volume: 0.3 },
    { at: w("c1", 2), sfx: "hit", volume: 0.25 },
    { at: w("c1", 3), sfx: "hit", volume: 0.25 },
    { at: C.c2.start, sfx: "swoosh", volume: 0.26 },
    ...Array.from({ length: 8 }).map((_, i) => ({ at: C.c2.start + 4 + i * 6, sfx: "tick" as const, volume: 0.12 })),
    { at: C.c3.start, sfx: "pop", volume: 0.22 },
    { at: w("c3", 4), sfx: "hit", volume: 0.35 },
    { at: C.c4.start, sfx: "swoosh", volume: 0.24 },
    { at: C.c5.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: w("c5", 5), sfx: "chime", volume: 0.38 },
    ...BEATS.map((b) => ({ at: C[b.id].start - 4, sfx: (BEATS.indexOf(b) % 2 ? "whoosh" : "swoosh") as "whoosh" | "swoosh", volume: 0.3 })),
    ...BEATS.map((b) => ({ at: w(b.id, 1), sfx: "pop" as const, volume: 0.18 })),
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.3 },
    { at: w("c6", 0), sfx: "pop", volume: 0.24 },
    { at: w("c6", 1), sfx: "pop", volume: 0.24 },
    { at: w("c6", 4), sfx: "pop", volume: 0.24 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.32 },
    { at: w("punch", 3), sfx: "chime", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way, four quick beats */}
      <LawBook f={f} at={C.c1.start} leave={C.c2.start + 2} title="ने.का.प. २०७८" x={330} y={1150} rot={-8} />
      <LawBook f={f} at={w("c1", 2)} leave={C.c2.start + 2} title="ने.का.प. २०७९" x={560} y={1110} color="#22396a" rot={3} />
      <LawBook f={f} at={w("c1", 3)} leave={C.c2.start + 2} title="ने.का.प. २०८०" x={780} y={1170} rot={9} />
      <ClockFace f={f} at={C.c2.start} leave={C.c3.start + 2} y={1120} size={420} />
      <LawBook f={f} at={C.c3.start} leave={C.c4.start + 2} title="डायरी २०८३" x={420} y={1150} color="#22396a" rot={-6} />
      <StampMark f={f} at={w("c3", 4)} leave={C.c4.start + 2} text="म्याद गुज्रियो!" x={600} y={1060} />
      <PaperStack f={f} at={C.c4.start} leave={C.c5.start + 2} y={1200} n={10} dim={0.3} />
      <GlowRing f={f} at={C.c5.start - 6} />
      <LogoReveal f={f} from={w("c5", 3)} to={C.f1.start - 2} y={760} width={640} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={96} top={360} pills={[0, 2, 3]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={100} top={360} pills={[1, 2]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={88} top={320} pills={[2, 4, 5, 6]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={92} top={360} pills={[1, 2]} tone="pain" />
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={80} top={1160} display={["अब", "यो", "सबैको", "एउटै", "जवाफ,", "HelloWokil", ""]} pills={[5]} />

      {/* one real app moment per feature */}
      {BEATS.map((b, i) => {
        const from = C[b.id].start - 4;
        const to = next(b.id) - 4;
        const wi = (k: number) => w(b.id, k);
        return (
          <React.Fragment key={b.id}>
            <Chapter f={f} from={from + 4} to={to} text={b.label} />
            <Phrase f={f} cue={C[b.id]} exitAt={next(b.id)} size={64} top={232} align="left" pills={b.pills} display={b.display} />
            <ShotCard
              f={f}
              from={from}
              to={to}
              enter={b.enter}
              exit={b.exit}
              z={1 + (i % 2)}
              minX={b.minX}
              shots={b.shots(wi, from)}
              cams={b.cams(wi, from)}
              marks={b.marks(wi, next(b.id))}
            />
          </React.Fragment>
        );
      })}

      {/* audience, punch */}
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={64} top={300} pills={[6, 7]} />
      <Audience f={f} at={[w("c6", 0), w("c6", 1), w("c6", 4)]} leave={next("c6")} />
      <ClockFace f={f} at={C.punch.start} leave={endAt} y={720} size={320} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={110} top={1020} pills={[3]} />
    </LaunchFrame>
  );
};
