import { Easing, interpolate, spring } from "remotion";
import type { CueFrames, TimedWord } from "../narration-timing";
import headline from "./headline.json";

export const FPS = 30;
// v3: Kantipur's headline is read aloud first (same voice, its own take: headline.json), from frame
// HEAD_AT with the news sting under it; the story voice starts at OPEN, about half a second later.
export const HEAD_AT = 4;
export const OPEN = 220;
export const CTA_GAP = 8; // the end card starts only after "कहिले पाउने?" has ended
export const CTA_LEN = 99; // 3.3 s
export const W = 1080;
export const H = 1920;
export const CAPTION_BOTTOM = 392; // keep the bottom of the screen for the platform UI

// HelloWokil navy and red (hellowokil.com); a pen-ink blue for the prescription.
export const colors = {
  ink950: "#0b1428",
  ink900: "#0e1a33",
  ink800: "#16264a",
  ink700: "#203566",
  red: "#c8213a",
  redHi: "#e8364f",
  ivory: "#fffdf8",
  paper: "#f7f1e3",
  ink: "#121a2e",
  text: "#4a5168",
  muted: "#9aa6c4",
  pen: "#1f3478",
  marker: "#f5d94a",
  hl: "#fff1a6",
  white: "#ffffff",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const rampIO = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const rampOut = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const pop = (f: number, at: number, damping = 11) =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { damping, stiffness: 170, mass: 0.7 } });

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

// Every beat of the reel, in frames, from the voice's word timestamps.
export const moments = (C: CueFrames) => {
  const c = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [`c${String(i + 1).padStart(2, "0")}`, W_(C, `c${String(i + 1).padStart(2, "0")}`)])) as Record<string, TimedWord[]>;
  const { c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14 } = c;
  const ctaAt = c14[c14.length - 1].end + CTA_GAP;
  return {
    c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14,
    // 0. the headline, read aloud: each word in frames (from the headline take's own timestamps)
    head: headline.words.map((w) => ({ text: w.text, start: HEAD_AT + Math.round(w.start * FPS), end: HEAD_AT + Math.round(w.end * FPS) })),
    headOut: [OPEN - 13, OPEN - 2] as const,
    // 1. "डाक्टरको पर्चामा औषधि दसवटा": the doctor writes the prescription; on "पर्चामा" the camera
    //    pushes into the paper; the pen writes ten lines; on "दसवटा" the hand lifts and "१०" pops
    docIn: OPEN - 5,
    deskPush: [c01[1].start - 2, c01[1].start + 14] as const,
    linesIn: [c01[0].start + 4, c01[3].start - 2] as const,
    tenAt: c01[3].start,
    // "वीर अस्पतालको फार्मेसीमा पाइयो दुईटा": a whip to the Bir Hospital pharmacy window; two boxes, two ticks
    pharmFrom: c02[0].start - 4,
    twoAt: c02[4].start,
    eightAt: c03[1].start,
    // 1b. "किन्न कति पैसा बोकेर, कति पसल चहार्ने?": wallet, then the route from shop to shop (Errand.tsx)
    errIn: c03[2].start - 6,
    walletAt: c03[3].start,
    notesAt: c03[4].start,
    askMoney: c03[5].start,
    routeAt: c03[6].start - 4,
    shopsAt: [c03[7].start, c03[8].start, c03[8].start + 7, c03[8].start + 14] as const,
    blankAt: c04[0].start,
    // 2. hospital (illustrated, symbolic)
    toHand: c05[0].start - 6,
    wideFrom: c05[3].start,
    wideAt: c05[6].start,
    // "घरमा कोही बिरामी हुँदा एक जना बेडमा हुन्छ": to the bed; "अर्को…दौडिरहन्छ": split screen, he runs (RunPanel.tsx)
    bedFrom: c06[0].start,
    bedAt: c06[4].start,
    splitAt: c06[8].start - 4,
    runFast: c06[12].start,
    // 3. HelloWokil app: धारा ३५(१)
    appIn: c07[0].start - 8,
    suggestAt: c07[1].start - 2,
    tapLaw: c07[1].start + 4,
    lawTop: c07[1].start + 8,
    art1: c07[2].start + 2,
    art2: c07[2].start + 6,
    artSuggest: c07[2].start + 10,
    enterAt: c07[3].start,
    articleAt: c07[3].start + 6,
    zoomFrom: c07[4].start,
    zoomAt: c07[5].start,
    hl1: [c07[5].start, c07[5].end] as const,
    hl2: [c07[6].start, c07[8].end] as const,
    compareAt: c08[0].start,
    askAt: c08[4].start,
    // 4. outside packets -> empty tray at the counter
    priceAt: c09[3].start,
    priceOut: c09[4].start,
    shelfAt: c10[0].start,
    packs: [c10[3].start, c10[4].start, c10[4].start + 4, c10[5].start] as const,
    cutAt: c11[0].start,
    pullFrom: c11[2].start,
    procAt: c12[0].start,
    buyAt: c12[3].start,
    supplyAt: c12[5].start,
    problemAt: c12[6].start,
    // 5. final: from the prescription up to the husband looking at the bed
    finalAt: c13[0].start,
    riseAt: c13[2].start,
    todayAt: c13[4].start,
    turnAt: c14[0].start,
    revealFrom: c14[2].start,
    revealAt: c14[8].start,
    holdAt: c14[11].start,
    // the wish, as a flow at the top: doctor -> hospital pharmacy (१०/१०) -> straight back to the bed
    wish: { doctor: c14[0].start, hospital: c14[2].start, full: c14[3].start, bought: c14[6].start, straight: c14[7].start, bed: c14[8].start, back: [c14[9].start, c14[10].end] as const, when: c14[12].start },
    ctaAt,
    end: ctaAt + CTA_LEN,
  };
};
export type Moments = ReturnType<typeof moments>;

const NE = "०१२३४५६७८९";
export const ne = (n: number) => String(n).replace(/\d/g, (d) => NE[Number(d)]);
