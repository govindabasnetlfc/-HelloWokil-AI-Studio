import { interpolate, spring } from "remotion";
import { easeInOut, easeOut } from "../../brand";
import type { CueFrames } from "../narration-timing";
import sourceJson from "../../../public/reels/constitution-rights/source/source.json";

// Shared geometry for the constitution reel (1080x1920). The two people keep the same
// place in every scene, the reason/right card sits above them, captions stay below 1560.
export const FPS = 30;
export const OUTRO_FRAMES = 180; // the last 6 s: split-motion CTA

export const CARD = { cx: 540, cy: 700, w: 660, h: 124 };
export const PEOPLE_TOP = 880;
export const PERSON = { w: 320, h: 420 };
export const CITIZEN_X = 300;
export const TOURIST_X = 780;
export const ASK_Y = 1352;

// Device frame for the real HelloWokil field and the official PDF.
export const DEVICE = { x: 20, y: 250, w: 1040, h: 1270, header: 108 };
export const SCREEN = { x: DEVICE.x, y: DEVICE.y + DEVICE.header, w: DEVICE.w, h: DEVICE.h - DEVICE.header };

// Real homepage capture (1170x2532, 390x844 CSS at 3x), bottom-aligned in the screen.
export const HOME = { w: 1170, h: 2532, scale: DEVICE.w / 1170, field: { x0: 117, x1: 1052, y0: 1884, y1: 2057 }, focusStripY: 1875 };
export const HOME_OFFSET = HOME.h - SCREEN.h / HOME.scale;
export const homeToScreen = (x: number, y: number) => ({
  x: SCREEN.x + x * HOME.scale,
  y: SCREEN.y + (y - HOME_OFFSET) * HOME.scale,
});
export const FIELD_RECT = (() => {
  const a = homeToScreen(HOME.field.x0, HOME.field.y0);
  const b = homeToScreen(HOME.field.x1, HOME.field.y1);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
})();

// Official PDF pages (300 dpi renders). The text column fills the screen width.
export const source = sourceJson;
export const PDF_LEFT = 274; // page px shown at the screen's left edge
export const PDF_SCALE = SCREEN.w / (source.textColumn.right + 50 - PDF_LEFT);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number, ease = easeOut) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
export const rampIO = (f: number, a: number, b: number) => ramp(f, a, b, easeInOut);
export const pop = (f: number, at: number, fps = FPS) =>
  spring({ frame: f - at, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });

// Scene moments, all from the narration's word timestamps.
export const moments = (c: CueFrames) => {
  const d20 = c.dhara20.start;
  const ask = c.askWho.words!;
  const ask27 = c.askWho27.words!;
  const arrested = c.arrestedPerson.words!;
  const quote = c.quoteCitizen.words!;
  const outroAt = c.cta.start - 3;
  return {
    exampleAt: c.example.words ? c.example.words[1].start : c.example.start + 13,
    hookOutAt: c.example.start + 10,
    citizenAt: c.nepali.start,
    touristAt: c.tourist.start,
    cuffAt: c.arrested.words ? c.arrested.words[1].start : c.arrested.start + 14,
    reasonCardAt: c.askWho.start,
    askAt: ask[2].start, // "कसलाई"
    bothAt: c.both.start,
    // Article 20(1): match-cut, tap, switch to the official PDF, scroll, highlight.
    d20,
    morphEnd: d20 + 10,
    tapAt: d20 + 11,
    switchAt: d20 + 15,
    switchEnd: d20 + 23,
    scroll20: [d20 + 17, Math.max(d20 + 28, arrested[0].start)] as const,
    hl20: [arrested[0].start, arrested[2].start, arrested[2].start + 12] as const, // कुनै पनि | व्यक्तिलाई
    deviceOutAt: c.ward.start,
    // Article 27 scene.
    peopleBackAt: c.ward.start,
    wardAt: c.ward.words ? c.ward.words[4].start : c.ward.start + 40,
    bubbleAt: c.roadQ.start,
    roadWords: c.roadQ.words,
    card27At: c.dhara27.start,
    ask27At: ask27[2].start,
    citizenAnswerAt: c.citizenAnswer.start,
    underlineAt: c.writtenHere.start,
    zoom27: [c.writtenHere.start + 6, c.writtenHere.start + 18] as const,
    scroll27: [c.writtenHere.start + 12, Math.min(quote[0].start - 2, c.writtenHere.start + 30)] as const,
    hl27: [quote[0].start, quote[1].start, quote[1].start + 12] as const, // प्रत्येक | नागरिकलाई
    recapAt: c.difference.start,
    personAt: c.personMeans.start,
    citizenMeansAt: c.citizenMeans.start,
    outroAt,
  };
};
export type Moments = ReturnType<typeof moments>;
