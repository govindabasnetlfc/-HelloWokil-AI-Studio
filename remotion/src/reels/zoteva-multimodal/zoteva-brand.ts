import { useEffect, useState } from "react";
import { Easing, interpolate, staticFile, useDelayRender } from "remotion";

// Zoteva explainer look, sampled from the supplied Zoteva reference video and template.
export const Z = {
  navy: "#262262", // top rule, footer, logo body
  ink: "#13172D", // headings and body text
  violet: "#4F3EB3", // highlights, key terms, icons
  violetDeep: "#3B2C96",
  violetSoft: "#F3F2FB", // tinted cards
  violetLine: "#D9D5F3",
  card: "#FDFDFD",
  line: "#E7E5F3",
  muted: "#6B6F86",
  faint: "#A7A9BC",
  green: "#22A06B",
};

export const zFont = '"Poppins", "Noto Sans Devanagari", sans-serif';
export const zSerif = '"Noto Serif Devanagari", Georgia, serif';

export const cardShadow = "0 26px 60px -28px rgba(38, 34, 98, 0.38), 0 2px 6px rgba(38, 34, 98, 0.06)";

// Poppins (OFL) covers Latin and Devanagari, like the reference; League Spartan is the logo's wordmark font.
// Poppins draws Devanagari digits (U+0966-096F) as Western digits, so "१२०" would show as "120".
// Leave those code points to Noto Sans Devanagari, which keeps them Nepali.
const POPPINS_RANGE = "U+0000-0965, U+0970-FFFF";

let loaded: Promise<void> | null = null;
const loadZotevaFonts = () => {
  if (!loaded) {
    const faces: FontFace[] = [
      ["Regular", "400"],
      ["Medium", "500"],
      ["SemiBold", "600"],
      ["Bold", "700"],
      ["ExtraBold", "800"],
    ].map(([file, weight]) => new FontFace("Poppins", `url(${staticFile(`fonts/zoteva/Poppins-${file}.ttf`)})`, { weight, display: "block", unicodeRange: POPPINS_RANGE }));
    faces.push(new FontFace("League Spartan", `url(${staticFile("fonts/zoteva/LeagueSpartan.ttf")})`, { weight: "100 900", display: "block" }));
    loaded = Promise.all(faces.map((f) => f.load())).then((fs) => fs.forEach((f) => document.fonts.add(f)));
  }
  return loaded;
};

export const useZotevaFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading Zoteva fonts"));
  useEffect(() => {
    loadZotevaFonts()
      .then(() => continueRender(handle))
      .catch((err) => cancelRender(err));
  }, [handle, continueRender, cancelRender]);
};

// Motion helpers (time in seconds).
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.6, 0, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const prog = (t: number, a: number, b: number, easing = easeOut) =>
  interpolate(t, [a, b], [0, 1], { ...clamp, easing });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

// Damped spring 0 -> 1 with a small overshoot, starting at `start` seconds.
export const pop = (t: number, start: number, dur = 0.5, overshoot = 0.12) => {
  if (t <= start) return 0;
  const x = Math.min(1, (t - start) / dur);
  const base = easeOut(x);
  return base + overshoot * Math.sin(Math.PI * x) * (1 - x) * 2.2;
};

// Piecewise keyframes for several numeric properties.
export type Keys<T extends string> = [number, Record<T, number>][];
export const track = <T extends string>(t: number, keys: Keys<T>, easing = easeInOut): Record<T, number> => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t <= t1) {
      const p = easing(Math.min(1, Math.max(0, (t - t0) / Math.max(1e-6, t1 - t0))));
      const out = {} as Record<T, number>;
      for (const k of Object.keys(a) as T[]) out[k] = mix(a[k], b[k] ?? a[k], p);
      return out;
    }
  }
  return keys[keys.length - 1][1];
};
