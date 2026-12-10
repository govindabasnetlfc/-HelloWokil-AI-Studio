import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { fontFor } from "../traffic-jam/Type";

// Shared pieces for the women's-safety reel: dated source cards (frosted glass, the only other glass
// besides the map), attribution rows, word-timed text. Serious tone: no bounce, short eases.

export const isLatin = (s: string) => /^[\x00-\x7F]+$/.test(s.replace(/[?!।,“”]/g, ""));

// Fade/slide in at `at`, out over [out-8, out].
export const useInOut = (at: number, out = Infinity, dist = 26) => {
  const f = useCurrentFrame();
  const i = ramp(f, at, at + 12, ease.out);
  const o = Number.isFinite(out) ? interpolate(f, [out - 8, out], [1, 0], clamp) : 1;
  return { op: Math.min(i, o), y: (1 - i) * dist, i, o };
};

// A highlight that sweeps behind a phrase when it is spoken.
export const Hi: React.FC<{ at: number; children: React.ReactNode; color?: string; dur?: number; ink?: string }> = ({ at, children, color = "rgba(232,185,84,.38)", dur = 10, ink }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.inOut);
  return (
    <span style={{ position: "relative", display: "inline", whiteSpace: "nowrap" }}>
      <span
        style={{
          position: "absolute",
          left: -4,
          right: -4,
          top: "14%",
          bottom: "2%",
          background: color,
          borderRadius: 6,
          transformOrigin: "left center",
          transform: `scaleX(${p})`,
        }}
      />
      <span style={{ position: "relative", color: p > 0.5 && ink ? ink : undefined }}>{children}</span>
    </span>
  );
};

export type Source = {
  outlet: string;
  date: string; // as printed on the card (BS and/or AD)
  headline: string;
  url: string; // domain/path shown small
  kind?: string; // "समाचार" | "अदालत" | "प्रहरी" …
};

// Dated source card: outlet + date on top, the verbatim headline, the address underneath.
export const SourceCard: React.FC<{
  src: Source;
  at: number;
  out?: number;
  width?: number;
  size?: number;
  headline?: React.ReactNode; // the headline with <Hi> marks, if any
  note?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ src, at, out = Infinity, width = 940, size = 50, headline, note, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at - 1) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 22, stiffness: 150 } });
  const o = Number.isFinite(out) ? interpolate(f, [out - 8, out], [1, 0], clamp) : 1;
  return (
    <div
      style={{
        width,
        padding: "30px 38px 28px",
        borderRadius: 34,
        background: "linear-gradient(160deg, rgba(255,255,255,.16), rgba(255,255,255,.06))",
        backdropFilter: "blur(22px) saturate(140%)",
        border: "1.5px solid rgba(255,255,255,.24)",
        boxShadow: "0 40px 90px -30px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,255,255,.25)",
        opacity: Math.min(1, s * 1.5) * o,
        transform: `translateY(${(1 - s) * 60}px)`,
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 10, height: 34, borderRadius: 4, background: C.gold }} />
          <div style={{ fontFamily: fontFor(src.outlet), fontWeight: 800, fontSize: 34, color: C.goldHi, letterSpacing: isLatin(src.outlet) ? 0.5 : 0 }}>{src.outlet}</div>
          {src.kind && (
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: C.ink900, background: C.goldHi, borderRadius: 999, padding: "2px 12px 4px" }}>{src.kind}</div>
          )}
        </div>
        <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 27, color: "#fff", background: "rgba(6,11,24,.55)", border: "1px solid rgba(255,255,255,.2)", borderRadius: 999, padding: "4px 16px 6px", whiteSpace: "nowrap" }}>
          {src.date}
        </div>
      </div>
      <div style={{ marginTop: 18, fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.34, color: "#fff", wordBreak: "keep-all" }}>{headline ?? src.headline}</div>
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10, fontFamily: F.en, fontWeight: 600, fontSize: 22, color: C.textDim }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.textDim} strokeWidth="2">
          <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
          <path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
        </svg>
        <span>{src.url}</span>
      </div>
      {note && <div style={{ marginTop: 12 }}>{note}</div>}
    </div>
  );
};

// "परिवारका अनुसार" style attribution label + the statement, with an optional source line.
export const AttrRow: React.FC<{ label: string; at: number; textAt?: number; out?: number; children: React.ReactNode; src?: string; tone?: "gold" | "red" | "blue"; size?: number }> = ({
  label,
  at,
  textAt,
  out = Infinity,
  children,
  src,
  tone = "gold",
  size = 52,
}) => {
  const f = useCurrentFrame();
  const a = useInOut(at, out, 30);
  const t = ramp(f, textAt ?? at + 4, (textAt ?? at + 4) + 12, ease.out);
  if (f < at - 1) return null;
  const col = tone === "gold" ? C.goldHi : tone === "red" ? "#ff8a80" : "#9cc3ff";
  return (
    <div style={{ opacity: a.op, transform: `translateY(${a.y}px)` }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 18px 8px", borderRadius: 999, border: `2px solid ${col}`, color: col, fontFamily: F.dev, fontWeight: 800, fontSize: 32, background: "rgba(6,11,24,.5)" }}>
        {label}
      </div>
      <div style={{ marginTop: 14, opacity: t, transform: `translateY(${(1 - t) * 14}px)`, fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.3, color: "#fff", textShadow: "0 6px 26px rgba(0,0,0,.55)" }}>{children}</div>
      {src && <div style={{ marginTop: 10, opacity: t, fontFamily: F.dev, fontWeight: 500, fontSize: 24, color: C.textDim }}>{src}</div>}
    </div>
  );
};

// Words that appear one by one as they are spoken (no bounce). words: [text, frame][]
export const SpokenLine: React.FC<{ words: [string, number][]; size?: number; color?: string; weight?: number; align?: "left" | "center"; lh?: number; dimFuture?: boolean }> = ({
  words,
  size = 72,
  color = "#fff",
  weight = 800,
  align = "center",
  lh = 1.25,
  dimFuture = false,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ textAlign: align, fontFamily: F.dev, fontWeight: weight, fontSize: size, lineHeight: lh, color, wordBreak: "keep-all" }}>
      {words.map(([w, a], i) => {
        const p = ramp(f, a - 2, a + 7, ease.out);
        return (
          <span key={i} style={{ display: "inline-block", marginRight: i < words.length - 1 ? size * 0.26 : 0, fontFamily: isLatin(w) ? F.en : F.dev, opacity: dimFuture ? 0.22 + 0.78 * p : p, transform: `translateY(${(1 - p) * 16}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// Small honest tag ("उदाहरणका लागि बनाइएको दृश्य").
export const DemoTag: React.FC<{ children: React.ReactNode; at?: number; style?: React.CSSProperties }> = ({ children, at = 0, style }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 14px 8px",
        borderRadius: 10,
        background: "rgba(6,11,24,.66)",
        border: "1px solid rgba(255,255,255,.18)",
        color: C.text,
        fontFamily: F.dev,
        fontWeight: 600,
        fontSize: 24,
        opacity: p,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Dark brand backdrop with a faint gold glow (for the text-led scenes).
export const Backdrop: React.FC<{ glow?: string; y?: number }> = ({ glow = "rgba(232,185,84,.10)", y = 40 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(70% 45% at 50% ${y}%, ${glow}, rgba(0,0,0,0) 70%), linear-gradient(180deg, #02050b 0%, #071227 55%, #050a16 100%)`,
    }}
  />
);
