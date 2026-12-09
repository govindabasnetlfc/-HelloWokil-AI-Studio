import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "./theme";

// Kinetic typography for the traffic reel. All pieces take `at` (local frame the word is spoken)
// and animate from there; nothing moves before `at`.

const isLatin = (s: string) => /^[\x00-\x7F]+$/.test(s.replace(/[?!।,]/g, ""));
export const fontFor = (s: string) => (isLatin(s) ? F.en : F.dev);

// Big word that lands with a short overshoot, motion blur and a camera nudge.
export const Slam: React.FC<{
  text: string;
  at: number;
  size?: number;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
  glow?: string;
  tracking?: number;
}> = ({ text, at, size = 150, color = "#fff", weight = 800, style, glow, tracking }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 210, mass: 0.7 } });
  const scale = interpolate(s, [0, 1], [1.55, 1]);
  const blur = interpolate(f - at, [0, 5], [14, 0], clamp);
  const op = interpolate(f - at, [0, 3], [0, 1], clamp);
  return (
    <div
      style={{
        fontFamily: fontFor(text),
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.02,
        color,
        letterSpacing: tracking ?? (isLatin(text) ? -2 : 0),
        transform: `scale(${scale})`,
        filter: `blur(${blur}px)`,
        opacity: op,
        textShadow: glow ?? "0 10px 40px rgba(0,0,0,.55)",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// Words rise into view through a mask, one after another (each word on its own spoken frame).
export const MaskWords: React.FC<{
  words: { t: string; at: number; color?: string; size?: number; font?: string }[];
  size?: number;
  color?: string;
  gap?: number;
  align?: "left" | "center" | "right";
  weight?: number;
  style?: React.CSSProperties;
}> = ({ words, size = 96, color = "#fff", gap = 0.28, align = "center", weight = 800, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : align === "left" ? "flex-start" : "flex-end", columnGap: size * gap, rowGap: size * 0.05, ...style }}>
      {words.map((w, i) => {
        const p = ramp(f, w.at, w.at + 9, ease.snap);
        const sz = w.size ?? size;
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: sz * 0.12, paddingTop: sz * 0.06 }}>
            <div
              style={{
                fontFamily: w.font ?? fontFor(w.t),
                fontWeight: weight,
                fontSize: sz,
                lineHeight: 1.08,
                color: w.color ?? color,
                transform: `translateY(${(1 - p) * 110}%)`,
                opacity: f < w.at ? 0 : 1,
                textShadow: "0 8px 30px rgba(0,0,0,.5)",
                whiteSpace: "nowrap",
              }}
            >
              {w.t}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Yellow marker that sweeps behind text from left to right between `at` and `at + dur`.
export const Marker: React.FC<{ at: number; dur?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at,
  dur = 12,
  color = C.marker,
  children,
  style,
}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.inOut);
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span
        style={{
          position: "absolute",
          left: -6,
          right: -6,
          top: "18%",
          bottom: "4%",
          background: color,
          borderRadius: 6,
          transformOrigin: "left center",
          transform: `scaleX(${p}) skewX(-6deg)`,
          opacity: 0.92,
        }}
      />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

// Small glass label chip.
export const Chip: React.FC<{ children: React.ReactNode; at: number; tone?: "glass" | "gold" | "red" | "dark"; size?: number; style?: React.CSSProperties }> = ({
  children,
  at,
  tone = "glass",
  size = 34,
  style,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 16, stiffness: 180 } });
  const bg =
    tone === "gold"
      ? `linear-gradient(135deg, ${C.goldHi}, ${C.gold})`
      : tone === "red"
        ? `linear-gradient(135deg, #ff6b5e, ${C.red})`
        : tone === "dark"
          ? "rgba(6,11,24,.78)"
          : "rgba(255,255,255,.14)";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: `${size * 0.32}px ${size * 0.7}px`,
        borderRadius: 999,
        background: bg,
        backdropFilter: tone === "glass" ? "blur(18px) saturate(150%)" : undefined,
        border: tone === "glass" ? "1.5px solid rgba(255,255,255,.32)" : "1px solid rgba(255,255,255,.12)",
        color: tone === "gold" ? C.ink900 : "#fff",
        fontFamily: F.dev,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.1,
        boxShadow: "0 14px 40px -12px rgba(0,0,0,.55)",
        transform: `translateY(${(1 - s) * 24}px) scale(${0.9 + 0.1 * s})`,
        opacity: Math.min(1, s * 1.4),
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Large frosted-glass question mark that refracts whatever is behind it.
export const GlassQuestion: React.FC<{ at: number; size?: number; style?: React.CSSProperties }> = ({ at, size = 520, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 120, mass: 0.9 } });
  const wob = Math.sin((f - at) / 9) * 3;
  return (
    <div
      style={{
        width: size,
        height: size * 1.25,
        position: "relative",
        transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -18 + wob}deg)`,
        opacity: Math.min(1, s * 1.6),
        ...style,
      }}
    >
      {/* refraction: blur + saturation of the footage behind, clipped to the glyph */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backdropFilter: "blur(14px) saturate(170%) brightness(1.18)",
          WebkitMaskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(qSvg("#000"))}")`,
          maskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(qSvg("#000"))}")`,
          maskSize: "100% 100%",
          WebkitMaskSize: "100% 100%",
        }}
      />
      <svg viewBox="0 0 200 250" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id="gq-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.42} />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity={0.08} />
            <stop offset="1" stopColor={C.goldHi} stopOpacity={0.3} />
          </linearGradient>
          <linearGradient id="gq-edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
            <stop offset="0.6" stopColor="#ffffff" stopOpacity={0.2} />
            <stop offset="1" stopColor={C.gold} stopOpacity={0.9} />
          </linearGradient>
        </defs>
        <path d={Q_PATH} fill="url(#gq-fill)" stroke="url(#gq-edge)" strokeWidth={3} />
        <circle cx={100} cy={218} r={20} fill="url(#gq-fill)" stroke="url(#gq-edge)" strokeWidth={3} />
        {/* specular highlight */}
        <path d="M58 70 C62 42 86 26 112 28" fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={6} strokeLinecap="round" />
      </svg>
    </div>
  );
};
const Q_PATH =
  "M40 78 C40 34 72 8 104 8 C142 8 168 34 168 70 C168 104 146 118 126 132 C112 142 110 150 110 168 L110 178 L86 178 L86 164 C86 138 96 126 116 112 C134 99 142 90 142 72 C142 50 126 34 104 34 C80 34 66 50 66 78 Z";
const qSvg = (fill: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 250' preserveAspectRatio='none'><path d='${Q_PATH}' fill='${fill}'/><circle cx='100' cy='218' r='20' fill='${fill}'/></svg>`;

// A rubber-stamp style word (for "SAME STORY!").
export const Stamp: React.FC<{ text: string; at: number; size?: number; color?: string; rotate?: number; style?: React.CSSProperties }> = ({
  text,
  at,
  size = 120,
  color = C.red,
  rotate = -6,
  style,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  return (
    <div
      style={{
        display: "inline-block",
        padding: `${size * 0.08}px ${size * 0.28}px`,
        border: `${size * 0.07}px solid ${color}`,
        borderRadius: size * 0.16,
        color,
        fontFamily: fontFor(text),
        fontWeight: 800,
        fontSize: size,
        letterSpacing: isLatin(text) ? -1 : 0,
        lineHeight: 1.05,
        transform: `rotate(${rotate}deg) scale(${interpolate(s, [0, 1], [2.2, 1])})`,
        opacity: Math.min(1, s * 2),
        background: "rgba(10,6,8,.28)",
        backdropFilter: "blur(6px)",
        boxShadow: `0 0 0 4px rgba(255,255,255,.06), 0 24px 60px -10px rgba(0,0,0,.6)`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// Thin animated underline that draws itself.
export const Underline: React.FC<{ at: number; width: number; color?: string; thick?: number; dur?: number }> = ({ at, width, color = C.red, thick = 12, dur = 10 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.out);
  return <div style={{ width: width * p, height: thick, borderRadius: thick, background: color, boxShadow: `0 0 24px ${color}` }} />;
};
