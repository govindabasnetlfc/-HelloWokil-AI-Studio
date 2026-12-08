import React from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { fonts, glass, useBrandFonts } from "../../brand";
import type { SfxCue } from "../../components/SfxTrack";
import type { NarrationSpec } from "../narration-timing";
import {
  Chapter,
  ClockFace,
  CountCard,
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

// HelloWokil launch reel 2: मस्यौदा. 1080x1920, 30 fps, under 60 s with the shared ending.
// Old way (an evening lost to one plaint: old files, names and dates, the law book, the clock) ->
// HelloWokil -> the real app (demo account, 8 Dec 2026): the case typed in Niti AI's draft
// copilot, the "कागजात थप्नुहोस्" card (तमसुक: फोटो वा PDF), Niti AI choosing laws and judgments
// ("८ स्रोत छानियो"), the draft being written (time-lapse of the real run), the 180 templates,
// the finished फिरादपत्र with its editor and the डाउनलोड button -> punch line -> BrandEnding.
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchDraftMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11", "c12", "punch"];

// A blank plaint page, the job of the evening.
const DocCard: React.FC<{ f: number; at: number; leave: number }> = ({ f, at, leave }) => {
  if (f < at - 2 || f > leave + 10) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const o = 1 - ramp(f, leave - 4, leave + 8);
  const dim = ramp(f, at + 40, at + 60);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - 250,
        top: 760,
        width: 500,
        height: 660,
        borderRadius: 10,
        backgroundColor: "#f6f2e8",
        boxShadow: "0 40px 90px -20px rgba(0,0,0,.8)",
        padding: "56px 48px",
        boxSizing: "border-box",
        transform: `translateY(${(1 - s) * 700}px) rotate(${(1 - Math.min(1, s)) * 8 - 2}deg) scale(${1 - dim * 0.12})`,
        opacity: Math.min(1, s * 1.4) * o,
        filter: `brightness(${1 - dim * 0.35})`,
      }}
    >
      <div style={{ textAlign: "center", fontFamily: fonts.serif, fontWeight: 700, fontSize: 30, color: "#3a2a1a" }}>श्री ........ जिल्ला अदालतमा चढाएको</div>
      <div style={{ textAlign: "center", fontFamily: fonts.serif, fontWeight: 800, fontSize: 56, color: "#2a1a10", margin: "26px 0 30px", borderBottom: "3px solid rgba(42,26,16,.5)", paddingBottom: 14 }}>फिरादपत्र</div>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} style={{ height: 10, width: `${55 + ((i * 23) % 40)}%`, backgroundColor: "rgba(60,46,30,.2)", borderRadius: 5, marginTop: i ? 20 : 0 }} />
      ))}
    </div>
  );
};

// "AI ले सुरु · तपाईंको निर्णय": an illustration of the line, not app UI.
const DecisionFlow: React.FC<{ f: number; a: number; b: number; leave: number }> = ({ f, a, b, leave }) => {
  if (f < a - 2 || f > leave + 6) return null;
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const sa = spring({ frame: f - a, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const sb = spring({ frame: f - b, fps: FPS, config: { damping: 12, stiffness: 160 } });
  const chip = (s: number, red: boolean): React.CSSProperties => ({
    ...glass,
    borderRadius: 40,
    padding: "22px 34px 28px",
    fontFamily: fonts.sans,
    fontWeight: 800,
    fontSize: 46,
    color: "#fff",
    backgroundColor: red ? RED : "rgba(255,255,255,.12)",
    border: red ? "none" : "1.5px solid rgba(255,255,255,.5)",
    boxShadow: red ? "0 24px 60px -16px rgba(227,16,30,.8)" : "0 24px 60px -20px rgba(0,0,0,.6)",
    transform: `scale(${0.6 + 0.4 * Math.min(1, s)})`,
    opacity: Math.min(1, s * 1.5),
  });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, opacity: o }}>
      <div style={chip(sa, false)}>AI · सुरु</div>
      <div style={{ fontSize: 60, color: "#fff", opacity: Math.min(1, sb * 1.5) }}>→</div>
      <div style={chip(sb, true)}>✓ तपाईंको निर्णय</div>
    </div>
  );
};

export const LaunchDraftReel: React.FC<LaunchProps> = ({ timing, ending, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.punch?.words || !ending.cues?.name) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const endAt = endAtOf(C, "punch");
  const next = (id: string) => (ORDER.indexOf(id) < ORDER.length - 1 ? C[ORDER[ORDER.indexOf(id) + 1]].start : endAt);
  const w = (id: string, i: number) => wordAt(C, id, i);

  const appFrom = C.c7.start - 4;
  const appTo = C.punch.start - 2;
  const typeShots = Array.from({ length: 10 }).map((_, i) => ({ f: i === 0 ? appFrom : w("c7", i), src: cap(`draft/${String(10 + i).padStart(3, "0")}-type-${i + 1}`) }));
  typeShots.push({ f: w("c7", 10), src: cap("draft/020-send-before") });
  const lapseFrames = [32, 36, 40, 44, 48, 52, 56, 60, 64];
  const lapseLen = C.c11.start - C.c10.start;
  const lapse = lapseFrames.map((n, i) => ({ f: C.c10.start - 4 + Math.round((i * lapseLen) / lapseFrames.length), src: cap(`draft/${String(n).padStart(3, "0")}-draft-${n - 20}`) }));

  const sfx: SfxCue[] = [
    { at: C.c1.start + 4, sfx: "tick", volume: 0.2 },
    { at: C.c2.start, sfx: "swoosh", volume: 0.32 },
    { at: C.c3.start, sfx: "hit", volume: 0.25 },
    { at: w("c3", 7), sfx: "pop", volume: 0.25 },
    { at: C.c4.start, sfx: "swoosh", volume: 0.3 },
    ...Array.from({ length: 6 }).map((_, i) => ({ at: C.c5.start + i * 7, sfx: "tick" as const, volume: 0.14 })),
    { at: C.c6.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c6.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    ...typeShots.slice(1).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.16 })),
    { at: C.c8.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c8", 1), sfx: "pop", volume: 0.25 },
    { at: C.c9.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c9", 6), sfx: "pop", volume: 0.25 },
    { at: C.c10.start - 4, sfx: "swoosh", volume: 0.26 },
    ...lapse.slice(1).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.12 })),
    { at: C.c11.start - 4, sfx: "whoosh", volume: 0.26 },
    { at: w("c11", 6) + 30, sfx: "chime", volume: 0.2 },
    { at: C.c12.start - 4, sfx: "swoosh", volume: 0.26 },
    { at: w("c12", 3), sfx: "click", volume: 0.4 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
    { at: w("punch", 3), sfx: "pop", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <ClockFace f={f} at={C.c1.start} leave={C.c2.start + 4} y={1100} size={420} />
      <DocCard f={f} at={C.c2.start} leave={C.c5.start} />
      <PaperStack f={f} at={C.c3.start} leave={C.c6.start - 2} y={1260} dim={ramp(f, C.c4.start, C.c4.start + 12)} />
      <StickyNotes f={f} at={w("c3", 7)} leave={C.c4.start + 6} notes={["नाम?", "मिति?", "बिगो?", "ठेगाना?"]} y={1050} />
      <LawBook f={f} at={C.c4.start} leave={C.c5.start + 6} title="ऐन संग्रह" y={1060} />
      <ClockFace f={f} at={C.c5.start} leave={C.c6.start} y={1000} size={420} />
      <GlowRing f={f} at={C.c6.start - 6} />
      <LogoReveal f={f} from={C.c6.start - 2} to={C.c7.start - 2} y={760} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={104} top={400} pills={[0]} tone="pain" />
      {["c2", "c3", "c4", "c5"].map((id) => (
        <Phrase
          key={id}
          f={f}
          cue={C[id]}
          exitAt={next(id)}
          size={78}
          top={300}
          pills={{ c2: [2], c3: [4, 5], c4: [1], c5: [3, 4] }[id]}
          tone={id === "c5" ? "pain" : "main"}
        />
      ))}
      <Phrase f={f} cue={C.c6} exitAt={next("c6")} size={72} top={1130} display={["अब", "यही", "काम", "HelloWokil मा", "", "गरेर", "हेर्नुहोस्।"]} pills={[3]} />
      {/* app */}
      <Phrase f={f} cue={C.c7} exitAt={next("c7")} size={58} top={232} align="left" pills={[2, 3]} />
      <Phrase f={f} cue={C.c8} exitAt={next("c8")} size={60} top={232} align="left" pills={[1, 2]} />
      <Phrase f={f} cue={C.c9} exitAt={next("c9")} size={58} top={232} align="left" display={["नीति", "AI ले", "तथ्य", "आफैँ", "छुट्याउँछ,", "मिल्दो", "नजिर", "र", "लागू", "हुने", "कानून", "खोज्छ,"]} pills={[2, 6, 10]} />
      <Phrase f={f} cue={C.c10} exitAt={next("c10")} size={60} top={232} align="left" pills={[3, 4]} />
      <Phrase f={f} cue={C.c11} exitAt={next("c11")} size={60} top={232} align="left" display={["फाराम", "आफैँ", "भर्न", "मन", "छ", "भने", "१८०", "", "वटा", "तयार", "ढाँचा", "पनि", "छन्।"]} pills={[6, 7, 8]} />
      <Phrase f={f} cue={C.c12} exitAt={next("c12")} size={62} top={232} align="left" display={["जाँच्नुहोस्,", "सच्याउनुहोस्,", "अनि", "Word मा", "निकाल्नुहोस्।"]} pills={[0, 1, 3]} />
      <Chapter f={f} from={appFrom} to={C.c8.start - 4} text="०१ · आफ्नै शब्दमा लेख्नुहोस्" />
      <Chapter f={f} from={C.c8.start} to={C.c9.start - 4} text="०२ · वा कागज राख्नुहोस्" />
      <Chapter f={f} from={C.c9.start} to={C.c10.start - 4} text="०३ · नीति AI ले कानून र नजिर खोज्छ" />
      <Chapter f={f} from={C.c10.start} to={C.c11.start - 4} text="०४ · मस्यौदा लेखिँदै" />
      <Chapter f={f} from={C.c11.start} to={C.c12.start - 4} text="०५ · तयार ढाँचा" />
      <Chapter f={f} from={C.c12.start} to={appTo} text="०६ · जाँचेर Word मा" />

      <ShotCard
        f={f}
        from={appFrom}
        to={C.c8.start - 4}
        enter="rise"
        exit="whip"
        minX={80}
        shots={typeShots}
        cams={[
          { f: appFrom, cx: 760, cy: 450, vw: 1150 },
          { f: appFrom + 20, cx: 760, cy: 640, vw: 840 },
          { f: C.c8.start, cx: 760, cy: 690, vw: 820 },
        ]}
        marks={[{ from: w("c7", 5), to: C.c8.start, r: { x: 362, y: 727, w: 800, h: 46 }, kind: "ring" }]}
      />
      <PopOut f={f} from={w("c7", 6)} to={C.c8.start - 4} src={cap("draft/019-type-10")} r={{ x: 356, y: 724, w: 812, h: 52 }} y={1330} width={980} label="आफ्नै शब्दमा" />

      <ShotCard
        f={f}
        from={C.c8.start - 4}
        to={C.c9.start - 4}
        enter="swing"
        exit="zoomThrough"
        minX={80}
        shots={[{ f: C.c8.start - 4, src: cap("draft/009-copilot") }]}
        cams={[
          { f: C.c8.start - 4, cx: 760, cy: 420, vw: 1000 },
          { f: C.c9.start, cx: 760, cy: 440, vw: 840 },
        ]}
        marks={[
          { from: w("c8", 1), to: C.c9.start, r: { x: 372, y: 390, w: 776, h: 75 }, kind: "ring" },
          { from: w("c8", 2), to: C.c9.start, r: { x: 498, y: 428, w: 146, h: 22 } },
        ]}
      />
      <PopOut f={f} from={w("c8", 1) + 4} to={C.c9.start - 4} src={cap("draft/009-copilot")} r={{ x: 370, y: 386, w: 780, h: 82 }} y={1330} width={980} ring={{ x: 498, y: 428, w: 146, h: 22 }} label="फैसला, फिराद, तमसुक" />

      <ShotCard
        f={f}
        from={C.c9.start - 4}
        to={C.c10.start - 4}
        enter="rise"
        exit="back"
        minX={80}
        shots={[{ f: C.c9.start - 4, src: cap("draft/030-draft-10") }]}
        cams={[
          { f: C.c9.start - 4, cx: 600, cy: 520, vw: 1000 },
          { f: w("c9", 5), cx: 900, cy: 420, vw: 860 },
          { f: C.c10.start, cx: 980, cy: 400, vw: 820 },
        ]}
        marks={[
          { from: w("c9", 2), to: C.c10.start, r: { x: 108, y: 520, w: 310, h: 180 } },
          { from: w("c9", 6), to: C.c10.start, r: { x: 735, y: 450, w: 492, h: 126 }, kind: "ring" },
          { from: w("c9", 10), to: C.c10.start, r: { x: 640, y: 134, w: 142, h: 22 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c9", 6) + 2} to={C.c10.start - 4} src={cap("draft/030-draft-10")} r={{ x: 732, y: 446, w: 498, h: 132 }} y={1300} width={980} label="८ स्रोत छानियो" />

      <ShotCard
        f={f}
        from={C.c10.start - 4}
        to={C.c11.start - 4}
        enter="push"
        exit="zoomThrough"
        z={2}
        minX={620}
        shots={lapse}
        cams={[
          { f: C.c10.start - 4, cx: 1030, cy: 440, vw: 820 },
          { f: C.c11.start, cx: 1030, cy: 520, vw: 800 },
        ]}
      />
      {/* honest label: the real run took minutes; shown sped up */}
      {f >= C.c10.start && f < C.c11.start - 2 ? (
        <div style={{ position: "absolute", right: 70, top: 600, zIndex: 40, ...glass, borderRadius: 24, padding: "10px 22px 14px", backgroundColor: "rgba(10,26,63,.75)", color: "#fff", fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, opacity: ramp(f, C.c10.start, C.c10.start + 8) }}>
          ⏩ छिटो गरेर देखाइएको
        </div>
      ) : null}

      <ShotCard
        f={f}
        from={C.c11.start - 4}
        to={C.c12.start - 4}
        enter="swing"
        exit="whip"
        minX={272}
        shots={[{ f: C.c11.start - 4, src: cap("draft/007-templates") }]}
        cams={[
          { f: C.c11.start - 4, cx: 820, cy: 420, vw: 1100 },
          { f: w("c11", 6), cx: 600, cy: 330, vw: 760 },
          { f: C.c12.start, cx: 620, cy: 340, vw: 740 },
        ]}
        marks={[{ from: w("c11", 6), to: C.c12.start, r: { x: 298, y: 190, w: 158, h: 46 }, kind: "ring" }]}
      />
      <CountCard f={f} from={w("c11", 6)} to={C.c12.start - 6} src={cap("draft/007-templates")} value={180} suffix="" r={{ x: 296, y: 188, w: 332, h: 50 }} top={1240} />

      <ShotCard
        f={f}
        from={C.c12.start - 4}
        to={appTo}
        enter="rise"
        exit="drop"
        minX={620}
        shots={[{ f: C.c12.start - 4, src: cap("draft/064-draft-44") }]}
        cams={[
          { f: C.c12.start - 4, cx: 1030, cy: 560, vw: 820 },
          { f: w("c12", 2), cx: 1030, cy: 420, vw: 820 },
          { f: w("c12", 3), cx: 1120, cy: 260, vw: 700 },
        ]}
        marks={[
          { from: w("c12", 0), to: appTo, r: { x: 836, y: 580, w: 534, h: 92 } },
          { from: w("c12", 1), to: appTo, r: { x: 722, y: 188, w: 140, h: 36 }, kind: "ring" },
          { from: w("c12", 3), to: appTo, r: { x: 1245, y: 8, w: 128, h: 38 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={w("c12", 3)} to={appTo} src={cap("draft/064-draft-44")} r={{ x: 1150, y: 2, w: 236, h: 50 }} y={1330} width={760} ring={{ x: 1245, y: 8, w: 128, h: 38 }} label="Word मा" />

      {/* punch */}
      <DecisionFlow f={f} a={w("punch", 0)} b={w("punch", 3)} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={92} top={1000} display={["AI ले", "सुरु", "गर्छ,", "अन्तिम", "निर्णय", "तपाईंकै।"]} pills={[5]} />
    </LaunchFrame>
  );
};
