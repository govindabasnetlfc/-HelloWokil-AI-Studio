import React from "react";
import captions from "./captions.json";
import { FONT, useNow } from "./theme";

/** captions cut by scripts/introduction/captions.py at natural breaks, never inside a word */
export const CAPTIONS = captions as { a: number; b: number; text: string }[];
export const CaptionBox: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 43, lineHeight: 1.35, color: "#fff", background: "rgba(4,10,28,.92)", boxShadow: "0 0 0 1.5px rgba(200,222,255,.35)", borderRadius: 18, padding: "13px 32px 7px", maxWidth: 1800, textAlign: "center" }}>{text}</div></div>);
export const Subtitles: React.FC = () => { const t = useNow(); const c = CAPTIONS.find((x) => t >= x.a && t < x.b); return c ? <CaptionBox text={c.text} /> : null; };
