import { interpolate, spring } from "remotion";
import { easeInOut, easeOut } from "../../brand";
import type { Cue, CueFrames, TimedWord } from "../narration-timing";
import shotsJson from "../../../public/reels/foreign-job-fraud/shots.json";

// Foreign-employment fraud reel (1080x1920, 30 fps).
// Zones, kept inside the Reels safe area: top typography 250-580, centre visual 600-1340,
// captions above the lower Reels UI (box bottom at 1560), nothing important right of 1000
// in the lower half (the Reels like/comment/share column).
export const FPS = 30;
export const OPEN = 4; // the first headline is on screen a beat before the voice starts
export const END_HOLD = 80; // final flow and share CTA stay on screen after the last word
export const CAPTION_BOTTOM = 360;

// Device frame for real page captures (390 CSS px wide phone screenshots at 3x).
export const DEV = { x: 90, y: 600, w: 900, h: 740, bar: 78 };
export const SCREEN = { w: DEV.w, h: DEV.h - DEV.bar };
export const BASE = DEV.w / 390; // screen px per CSS px at zoom 1

export type Rect = { x: number; y: number; w: number; h: number };
export type Shot = { file: string; w: number; h: number; marks: Record<string, Rect[]> };
export const shots = shotsJson as unknown as Record<string, Shot>;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number, ease = easeOut) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
export const rampIO = (f: number, a: number, b: number) => ramp(f, a, b, easeInOut);
export const pop = (f: number, at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 180, mass: 0.7 } });

// Cues from the narration are relative to the voice; the voice starts after the headlines.
const shiftWord = (w: TimedWord): TimedWord => ({ ...w, start: w.start + OPEN, end: w.end + OPEN });
const shiftCue = (c: Cue): Cue => ({ ...c, start: c.start + OPEN, end: c.end + OPEN, words: c.words?.map(shiftWord) });
export const shiftCues = (c: CueFrames): CueFrames => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, shiftCue(v)]));

// Scene moments (global frames), all from word timestamps.
export const moments = (C: CueFrames) => {
  const w = (k: string) => C[k].words!;
  const dafa = w("dafa43");
  const tapAt = dafa[2].start; // "लागू": tap on the cited दफा ४३ link
  const appAt = C.lawQ.start; // "अब कानुन के भन्छ?": open HelloWokil and ask Niti AI
  const answerAt = C.dafa43.start - 3;
  return {
    // three Nepali headlines, each read by the voice
    t1: w("t1"),
    t2: w("t2"),
    t3: w("t3"),
    cut2: C.t2.start - 3,
    cut3: C.t3.start - 3,
    manyAt: C.many.start,
    many: w("many"),
    // fictional sample chat and call
    chatAt: C.sent.start,
    sent: w("sent"),
    sentAt: w("sent")[6].start, // "पठाउनुभयो"
    callAt: C.phoneOff.start,
    phoneOff: w("phoneOff"),
    offAt: w("phoneOff")[3].start, // "बन्द"
    whereAt: C.where.start,
    where: w("where"),
    // evidence
    ifAt: C.ifYou.start,
    ifYou: w("ifYou"),
    proofAt: w("ifYou")[6].start, // "प्रमाण"
    guardAt: w("ifYou")[7].start, // "जोगाउनुहोस्"
    evidenceAt: C.evidence.start,
    ev: w("evidence"),
    receiptAt: w("evidence")[0].start, // "बैंकको"
    chatEvAt: w("evidence")[2].start, // "च्याट"
    adAt: w("evidence")[4].start, // "जागिरको"
    safeAt: w("evidence")[6].start, // "सुरक्षित"
    // complaint portal
    dofeAt: C.complain.start,
    complain: w("complain"),
    deptAt: w("complain")[3].start, // "वैदेशिक"
    deptEnd: w("complain")[5].end, // "विभागमा"
    ujuriAt: w("complain")[6].start, // "उजुरी"
    onlineAt: C.online.start,
    online: w("online"),
    registerAt: w("online")[2].start, // "दर्ता"
    // HelloWokil: Niti AI search, the cited section, the Act text
    lawQ: w("lawQ"),
    appAt,
    typeStart: appAt + 8,
    typeEnd: appAt + 56,
    sendAt: appAt + 60,
    foundAt: answerAt - 24,
    fp: w("falsePromise"),
    answerAt,
    dafa,
    linkAt: dafa[0].start,
    linkEnd: dafa[1].end,
    tapAt,
    lawTopAt: tapAt + 6,
    lawBodyAt: C.amount.start + 4,
    amount: w("amount"),
    prison: w("prison"),
    half: w("half"),
    amountAt: C.amount.start,
    prisonAt: C.prison.start,
    halfAt: C.half.start,
    outroAt: C.share.start,
    share: w("share"),
    end: C.share.end + END_HOLD,
  };
};
export type Moments = ReturnType<typeof moments>;
