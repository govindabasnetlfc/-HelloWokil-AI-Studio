import { Easing, interpolate } from "remotion";
import type { CueFrames, TimedWord } from "../narration-timing";
import shotsJson from "../../../public/reels/cricket-fan-reaction/shots.json";

export const FPS = 30;
export const OPEN = 4; // frames before the voice; frame 0 already shows the fan and the score
export const TAIL = 14; // after "डर चाहिँ त्यही हो।" ends: let it land, then cut
export const W = 1080;
export const H = 1920;

// Reels/TikTok: keep the bottom ~360 px and the right ~130 px of the lower half free of key content.
export const CAPTION_BOTTOM = 392;

export const colors = {
  navy950: "#070f22",
  navy900: "#0b1733",
  navy800: "#12224a",
  navy700: "#1a3068",
  red: "#d8202f",
  redSoft: "#ff5a68",
  offWhite: "#f3eee3",
  ivory: "#fbf8f1",
  gold: "#e9b949",
  turf: "#1f6a3b",
  turfDark: "#165230",
  pitch: "#d6bf8a",
  ink: "#0e1a33",
  muted: "#9aa7c6",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const rampIO = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const rampOut = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Rect = { x: number; y: number; w: number; h: number };
export type Shot = { w: number; h: number; url: string; marks: Record<string, Rect[]> };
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

// Every beat of the reel, in frames, from the voice's word timestamps.
export const moments = (C: CueFrames) => {
  const c01 = W_(C, "c01"), c02 = W_(C, "c02"), c04 = W_(C, "c04"), c05 = W_(C, "c05");
  const c06 = W_(C, "c06"), c07 = W_(C, "c07"), c08 = W_(C, "c08"), c09 = W_(C, "c09");
  const c10 = W_(C, "c10"), c11 = W_(C, "c11"), c13 = W_(C, "c13"), c14 = W_(C, "c14");
  const c15 = W_(C, "c15"), c16 = W_(C, "c16"), c17 = W_(C, "c17"), c18 = W_(C, "c18");
  const won = W_(C, "c03");
  return {
    c01, c02, won, c04, c05, c06, c07, c08, c09, c10, c11, c13, c14, c15, c16, c17, c18,
    // v2 opening: the real photo of Italy's win is on screen from frame 0 ("इटालीले…")
    debutAt: c01[3].start - 4, // "पहिलो official ODI": the article's ODI-debut line
    debutMark: [c01[4].start, c01[7].end] as const,
    openOut: c02[0].start - 6, // "अनि हामीलाई…": the card goes back into his phone
    tapAt: c02[0].start + 2, // thumb taps the score card open (click)
    headAt: C.kirtipur.start - 4, // "हाम्रै कीर्तिपुरमा": the headline takes the middle
    scoreAt: c02[4].start, // "एक सय सन्ताउन्न" = १५७
    alloutEnd: c02[8].end,
    wonAt: won[0].start - 3, // "सात विकेटले जित्यो"
    backAt: c04[0].start + 4, // "फ्यान भएर…": back to the fan
    lookAt: c04[5].start - 2, // "कसरी?": eyes up, straight at us
    diveAt: c05[0].start, // phone -> scorecard -> pitch, one push
    pitchAt: c05[0].start + 26,
    singleAt: c05[2].start, // "सिंगल"
    swapAt: c05[4].start, // "स्ट्राइक घुमाउने"
    intentAt: c05[7].start, // "खोइ?"
    dotAt: c06[0].start, // "डट बल"
    dot2At: c06[2].start, // "थपिँदै"
    shotAt: c07[3].start, // "सट"
    pressAt: c07[1].start, // "प्रेसरमा"
    outAt: c07[5].start, // "विकेट"
    orderAt: c08[0].start - 4, // "माथिका ब्याटर…": the batting order
    topFailAt: c08[2].start, // "नचल्दा"
    lowerAt: c08[3].start, // "तल"
    whoAt: c08[6].start, // "को छ?"
    roomAt: c09[0].start - 4, // dressing room
    coachSwapAt: c09[1].start, // "फेरिए"
    sameAt: c09[3].start, // "उही"
    againAt: c10[6].start, // "फेरि"
    pickAt: c10[7].start, // "उसैलाई"
    benchAt: c11[0].start, // "बाहिर बसेको…": focus to the bench
    chanceAt: c11[4].start, // "मौका"
    chatAt: c13[0].start - 3, // "अहिले…": the fan, the group chat
    typeWords: [c13[3].start, c13[4].start + 4, c13[5].start, c13[6].start], // "आज", "म्याच", "छ", "है!"
    sayTyped: c14[6].start, // the voice says “आज म्याच छ है!”
    toSendAt: c15[0].start,
    holdAt: c15[3].start, // "एक दिन": the thumb stops over Send
    crowdOut: [c15[5].start, c15[6].end + 4] as const, // "भन्न छाड्छन्"
    deleteAt: [c15[6].start + 2, c15[6].start + 14, c16[0].start + 4, c16[1].start + 6], // word by word
    fadeChatAt: c17[5].start, // "क्रेज हराउला"
    faceAt: c17[6].start, // into the last line
    fearAt: c18[0].start,
    end: c18[3].end + TAIL,
  };
};
export type Moments = ReturnType<typeof moments>;
