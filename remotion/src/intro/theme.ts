import { createContext, useContext, useEffect, useState } from "react";
import warp from "./warp.json";
import { Easing, interpolate, staticFile, useCurrentFrame, useDelayRender } from "remotion";

export const FPS = 30, W = 1920, H = 1080;
/** the app was filmed at this size (CSS px), two pixels per px, always the whole screen */
export const UI_W = 1180, UI_H = 760;
export const DURATION = Math.round(warp.duration * FPS);

export const C = { navy: "#0b1835", ink: "#13213f", red: "#e3141f", blue: "#3f74ff", gold: "#f4c361", ice: "#cfe0ff", soft: "#a9bbe0", white: "#ffffff" };
export const FONT = '"Mukta", "Manrope", sans-serif', LATIN = '"Manrope", "Mukta", sans-serif';

export const ease = Easing.bezier(0.45, 0, 0.15, 1), easeOut = Easing.bezier(0.16, 1, 0.3, 1), back = Easing.bezier(0.2, 1.5, 0.4, 1), easeIn = Easing.bezier(0.6, 0, 0.9, 0.4);
/** 0→1 over `d` seconds from `at` (seconds of the whole video) */
export const up = (t: number, at: number, d = 0.45, e: (x: number) => number = easeOut) => interpolate(t, [at, at + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
/** visible between a and b, with soft ends */
export const span = (t: number, a: number, b: number, i = 0.35, o = 0.35) => Math.min(up(t, a, i), 1 - up(t, b - o, o, ease));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Every scene keeps the time it was drawn with. The bridge before "आज" was added later: voice.py writes which drawn moment
 *  belongs to which moment of the finished video. The pictures wait at the nine tiles during the bridge. */
const drawn = (n: number) => { const k = warp.knots; for (let i = 1; i < k.length; i++) if (n < k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i]; return x + ((n - a) / (b - a)) * (y - x); } return k[k.length - 1][1] + n - k[k.length - 1][0]; };
/** anything inside <Real.Provider value> counts in seconds of the finished video */
export const Real = createContext(false);
export const useNow = () => useCurrentFrame() / FPS;
export const useT = () => { const n = useNow(); return useContext(Real) ? n : drawn(n); };

const DEV = "U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF", LAT = "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC, U+2122, U+2212";
let ready: Promise<unknown> | null = null;
export const useFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    ready ??= Promise.all(([["Mukta", "mukta-devanagari", DEV, [500, 700, 800]], ["Mukta", "mukta-latin", LAT, [500, 700, 800]], ["Manrope", "manrope-latin", LAT, [600, 800]]] as [string, string, string, number[]][])
      .flatMap(([f, file, range, ws]) => ws.map((w) => new FontFace(f, `url(${staticFile(`fonts/${file}-${w}-normal.woff2`)}) format("woff2")`, { weight: String(w), unicodeRange: range }).load().then((x) => document.fonts.add(x)))));
    ready.then(() => continueRender(h)).catch(cancelRender);
  }, [h, continueRender, cancelRender]);
};
