import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";

// Home Minister explainer ("गृहमन्त्रीको ACTION कि पदको दुरुपयोग?"): shared look.
// Editorial red for the controversy, warm white type, yellow for legal highlights, dark navy for the
// legal scenes, a restrained green for lawful process and solutions. Politicians' photos stay static:
// only their frames, the type and the backgrounds move.
export { Glass, Hit, Label, Q3D, SpokenLine, dev, usePop, useShake } from "../safe-nepal/kit";

export const P = {
  night: "#04070f",
  navy: "#0b1428",
  navy2: "#13213f",
  red: "#E3141F",
  redDeep: "#8e0a12",
  white: "#FFFDF8",
  ivory: "#f7f1e4",
  ink: "#0e1a33",
  sub: "#4b5875",
  yellow: "#FFE45C",
  green: "#1f9d61",
  greenHi: "#41d98d",
  gold: "#E8B954",
};

export const hm = (f: string) => staticFile(`reels/home-minister/${f}`);
export const DEVN = "०१२३४५६७८९";
export const devNum = (s: string | number) => String(s).replace(/[0-9]/g, (d) => DEVN[Number(d)]);
// Nepali (lakh/crore) grouping: 12388006660 -> "१२,३८,८०,०६,६६०"
export const npGroup = (n: number) => {
  const s = String(Math.round(n));
  if (s.length <= 3) return devNum(s);
  const last = s.slice(-3);
  let rest = s.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return devNum(`${parts.join(",")},${last}`);
};

export const Bg: React.FC<{ tone?: "night" | "red" | "warm" | "navy"; y?: number; pulse?: number }> = ({ tone = "night", y = 40, pulse = 0 }) => {
  const glow = {
    night: `rgba(227,20,31,${0.1 + pulse * 0.2})`,
    red: `rgba(227,20,31,${0.26 + pulse * 0.2})`,
    warm: "rgba(232,150,60,.30)",
    navy: "rgba(60,110,220,.22)",
  }[tone];
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(80% 50% at 50% ${y}%, ${glow}, rgba(0,0,0,0) 72%), linear-gradient(180deg, #03050c 0%, #0a1224 55%, #03060d 100%)`,
      }}
    />
  );
};

// Paper texture for documents (fine grid + warm vignette).
export const Paper: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      position: "relative",
      background: `radial-gradient(120% 90% at 50% 30%, #fffdf8 0%, ${P.ivory} 70%, #eadfc8 100%)`,
      borderRadius: 26,
      boxShadow: "0 40px 90px -30px rgba(0,0,0,.75), 0 0 0 1px rgba(14,26,51,.08)",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

export type Box = { x: number; y: number; w: number; h: number };

// A region of a real phone-size screenshot (390 CSS px wide, captured at 3x), shown at scale k.
// Children are drawn in the screenshot's own CSS px, so highlights sit on the measured words.
export const Crop: React.FC<{ src: string; x?: number; y: number; w?: number; h: number; k: number; style?: React.CSSProperties; children?: React.ReactNode; imgW?: number }> = ({
  src,
  x = 0,
  y,
  w = 390,
  h,
  k,
  style,
  children,
  imgW = 390,
}) => (
  <div style={{ position: "relative", width: w * k, height: h * k, overflow: "hidden", ...style }}>
    <div style={{ position: "absolute", left: -x * k, top: -y * k, width: imgW, transform: `scale(${k})`, transformOrigin: "0 0" }}>
      <Img src={hm(src)} style={{ width: imgW, display: "block" }} />
      {children ? <div style={{ position: "absolute", inset: 0 }}>{children}</div> : null}
    </div>
  </div>
);

// Yellow marker that sweeps left to right behind a measured line box (multiply over the page).
export const Marker: React.FC<{ boxes: Box[]; at: number; per?: number; color?: string; pad?: number }> = ({ boxes, at, per = 8, color = P.yellow, pad = 2 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {boxes.map((b, i) => {
        const p = ramp(f, at + i * per, at + (i + 1) * per, ease.inOut);
        if (p <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x - pad,
              top: b.y + b.h * 0.08,
              width: (b.w + pad * 2) * p,
              height: b.h * 0.92,
              background: color,
              mixBlendMode: "multiply",
              borderRadius: 3,
              opacity: 0.85,
            }}
          />
        );
      })}
    </>
  );
};

// Red editorial underline drawn under measured line boxes (in the same coordinate space).
export const Underline: React.FC<{ boxes: Box[]; at: number; per?: number; color?: string; y?: number; thick?: number }> = ({ boxes, at, per = 9, color = P.red, y = 0.86, thick = 5 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {boxes.map((b, i) => {
        const p = ramp(f, at + i * per, at + (i + 1) * per, ease.out);
        if (p <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y + b.h * y,
              width: b.w * p,
              height: thick,
              background: color,
              borderRadius: thick,
              boxShadow: `0 0 10px ${color}66`,
            }}
          />
        );
      })}
    </>
  );
};

// Static photo inside a frame; the frame (not the photo) can move. Credit under it.
export const PhotoFrame: React.FC<{
  src: string;
  w: number;
  h: number;
  pos?: string;
  border?: string;
  radius?: number;
  grade?: string;
  credit?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ src, w, h, pos = "center", border = "rgba(255,255,255,.85)", radius = 22, grade = "contrast(1.04) saturate(1.02)", credit, style, children }) => (
  <div style={{ position: "relative", width: w, height: h, ...style }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", border: `5px solid ${border}`, boxShadow: "0 40px 90px -30px rgba(0,0,0,.8)", background: "#111" }}>
      <Img src={hm(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: grade }} />
      {children}
    </div>
    {credit ? (
      <div style={{ position: "absolute", left: 10, bottom: -40, fontFamily: F.dev, fontWeight: 600, fontSize: 21, color: "rgba(255,255,255,.72)", whiteSpace: "nowrap" }}>{credit}</div>
    ) : null}
  </div>
);

// Number that counts up from 0 on `at` over `dur` frames (Nepali grouping, Devanagari digits).
export const Counter: React.FC<{ value: number; at: number; dur?: number; prefix?: string; size: number; color?: string; weight?: number }> = ({ value, at, dur = 30, prefix = "", size, color = "#fff", weight = 800 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.out);
  return (
    <span style={{ fontFamily: F.dev, fontWeight: weight, fontSize: size, color, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
      {prefix}
      {npGroup(value * p)}
    </span>
  );
};

// Text that rises out of a mask (one block).
export const Rise: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number; dy?: number }> = ({ at, children, style, dur = 12, dy = 60 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.snap);
  if (f < at) return null;
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * dy}px)`, opacity: Math.min(1, p * 1.6) }}>{children}</div>
    </div>
  );
};

// Pops in with a spring (scale + fade); keeps its place in the flow.
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number }> = ({ at, children, style, from = 0.6 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return <div style={{ ...style, opacity: 0 }}>{children}</div>;
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 190, mass: 0.8 } });
  return <div style={{ ...style, transform: `${style?.transform ?? ""} scale(${from + (1 - from) * s})`, opacity: Math.min(1, s * 1.5) }}>{children}</div>;
};

// Source line (small, honest) at the bottom of an evidence card.
export const Src: React.FC<{ children: React.ReactNode; light?: boolean; style?: React.CSSProperties }> = ({ children, light = false, style }) => (
  <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 24, color: light ? P.sub : "rgba(255,255,255,.75)", lineHeight: 1.35, ...style }}>{children}</div>
);

// Chip with an optional leading dot.
export const Chip: React.FC<{ children: React.ReactNode; tone?: "red" | "white" | "green" | "dark" | "yellow"; size?: number; style?: React.CSSProperties }> = ({ children, tone = "white", size = 34, style }) => {
  const t = {
    red: { bg: P.red, fg: "#fff", bd: "none" },
    white: { bg: "rgba(255,253,248,.96)", fg: P.ink, bd: "none" },
    green: { bg: "rgba(31,157,97,.95)", fg: "#fff", bd: "none" },
    dark: { bg: "rgba(6,11,24,.72)", fg: "#fff", bd: "1.5px solid rgba(255,255,255,.22)" },
    yellow: { bg: P.yellow, fg: P.ink, bd: "none" },
  }[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: `${size * 0.22}px ${size * 0.6}px ${size * 0.3}px`,
        borderRadius: size * 0.5,
        background: t.bg,
        color: t.fg,
        border: t.bd,
        fontFamily: F.dev,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.15,
        whiteSpace: "nowrap",
        boxShadow: "0 14px 34px -14px rgba(0,0,0,.6)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Cross-fade window helper (local frames).
export const useWin = (a: number, b: number, inF = 8, outF = 8) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return 0;
  return Math.min(interpolate(f, [a, a + inF], [0, 1], clamp), interpolate(f, [b - outF, b], [1, 0], clamp));
};

export const Show: React.FC<{ a: number; b: number; inF?: number; outF?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, inF = 8, outF = 8, children, style }) => {
  const o = useWin(a, b, inF, outF);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, ...style }}>{children}</AbsoluteFill>;
};

export { C, F };
