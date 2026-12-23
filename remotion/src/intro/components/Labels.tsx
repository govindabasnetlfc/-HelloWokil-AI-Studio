import React from "react";
import { Img, staticFile } from "remotion";
import captions from "../captions.json";
import { C, FONT, LATIN, span, up } from "../theme";
import { FRAME, useT, useZoom } from "./Screen";

export type Feature = { n: string; ne: string; en: string; from: number; to: number; /** the English name makes room at this time */ enTo?: number };

/** FeatureLabel: number, Nepali name and English name in the band above the app */
export const FeatureLabel: React.FC<{ f: Feature }> = ({ f }) => {
  const t = useT(); const o = span(t, f.from, f.to + 0.12, 0.45, 0.25); if (o <= 0) return null; const p = up(t, f.from, 0.5);
  return <div style={{ position: "absolute", left: FRAME.x + 2, top: 0, height: FRAME.y, display: "flex", alignItems: "center", gap: 16, opacity: o, transform: `translateY(${(1 - p) * 14}px)`, fontFamily: FONT, color: C.navy, whiteSpace: "nowrap" }}>
    <span style={{ background: C.red, color: "#fff", fontFamily: LATIN, fontWeight: 800, fontSize: 24, lineHeight: "40px", height: 40, padding: "0 13px", borderRadius: 11 }}>{f.n}</span>
    <span style={{ fontWeight: 800, fontSize: 42, lineHeight: "60px", paddingTop: 5 }}>{f.ne}</span>
    <span style={{ width: 2, height: 28, background: C.line, opacity: f.enTo ? 1 - up(t, f.enTo, 0.3) : 1 }} />
    <span style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 27, color: C.soft, opacity: f.enTo ? 1 - up(t, f.enTo, 0.3) : 1 }}>{f.en}</span>
  </div>;
};

/** SectionIndicator: nine small steps, the current one filled */
export const SectionIndicator: React.FC<{ list: Feature[] }> = ({ list }) => {
  const t = useT(); const a = list[0].from, z = list[list.length - 1].to; const o = span(t, a, z, 0.5, 0.4); if (o <= 0) return null;
  return <div style={{ position: "absolute", right: FRAME.x + 158, top: 0, height: FRAME.y, display: "flex", alignItems: "center", gap: 8, opacity: o }}>
    {list.map((f) => { const p = Math.min(1, Math.max(0, (t - f.from) / (f.to - f.from))); const on = t >= f.from && t < f.to; return <div key={f.n} style={{ width: on ? 54 : 18, height: 7, borderRadius: 4, background: "rgba(19,33,63,.16)", overflow: "hidden" }}><div style={{ width: `${p * 100}%`, height: "100%", background: t >= f.to ? "rgba(19,33,63,.55)" : C.red }} /></div>; })}
  </div>;
};

/** the official logo with no box behind it */
export const Logo: React.FC<{ w: number; style?: React.CSSProperties }> = ({ w, style }) => <Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ width: w, height: (w * 763) / 1285, ...style }} />;
export const CornerLogo: React.FC<{ from: number; to: number }> = ({ from, to }) => { const o = span(useT(), from, to, 0.5, 0.4); return o > 0 ? <Logo w={112} style={{ position: "absolute", right: FRAME.x + 4, top: (FRAME.y - 66) / 2, opacity: o }} /> : null; };

/** a short name for the part of the screen in focus; its bottom left corner sits at (x, y) of the filmed screen and it keeps its size */
export const Callout: React.FC<{ x: number; y: number; from: number; to: number; children: React.ReactNode; tone?: "navy" | "red" }> = ({ x, y, from, to, children, tone = "navy" }) => {
  const t = useT(), s = useZoom(); const o = span(t, from, to, 0.35, 0.25); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: x, bottom: 810 - y, transformOrigin: "0 100%", transform: `scale(${1 / s}) translateY(${(1 - up(t, from, 0.4)) * 12}px)`, opacity: o, whiteSpace: "nowrap", fontFamily: FONT, fontWeight: 700, fontSize: 31, lineHeight: "36px", color: "#fff", background: tone === "red" ? C.red : C.navy, padding: "9px 20px 5px", borderRadius: 13, boxShadow: "0 12px 28px -10px rgba(11,24,53,.5)" }}>{children}</div>;
};
/** the same chip placed on the video itself */
export const Tag: React.FC<{ from: number; to: number; style: React.CSSProperties; children: React.ReactNode; size?: number }> = ({ from, to, style, children, size = 34 }) => {
  const t = useT(); const o = span(t, from, to, 0.4, 0.3); if (o <= 0) return null;
  return <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.25, color: "#fff", background: "rgba(11,24,53,.92)", padding: `${size * 0.36}px ${size * 0.75}px ${size * 0.26}px`, borderRadius: size * 0.5, boxShadow: "0 18px 40px -14px rgba(11,24,53,.55)", whiteSpace: "nowrap", opacity: o, transform: `translateY(${(1 - up(t, from, 0.45)) * 16}px)`, ...style }}>{children}</div>;
};

/** captions cut by scripts/introduction/captions.py at natural breaks, never inside a word */
export const CAPTIONS = captions as { a: number; b: number; text: string }[];
export const CaptionBox: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 43, lineHeight: 1.35, color: "#fff", background: "rgba(8,16,36,.8)", borderRadius: 14, padding: "12px 28px 6px", maxWidth: 1640, textAlign: "center" }}>{text}</div></div>);
export const Subtitles: React.FC = () => { const t = useT(); const c = CAPTIONS.find((x) => t >= x.a && t < x.b); return c ? <CaptionBox text={c.text} /> : null; };
