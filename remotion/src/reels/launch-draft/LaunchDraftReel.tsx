import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, useCurrentFrame } from "remotion";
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

// HelloWokil launch reel 2: मस्यौदा (v2, 9 Dec 2026). 1080x1920, 30 fps, under 60 s with the shared ending.
// Old way (an evening lost to one plaint: old files, the law book, the clock) -> HelloWokil's three
// ways to draft, all real app captures from the demo account: the "मस्यौदा कसरी बनाउने? तीन तरिका"
// page; way 1, Niti AI's copilot (the case typed, "कागजात थप्नुहोस्", "८ स्रोत छानियो", the draft
// being written, a time-lapse of the real run); way 2, the step-by-step form (/drafts/new: के बनाउने?
// फिराद पत्र · प्रतिउत्तर पत्र · पुनरावेदन…, the client's story typed); way 3, the 180 templates and
// "तारिख सकार गरिपाऊँ" with its blanks filled; the documents it makes (the copilot's "प्रायः बनाउने
// कागजातहरू" and "अदालती निवेदन फाराम: तारिख, धरौटी, नक्कल, म्याद"); the finished फिरादपत्र scrolling
// top to bottom (scroll steps of the real page stitched into one) and the Word button -> punch line.
// The app's watermark shows the demo name and date only (the owner asked to keep the email out).
const narration = narrationJson as unknown as NarrationSpec;
export const calculateLaunchDraftMetadata = launchMetadata(narration, "punch");
const ORDER = ["c1", "c2", "c3", "c4", "c5", "w1", "w1b", "w1c", "w2", "w3", "types", "c12", "punch"];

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

// The finished plaint, top to bottom: the real page's scroll steps stitched into one tall image.
const DocScroll: React.FC<{ f: number; from: number; to: number; s0: number; s1: number }> = ({ f, from, to, s0, s1 }) => {
  if (f < from - 1 || f > to + 16) return null;
  const box = { x: 110, y: 540, w: 860, h: 900 };
  const RIM = 12;
  const e = spring({ frame: f - from, fps: FPS, config: { damping: 17, stiffness: 120, mass: 0.9 } });
  const ec = Math.min(1, e);
  const x = ramp(f, to - 4, to + 12);
  const iw = box.w - RIM * 2;
  const ih = (iw / 1020) * 9046;
  const travel = ih - (box.h - RIM * 2);
  const p = interpolate(f, [s0, s1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const tf = `translateY(${(1 - e) * 1300 + x * 420}px) scale(${(0.94 + 0.06 * ec) * (1 - x * 0.25)}) rotateX(${-x * 22}deg) rotateY(${Math.sin((f - from) / 60) * 2}deg)`;
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, perspective: 2200, zIndex: 2 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 42,
          ...glass,
          backgroundColor: "rgba(255,255,255,.14)",
          border: "1.5px solid rgba(255,255,255,.5)",
          transform: tf,
          opacity: Math.min(1, e * 1.6) * (1 - x),
          filter: x > 0.02 ? `blur(${x * 14}px)` : undefined,
          boxShadow: "0 50px 110px -30px rgba(0,0,0,.85), 0 0 60px -10px rgba(227,16,30,.3), inset 0 1px 0 rgba(255,255,255,.4)",
        }}
      >
        <div style={{ position: "absolute", inset: RIM, borderRadius: 32, overflow: "hidden", backgroundColor: "#fff" }}>
          <Img src={cap("draft-v2/final-tall")} style={{ position: "absolute", left: 0, top: -p * travel, width: iw, height: ih }} />
          {/* motion blur streak while it runs fast */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,.0) 70%, rgba(255,255,255,.65) 100%)" }} />
        </div>
      </div>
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
  const v2 = (p: string) => cap(`draft-v2/${p}`);

  const twFrom = w("c5", 2) - 2;
  const appTo = C.punch.start - 2;
  // way 1: the case typed in the copilot (real typing frames), then the attach card
  const typeLen = w("w1b", 4) - C.w1b.start;
  const typeShots = Array.from({ length: 10 }).map((_, i) => ({ f: C.w1b.start - 4 + Math.round((i * typeLen) / 10), src: cap(`draft/${String(10 + i).padStart(3, "0")}-type-${i + 1}`) }));
  // the draft being written: a time-lapse of the real run
  const lapseFrames = [32, 38, 44, 50, 56, 60, 64];
  const lapseLen = C.w2.start - C.w1c.start;
  const lapse = lapseFrames.map((n, i) => ({ f: C.w1c.start - 4 + Math.round((i * lapseLen) / lapseFrames.length), src: cap(`draft/${String(n).padStart(3, "0")}-draft-${n - 20}`) }));
  // way 2: the form, then the client's story typed
  const storyFrom = w("w2", 3);
  const storyLen = C.w3.start - 8 - storyFrom;
  const story = Array.from({ length: 8 }).map((_, i) => ({ f: storyFrom + Math.round((i * storyLen) / 9), src: v2(`form-story-${i + 1}`) }));
  // the finished plaint runs from "सबै यहीँ" to the end of "निकाल्नुहोस्"
  const scrollFrom = w("types", 9) - 4;

  const sfx: SfxCue[] = [
    { at: C.c1.start + 4, sfx: "tick", volume: 0.2 },
    { at: C.c2.start, sfx: "swoosh", volume: 0.32 },
    { at: C.c3.start, sfx: "hit", volume: 0.25 },
    { at: w("c3", 4), sfx: "pop", volume: 0.25 },
    { at: w("c3", 8), sfx: "swoosh", volume: 0.26 },
    ...Array.from({ length: 5 }).map((_, i) => ({ at: C.c4.start + i * 7, sfx: "tick" as const, volume: 0.14 })),
    { at: C.c5.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.c5.start + 6, sfx: "chime", volume: 0.35 },
    { at: twFrom, sfx: "swoosh", volume: 0.32 },
    ...[0, 1, 2].map((i) => ({ at: w("c5", 4) + i * 5, sfx: "pop" as const, volume: 0.2 })),
    { at: C.w1.start, sfx: "tick", volume: 0.22 },
    { at: C.w1b.start - 4, sfx: "whoosh", volume: 0.28 },
    ...typeShots.slice(1).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.13 })),
    { at: w("w1b", 4), sfx: "pop", volume: 0.24 },
    { at: C.w1c.start - 4, sfx: "swoosh", volume: 0.28 },
    ...lapse.slice(1).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.12 })),
    { at: C.w2.start - 4, sfx: "whoosh", volume: 0.3 },
    { at: w("w2", 1), sfx: "click", volume: 0.38 },
    ...story.slice(1).map((s) => ({ at: s.f, sfx: "tick" as const, volume: 0.12 })),
    { at: C.w3.start - 4, sfx: "swoosh", volume: 0.3 },
    { at: w("w3", 1) + 20, sfx: "chime", volume: 0.2 },
    { at: w("w3", 6), sfx: "click", volume: 0.38 },
    { at: w("w3", 8), sfx: "click", volume: 0.38 },
    { at: C.types.start - 4, sfx: "whoosh", volume: 0.3 },
    ...[0, 1, 2, 3, 5].map((i) => ({ at: w("types", i), sfx: "pop" as const, volume: 0.18 })),
    { at: scrollFrom, sfx: "whoosh", volume: 0.4 },
    { at: w("c12", 1), sfx: "click", volume: 0.4 },
    { at: C.punch.start, sfx: "whoosh", volume: 0.3 },
    { at: w("punch", 3), sfx: "pop", volume: 0.3 },
  ];

  return (
    <LaunchFrame f={f} timing={timing} ending={ending} endAt={endAt} cutAt={endAt + 12} sfx={sfx} cover={cover}>
      {/* old way */}
      <ClockFace f={f} at={C.c1.start} leave={C.c2.start + 4} y={1100} size={420} />
      <DocCard f={f} at={C.c2.start} leave={C.c4.start} />
      <PaperStack f={f} at={C.c3.start} leave={C.c5.start - 2} y={1260} dim={ramp(f, w("c3", 8), w("c3", 8) + 12)} />
      <StickyNotes f={f} at={w("c3", 4)} leave={w("c3", 8) + 6} notes={["नाम?", "मिति?", "बिगो?", "ठेगाना?"]} y={1050} />
      <LawBook f={f} at={w("c3", 8)} leave={C.c4.start + 6} title="ऐन संग्रह" y={1060} />
      <ClockFace f={f} at={C.c4.start} leave={C.c5.start} y={1000} size={420} />
      <GlowRing f={f} at={C.c5.start - 6} />
      <LogoReveal f={f} from={C.c5.start - 2} to={twFrom + 6} y={900} width={600} />
      <Phrase f={f} cue={C.c1} exitAt={next("c1")} size={104} top={400} pills={[0]} tone="pain" />
      <Phrase f={f} cue={C.c2} exitAt={next("c2")} size={78} top={300} pills={[2]} />
      <Phrase f={f} cue={C.c3} exitAt={next("c3")} size={70} top={280} pills={[5, 6, 8, 9]} />
      <Phrase f={f} cue={C.c4} exitAt={next("c4")} size={84} top={320} pills={[0, 1]} tone="pain" />
      <Phrase f={f} cue={C.c5} exitAt={next("c5")} size={64} top={232} align="left" display={["HelloWokil मा", "", "मस्यौदा", "बनाउने", "तीन", "तरिका", "छन्।"]} pills={[4, 5]} />
      {/* app */}
      <Phrase f={f} cue={C.w1} exitAt={next("w1")} size={72} top={232} align="left" display={["पहिलो,", "नीति", "AI सँग:"]} pills={[1, 2]} />
      <Phrase f={f} cue={C.w1b} exitAt={next("w1b")} size={64} top={232} align="left" pills={[0, 1, 4]} />
      <Phrase f={f} cue={C.w1c} exitAt={next("w1c")} size={64} top={232} align="left" pills={[0, 2, 5, 6]} />
      <Phrase f={f} cue={C.w2} exitAt={next("w2")} size={68} top={232} align="left" pills={[1, 2, 3]} />
      <Phrase f={f} cue={C.w3} exitAt={next("w3")} size={64} top={232} align="left" display={["तेस्रो,", "१८०", "", "", "तयार", "ढाँचामा", "नाम,", "मिति", "भरेर।"]} pills={[1, 4, 5]} />
      <Phrase f={f} cue={C.types} exitAt={next("types")} size={56} top={232} align="left" pills={[9, 10]} />
      <Phrase f={f} cue={C.c12} exitAt={next("c12")} size={72} top={232} align="left" display={["जाँचेर", "Word मा", "निकाल्नुहोस्।"]} pills={[1]} />
      <Chapter f={f} from={twFrom + 4} to={C.w1.start - 4} text="मस्यौदा कसरी बनाउने?" />
      <Chapter f={f} from={C.w1.start} to={C.w2.start - 4} text="तरिका १ · नीति AI सँग" />
      <Chapter f={f} from={C.w2.start} to={C.w3.start - 4} text="तरिका २ · प्रश्नको जवाफ दिँदै" />
      <Chapter f={f} from={C.w3.start} to={C.types.start - 4} text="तरिका ३ · तयार ढाँचा भरेर" />
      <Chapter f={f} from={C.types.start} to={scrollFrom - 2} text="के के बन्छ?" />
      <Chapter f={f} from={scrollFrom + 2} to={appTo} text="तयार फिरादपत्र" />

      {/* the three ways */}
      <ShotCard
        f={f}
        from={twFrom}
        to={C.w1b.start - 4}
        enter="rise"
        exit="whip"
        minX={272}
        shots={[{ f: twFrom, src: v2("three-ways") }]}
        cams={[
          { f: twFrom, cx: 856, cy: 470, vw: 1110 },
          { f: w("c5", 6), cx: 856, cy: 470, vw: 1110 },
          { f: C.w1.start + 6, cx: 502, cy: 505, vw: 660 },
        ]}
        marks={[
          { from: w("c5", 4), to: C.w1.start, r: { x: 633, y: 529, w: 25, h: 25 }, kind: "ring" },
          { from: w("c5", 4) + 5, to: C.w1.start, r: { x: 988, y: 529, w: 25, h: 25 }, kind: "ring" },
          { from: w("c5", 4) + 10, to: C.w1.start, r: { x: 1343, y: 529, w: 25, h: 25 }, kind: "ring" },
          { from: C.w1.start, to: C.w1b.start, r: { x: 333, y: 230, w: 358, h: 548 }, kind: "ring" },
          { from: w("w1", 1), to: C.w1b.start, r: { x: 348, y: 522, w: 175, h: 30 } },
        ]}
      />

      {/* way 1: Niti AI */}
      <ShotCard
        f={f}
        from={C.w1b.start - 4}
        to={C.w1c.start - 4}
        enter="push"
        exit="fold"
        minX={80}
        shots={typeShots}
        cams={[
          { f: C.w1b.start - 4, cx: 760, cy: 700, vw: 860 },
          { f: w("w1b", 3), cx: 760, cy: 690, vw: 820 },
          { f: w("w1b", 4) + 2, cx: 760, cy: 520, vw: 860 },
        ]}
        marks={[
          { from: w("w1b", 0), to: w("w1b", 4), r: { x: 352, y: 728, w: 816, h: 90 }, kind: "ring" },
          { from: w("w1b", 4), to: C.w1c.start, r: { x: 372, y: 390, w: 776, h: 75 }, kind: "ring" },
          { from: w("w1b", 5), to: C.w1c.start, r: { x: 368, y: 776, w: 34, h: 34 }, kind: "pulse" },
        ]}
      />
      <PopOut f={f} from={w("w1b", 4) + 4} to={C.w1c.start - 4} src={cap("draft/019-type-10")} r={{ x: 370, y: 386, w: 780, h: 82 }} y={1330} width={980} label="फैसला, फिराद, तमसुक" />

      <ShotCard
        f={f}
        from={C.w1c.start - 4}
        to={C.w2.start - 4}
        enter="rise"
        exit="whip"
        z={2}
        minX={620}
        shots={lapse}
        cams={[
          { f: C.w1c.start - 4, cx: 1030, cy: 440, vw: 820 },
          { f: C.w2.start, cx: 1030, cy: 520, vw: 800 },
        ]}
      />
      <PopOut f={f} from={C.w1c.start} to={w("w1c", 4)} src={cap("draft/030-draft-10")} r={{ x: 732, y: 446, w: 498, h: 132 }} y={1300} width={980} label="नजिर र कानून: ८ स्रोत छानियो" />
      {/* honest label: the real run took minutes; shown sped up */}
      {f >= w("w1c", 4) && f < C.w2.start - 6 ? (
        <div style={{ position: "absolute", right: 70, top: 600, zIndex: 40, ...glass, borderRadius: 24, padding: "10px 22px 14px", backgroundColor: "rgba(10,26,63,.75)", color: "#fff", fontFamily: fonts.sans, fontWeight: 700, fontSize: 28, opacity: ramp(f, w("w1c", 4), w("w1c", 4) + 6) }}>
          ⏩ छिटो गरेर देखाइएको
        </div>
      ) : null}

      {/* way 2: the form */}
      <ShotCard
        f={f}
        from={C.w2.start - 4}
        to={C.w3.start - 4}
        enter="swing"
        exit="zoomThrough"
        minX={272}
        shots={[{ f: C.w2.start - 4, src: v2("form-form") }, { f: w("w2", 1), src: v2("form-picked"), fade: 4 }, ...story]}
        cams={[
          { f: C.w2.start - 4, cx: 640, cy: 300, vw: 760 },
          { f: storyFrom - 2, cx: 640, cy: 330, vw: 760 },
          { f: storyFrom + 4, cx: 640, cy: 470, vw: 760 },
        ]}
        marks={[
          { from: C.w2.start, to: w("w2", 1), r: { x: 319, y: 264, w: 638, h: 48 }, kind: "ring" },
          { from: w("w2", 1) + 2, to: storyFrom, r: { x: 391, y: 320, w: 68, h: 32 }, kind: "ring" },
          { from: w("w2", 1) + 6, to: storyFrom, r: { x: 479, y: 320, w: 92, h: 32 } },
          { from: storyFrom + 4, to: C.w3.start, r: { x: 320, y: 386, w: 638, h: 196 }, kind: "ring" },
        ]}
        cursor={[
          { f: C.w2.start, x: 700, y: 420 },
          { f: w("w2", 1) - 2, x: 425, y: 336 },
        ]}
        clicks={[w("w2", 1)]}
      />
      <PopOut f={f} from={w("w2", 1) + 4} to={storyFrom} src={v2("form-picked")} r={{ x: 312, y: 316, w: 610, h: 80 }} y={1300} width={980} label="के बनाउने?" />

      {/* way 3: a ready template */}
      <ShotCard
        f={f}
        from={C.w3.start - 4}
        to={C.types.start - 4}
        enter="rise"
        exit="back"
        minX={272}
        shots={[
          { f: C.w3.start - 4, src: v2("tpl-tpl-list") },
          { f: w("w3", 6) - 4, src: v2("tpl-field-open-name"), fade: 4 },
          { f: w("w3", 6) + 8, src: v2("tpl-field-typed-name") },
          { f: w("w3", 7), src: v2("tpl-field-done-name") },
          { f: w("w3", 7) + 6, src: v2("tpl-field-open-father") },
          { f: w("w3", 8), src: v2("tpl-field-typed-father") },
          { f: w("w3", 8) + 10, src: v2("tpl-field-done-father") },
        ]}
        cams={[
          { f: C.w3.start - 4, cx: 640, cy: 330, vw: 760 },
          { f: w("w3", 5), cx: 640, cy: 330, vw: 760 },
          { f: w("w3", 6), cx: 1010, cy: 500, vw: 800 },
        ]}
        marks={[
          { from: w("w3", 1), to: w("w3", 6), r: { x: 298, y: 190, w: 158, h: 46 }, kind: "ring" },
          { from: w("w3", 4), to: w("w3", 6), r: { x: 298, y: 595, w: 328, h: 62 } },
          { from: w("w3", 6) + 8, to: w("w3", 7), r: { x: 786, y: 558, w: 314, h: 46 }, kind: "ring" },
        ]}
      />
      <CountCard f={f} from={w("w3", 1)} to={w("w3", 6) - 4} src={v2("tpl-tpl-list")} value={180} suffix="" r={{ x: 296, y: 188, w: 332, h: 50 }} top={1240} />

      {/* what it makes */}
      <ShotCard
        f={f}
        from={C.types.start - 4}
        to={scrollFrom}
        enter="zoomIn"
        exit="fold"
        minX={80}
        shots={[{ f: C.types.start - 4, src: cap("draft/009-copilot") }]}
        cams={[
          { f: C.types.start - 4, cx: 760, cy: 585, vw: 820 },
          { f: w("types", 4), cx: 760, cy: 585, vw: 760 },
        ]}
        marks={[
          { from: w("types", 0), to: scrollFrom + 4, r: { x: 372, y: 638, w: 80, h: 34 }, kind: "ring" },
          { from: w("types", 1), to: scrollFrom + 4, r: { x: 596, y: 638, w: 92, h: 34 }, kind: "ring" },
          { from: w("types", 2), to: scrollFrom + 4, r: { x: 697, y: 638, w: 116, h: 34 }, kind: "ring" },
          { from: w("types", 3), to: scrollFrom + 4, r: { x: 822, y: 638, w: 75, h: 34 }, kind: "ring" },
          { from: w("types", 5), to: scrollFrom + 4, r: { x: 372, y: 492, w: 776, h: 74 } },
        ]}
      />

      {/* the finished plaint, then Word */}
      <DocScroll f={f} from={scrollFrom} to={appTo} s0={scrollFrom + 6} s1={w("c12", 2) + 12} />
      <PopOut f={f} from={w("c12", 1)} to={appTo} src={cap("draft/064-draft-44")} r={{ x: 1150, y: 2, w: 236, h: 50 }} y={1500} width={760} ring={{ x: 1245, y: 8, w: 128, h: 38 }} label="Word मा" />

      {/* punch */}
      <DecisionFlow f={f} a={w("punch", 0)} b={w("punch", 3)} leave={endAt} />
      <Phrase f={f} cue={C.punch} exitAt={endAt} size={92} top={1000} display={["AI ले", "सुरु", "गर्छ,", "अन्तिम", "निर्णय", "तपाईंकै।"]} pills={[5]} />
    </LaunchFrame>
  );
};
