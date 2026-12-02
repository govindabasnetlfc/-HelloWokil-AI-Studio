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

// Scene moments, all from the narration's word timestamps (v2 script, no spoken CTA).
export const moments = (c: CueFrames) => {
  const d20 = c.dhara20.start;
  const one = c.oneWord.words!;
  const person = c.personDef.words!;
  const citizen = c.citizenDef.words!;
  const ask = c.askWho.words!;
  const ask27 = c.askWho27.words!;
  const arrested = c.arrestedPerson.words!;
  const also = c.alsoTourist.words!;
  const because = c.because.words!;
  const examplesIn = one[one.length - 1].start + 9; // during "छुट्याउँछ।"
  return {
    // Hook
    neqAt: one[10].start, // "शब्दले": व्यक्ति ≠ नागरिक
    hookOutAt: examplesIn,
    // Examples on PDF page 14: Article 29(1) "प्रत्येक व्यक्तिलाई", then Article 27 "प्रत्येक नागरिकलाई".
    examplesIn,
    hl29: [person[0].start, person[1].start, person[1].start + 10] as const,
    exNepaliAt: person[3].start,
    exForeignAt: person[5].start,
    exBothAt: person[6].start, // "दुवै"
    switch27At: citizen[0].start,
    hl27a: [citizen[0].start, citizen[1].start, citizen[1].start + 10] as const,
    exCitizenAt: citizen[4].start, // "नागरिक"
    examplesOut: c.example.start - 6,
    // Arrest example
    exampleAt: c.example.start,
    citizenAt: c.nepali.start,
    touristAt: c.tourist.start,
    cuffAt: c.arrested.words ? c.arrested.words[1].start : c.arrested.start + 12,
    reasonCardAt: c.askWho.start,
    askAt: ask[2].start, // "कसलाई"
    bothAt: c.both.start,
    // Article 20(1): match-cut, tap, switch to the official PDF, short scroll, highlight.
    d20,
    morphEnd: d20 + 10,
    tapAt: d20 + 11,
    switchAt: d20 + 15,
    switchEnd: d20 + 23,
    scroll20: [d20 + 17, d20 + 34] as const,
    hl20: [arrested[0].start, arrested[2].start, arrested[2].start + 12] as const, // कुनै पनि | व्यक्तिलाई
    deviceOutAt: c.alsoTourist.start,
    // "यो हक विदेशी पर्यटकलाई पनि छ": the people come back, the tourist lights up.
    peopleBackAt: c.alsoTourist.start,
    touristLitAt: also[2].start, // "विदेशी"
    // Article 27 scene.
    wardIn: c.ward.start,
    wardAt: c.ward.words ? c.ward.words[4].start : c.ward.start + 36,
    bubbleAt: c.roadQ.start,
    roadWords: c.roadQ.words,
    card27At: c.dhara27.start,
    ask27At: ask27[4].start, // "कसलाई"
    citizenAnswerAt: c.citizenAnswer.start,
    underlineAt: c.because.start,
    zoom27: [c.because.start + 6, c.because.start + 18] as const,
    scroll27: [c.because.start + 12, Math.min(because[2].start - 1, c.because.start + 28)] as const,
    hl27: [because[2].start, because[3].start, because[3].start + 12] as const, // प्रत्येक | नागरिकलाई
    recapAt: c.difference.start,
    personAt: c.personMeans.start,
    citizenMeansAt: c.citizenMeans.start,
    outroAt: c.citizenMeans.end + 8,
  };
};
export type Moments = ReturnType<typeof moments>;
