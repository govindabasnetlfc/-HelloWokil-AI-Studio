import React from "react";
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "./theme";

// Real footage, always muted, presented several ways (full bleed, glass window, polaroid, split,
// diagonal reveal, freeze-frame). Clips live in public/footage/traffic-jam/ (see the asset log).
export const clipSrc = (name: string) => staticFile(`footage/traffic-jam/${name}.mp4`);

export type ClipProps = {
  name: string;
  from?: number; // seconds into the clip
  rate?: number;
  zoom?: [number, number]; // scale over the sequence
  pan?: [number, number]; // x offset (px) over the sequence
  panY?: [number, number];
  dur: number; // frames the shot is on screen (for the camera move)
  grade?: "day" | "evening" | "cool" | "mute";
  freezeAt?: number; // local frame to freeze on
  objectPosition?: string;
  style?: React.CSSProperties;
};

const GRADE: Record<NonNullable<ClipProps["grade"]>, string> = {
  day: "contrast(1.08) saturate(1.08) brightness(.98)",
  evening: "contrast(1.12) saturate(1.15) brightness(.92) sepia(.12) hue-rotate(-8deg)",
  cool: "contrast(1.06) saturate(.92) brightness(.94) hue-rotate(6deg)",
  mute: "contrast(1.02) saturate(.35) brightness(.85)",
};

export const Clip: React.FC<ClipProps> = ({ name, from = 0, rate = 1, zoom = [1.04, 1.14], pan = [0, 0], panY = [0, 0], dur, grade = "day", freezeAt, objectPosition = "center", style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(f, [0, Math.max(1, dur)], [0, 1], { ...clamp, easing: ease.inOut });
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = pan[0] + (pan[1] - pan[0]) * p;
  const y = panY[0] + (panY[1] - panY[0]) * p;
  const video = (
    <OffthreadVideo
      src={clipSrc(name)}
      muted
      trimBefore={Math.round(from * fps)}
      playbackRate={rate}
      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition }}
    />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})`, filter: GRADE[grade] }}>
        {freezeAt !== undefined && f >= freezeAt ? <Freeze frame={freezeAt}>{video}</Freeze> : video}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Full-screen cinematic shot with optional whip-in (motion blur) at the start.
export const FullBleed: React.FC<ClipProps & { whip?: boolean; darken?: number }> = ({ whip = false, darken = 0.25, ...p }) => {
  const f = useCurrentFrame();
  const w = whip ? interpolate(f, [0, 6], [1, 0], { ...clamp, easing: ease.out }) : 0;
  return (
    <AbsoluteFill style={{ filter: w > 0.01 ? `blur(${w * 18}px)` : undefined, transform: `translateX(${w * 160}px)` }}>
      <Clip {...p} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,11,24,${darken + 0.25}) 0%, rgba(6,11,24,${darken * 0.4}) 30%, rgba(6,11,24,${darken * 0.4}) 62%, rgba(6,11,24,${darken + 0.35}) 100%)` }} />
    </AbsoluteFill>
  );
};

// Floating rounded glass window over a blurred, enlarged copy of the same clip (depth).
export const GlassWindow: React.FC<
  ClipProps & { box: { x: number; y: number; w: number; h: number }; at?: number; tilt?: number; label?: React.ReactNode; bg?: boolean }
> = ({ box, at = 0, tilt = 6, label, bg = true, ...p }) => {
  const f = useCurrentFrame();
  const inP = ramp(f, at, at + 14, ease.out);
  return (
    <AbsoluteFill>
      {bg && (
        <AbsoluteFill style={{ filter: "blur(26px) brightness(.55) saturate(1.1)", transform: "scale(1.15)" }}>
          <Clip {...p} zoom={[1.2, 1.3]} />
        </AbsoluteFill>
      )}
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          borderRadius: 44,
          overflow: "hidden",
          transform: `perspective(1600px) rotateY(${(1 - inP) * 20 + tilt * Math.sin(f / 45) * 0.3}deg) rotateX(${tilt * 0.3}deg) translateY(${(1 - inP) * 120}px) scale(${0.9 + 0.1 * inP})`,
          opacity: inP,
          boxShadow: "0 50px 100px -30px rgba(0,0,0,.8)",
          border: "2px solid rgba(255,255,255,.4)",
        }}
      >
        <Clip {...p} />
        {/* glass sheen */}
        <AbsoluteFill style={{ background: "linear-gradient(125deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 28%)", pointerEvents: "none" }} />
      </div>
      {label}
    </AbsoluteFill>
  );
};

// Documentary polaroid: thick warm-white border, slight rotation, a typed caption.
export const Polaroid: React.FC<ClipProps & { box: { x: number; y: number; w: number; h: number }; at?: number; rot?: number; caption?: string }> = ({
  box,
  at = 0,
  rot = -3,
  caption,
  ...p
}) => {
  const f = useCurrentFrame();
  const inP = ramp(f, at, at + 12, ease.snap);
  const pad = 26;
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w + pad * 2,
        padding: pad,
        paddingBottom: caption ? 110 : pad,
        background: "#f6f1e7",
        borderRadius: 10,
        boxShadow: "0 40px 90px -25px rgba(0,0,0,.8), 0 2px 0 rgba(255,255,255,.6) inset",
        transform: `rotate(${rot + (1 - inP) * 12}deg) translateY(${(1 - inP) * 260}px) scale(${0.85 + 0.15 * inP})`,
        opacity: Math.min(1, inP * 2),
      }}
    >
      <div style={{ position: "relative", width: box.w, height: box.h, overflow: "hidden", borderRadius: 4 }}>
        <Clip {...p} />
      </div>
      {caption && (
        <div style={{ position: "absolute", left: pad, right: pad, bottom: 24, fontFamily: F.en, fontWeight: 800, fontSize: 52, color: C.ink900, letterSpacing: -1 }}>
          {caption}
        </div>
      )}
    </div>
  );
};

// Diagonal reveal: the clip wipes in along a slanted edge.
export const DiagonalReveal: React.FC<ClipProps & { at?: number; dir?: 1 | -1 }> = ({ at = 0, dir = 1, ...p }) => {
  const f = useCurrentFrame();
  const r = ramp(f, at, at + 12, ease.inOut);
  const a = -40 + r * 180;
  const poly = dir === 1 ? `polygon(0 0, ${a}% 0, ${a - 40}% 100%, 0 100%)` : `polygon(100% 0, ${100 - a}% 0, ${140 - a}% 100%, 100% 100%)`;
  return (
    <AbsoluteFill style={{ clipPath: r >= 1 ? undefined : poly }}>
      <Clip {...p} />
    </AbsoluteFill>
  );
};
