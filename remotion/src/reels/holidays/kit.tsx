import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import avail from "./avail.json";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";

export { Hit, Label, Glass, SpokenLine, usePop, useShake, dev } from "../safe-nepal/kit";
export { Range, Tag, Slam } from "../silicon-valley/kit";

// Holiday reel palette (owner brief): deep navy, bright yellow, holiday red, soft blue weekends,
// mint for "works", electric blue data. Same keys as the 4G kit, so its parts drop in.
export const L = {
  night: "#050b18",
  navy: "#09172F",
  navy2: "#10264b",
  ink: "#0b1a35",
  cyan: "#3185FF", // electric blue: data, network, UI
  cyanHi: "#a9cdff",
  yellow: "#FFD447",
  warm: "#ffc86b",
  warmHi: "#ffe6a8",
  led: "#e4f6ff",
  red: "#FF414D",
  redDeep: "#b81a28",
  white: "#ffffff",
  dim: "#8f9bb8",
  text: "#C9D3E6",
  ivory: "#fffdf8",
  week: "#7FB2FF", // weekend days: soft blue
  weekDeep: "#2f62c4",
  work: "#E9EEF8", // working days
  green: "#37E9B0", // mint: working, valid, OK
};

export const isEn = (s: string) => /^[\x00-\x7F\s]+$/.test(s);
export const font = (s: string) => (isEn(s) ? F.en : F.dev);

// ---------- media ----------
const HAVE = new Set(avail as string[]);
export const has = (src: string) => HAVE.has(src);
const GRADE = {
  day: "contrast(1.05) saturate(1.05) brightness(1.0)",
  night: "contrast(1.12) saturate(.9) brightness(.78)",
  cool: "contrast(1.08) saturate(.85) brightness(.86) hue-rotate(8deg)",
  warm: "contrast(1.06) saturate(1.1) brightness(1.0) sepia(.1)",
  mute: "contrast(1.0) saturate(.45) brightness(.72)",
  tech: "contrast(1.1) saturate(1.2) brightness(1.45) hue-rotate(6deg)",
  doc: "contrast(1.04) saturate(.95) brightness(.96)",
} as const;
export type Grade = keyof typeof GRADE;
export const url = (src: string) => staticFile(src.startsWith("reels/") ? src : `footage/${src}`);

export const Media: React.FC<{
  src: string;
  dur?: number;
  from?: number;
  rate?: number;
  zoom?: [number, number];
  pan?: [number, number];
  panY?: [number, number];
  grade?: Grade;
  pos?: string;
  blur?: number;
  fit?: "cover" | "contain";
  style?: React.CSSProperties;
  fallback?: React.ReactNode;
  volume?: number;
}> = ({ src, dur = 90, from = 0, rate = 1, zoom = [1.04, 1.12], pan = [0, 0], panY = [0, 0], grade = "day", pos = "center", blur = 0, fit = "cover", style, fallback = null, volume = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!HAVE.has(src)) return <>{fallback}</>;
  const p = interpolate(f, [0, Math.max(1, dur)], [0, 1], { ...clamp, easing: ease.inOut });
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = pan[0] + (pan[1] - pan[0]) * p;
  const y = panY[0] + (panY[1] - panY[0]) * p;
  const media = /\.(mp4|webm|mov)$/i.test(src) ? (
    <OffthreadVideo src={url(src)} muted={!volume} volume={volume} trimBefore={Math.round(from * fps)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos }} />
  ) : (
    <Img src={url(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, filter: `${GRADE[grade]}${blur ? ` blur(${blur}px)` : ""}` }}>{media}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// Media on the absolute timeline [a, b): its own Sequence, so a clip starts at `from` s.
export const MediaAt: React.FC<React.ComponentProps<typeof Media> & { a: number; b: number; fadeIn?: number; fadeOut?: number }> = ({ a, b, fadeIn = 0, fadeOut = 0, ...rest }) => (
  <Sequence from={a} durationInFrames={Math.max(1, b - a)} name={rest.src} layout="absolute-fill">
    <Edge len={b - a} fadeIn={fadeIn} fadeOut={fadeOut}>
      <Media {...rest} dur={rest.dur ?? b - a} />
    </Edge>
  </Sequence>
);
const Edge: React.FC<{ len: number; fadeIn: number; fadeOut: number; children: React.ReactNode }> = ({ len, fadeIn, fadeOut, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(fadeIn ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1, fadeOut ? interpolate(f, [len - fadeOut, len], [1, 0], clamp) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// A crop of a real capture shown at width w. crop = [x, y, w, h] in source px.
export const Crop: React.FC<{ src: string; srcW: number; crop: [number, number, number, number]; w: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, srcW, crop, w, style, children }) => {
  const k = w / crop[2];
  return (
    <div style={{ position: "relative", width: w, height: crop[3] * k, overflow: "hidden", ...style }}>
      {has(src) ? <Img src={url(src)} style={{ position: "absolute", left: -crop[0] * k, top: -crop[1] * k, width: srcW * k, height: "auto" }} /> : <div style={{ position: "absolute", inset: 0, background: "#e8ecf3" }} />}
      {children ? <div style={{ position: "absolute", inset: 0 }}>{children}</div> : null}
    </div>
  );
};

// Marker sweep in Crop coordinates.
export const Mark: React.FC<{ at: number; dur?: number; k: number; x: number; y: number; w: number; h: number; color?: string; crop: [number, number, number, number] }> = ({ at, dur = 14, k, x, y, w, h, color = "rgba(255,214,0,.55)", crop }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.inOut);
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: (x - crop[0]) * k, top: (y - crop[1]) * k, width: w * k * p, height: h * k, background: color, mixBlendMode: "multiply", borderRadius: 4 }} />;
};

// ---------- type ----------
// A word that pops in on its spoken frame (spring overshoot, motion blur) and can flicker out.
export const Pop: React.FC<{ text: string; at: number; size: number; color?: string; glow?: string; out?: number; weight?: number; style?: React.CSSProperties; flickerOut?: boolean }> = ({
  text,
  at,
  size,
  color = "#fff",
  glow,
  out = Infinity,
  weight = 800,
  style,
  flickerOut = false,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || f > out + 10) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 220, mass: 0.7 } });
  let o = Math.min(1, (f - at) / 3);
  if (Number.isFinite(out) && f >= out) {
    if (flickerOut) {
      const k = f - out;
      o = [1, 0.15, 0.9, 0.05, 0.6, 0, 0.3, 0, 0, 0, 0][Math.min(10, k)];
    } else o *= 1 - ramp(f, out, out + 8);
  }
  return (
    <div
      style={{
        fontFamily: font(text),
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.08,
        color,
        letterSpacing: isEn(text) ? -1 : 0,
        whiteSpace: "pre-line",
        textAlign: "center",
        opacity: o,
        transform: `scale(${interpolate(s, [0, 1], [1.5, 1])})`,
        filter: `blur(${interpolate(f - at, [0, 5], [10, 0], clamp)}px)`,
        textShadow: glow ? `0 0 18px ${glow}, 0 0 46px ${glow}, 0 8px 30px rgba(0,0,0,.6)` : "0 8px 30px rgba(0,0,0,.6)",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// Neon sign word: glows on, buzzes, then flickers off at `off`.
export const Neon: React.FC<{ text: string; at: number; off?: number; size: number; color?: string; style?: React.CSSProperties }> = ({ text, at, off = Infinity, size, color = L.cyan, style }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = f - at;
  const on = [0.2, 0.9, 0.3, 1, 1, 0.7, 1][Math.min(6, k)];
  let o = k < 7 ? on : 0.92 + 0.08 * Math.sin(f * 1.7) * Math.sin(f * 0.31);
  if (f >= off) {
    const j = f - off;
    o = [0.9, 0.1, 0.7, 0.05, 0.45, 0, 0.18, 0, 0, 0][Math.min(9, j)];
  }
  const dead = f >= off + 6;
  return (
    <div
      style={{
        fontFamily: font(text),
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: isEn(text) ? 2 : 0,
        color: dead ? "rgba(120,140,170,.18)" : "#f4fdff",
        textAlign: "center",
        WebkitTextStroke: dead ? `2px rgba(120,140,170,.28)` : `2px ${color}`,
        textShadow: dead ? "none" : `0 0 10px ${color}, 0 0 28px ${color}, 0 0 70px ${color}`,
        opacity: dead ? 1 : Math.max(0.05, o),
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// Glass panel on the night palette (frosted, thin cyan edge).
export const Pane: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties; edge?: string }> = ({ children, style, edge = "rgba(169,205,255,.22)" }) => (
  <div
    style={{
      position: "absolute",
      borderRadius: 32,
      overflow: "hidden",
      background: "rgba(10,20,44,.5)",
      backdropFilter: "blur(20px) saturate(140%)",
      border: `1.5px solid ${edge}`,
      boxShadow: "0 30px 80px -30px rgba(0,0,0,.85), inset 0 1px 0 rgba(255,255,255,.08)",
      ...style,
    }}
  >
    {children}
  </div>
);

// Small honest label inside a frame ("प्रस्तावित", "प्रतीकात्मक").
export const Note: React.FC<{ children: React.ReactNode; at?: number; style?: React.CSSProperties; tone?: "dark" | "light" | "red" | "yellow" }> = ({ children, at = 0, style, tone = "dark" }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 8);
  const bg = { dark: "rgba(6,11,24,.7)", light: "rgba(255,253,248,.92)", red: "rgba(196,22,35,.92)", yellow: "rgba(255,207,74,.95)" }[tone];
  const fg = { dark: L.text, light: "#4b5875", red: "#fff", yellow: L.ink }[tone];
  return (
    <div style={{ position: "absolute", opacity: p, padding: "5px 14px 7px", borderRadius: 10, background: bg, border: tone === "dark" ? "1px solid rgba(255,255,255,.18)" : "none", color: fg, fontFamily: F.dev, fontWeight: 700, fontSize: 22, whiteSpace: "nowrap", ...style }}>
      {children}
    </div>
  );
};

// Bright cut flash, cyan/white electrical pop, used on blackouts and restorations.
export const Zap: React.FC<{ at: number; color?: string; max?: number; dur?: number }> = ({ at, color = "#dff8ff", max = 0.5, dur = 6 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const o = interpolate(f, [at, at + 1, at + dur], [0, max, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

// Fine dust motes in light (for lit rooms) / cold breath particles.
export const Motes: React.FC<{ n?: number; color?: string; seed?: number; w?: number; h?: number; amount?: number }> = ({ n = 24, color = "rgba(255,230,170,.7)", seed = 3, w = 1080, h = 1920, amount = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, opacity: amount, pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = (rand(seed + i * 3.1) * w + Math.sin(f / 50 + i) * 30 + f * 0.3) % w;
        const y = (rand(seed + i * 7.7) * h - f * (0.4 + rand(i + seed) * 0.6) + h * 10) % h;
        const r = 1.2 + rand(i * 1.3 + seed) * 2.4;
        return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.25 + 0.5 * rand(i * 5.3 + seed)} />;
      })}
    </svg>
  );
};

export const D = "०१२३४५६७८९";

// ---------- document viewer ----------
// A real capture inside a fixed viewport; the camera moves between focus rects (source px) on cue,
// and marker sweeps / rings sit on the exact words in source coordinates.
export type Rect = [number, number, number, number];
export const Doc: React.FC<{
  src: string;
  srcW: number;
  srcH: number;
  w: number;
  h: number;
  keys: { at: number; r: Rect; dur?: number }[];
  marks?: { at: number; r: Rect; color?: string; dur?: number; ring?: boolean }[];
  style?: React.CSSProperties;
  bg?: string;
}> = ({ src, srcW, srcH, w, h, keys, marks = [], style, bg = "#fff" }) => {
  const f = useCurrentFrame();
  let r = keys[0].r;
  for (let i = 1; i < keys.length; i++) {
    const p = ramp(f, keys[i].at, keys[i].at + (keys[i].dur ?? 18), ease.inOut);
    if (p <= 0) break;
    r = r.map((v, j) => v + (keys[i].r[j] - v) * p) as Rect;
  }
  const s = Math.min(w / r[2], h / r[3]);
  const tx = w / 2 - (r[0] + r[2] / 2) * s;
  const ty = h / 2 - (r[1] + r[3] / 2) * s;
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: bg, ...style }}>
      <div style={{ position: "absolute", left: tx, top: ty, width: srcW * s, height: srcH * s }}>
        {has(src) ? <Img src={url(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : <div style={{ position: "absolute", inset: 0, background: "#e8ecf3" }} />}
        {marks.map((m, i) => {
          const p = ramp(f, m.at, m.at + (m.dur ?? 12), ease.inOut);
          if (p <= 0) return null;
          if (m.ring) {
            const pad = 8 / s;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: (m.r[0] - pad) * s,
                  top: (m.r[1] - pad) * s,
                  width: (m.r[2] + 2 * pad) * s,
                  height: (m.r[3] + 2 * pad) * s,
                  border: `${5}px solid ${m.color ?? L.red}`,
                  borderRadius: 14,
                  opacity: p,
                  transform: `scale(${1.25 - 0.25 * p})`,
                  boxShadow: `0 0 24px ${m.color ?? L.red}`,
                }}
              />
            );
          }
          return <div key={i} style={{ position: "absolute", left: m.r[0] * s, top: m.r[1] * s, width: m.r[2] * s * p, height: m.r[3] * s, background: m.color ?? "rgba(255,214,0,.55)", mixBlendMode: "multiply", borderRadius: 4 }} />;
        })}
      </div>
    </div>
  );
};

// Small source line under a capture ("स्रोत: …").
export const Src: React.FC<{ children: React.ReactNode; at?: number; style?: React.CSSProperties; light?: boolean }> = ({ children, at = 0, style, light = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ramp(f, at, at + 8), fontFamily: F.dev, fontWeight: 600, fontSize: 23, color: light ? "#4b5875" : L.text, ...style }}>
      {children}
    </div>
  );
};

// The official logo, top right: transparent, a thin white outline and a soft glow, no box.
export const BrandLogo: React.FC<{ hideFrom?: number }> = ({ hideFrom = Infinity }) => {
  const f = useCurrentFrame();
  const out = Number.isFinite(hideFrom) ? interpolate(f, [hideFrom, hideFrom + 8], [1, 0], clamp) : 1;
  if (out <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 112, right: 44, width: 118, opacity: out }}>
      <Img
        src={staticFile("brand/hello-wokil-logo-clear.png")}
        style={{ width: "100%", height: "auto", filter: "drop-shadow(0 0 1.2px rgba(255,255,255,.95)) drop-shadow(0 0 1.2px rgba(255,255,255,.95)) drop-shadow(0 0 10px rgba(166,241,255,.35)) drop-shadow(0 3px 8px rgba(0,0,0,.45))" }}
      />
    </div>
  );
};
