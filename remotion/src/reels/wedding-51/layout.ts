import { Easing, interpolate, spring } from "remotion";
import type { CueFrames, TimedWord } from "../narration-timing";
import shotsJson from "../../../public/reels/wedding-51/shots.json";

export const FPS = 30;
export const OPEN = 4; // frames before the voice; frame 0 already shows the invitation card
export const CTA_GAP = 14; // after the last spoken word, then the 4 s end card
export const CTA_LEN = 120; // 4.0 s
export const W = 1080;
export const H = 1920;

// Reels/TikTok: keep the bottom ~360 px and the right ~130 px of the lower half free of key content.
export const CAPTION_BOTTOM = 392;

// HelloWokil dark blue and red (hellowokil.com), light yellow only on real law lines.
export const colors = {
  ink950: "#0b1428",
  ink900: "#0e1a33",
  ink800: "#16264a",
  ink700: "#203566",
  red: "#c8213a",
  redHi: "#e8364f",
  redDeep: "#9c1a2e",
  ivory: "#fffaf0",
  paper: "#f7f1e3",
  line: "#e4dccb",
  ink: "#121a2e",
  text: "#4a5168",
  muted: "#9aa6c4",
  marigold: "#f4a21c",
  marigoldDeep: "#e07b0c",
  hl: "#fff1a6", // light yellow highlight on real law text
  hlEdge: "#f5d94a",
  white: "#ffffff",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const rampIO = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const rampOut = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// light spring pop (overshoot) from frame `at`
export const pop = (f: number, at: number, damping = 11) =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } });

export type Rect = { x: number; y: number; w: number; h: number };
// Real captures: w/h are the CSS-pixel size the page was shown at (images are 3x); rects in CSS px.
export type Shot = { file: string; w: number; h: number; rects: Record<string, Rect> };
export const shots = shotsJson as unknown as Record<string, Shot>;

export const shiftCues = (c: CueFrames): CueFrames =>
  Object.fromEntries(
    Object.entries(c).map(([k, v]) => [
      k,
      {
        start: v.start + OPEN,
        end: v.end + OPEN,
        words: v.words?.map((w) => ({ ...w, start: w.start + OPEN, end: w.end + OPEN })),
      },
    ]),
  );

const W_ = (c: CueFrames, id: string) => (c[id]?.words ?? []) as TimedWord[];

const NE = "०१२३४५६७८९";
export const ne = (n: number) => String(n).replace(/\d/g, (d) => NE[Number(d)]);

// Every beat of the reel, in frames, from the voice's word timestamps.
export const moments = (C: CueFrames) => {
  const c01 = W_(C, "c01"), c02 = W_(C, "c02"), c03 = W_(C, "c03"), c04 = W_(C, "c04");
  const c05 = W_(C, "c05"), c06 = W_(C, "c06"), c07 = W_(C, "c07"), c08 = W_(C, "c08");
  const c09 = W_(C, "c09"), c10 = W_(C, "c10"), c11 = W_(C, "c11"), c12 = W_(C, "c12");
  const c13 = W_(C, "c13"), c14 = W_(C, "c14");
  const ctaAt = c14[c14.length - 1].end + CTA_GAP;
  return {
    c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14,
    // 1. invitation card: "५१ जना" on frame 0, the "?" pops a beat later
    qAt: 16,
    countAt: c02[1].start - 2, // "एकाउन्न": the 51 seats fill
    countEnd: c02[2].end + 6,
    bajaIn: c03[1].start - 6, // "बाजा": the baja player walks in from the right
    bajaSearch: c03[2].start + 4, // "बजाउनेचाहिँ": looks for his name in the list
    bajaAsk: c03[7].start, // "छुट्टै?"
    // 2. news: the real wedding (Onlinekhabar photos), then Nagarik's "५१ जना" headline
    newsAt: c04[1].start - 8, // "गृहमन्त्री"
    ngAt: c04[5].start - 6, // "एकाउन्न जना मात्रै बोलाउने खबर आयो"
    ngMark: [c04[5].start, c04[7].end] as const,
    hisabAt: c05[0].start - 2, // "यो हिसाब कहाँबाट आयो त?"
    // 3. HelloWokil: search the Act, open it, sections 7 and 8
    phoneAt: c06[0].start - 8,
    typeFrom: c06[0].start,
    typeTo: c06[7].start, // typed by "ऐन"
    goAt: c06[8].start, // "हेरौँ": search
    openAt: c06[8].end + 4, // tap the result
    sectionsAt: c07[0].start + 6, // scroll to the section list
    lawAt: c07[1].end, // law card + invitation side by side
    s7Mark: [c07[3].start, c07[3].end + 6] as const, // "बजाउनेसहित"
    bajaJoin: c07[3].start, // he steps into the 51 circle
    s8At: c08[0].start, // "भोजमा चाहिँ"
    splitAt: c08[0].start + 2,
    s8Mark: [c08[0].start + 4, c08[2].end] as const,
    bhojLine: c08[2].start, // "साथीभाइ र छिमेकी"
    relAt: c09[0].start, // "नजिकका नातेदार": under the भोज line only
    relWords: c09[1].start,
    lawOut: c09[4].end + 4,
    // 4. home: the notebook
    homeAt: c10[0].start - 6,
    saanoAt: c10[2].start, // "‘सानो बिहे गर्ने है!’"
    kapiAt: c10[7].start, // "कापी खोलिन्छ"
    cross1: c11[0].start + 2, // "जति नाम": the first name goes
    cross2: c11[2].start, // "काटे": the second
    turnAt: c11[3].start + 6, // "पनि": the page turns, another full page by "आमातिरकै"
    pachasAt: c11[5].start, // "पचास"
    babaAt: c12[1].start, // "बुबा"
    liftFrom: c12[2].start, // "कलम": the pen comes up, slowly
    liftTo: c12[4].end,
    pullFrom: c12[4].end + 2, // the laugh/pause: he pulls the notebook to himself
    pullTo: c13[0].start,
    paloAt: c13[0].start, // "ल, अब मेरो पालो?"
    paloEnd: c13[3].end,
    // 5. share
    shareAt: c14[0].start - 4,
    groupAt: c14[5].start, // "परिवारको ग्रुपमा"
    sendAt: c14[7].start, // "पठाइदिनुस्"
    // 6. CTA (4 s, no voice)
    ctaAt,
    end: ctaAt + CTA_LEN,
  };
};

export type Moments = ReturnType<typeof moments>;
