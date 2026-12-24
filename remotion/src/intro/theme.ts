import { createContext, useContext, useEffect, useState } from "react";
import { Easing, interpolate, staticFile, useCurrentFrame, useDelayRender } from "remotion";

export const FPS = 30, W = 1920, H = 1080;
/** the app was filmed at this size (CSS px), two pixels per px, always the whole screen */
export const UI_W = 1180, UI_H = 760;
/** the narration starts this many seconds into the video (also in sound.py and captions.py); words.json already includes it */
export const DURATION = Math.round(119.6 * FPS);

export const C = { navy: "#0b1835", ink: "#13213f", red: "#e3141f", blue: "#3f74ff", gold: "#f4c361", ice: "#cfe0ff", soft: "#a9bbe0", white: "#ffffff" };
export const FONT = '"Mukta", "Manrope", sans-serif', LATIN = '"Manrope", "Mukta", sans-serif';

export const ease = Easing.bezier(0.45, 0, 0.15, 1), easeOut = Easing.bezier(0.16, 1, 0.3, 1), back = Easing.bezier(0.2, 1.5, 0.4, 1), easeIn = Easing.bezier(0.6, 0, 0.9, 0.4);
/** 0→1 over `d` seconds from `at` (seconds of the whole video) */
export const up = (t: number, at: number, d = 0.45, e: (x: number) => number = easeOut) => interpolate(t, [at, at + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
/** visible between a and b, with soft ends */
export const span = (t: number, a: number, b: number, i = 0.35, o = 0.35) => Math.min(up(t, a, i), 1 - up(t, b - o, o, ease));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** seconds of the whole video */
export const Shift = createContext(0);
export const useT = () => useCurrentFrame() / FPS + useContext(Shift);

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
