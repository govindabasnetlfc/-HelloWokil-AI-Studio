import type React from "react";
import { useEffect, useState } from "react";
import { Easing, staticFile, useDelayRender } from "remotion";

// HelloWokil brand tokens, taken from hellowokil.com's own CSS variables.
export const colors = {
  ink950: "#0b1428",
  ink900: "#0e1a33",
  ink800: "#16264a",
  ink700: "#203566",
  onInk: "#ffffff",
  onInk2: "#c8d0e4",
  onInk3: "#9aa6c4",
  brass: "#d9b779",
  brassInk: "#8a6a2c",
  paper: "#f7f4ed",
  paper2: "#efe8d8",
  cardWarm: "#fffdf8",
  line: "#e4dfd3",
  heading: "#121a2e",
  text: "#4a5168",
  muted: "#5f667b",
  seal: "#b3263e",
  highlight: "#f6e7b8",
};

export const heroGradient =
  "radial-gradient(120% 90% at 85% 10%, rgba(32,53,102,.9) 0%, rgba(32,53,102,0) 60%), linear-gradient(165deg, #13234a 0%, #0e1a33 55%, #0b1428 100%)";

export const fonts = {
  serif: '"Noto Serif Devanagari", serif',
  sans: '"Noto Sans Devanagari", sans-serif',
};

// Frosted glass (see the hellowokil-reel-style skill).
export const glass: React.CSSProperties = {
  backgroundColor: "rgba(255, 255, 255, 0.10)",
  backdropFilter: "blur(22px) saturate(140%)",
  border: "1px solid rgba(255, 255, 255, 0.22)",
  boxShadow: "0 24px 60px -20px rgba(4, 10, 24, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.18)",
  borderRadius: 28,
};

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

// Same files and unicode ranges as Google Fonts serves to hellowokil.com.
const DEVANAGARI =
  "U+0900-097F, U+1CD0-1CF4, U+1CF7-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B0A";
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

let fontsLoaded: Promise<void> | null = null;
const loadBrandFonts = () => {
  if (!fontsLoaded) {
    const faces = [
      ["Noto Sans Devanagari", "fonts/NotoSansDevanagari-devanagari.woff2", DEVANAGARI],
      ["Noto Sans Devanagari", "fonts/NotoSansDevanagari-latin.woff2", LATIN],
      ["Noto Serif Devanagari", "fonts/NotoSerifDevanagari-devanagari.woff2", DEVANAGARI],
      ["Noto Serif Devanagari", "fonts/NotoSerifDevanagari-latin.woff2", LATIN],
    ].map(
      ([family, file, unicodeRange]) =>
        new FontFace(family, `url(${staticFile(file)}) format("woff2")`, {
          weight: "400 700",
          unicodeRange,
          display: "block",
        }),
    );
    fontsLoaded = Promise.all(faces.map((f) => f.load())).then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
    });
  }
  return fontsLoaded;
};

// Holds the render until the brand fonts are ready, so Nepali text never falls back.
export const useBrandFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading HelloWokil fonts"));
  useEffect(() => {
    loadBrandFonts()
      .then(() => continueRender(handle))
      .catch((err) => cancelRender(err));
  }, [handle, continueRender, cancelRender]);
};
