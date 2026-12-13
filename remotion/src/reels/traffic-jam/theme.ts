import { useEffect, useState } from "react";
import { Easing, interpolate, staticFile, useDelayRender } from "remotion";

// Traffic-jam reel: shared tokens. HelloWokil navy + gold, with a warm Kathmandu street palette
// for the illustrations. Every scene file imports from here so the look stays consistent.
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  // brand
  ink950: "#060b18",
  ink900: "#0b1428",
  ink800: "#0e1a33",
  ink700: "#16264a",
  ink600: "#203566",
  gold: "#E8B954",
  goldHi: "#FFE2A0",
  goldDeep: "#B8862F",
  brass: "#d9b779",
  red: "#E3141F",
  redSoft: "#ff5a52",
  cream: "#FFFDF8",
  paper: "#f7f4ed",
  text: "#C9D3E6",
  textDim: "#8f9bb8",
  marker: "#FFE45C",
  // traffic states
  flow: "#35c47a",
  slow: "#f5a524",
  jam: "#e5383b",
  // Kathmandu street palette (illustrations)
  brick: "#a2543a",
  brickDark: "#7c3b28",
  brickLight: "#c47552",
  ochre: "#d9a25f",
  plaster: "#e9dcc4",
  plasterShade: "#cdbd9f",
  cement: "#9aa0a6",
  asphalt: "#3b3f46",
  asphaltDark: "#2c2f35",
  laneLine: "#f2f2ea",
  haze: "#c9d6e3",
  sky: "#9fc3e0",
  leaf: "#4f8a4b",
  leafDark: "#356338",
  // people
  skin: "#b77b55",
  skinShade: "#985f3e",
  skinLight: "#cf9670",
  hair: "#1c1a1f",
  hairHi: "#3a3540",
};

export const F = {
  // Devanagari display + body (Mukta ExtraBold for headlines), Latin display (Manrope)
  dev: '"Mukta", "Noto Sans Devanagari", sans-serif',
  en: '"Manrope", "Mukta", sans-serif',
};

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  snap: Easing.bezier(0.2, 0.9, 0.1, 1),
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 0→1 over [a, b] (frames), eased.
export const ramp = (f: number, a: number, b: number, e: (t: number) => number = ease.out) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

const DEVANAGARI =
  "U+0900-097F, U+1CD0-1CF4, U+1CF7-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B0A";
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

let loaded: Promise<void> | null = null;
const loadFonts = () => {
  if (!loaded) {
    const faces: [string, string, string, string][] = [
      ["Mukta", "fonts/mukta-devanagari-500-normal.woff2", DEVANAGARI, "500"],
      ["Mukta", "fonts/mukta-devanagari-700-normal.woff2", DEVANAGARI, "700"],
      ["Mukta", "fonts/mukta-devanagari-800-normal.woff2", DEVANAGARI, "800"],
      ["Mukta", "fonts/mukta-latin-500-normal.woff2", LATIN, "500"],
      ["Mukta", "fonts/mukta-latin-700-normal.woff2", LATIN, "700"],
      ["Mukta", "fonts/mukta-latin-800-normal.woff2", LATIN, "800"],
      ["Manrope", "fonts/manrope-latin-600-normal.woff2", LATIN, "600"],
      ["Manrope", "fonts/manrope-latin-800-normal.woff2", LATIN, "800"],
      ["Noto Sans Devanagari", "fonts/NotoSansDevanagari-devanagari.woff2", DEVANAGARI, "400 700"],
      ["Noto Sans Devanagari", "fonts/NotoSansDevanagari-latin.woff2", LATIN, "400 700"],
    ];
    loaded = Promise.all(
      faces.map(([family, file, unicodeRange, weight]) =>
        new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight, unicodeRange, display: "block" }).load(),
      ),
    ).then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
    });
  }
  return loaded;
};

// Holds the render until Mukta/Manrope are ready, so Nepali text never falls back.
export const useTrafficFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading traffic reel fonts"));
  useEffect(() => {
    loadFonts()
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle, continueRender, cancelRender]);
};

// Deterministic pseudo-random in [0, 1).
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
