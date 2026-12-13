import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";

// Real footage and photos for the Safe Nepal reel (public/footage/safe-nepal/, see
// exports/safe-nepal-footage-log.md for every source and licence). Always muted. A slow camera move
// keeps every shot alive; a grade ties the stock to the reel's palette.

export const foot = (name: string) => staticFile(name.includes("/") ? `footage/${name}` : `footage/safe-nepal/${name}`);

const GRADE = {
  night: "contrast(1.12) saturate(.82) brightness(.78) hue-rotate(-6deg)",
  crimson: "contrast(1.18) saturate(.7) brightness(.72) sepia(.25) hue-rotate(-18deg)",
  warm: "contrast(1.06) saturate(1.08) brightness(1.0) sepia(.08)",
  day: "contrast(1.05) saturate(1.06) brightness(1.02)",
  mute: "contrast(1.02) saturate(.4) brightness(.8)",
  bw: "grayscale(1) contrast(1.2) brightness(.82)",
} as const;
export type Grade = keyof typeof GRADE;

export const Shot: React.FC<{
  src: string; // file in public/footage/safe-nepal/ (.mp4 or .jpg)
  dur?: number; // frames on screen (for the camera move)
  from?: number; // seconds into a video
  rate?: number;
  zoom?: [number, number];
  pan?: [number, number];
  panY?: [number, number];
  grade?: Grade;
  pos?: string; // object-position
  blur?: number;
  style?: React.CSSProperties;
}> = ({ src, dur = 90, from = 0, rate = 1, zoom = [1.05, 1.16], pan = [0, 0], panY = [0, 0], grade = "night", pos = "center", blur = 0, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(f, [0, Math.max(1, dur)], [0, 1], { ...clamp, easing: ease.inOut });
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = pan[0] + (pan[1] - pan[0]) * p;
  const y = panY[0] + (panY[1] - panY[0]) * p;
  const isVideo = /\.(mp4|webm|mov)$/i.test(src);
  const media = isVideo ? (
    <OffthreadVideo src={foot(src)} muted trimBefore={Math.round(from * fps)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  ) : (
    <Img src={foot(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, filter: `${GRADE[grade]}${blur ? ` blur(${blur}px)` : ""}` }}>{media}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// Top/bottom darkening so type and captions read over footage.
export const Shade: React.FC<{ top?: number; bottom?: number; tint?: string }> = ({ top = 0.55, bottom = 0.7, tint = "6,11,24" }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(${tint},${top}) 0%, rgba(${tint},${top * 0.25}) 32%, rgba(${tint},${bottom * 0.25}) 60%, rgba(${tint},${bottom}) 100%)`,
    }}
  />
);

// Honest label for every photo/clip: what it is (and that it isn't this case).
export const Credit: React.FC<{ at?: number; children: React.ReactNode; bottom?: number; left?: number; light?: boolean }> = ({ at = 0, children, bottom = 400, left = 44, light = false }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  return (
    <div
      style={{
        position: "absolute",
        left,
        bottom,
        maxWidth: 760,
        padding: "6px 14px 8px",
        borderRadius: 10,
        background: light ? "rgba(255,253,248,.85)" : "rgba(6,11,24,.62)",
        border: light ? "1px solid rgba(14,26,51,.12)" : "1px solid rgba(255,255,255,.18)",
        color: light ? "#4b5875" : C.text,
        fontFamily: F.dev,
        fontWeight: 600,
        fontSize: 22,
        lineHeight: 1.3,
        opacity: p,
      }}
    >
      {children}
    </div>
  );
};

// Quick cross-dissolve of the children in/out over a local window.
export const Fade: React.FC<{ a: number; b: number; inF?: number; outF?: number; children: React.ReactNode }> = ({ a, b, inF = 6, outF = 6, children }) => {
  const f = useCurrentFrame();
  if (f < a || f > b) return null;
  const o = Math.min(interpolate(f, [a, a + inF], [0, 1], clamp), interpolate(f, [b - outF, b], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// A Shot placed on the reel's absolute timeline [a, b), with soft edges.
export const ShotAt: React.FC<React.ComponentProps<typeof Shot> & { a: number; b: number; fadeIn?: number; fadeOut?: number; name?: string }> = ({
  a,
  b,
  fadeIn = 0,
  fadeOut = 0,
  name,
  ...rest
}) => {
  return (
    <Sequence from={a} durationInFrames={Math.max(1, b - a)} name={name ?? rest.src} layout="absolute-fill">
      <Edge len={b - a} fadeIn={fadeIn} fadeOut={fadeOut}>
        <Shot {...rest} dur={rest.dur ?? b - a} />
      </Edge>
    </Sequence>
  );
};

const Edge: React.FC<{ len: number; fadeIn: number; fadeOut: number; children: React.ReactNode }> = ({ len, fadeIn, fadeOut, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(fadeIn ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1, fadeOut ? interpolate(f, [len - fadeOut, len], [1, 0], clamp) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
