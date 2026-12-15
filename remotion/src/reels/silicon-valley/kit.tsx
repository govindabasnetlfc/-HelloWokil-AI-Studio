import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import avail from "./avail.json";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { Commuter, type Pose } from "../traffic-jam/RigCommuter";
import { EX, exprAt, blinkAt, type Expr } from "../traffic-jam/RigFace";
import { HAND } from "../traffic-jam/RigHand";
import type { Outfit, HeadStyle } from "../traffic-jam/RigSide";

export { Hit, Label, Glass, SpokenLine, usePop, useShake, dev } from "../safe-nepal/kit";
export { Shot, ShotAt, Shade, Credit, Fade } from "../safe-nepal/media";

// Silicon Valley vs Kathmandu Valley: two worlds.
//  World A (सरकारको सपना): deep navy, cyan, cool blue, glass, data lines.
//  World B (जनताको सपना): warm Kathmandu: brick, dust, ochre, natural light.
//  Humour: yellow + restrained red. Legal: HelloWokil navy + gold. Solutions: green + white.
export const V = {
  techBg: "#030a18",
  tech: "#0a1a33",
  cyan: "#34d6ff",
  cyanHi: "#9cefff",
  blue: "#2f7bff",
  warm: "#f2e2c4",
  warmDeep: "#c98a4b",
  dust: "#d8c3a0",
  brick: "#a2543a",
  yellow: "#ffd23f",
  red: "#e5383b",
  green: "#22b573",
  greenHi: "#7ff0b6",
  amber: "#ffb45e",
  ink: "#0e1a33",
  ivory: "#fffdf8",
};

// The recurring citizen (same person in every scene): light-blue oxford shirt, charcoal chinos,
// brown shoes, navy backpack, white helmet on the bike.
export const CITIZEN: Outfit = {
  top: "#a8c4e2",
  topSh: "#7d9dc4",
  bottom: "#3d4049",
  bottomSh: "#2a2c33",
  shoes: "#7a4a29",
  watch: true,
  pack: { body: "#16264a", strap: "#c8a06a" },
};
export const CITIZEN_HEAD: HeadStyle = { hair: "short" };
export const CITIZEN_RIDER: HeadStyle = { hair: "short", hat: "helmet", helmetColor: "#f2f3f5" };

// Data-line backdrop for the tech world (cyan streaks running along perspective rails).
export const DataLines: React.FC<{ speed?: number; opacity?: number; seed?: number }> = ({ speed = 1, opacity = 1, seed = 1 }) => {
  const f = useCurrentFrame();
  const lines = Array.from({ length: 26 }).map((_, i) => {
    const y = 80 + rand(seed * 13 + i * 3.7) * 1760;
    const len = 120 + rand(seed + i * 5.1) * 380;
    const v = (6 + rand(seed + i * 1.9) * 16) * speed;
    const x = ((f * v + rand(seed * 7 + i) * 2400) % 2400) - 600;
    const w = 1.5 + rand(i * 2.3 + seed) * 2.5;
    return { y, len, x, w, a: 0.25 + rand(i * 9.1 + seed) * 0.6 };
  });
  return (
    <AbsoluteFill style={{ opacity }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`dl-g-${seed}`} x1={0} x2={1}>
            <stop offset="0" stopColor={V.cyan} stopOpacity={0} />
            <stop offset="0.85" stopColor={V.cyan} stopOpacity={0.9} />
            <stop offset="1" stopColor="#ffffff" stopOpacity={1} />
          </linearGradient>
        </defs>
        {lines.map((l, i) => (
          <rect key={i} x={l.x} y={l.y} width={l.len} height={l.w} rx={l.w / 2} fill={`url(#dl-g-${seed})`} opacity={l.a} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// Tech-world background: navy with a cyan glow and a faint grid.
export const TechBg: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(70% 45% at 50% 40%, rgba(52,214,255,${0.16 * glow}), rgba(0,0,0,0) 70%), linear-gradient(180deg, #02060f 0%, #061328 60%, #030a18 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage: "linear-gradient(rgba(52,214,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(52,214,255,.06) 1px, transparent 1px)",
        backgroundSize: "72px 72px",
      }}
    />
  </AbsoluteFill>
);

// Warm reality background (dusty Kathmandu afternoon).
export const WarmBg: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 30%, #fff4de 0%, #f0dcb8 55%, #d9bf93 100%)" }} />
);

// "नेपालीको खुसी" meter: one segment per "हामी खुसी" (v2: four, then "झन् खुसी"). A playful device, labelled as such.
export const KhushiMeter: React.FC<{ lit: number[]; at: number; scale?: number; x?: number; y?: number }> = ({ lit, at, scale = 1, x = 40, y = 250 }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, at, at + 12);
  const n = lit.filter((l) => f >= l).length;
  const last = lit[lit.length - 1];
  const allOn = f >= last;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transformOrigin: "0 0",
        transform: `scale(${scale * (0.9 + 0.1 * inP)})`,
        opacity: inP,
        padding: "16px 20px 14px",
        borderRadius: 26,
        background: "rgba(255,253,248,.9)",
        border: "1.5px solid rgba(14,26,51,.12)",
        boxShadow: "0 20px 50px -20px rgba(14,26,51,.5)",
        backdropFilter: "blur(16px)",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: V.ink, lineHeight: 1 }}>
        नेपालीको खुसी
        <span style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 30, color: n ? V.green : "#9aa3b5" }}>{"०१२३४५६७८९"[n]}/{"०१२३४५६७८९"[lit.length]}</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {lit.map((l, i) => {
          const p = ramp(f, l, l + 8, ease.snap);
          const pulse = allOn ? 0.5 + 0.5 * Math.sin((f - last) * 0.35 - i * 0.6) : 0;
          return (
            <div
              key={i}
              style={{
                width: 52,
                height: 26,
                borderRadius: 8,
                background: p > 0 ? `linear-gradient(180deg, ${V.greenHi}, ${V.green})` : "rgba(14,26,51,.1)",
                boxShadow: p > 0 ? `0 0 ${10 + 18 * (1 - p) + 10 * pulse}px rgba(34,181,115,${0.6 + 0.3 * pulse})` : "none",
                transform: `scale(${1 + 0.25 * Math.sin(Math.min(1, p) * Math.PI)})`,
                opacity: f >= l ? 1 : 1,
              }}
            />
          );
        })}
      </div>
      <div style={{ marginTop: 9, fontFamily: F.dev, fontWeight: 600, fontSize: 19, color: "#6b7590" }}>व्यंग्य मात्र · सर्वेक्षण होइन</div>
    </div>
  );
};

// Big "हामी खुसी!" payoff stamp.
export const KhushiStamp: React.FC<{ at: number; text?: string; top?: number; big?: boolean }> = ({ at, text = "हामी खुसी!", top = 1180, big = false }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ramp(f, at, at + 9, ease.snap);
  const s = interpolate(p, [0, 0.6, 1], [1.7, 0.94, 1]);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 2) }}>
      <div
        style={{
          padding: big ? "18px 48px 26px" : "12px 40px 20px",
          borderRadius: 30,
          background: `linear-gradient(180deg, ${V.greenHi}, ${V.green})`,
          color: "#06261a",
          fontFamily: F.dev,
          fontWeight: 800,
          fontSize: big ? 112 : 84,
          lineHeight: 1.05,
          transform: `scale(${s}) rotate(${-3 * (1 - p)}deg)`,
          boxShadow: "0 24px 60px -18px rgba(34,181,115,.8), 0 0 0 4px rgba(255,255,255,.65) inset",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Kinetic type that slams in (scale + slight blur), used for punchlines.
export const Slam: React.FC<{ text: string; at: number; size: number; color?: string; top: number; font?: string; weight?: number; shadow?: string; out?: number; style?: React.CSSProperties }> = ({
  text,
  at,
  size,
  color = "#fff",
  top,
  font,
  weight = 800,
  shadow = "0 10px 40px rgba(0,0,0,.55)",
  out = Infinity,
  style,
}) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 8) return null;
  const p = ramp(f, at, at + 8, ease.snap);
  const o = Number.isFinite(out) ? 1 - ramp(f, out, out + 8) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        textAlign: "center",
        fontFamily: font ?? (/^[\x00-\x7F\s]+$/.test(text) ? F.en : F.dev),
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.04,
        color,
        letterSpacing: /^[\x00-\x7F\s]+$/.test(text) ? -1 : 0,
        textShadow: shadow,
        opacity: Math.min(1, p * 1.6) * o,
        transform: `scale(${interpolate(p, [0, 1], [1.45, 1])})`,
        filter: `blur(${(1 - p) * 6}px)`,
        whiteSpace: "pre-line",
        ...style,
      }}
    >
      {text}
    </div>
  );
};

// Front view of the citizen: standing, idle breathing, configurable head and one arm gesture.
export const CitizenFront: React.FC<{
  f: number;
  expr: [number, Expr, number?][];
  x: number;
  y: number;
  scale: number;
  look?: number; // head yaw −1…1
  tilt?: number;
  gesture?: number; // 0…1 raises the screen-right hand (open palm "भोलि?")
  helmet?: boolean;
  id: string;
}> = ({ f, expr, x, y, scale, look = 0, tilt = 0, gesture = 0, id, helmet = false }) => {
  const sway = Math.sin(f / 22) * 1.2;
  const e = exprAt(f, expr);
  const pose: Pose = {
    yaw: look * 0.35,
    spine: sway * 0.6,
    head: tilt + Math.sin(f / 31) * 1.2,
    headYaw: look,
    nod: 2,
    armR: [10, -8, 0],
    armL: [-10 - 60 * gesture, 8 + 70 * gesture, 0],
    handR: HAND.relaxed,
    handL: gesture > 0.3 ? { view: "palm", curl: [0.05, 0.05, 0.08, 0.1], spread: 6, thumb: 22, thumbCurl: 0.1, side: -1 } : HAND.relaxed,
    legR: [4, -2, 0],
    legL: [-4, 2, 0],
  };
  void blinkAt;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={420} rx={170} ry={26} fill="#000" opacity={0.22} />
      <Commuter id={id} pose={pose} e={e} f={f} breath={1} light={1} rim="#ffd9b0" mess={0.15} shoes />
      {helmet ? null : null}
    </g>
  );
};
export { EX };

// Footage / photo with a slow camera move and a grade. Falls back to `fallback` while a file is missing.
const HAVE = new Set(avail as string[]);
export const has = (src: string) => HAVE.has(src);
const GRADE = {
  tech: "contrast(1.12) saturate(1.05) brightness(.82) hue-rotate(8deg)",
  cool: "contrast(1.06) saturate(.9) brightness(.9) hue-rotate(10deg)",
  warm: "contrast(1.06) saturate(1.1) brightness(1.0) sepia(.12)",
  day: "contrast(1.04) saturate(1.05) brightness(1.02)",
  amber: "contrast(1.05) saturate(1.15) brightness(1.0) sepia(.28) hue-rotate(-8deg)",
  mute: "contrast(1.0) saturate(.35) brightness(.72)",
  night: "contrast(1.12) saturate(.85) brightness(.75)",
} as const;
export type Grade = keyof typeof GRADE;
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
  style?: React.CSSProperties;
  fallback?: React.ReactNode;
}> = ({ src, dur = 90, from = 0, rate = 1, zoom = [1.05, 1.14], pan = [0, 0], panY = [0, 0], grade = "day", pos = "center", blur = 0, style, fallback = null }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!HAVE.has(src)) return <>{fallback}</>;
  const p = interpolate(f, [0, Math.max(1, dur)], [0, 1], { ...clamp, easing: ease.inOut });
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = pan[0] + (pan[1] - pan[0]) * p;
  const y = panY[0] + (panY[1] - panY[0]) * p;
  const url = staticFile(src.startsWith("reels/") ? src : `footage/${src}`);
  const media = /\.(mp4|webm|mov)$/i.test(src) ? (
    <OffthreadVideo src={url} muted trimBefore={Math.round(from * fps)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  ) : (
    <Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, filter: `${GRADE[grade]}${blur ? ` blur(${blur}px)` : ""}` }}>{media}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// Small honest tag ("प्रतिनिधिमूलक दृश्य", "काल्पनिक", "प्रतीकात्मक").
export const Tag: React.FC<{ children: React.ReactNode; at?: number; bottom?: number; left?: number; top?: number; light?: boolean }> = ({ children, at = 0, bottom, left = 40, top, light = false }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 8);
  return (
    <div style={{ position: "absolute", left, ...(top !== undefined ? { top } : { bottom: bottom ?? 380 }), opacity: p, padding: "5px 14px 7px", borderRadius: 10, background: light ? "rgba(255,253,248,.86)" : "rgba(6,11,24,.62)", border: light ? "1px solid rgba(14,26,51,.14)" : "1px solid rgba(255,255,255,.2)", color: light ? "#4b5875" : "#C9D3E6", fontFamily: F.dev, fontWeight: 600, fontSize: 22, whiteSpace: "nowrap" }}>
      {children}
    </div>
  );
};

// Children shown only on [a, b) of the reel's absolute timeline (frames stay absolute inside).
export const Range: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};

// Media placed on the absolute timeline [a, b): its own Sequence, so a clip starts at `from` s.
export const MediaAt: React.FC<React.ComponentProps<typeof Media> & { a: number; b: number; fadeIn?: number; fadeOut?: number }> = ({ a, b, fadeIn = 0, fadeOut = 0, ...rest }) => (
  <Sequence from={a} durationInFrames={Math.max(1, b - a)} name={rest.src} layout="absolute-fill">
    <MediaEdge len={b - a} fadeIn={fadeIn} fadeOut={fadeOut}>
      <Media {...rest} dur={rest.dur ?? b - a} />
    </MediaEdge>
  </Sequence>
);
const MediaEdge: React.FC<{ len: number; fadeIn: number; fadeOut: number; children: React.ReactNode }> = ({ len, fadeIn, fadeOut, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(fadeIn ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1, fadeOut ? interpolate(f, [len - fadeOut, len], [1, 0], clamp) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// A crop of a real capture (news page, PDF) shown at width w. crop = [x, y, w, h] in source px.
export const Crop: React.FC<{ src: string; srcW: number; crop: [number, number, number, number]; w: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, srcW, crop, w, style, children }) => {
  const k = w / crop[2];
  return (
    <div style={{ position: "relative", width: w, height: crop[3] * k, overflow: "hidden", ...style }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: -crop[0] * k, top: -crop[1] * k, width: srcW * k, height: "auto" }} />
      {children ? <div style={{ position: "absolute", inset: 0 }}>{children}</div> : null}
    </div>
  );
};

// Marker sweep over a region of a Crop (coordinates in source px, same k as the Crop).
export const Mark: React.FC<{ at: number; dur?: number; k: number; x: number; y: number; w: number; h: number; color?: string; crop: [number, number, number, number] }> = ({ at, dur = 14, k, x, y, w, h, color = "rgba(255,210,63,.55)", crop }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, ease.inOut);
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: (x - crop[0]) * k, top: (y - crop[1]) * k, width: w * k * p, height: h * k, background: color, mixBlendMode: "multiply", borderRadius: 4 }} />;
};

// Glass card on dark (frosted), with an optional label row.
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; light?: boolean }> = ({ children, style, light = false }) => (
  <div
    style={{
      borderRadius: 30,
      padding: 18,
      background: light ? "rgba(255,253,248,.9)" : "rgba(10,20,44,.55)",
      backdropFilter: "blur(20px) saturate(150%)",
      border: light ? "1.5px solid rgba(14,26,51,.12)" : "1.5px solid rgba(156,239,255,.28)",
      boxShadow: light ? "0 30px 70px -30px rgba(14,26,51,.55)" : "0 30px 80px -30px rgba(0,0,0,.8), 0 0 40px -20px rgba(52,214,255,.5)",
      ...style,
    }}
  >
    {children}
  </div>
);

// Pill chip that pops in on its word.
export const Chip: React.FC<{ at: number; children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties; border?: string }> = ({ at, children, bg = "rgba(52,214,255,.14)", color = V.cyanHi, size = 34, style, border = "1.5px solid rgba(156,239,255,.45)" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ramp(f, at, at + 9, ease.snap);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: `${size * 0.28}px ${size * 0.66}px ${size * 0.34}px`, borderRadius: 999, background: bg, border, color, fontFamily: F.dev, fontWeight: 800, fontSize: size, whiteSpace: "nowrap", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 18}px) scale(${interpolate(p, [0, 1], [0.8, 1])})`, ...style }}>
      {children}
    </div>
  );
};
