import { beats, findPhrase, toFrame } from "./timing";
import type { AppCues } from "./AppScene";

// Local cue sets shared by the full reel and the scene previews.
export const officeCues = () => {
  const b = beats();
  return { from: b.sleep - 3, dur: b.dashain - b.sleep + 3, wake: b.wake - b.sleep + 3, work: b.work - b.sleep + 3 };
};
export const alarmCues = () => {
  const b = beats();
  const from = b.sarcasm;
  // four alarm settings: 8:00 shown at once, then 7:30, 7:00, 6:30 spread over the line; he
  // turns to the camera just before "रे!" (or on "घरबाट" when the line is long enough)
  const lookAt = b.ghar - from >= 60 ? b.ghar : b.re - 6;
  const span = lookAt - from;
  const steps: [number, number, number, number] = [0, Math.round(span * 0.28), Math.round(span * 0.56), Math.round(span * 0.82)];
  return { from, dur: b.final - from, steps, look: lookAt - from };
};
export const cityCues = () => {
  const b = beats();
  const from = b.think;
  const L = (x: number) => x - from;
  return {
    from,
    dur: b.sameStory - from + 12,
    cues: {
      sat: L(b.sat), sun: L(b.sun), bida: L(b.bida), mon: L(b.monday), nine: L(b.nine), govt: L(b.govt), school: L(b.school), parents: L(b.parents),
      priv: L(b.priv), it: L(b.it), uhi: L(b.uhi), hatar: L(b.hatar), evening: L(b.evening), sameStory: L(b.sameStory),
      end: L(b.sameStory) + 12,
    },
  };
};
export const solutionCues = () => {
  const b = beats();
  const from = b.solution;
  const L = (x: number) => x - from;
  const p = (s: string, n = 1) => {
    const r = findPhrase(s, n);
    return r ? toFrame(r.s) : from;
  };
  return {
    from,
    dur: b.sarcasm - from,
    cues: {
      schedule: [L(p("school", 2)), L(p("government office", 1)), L(p("private sector")), L(b.timing)] as [number, number, number, number],
      // the same-vs-staggered split needs ~1.5 s to read: start it on "फरक गरेर" when "जहाँ possible छ" was cut
      split: L(b.flex - b.keJancha >= 45 ? b.keJancha : b.farak),
      flex: L(b.flex),
      end: L(b.sarcasm),
    },
  };
};

export const appCues = () => {
  const b = beats();
  const actNameSpoken = b.dafa - b.law > 50; // the Act's name is in the narration
  // With the Act's name spoken, the search is typed while it is said. When it was cut, the app
  // comes in just before "जबकि" and the real screens play a little faster (flow 0.7) so दफा १२१
  // is on screen before "असर नपर्ने".
  const from = actNameSpoken ? b.law : b.law - 14;
  const L = (x: number) => x - from;
  const typeStart = actNameSpoken ? Math.min(b.law + 14, b.dafa - 40) : from + 4;
  const typeEnd = actNameSpoken ? b.dafa - 4 : Math.max(b.dafa - 4, typeStart + 24);
  const dafa = actNameSpoken ? b.dafa : Math.max(b.dafa, typeEnd + 4);
  const cues: AppCues = {
    typeStart: L(typeStart),
    typeEnd: L(typeEnd),
    dafa: L(dafa),
    flow: actNameSpoken ? 1 : 0.7,
    mark1: L(b.asar - 16),
    mark1End: L(b.parkLaw - 6),
    mark2: L(b.parkLaw - 2),
    mark2End: L(b.lawEnd - 6),
    end: L(b.solution),
  };
  return { from, dur: b.solution - from, cues };
};
