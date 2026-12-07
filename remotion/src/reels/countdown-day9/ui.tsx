import type React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile } from "remotion";
import { colors, easeInOut, easeOut, fonts } from "../../brand";

// Building blocks for the countdown reels: real screenshot crops in glass frames,
// marker sweeps on real words, taps, kinetic words and the light HelloWokil template.

export const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (f: number, a: number, b: number, easing = easeOut) => interpolate(f, [a, Math.max(b, a + 0.001)], [0, 1], { ...clamp, easing });
export const pop = (f: number, at: number, damping = 12, mass = 0.7) => spring({ frame: f - at, fps: FPS, config: { damping, mass, stiffness: 170 } });

export type Box = [number, number, number, number]; // x0, y0, x1, y1 in source pixels

// Light frosted glass for the light template; dark glass for navy scenes.
export const glassLight: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.42) 100%)",
  backdropFilter: "blur(26px) saturate(160%)",
  border: "1.5px solid rgba(255,255,255,0.9)",
  boxShadow: "0 40px 90px -30px rgba(14,26,51,0.45), 0 12px 30px -12px rgba(14,26,51,0.25), inset 0 1px 0 rgba(255,255,255,0.95)",
  borderRadius: 34,
};
export const glassDark: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%)",
  backdropFilter: "blur(24px) saturate(150%)",
  border: "1.5px solid rgba(255,255,255,0.24)",
  boxShadow: "0 30px 70px -24px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.25)",
  borderRadius: 30,
};

// A crop of a real screenshot. Children are placed in the same source-pixel space via <Mark>/<Tap>.
export const Shot: React.FC<{
  src: string;
  imgW: number;
  box: Box;
  scale: number;
  radius?: number;
  filter?: string;
  offsetY?: number; // scroll inside the crop, source px
  viewH?: number; // visible height, source px (defaults to the box height)
  children?: React.ReactNode;
}> = ({ src, imgW, box, scale, radius = 18, filter, offsetY = 0, viewH, children }) => {
  const [x0, y0, x1, y1] = box;
  const h = (viewH ?? y1 - y0) * scale;
  return (
    <div style={{ position: "relative", width: (x1 - x0) * scale, height: h, overflow: "hidden", borderRadius: radius }}>
      <div style={{ position: "absolute", left: -x0 * scale, top: -(y0 + offsetY) * scale, width: imgW * scale }}>
        <Img src={staticFile(src)} style={{ width: imgW * scale, display: "block", filter }} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", scale: String(scale) }}>{children}</div>
      </div>
    </div>
  );
};

// Highlighter sweep over real words (source px), with a soft brass glow ring.
export const Mark: React.FC<{ b: Box; f: number; at: number; color?: string; ring?: boolean; pad?: number }> = ({ b, f, at, color = "rgba(255, 205, 64, 0.55)", ring = true, pad = 6 }) => {
  const sweep = ramp(f, at, at + 8, easeInOut);
  if (sweep <= 0) return null;
  const glow = ramp(f, at + 6, at + 14) * (1 - ramp(f, at + 18, at + 40));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: b[0] - pad,
          top: b[1] - pad / 2,
          width: (b[2] - b[0] + pad * 2) * sweep,
          height: b[3] - b[1] + pad,
          background: color,
          mixBlendMode: "multiply",
          borderRadius: 6,
        }}
      />
      {ring ? (
        <div
          style={{
            position: "absolute",
            left: b[0] - pad * 2,
            top: b[1] - pad * 1.5,
            width: b[2] - b[0] + pad * 4,
            height: b[3] - b[1] + pad * 3,
            borderRadius: 10,
            border: `3px solid ${colors.brass}`,
            boxShadow: `0 0 ${24 * glow}px rgba(217,183,121,${0.9 * glow})`,
            opacity: glow,
          }}
        />
      ) : null}
    </>
  );
};

// A finger-tap: a dot glides in, presses, and leaves a ripple (source px).
export const Tap: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 34 }) => {
  const arrive = ramp(f, at - 14, at, easeInOut);
  if (arrive <= 0 || f > at + 24) return null;
  const press = 1 - 0.25 * Math.sin(Math.PI * ramp(f, at, at + 6));
  const ripple = ramp(f, at, at + 18);
  const leave = 1 - ramp(f, at + 14, at + 24);
  const dx = (1 - arrive) * 90;
  const dy = (1 - arrive) * 120;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - size * 1.8,
          top: y - size * 1.8,
          width: size * 3.6,
          height: size * 3.6,
          borderRadius: "50%",
          border: `3px solid rgba(179,38,62,${0.8 * (1 - ripple)})`,
          scale: String(0.3 + ripple),
          opacity: f >= at ? 1 : 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x - size / 2 + dx,
          top: y - size / 2 + dy,
          width: size,
          height: size,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.85)",
          border: `3px solid ${colors.ink900}`,
          boxShadow: "0 8px 20px rgba(14,26,51,0.35)",
          scale: String(press),
          opacity: arrive * leave,
        }}
      />
    </>
  );
};

// Glass frame that flies in with a 3D tilt, blur-to-sharp, and a light sweep across it.
export const GlassFrame: React.FC<{
  f: number;
  at: number;
  out?: number;
  dark?: boolean;
  pad?: number;
  tilt?: number;
  from?: "bottom" | "top" | "left" | "right" | "zoom";
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ f, at, out = 1e9, dark = false, pad = 18, tilt = 14, from = "bottom", style, children }) => {
  const s = pop(f, at, 14, 0.8);
  const e = ramp(f, out - 8, out + 2, easeInOut);
  if (f < at - 1 || e >= 1) return null;
  const o = Math.min(1, s * 1.4) * (1 - e);
  const dist = 160 * (1 - s);
  const tx = from === "left" ? -dist * 3 : from === "right" ? dist * 3 : 0;
  const ty = from === "bottom" ? dist : from === "top" ? -dist : 0;
  const sc = from === "zoom" ? 0.7 + 0.3 * s : 0.92 + 0.08 * s;
  const rotX = tilt * (1 - s) + Math.sin((f - at) / 45) * 1.2;
  const rotY = Math.cos((f - at) / 60) * 1.6;
  const sweep = ramp(f, at + 6, at + 30, easeInOut);
  return (
    <div style={{ perspective: 1600, ...style }}>
      <div
        style={{
          ...(dark ? glassDark : glassLight),
          padding: pad,
          position: "relative",
          overflow: "hidden",
          opacity: o,
          translate: `${tx}px ${ty - e * 60}px`,
          scale: String(sc * (1 - e * 0.06)),
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          filter: `blur(${(1 - Math.min(1, s)) * 10 + e * 8}px)`,
        }}
      >
        {children}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(105deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.55) 48%, rgba(255,255,255,0) 66%)",
            translate: `${interpolate(sweep, [0, 1], [-120, 120])}% 0px`,
            opacity: sweep > 0 && sweep < 1 ? 1 : 0,
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

// Kinetic words: each word rises in on its spoken frame (whole words, never split letters).
export type KWord = { text: string; at: number; pill?: string; color?: string };
export const Kinetic: React.FC<{ words: KWord[]; f: number; size: number; color?: string; weight?: number; gap?: number; align?: "center" | "flex-start" }> = ({
  words,
  f,
  size,
  color = colors.heading,
  weight = 800,
  gap = 0.28,
  align = "center",
}) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align, columnGap: size * gap, rowGap: size * 0.1, fontFamily: fonts.sans, fontWeight: weight, fontSize: size, lineHeight: 1.35 }}>
    {words.map((w, i) => {
      const s = pop(f, w.at - 2, 11, 0.6);
      const o = Math.min(1, s * 1.6);
      if (o <= 0) return <span key={i} style={{ opacity: 0 }}>{w.text}</span>;
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            color: w.pill ? "#fff" : (w.color ?? color),
            background: w.pill,
            padding: w.pill ? `0 ${size * 0.22}px` : undefined,
            borderRadius: w.pill ? size * 0.22 : undefined,
            boxShadow: w.pill ? `0 ${size * 0.15}px ${size * 0.4}px -${size * 0.15}px ${w.pill}` : undefined,
            opacity: o,
            translate: `0px ${(1 - s) * size * 0.6}px`,
            scale: String(0.85 + 0.15 * s),
            filter: `blur(${(1 - Math.min(1, s)) * 6}px)`,
          }}
        >
          {w.text}
        </span>
      );
    })}
  </div>
);

// The light HelloWokil template: white grid, thin red rule on top, slow colour orbs for the glass to blur.
export const LightBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#fbfaf7" }}>
    {[
      { c: "rgba(32,53,102,0.30)", x: 18, y: 22, r: 520, sx: 70, sy: 90 },
      { c: "rgba(217,183,121,0.42)", x: 82, y: 38, r: 480, sx: 85, sy: 60 },
      { c: "rgba(179,38,62,0.16)", x: 25, y: 72, r: 460, sx: 95, sy: 75 },
      { c: "rgba(15,110,86,0.16)", x: 78, y: 84, r: 420, sx: 65, sy: 80 },
    ].map((o, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `calc(${o.x + Math.sin(f / o.sx + i) * 6}% - ${o.r / 2}px)`,
          top: `calc(${o.y + Math.cos(f / o.sy + i) * 4}% - ${o.r / 2}px)`,
          width: o.r,
          height: o.r,
          borderRadius: "50%",
          background: o.c,
          filter: "blur(90px)",
        }}
      />
    ))}
    <AbsoluteFill
      style={{
        backgroundImage: "linear-gradient(rgba(14,26,51,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(14,26,51,0.055) 1px, transparent 1px)",
        backgroundSize: "54px 54px",
        backgroundPosition: `0px ${(f * 0.4) % 54}px`,
      }}
    />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: colors.seal }} />
  </AbsoluteFill>
);

// Small label chip (our own text, not UI).
export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, bg = colors.ink900, color = "#fff", size = 30, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: `${size * 0.3}px ${size * 0.7}px`,
      borderRadius: 999,
      background: bg,
      color,
      fontFamily: fonts.sans,
      fontWeight: 700,
      fontSize: size,
      boxShadow: "0 10px 24px -10px rgba(14,26,51,0.5)",
      ...style,
    }}
  >
    {children}
  </div>
);
