import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";

// Safe Nepal reel: shared look. Problem half = night navy with a crimson pulse (protest, notice,
// blackmail, law). From "त्यसो भए अपराध कसरी घटाउने?" the reel turns to dawn: ivory paper, navy type,
// gold and a calm green. Proposals wear "नेपालका लागि प्रस्तावित उपाय".

export const K = {
  night: "#050913",
  navy: "#0b1428",
  crimson: "#b3121c",
  blood: "#7d0a12",
  ivory: "#f7f1e4",
  ivory2: "#efe5d1",
  ink: "#0e1a33",
  sub: "#4b5875",
  gold: "#B8862F",
  goldHi: "#E8B954",
  green: "#1f9d61",
  blue: "#2a64d6",
};

export const DEV = "०१२३४५६७८९";
export const dev = (s: string | number) => String(s).replace(/[0-9]/g, (d) => DEV[Number(d)]);

// camera shake that decays after each hit frame
export const useShake = (hits: number[], amp = 14, len = 10) => {
  const f = useCurrentFrame();
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const t = f - h;
    if (t < 0 || t > len) continue;
    const k = (1 - t / len) ** 2 * amp;
    x += Math.sin(t * 2.7 + h) * k;
    y += Math.cos(t * 3.1 + h * 0.7) * k;
  }
  return { x, y };
};

export const NightBg: React.FC<{ pulse?: number; y?: number }> = ({ pulse = 0, y = 42 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(75% 48% at 50% ${y}%, rgba(179,18,28,${0.18 + pulse * 0.25}), rgba(0,0,0,0) 70%), linear-gradient(180deg, #02040a 0%, #08101f 55%, #04070f 100%)`,
    }}
  />
);

export const PaperBg: React.FC<{ dim?: number; drift?: number }> = ({ dim = 0, drift = 0 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 38%, #fffdf8 0%, ${K.ivory} 55%, ${K.ivory2} 100%)` }}>
    <AbsoluteFill
      style={{
        backgroundImage: "linear-gradient(rgba(14,26,51,.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(14,26,51,.07) 1.5px, transparent 1.5px)",
        backgroundSize: "60px 60px",
        backgroundPosition: `${drift * 0.4}px ${drift}px`,
      }}
    />
    {dim > 0 ? <AbsoluteFill style={{ background: K.navy, opacity: dim }} /> : null}
  </AbsoluteFill>
);

// A big word that slams in (scale from 1.6, blur, shockwave ring); optional red/gold fill.
export const Hit: React.FC<{ text: string; at: number; size: number; color?: string; stroke?: boolean; style?: React.CSSProperties; ring?: boolean; weight?: number; font?: string }> = ({
  text,
  at,
  size,
  color = "#fff",
  stroke = false,
  style,
  ring = false,
  weight = 800,
  font,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 230, mass: 0.7 } });
  const sc = interpolate(s, [0, 1], [1.65, 1]);
  const blur = interpolate(f - at, [0, 5], [16, 0], clamp);
  const rp = ramp(f, at, at + 18, ease.out);
  return (
    <div style={{ position: "relative", display: "inline-block", ...style }}>
      {ring ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            width: size * 3,
            height: size * 3,
            marginLeft: -size * 1.5,
            marginTop: -size * 1.5,
            borderRadius: "50%",
            border: `${6 * (1 - rp) + 1}px solid ${color}`,
            opacity: 0.55 * (1 - rp),
            transform: `scale(${0.3 + rp * 1.1})`,
          }}
        />
      ) : null}
      <div
        style={{
          fontFamily: font ?? F.dev,
          fontWeight: weight,
          fontSize: size,
          lineHeight: 1.04,
          color: stroke ? "transparent" : color,
          WebkitTextStroke: stroke ? `3px ${color}` : undefined,
          transform: `scale(${sc})`,
          filter: `blur(${blur}px)`,
          opacity: Math.min(1, (f - at + 1) / 3),
          textShadow: stroke ? undefined : "0 12px 50px rgba(0,0,0,.6)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// A 3D extruded question mark that turns slowly (stacked layers under perspective).
export const Q3D: React.FC<{ at: number; size?: number; color?: string; side?: string }> = ({ at, size = 520, color = K.goldHi, side = "#6b4a12" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 120, mass: 0.9 } });
  const ry = -38 + (f - at) * 1.6 + (1 - s) * -60;
  const LAYERS = 22;
  return (
    <div style={{ width: size, height: size * 1.2, perspective: 1600, transform: `scale(${0.3 + 0.7 * s})`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", transform: `rotateY(${ry}deg) rotateX(8deg)` }}>
        {Array.from({ length: LAYERS }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.en,
              fontWeight: 800,
              fontSize: size * 1.05,
              lineHeight: 1,
              color: i === LAYERS - 1 ? color : side,
              transform: `translateZ(${(i - LAYERS) * 2.2}px)`,
              textShadow: i === LAYERS - 1 ? `0 0 60px rgba(232,185,84,.55)` : undefined,
              backfaceVisibility: "visible",
            }}
          >
            ?
          </div>
        ))}
      </div>
    </div>
  );
};

// Small honest label ("काल्पनिक उदाहरण", "प्रतीकात्मक", "नेपालका लागि प्रस्तावित उपाय").
export const Label: React.FC<{ at: number; children: React.ReactNode; tone?: "dark" | "light" | "red" | "gold"; style?: React.CSSProperties; size?: number }> = ({
  at,
  children,
  tone = "dark",
  style,
  size = 26,
}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  const bg = { dark: "rgba(6,11,24,.72)", light: "rgba(255,253,248,.94)", red: "rgba(179,18,28,.92)", gold: "linear-gradient(135deg,#FFE2A0,#E8B954)" }[tone];
  const fg = { dark: C.goldHi, light: K.gold, red: "#fff", gold: K.ink }[tone];
  const bd = { dark: "1.5px solid rgba(255,226,160,.4)", light: "1.5px solid rgba(184,134,47,.55)", red: "1.5px solid rgba(255,255,255,.3)", gold: "none" }[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: `${size * 0.28}px ${size * 0.7}px ${size * 0.34}px`,
        borderRadius: 999,
        background: bg,
        border: bd,
        color: fg,
        fontFamily: F.dev,
        fontWeight: 700,
        fontSize: size,
        opacity: p,
        transform: `translateY(${(1 - p) * -10}px)`,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 26px -12px rgba(0,0,0,.45)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Glass card (frosted) for facts.
export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; light?: boolean }> = ({ children, style, light = false }) => (
  <div
    style={{
      borderRadius: 34,
      background: light ? "rgba(255,253,248,.82)" : "rgba(10,18,38,.55)",
      backdropFilter: "blur(22px) saturate(150%)",
      border: light ? "1.5px solid rgba(14,26,51,.10)" : "1.5px solid rgba(255,255,255,.18)",
      boxShadow: light ? "0 30px 70px -30px rgba(14,26,51,.45)" : "0 30px 80px -30px rgba(0,0,0,.7)",
      ...style,
    }}
  >
    {children}
  </div>
);

// Pop-in helper: returns 0..1 spring from `at`.
export const usePop = (at: number, soft = false) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return 0;
  return spring({ frame: f - at, fps, config: soft ? { damping: 20, stiffness: 150 } : { damping: 14, stiffness: 190, mass: 0.8 } });
};

// Words revealed one by one on their spoken frames (type-on with a caret for the last word).
export const SpokenLine: React.FC<{ words: [string, number][]; size: number; color?: string; hi?: Record<string, string>; style?: React.CSSProperties; align?: "center" | "left"; weight?: number }> = ({
  words,
  size,
  color = "#fff",
  hi = {},
  style,
  align = "center",
  weight = 800,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.26, rowGap: size * 0.02, ...style }}>
      {words.map(([w, at], i) => {
        const p = ramp(f, at, at + 8, ease.snap);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.14, paddingTop: size * 0.04 }}>
            <span
              style={{
                display: "inline-block",
                fontFamily: /^[\x00-\x7F]+$/.test(w) ? F.en : F.dev,
                fontWeight: weight,
                fontSize: size,
                lineHeight: 1.1,
                color: hi[w] ?? color,
                transform: `translateY(${(1 - p) * 105}%)`,
                opacity: f < at ? 0 : 1,
                whiteSpace: "nowrap",
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};
