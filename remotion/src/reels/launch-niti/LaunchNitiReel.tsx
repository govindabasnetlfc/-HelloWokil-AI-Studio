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
  LogoReveal,
  NAVY,
  PaperStack,
  Phrase,
  PopOut,
  RED,
  ShotCard,
  StickyNotes,
  W,
  cap,
  endAtOf,
  launchMetadata,
  ramp,
  wordAt,
  type Cues,
  type LaunchProps,
} from "../launch/kit";
import narrationJson from "./narration.json";

// HelloWokil launch reel 3: नीति AI र कागजात. Old way (a thick judgment, the client's questions, a
// night of highlighting) -> HelloWokil -> the real app (demo account, 8 Dec 2026): a public NKP
// judgment (hellowokil.com/precedents/11355) attached as a PDF, "सारांश", the summary that quotes the
// judgment with [१][२] sources, a question typed in Nepali (ने / EN, mic), the सारांश · तुलना · अनुवाद
// chips and a real comparison of two judgments, the answer's sources and "नोट्समा राख्नुहोस्".
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchNitiMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "punch"];

// A page being highlighted line by line (illustration).
const HighlightPage: React.FC<{ f: number; at: number; leave: number }> = ({ f, at, leave }) => {
  if (f < at - 2 || f > leave + 10) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const o = 1 - ramp(f, leave - 4, leave + 8);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - 270,
        top: 720,
        width: 540,
        height: 700,
        borderRadius: 10,
        backgroundColor: "#f6f2e8",
        boxShadow: "0 40px 90px -20px rgba(0,0,0,.8)",
        padding: "50px 44px",
        boxSizing: "border-box",
        transform: `translateY(${(1 - s) * 600}px) rotate(-2deg)`,
        opacity: Math.min(1, s * 1.4) * o,
      }}
    >
      {Array.from({ length: 16 }).map((_, i) => {
        const hl = [2, 3, 7, 8, 12].includes(i);
        const p = hl ? ramp(f, at + 10 + i * 3, at + 22 + i * 3) : 0;
        const wpct = 58 + ((i * 29) % 38);
        return (
          <div key={i} style={{ position: "relative", height: 12, width: `${wpct}%`, marginTop: i ? 22 : 0 }}>
            <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(60,46,30,.22)", borderRadius: 6 }} />
            <div style={{ position: "absolute", left: -6, top: -8, height: 28, width: `${p * 104}%`, backgroundColor: "rgba(255,226,92,.75)", borderRadius: 4 }} />
          </div>
        );
      })}
    </div>
  );
};

// "पढ्ने समय ↓ · बुझ्ने समय ↑": two bars (illustration of the punch line).
const TimeBars: React.FC<{ f: number; a: number; b: number; leave: number }> = ({ f, a, b, leave }) => {
  if (f < a - 2 || f > leave + 6) return null;
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const read = 1 - 0.75 * ramp(f, a + 2, a + 22);
  const grasp = 0.25 + 0.75 * ramp(f, b + 2, b + 22);
  const row = (label: string, v: number, red: boolean, at: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: ramp(f, at - 2, at + 8) }}>
      <div style={{ width: 230, textAlign: "right", fontFamily: fonts.sans, fontWeight: 700, fontSize: 40, color: "#fff" }}>{label}</div>
      <div style={{ width: 600, height: 54, borderRadius: 27, ...glass, backgroundColor: "rgba(255,255,255,.08)", overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 27, backgroundColor: red ? RED : "#fff", boxShadow: red ? "0 0 30px rgba(227,16,30,.6)" : "0 0 30px rgba(255,255,255,.5)" }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, opacity: o }}>
      {row("पढ्ने समय", read, true, a)}
      {row("बुझ्ने समय", grasp, false, b)}
    </div>
  );
};

export const LaunchNitiReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);
  const appFrom = C.c5.start - 4;
  const appTo = C.punch.start - 2;
  const typeShots = Array.from({ length: 10 }).map((_, i) => ({
    f: i === 0 ? C.c7.start - 4 : C.c7.start + Math.round((i * (w("c7", 5) - C.c7.start)) / 10),
    src: cap(`niti/${String(2 + i).padStart(3, "0")}-type-${i + 1}`),
  }));
  typeShots.push({ f: w("c7", 5), src: cap("niti/012-send-before") });

  const sfx: SfxCue[] = [
    { at: C.c1.start + 6, sfx: "hit", volume: 0.4 },
    { at: C.c2.start, sfx: "pop", volume: 0.25 },
    { at: C.c3.start, sfx: "swoosh", volume: 0.28 },
    ...Array.from({ length: 5 }).map((_, i) => ({ at: C.c3.start + 10 + [2, 3, 7, 8, 12][i] * 3, sfx: "scribble" as const, volume: 0.12 })),
    { at: C.c4.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c4.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    { at: w("c5", 5), sfx: "click", volume: 0.4 },
    { at: w("c5", 7), sfx: "click", volume: 0.4 },
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c6", 0) + 8, sfx: "chime", volume: 0.24 },
    { at: C.c7.start - 4, sfx: "swoosh", volume: 0.26 },
    ...typeShots.slice(1, 10).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.15 })),
    { at: w("c7", 8), sfx: "pop", volume: 0.22 },
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 4), sfx: "pop", volume: 0.26 },
    { at: w("c8", 8), sfx: "pop", volume: 0.26 },
    { at: C.c9.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c9", 4), sfx: "pop", volume: 0.22 },
    { at: C.c10.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c10", 6), sfx: "click", volume: 0.42 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
    { at: w("punch", 3), sfx: "pop", volume: 0.26 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <PaperStack f={f} at={C.c1.start} leave={C.c4.start - 2} y={1240} n={12} dim={ramp(f, C.c3.start, C.c3.start + 12)} />
      <StickyNotes f={f} at={C.c2.start} leave={C.c3.start + 4} notes={["पक्षमा?", "विपक्षमा?", "के ठहर भयो?"]} y={1000} />
      <HighlightPage f={f} at={C.c3.start} leave={C.c4.start} />
      <ClockFace f={f} at={w("c3", 2)} leave={C.c4.start} x={880} y={760} size={240} />
      <GlowRing f={f} at={C.c4.start - 6} />
      <LogoReveal f={f} from={C.c4.start - 2} to={C.c5.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={78} top={300} pills={[2, 3]} />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={86} top={300} pills={[5, 6]} tone="pain" />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={74} top={300} pills={[2]} tone="pain" />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={76} top={1130} display={["अब", "HelloWokil को", "", "नीति", "AI मा"]} pills={[1]} />
      {/* app */}
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={60} top={232} align="left" display={["त्यो", "PDF,", "Word", "वा", "फोटो", "जोडिदिनुहोस्", "र", "सारांश", "थिच्नुहोस्।"]} pills={[1, 2, 7]} />
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={58} top={232} align="left" pills={[0, 5, 8]} />
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={60} top={232} align="left" display={["त्यसपछि", "जे", "मन", "लाग्छ", "सोध्नुहोस्,", "नेपालीमा,", "English मा,", "वा", "बोलेरै।"]} pills={[5, 6, 8]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={60} top={232} align="left" pills={[4, 8]} />
      <Phrase f={f} cue={C.c9} exitAt={next("c9")} size={60} top={232} align="left" pills={[2, 3, 4]} />
      <Phrase f={f} cue={C.c10} exitAt={next("c10")} size={62} top={232} align="left" pills={[6]} />
      <Chapter f={f} from={appFrom} to={C.c6.start - 4} text="०१ · कागज जोड्नुहोस्" />
      <Chapter f={f} from={C.c6.start} to={C.c7.start - 4} text="०२ · एकैछिनमा सारांश" />
      <Chapter f={f} from={C.c7.start} to={C.c8.start - 4} text="०३ · जे पनि सोध्नुहोस्" />
      <Chapter f={f} from={C.c8.start} to={C.c9.start - 4} text="०४ · तुलना र अनुवाद" />
      <Chapter f={f} from={C.c9.start} to={C.c10.start - 4} text="०५ · हरेक कुराको स्रोत" />
      <Chapter f={f} from={C.c10.start} to={appTo} text="०६ · नोट्समा राख्नुहोस्" />

      {/* 01 attach a PDF, press सारांश */}
      <ShotCard
        f={f}
        from={appFrom}
        to={C.c6.start - 4}
        enter="rise"
        exit="zoomThrough"
        minX={340}
        shots={[
          { f: appFrom, src: cap("doc/001-home") },
          { f: w("c5", 5) + 3, src: cap("doc/003-attached") },
          { f: w("c5", 7) + 3, src: cap("doc/006-chip-filled") },
        ]}
        cams={[
          { f: appFrom, cx: 890, cy: 450, vw: 1000 },
          { f: appFrom + 18, cx: 890, cy: 440, vw: 820 },
          { f: C.c6.start, cx: 890, cy: 440, vw: 780 },
        ]}
        marks={[
          { from: w("c5", 5) + 4, to: C.c6.start, r: { x: 545, y: 360, w: 212, h: 62 }, kind: "ring" },
          { from: w("c5", 7) + 4, to: C.c6.start, r: { x: 543, y: 430, w: 150, h: 40 }, kind: "ring" },
        ]}
        cursor={[
          { f: appFrom + 10, x: 900, y: 620 },
          { f: w("c5", 5) - 2, x: 612, y: 438 },
          { f: w("c5", 7) - 2, x: 857, y: 750 },
        ]}
        clicks={[w("c5", 5), w("c5", 7)]}
      />
      <PopOut f={f} from={w("c5", 7) + 6} to={C.c6.start - 4} src={cap("doc/006-chip-filled")} r={{ x: 538, y: 352, w: 572, h: 148 }} y={1300} width={940} label="PDF · सारांश" />

      {/* 02 the summary */}
      <ShotCard
        f={f}
        from={C.c6.start - 4}
        to={C.c7.start - 4}
        enter="zoomIn"
        exit="whip"
        minX={340}
        shots={[
          { f: C.c6.start - 4, src: cap("doc/012-summary-5") },
          { f: w("c6", 0) + 6, src: cap("doc/016-summary-9"), fade: 8 },
          { f: w("c6", 10), src: cap("doc/020-summary-13"), fade: 8 },
        ]}
        cams={[
          { f: C.c6.start - 4, cx: 890, cy: 300, vw: 900 },
          { f: w("c6", 1), cx: 890, cy: 390, vw: 820 },
          { f: C.c7.start, cx: 890, cy: 420, vw: 820 },
        ]}
        marks={[
          { from: w("c6", 0) + 8, to: w("c6", 10), r: { x: 508, y: 322, w: 50, h: 24 }, kind: "ring" },
          { from: w("c6", 3), to: w("c6", 10), r: { x: 530, y: 362, w: 732, h: 112 } },
        ]}
      />
      <PopOut f={f} from={w("c6", 3) + 2} to={w("c6", 10)} src={cap("doc/016-summary-9")} r={{ x: 508, y: 318, w: 760, h: 160 }} y={1290} width={980} label="सारांश" />

      {/* 03 ask anything: Nepali, English or by voice */}
      <ShotCard
        f={f}
        from={C.c7.start - 4}
        to={C.c8.start - 4}
        enter="swing"
        exit="zoomThrough"
        minX={340}
        shots={typeShots}
        cams={[
          { f: C.c7.start - 4, cx: 890, cy: 420, vw: 900 },
          { f: C.c7.start + 14, cx: 890, cy: 400, vw: 780 },
          { f: w("c7", 7), cx: 1000, cy: 420, vw: 640 },
        ]}
        marks={[
          { from: w("c7", 5), to: C.c8.start, r: { x: 812, y: 425, w: 30, h: 28 }, kind: "ring" },
          { from: w("c7", 6), to: C.c8.start, r: { x: 843, y: 425, w: 34, h: 28 }, kind: "ring" },
          { from: w("c7", 8), to: C.c8.start, r: { x: 1160, y: 425, w: 28, h: 30 }, kind: "pulse" },
        ]}
      />
      <PopOut f={f} from={w("c7", 5)} to={C.c8.start - 4} src={cap("niti/012-send-before")} r={{ x: 527, y: 345, w: 727, h: 125 }} y={1290} width={980} ring={{ x: 808, y: 422, w: 74, h: 34 }} label="नेपाली · EN · बोलेर" />

      {/* 04 compare and translate */}
      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={C.c9.start - 4}
        enter="rise"
        exit="back"
        minX={340}
        shots={[{ f: C.c8.start - 4, src: cap("doc/024-summary-17") }]}
        cams={[
          { f: C.c8.start - 4, cx: 890, cy: 640, vw: 860 },
          { f: w("c8", 4), cx: 760, cy: 740, vw: 680 },
        ]}
        marks={[
          { from: w("c8", 4), to: C.c9.start, r: { x: 638, y: 826, w: 54, h: 30 }, kind: "ring" },
          { from: w("c8", 8), to: C.c9.start, r: { x: 696, y: 826, w: 64, h: 30 }, kind: "ring" },
        ]}
      />
      <ShotCard
        f={f}
        from={w("c8", 4) + 4}
        to={C.c9.start - 4}
        enter="slideRight"
        exit="fold"
        z={2}
        minX={340}
        box={{ x: 100, y: 700, w: 880, h: 600 }}
        shots={[{ f: w("c8", 4), src: cap("najir2/030-compare-16") }]}
        cams={[
          { f: w("c8", 4), cx: 890, cy: 300, vw: 820 },
          { f: C.c9.start, cx: 890, cy: 320, vw: 780 },
        ]}
      />
      <PopOut f={f} from={w("c8", 6)} to={C.c9.start - 4} src={cap("doc/024-summary-17")} r={{ x: 506, y: 820, w: 260, h: 42 }} y={1380} width={760} ring={{ x: 636, y: 824, w: 126, h: 34 }} label="तुलना · अनुवाद" />

      {/* 05 every point quotes the judgment, with its source */}
      <ShotCard
        f={f}
        from={C.c9.start - 4}
        to={C.c10.start - 4}
        enter="zoomIn"
        exit="whip"
        minX={340}
        shots={[{ f: C.c9.start - 4, src: cap("doc/024-summary-17") }]}
        cams={[
          { f: C.c9.start - 4, cx: 890, cy: 200, vw: 820 },
          { f: w("c9", 6), cx: 890, cy: 330, vw: 800 },
        ]}
        marks={[
          { from: w("c9", 2), to: C.c10.start, r: { x: 530, y: 56, w: 740, h: 84 } },
          { from: w("c9", 4), to: C.c10.start, r: { x: 1120, y: 116, w: 24, h: 22 }, kind: "ring" },
          { from: w("c9", 7), to: C.c10.start, r: { x: 510, y: 340, w: 762, h: 112 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c9", 6)} to={C.c10.start - 4} src={cap("doc/024-summary-17")} r={{ x: 506, y: 298, w: 768, h: 156 }} y={1290} width={980} label="उत्तरका स्रोत" />

      {/* 06 save to notes */}
      <ShotCard
        f={f}
        from={C.c10.start - 4}
        to={appTo}
        enter="push"
        exit="drop"
        z={2}
        minX={340}
        shots={[{ f: C.c10.start - 4, src: cap("niti/042-answer-final") }]}
        cams={[
          { f: C.c10.start - 4, cx: 890, cy: 300, vw: 820 },
          { f: w("c10", 5), cx: 760, cy: 400, vw: 680 },
        ]}
        marks={[{ from: w("c10", 6), to: appTo, r: { x: 740, y: 455, w: 137, h: 32 }, kind: "ring" }]}
        cursor={[
          { f: C.c10.start + 4, x: 1000, y: 620 },
          { f: w("c10", 6) - 2, x: 808, y: 472 },
        ]}
        clicks={[w("c10", 6)]}
      />
      <PopOut f={f} from={w("c10", 6)} to={appTo} src={cap("niti/042-answer-final")} r={{ x: 506, y: 448, w: 624, h: 46 }} y={1330} width={980} ring={{ x: 740, y: 455, w: 137, h: 32 }} />

      {/* punch */}
      <TimeBars f={f} a={w("punch", 0)} b={w("punch", 3)} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={88} top={1000} pills={[2, 5]} />
    </LaunchFrame>
  );
};
