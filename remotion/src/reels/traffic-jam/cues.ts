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
  const span = b.ghar - from;
  // four alarm settings: 8:00 shown at once, then 7:30, 7:00, 6:30 spread up to "घरबाट"
  const steps: [number, number, number, number] = [0, Math.round(span * 0.3), Math.round(span * 0.6), Math.round(span * 0.88)];
  return { from, dur: b.final - from, steps, look: b.ghar - from };
};
export const cityCues = () => {
  const b = beats();
  const from = b.think;
  const L = (x: number) => x - from;
  return {
    from,
    dur: b.sameStory - from + 12,
    cues: {
      sat: L(b.sat), sun: L(b.sun), bida: L(b.bida), govt: L(b.govt), school: L(b.school), parents: L(b.parents),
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
      split: L(b.keJancha),
      flex: L(b.flex),
      end: L(b.sarcasm),
    },
  };
};

export const appCues = () => {
  const b = beats();
  // starts on "जबकि", or earlier if the Act's name was cut from the narration (typing needs ~1.5 s)
  const from = Math.min(b.law, b.dafa - 50);
  const L = (x: number) => x - from;
  const cues: AppCues = {
    typeStart: L(Math.min(b.law + 14, b.dafa - 40)),
    typeEnd: L(b.dafa - 4),
    dafa: L(b.dafa),
    mark1: L(b.asar - 16),
    mark1End: L(b.parkLaw - 6),
    mark2: L(b.parkLaw - 2),
    mark2End: L(b.lawEnd - 6),
    end: L(b.solution),
  };
  return { from, dur: b.solution - from, cues };
};

