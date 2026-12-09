import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp, rand } from "./theme";

// Always-on layers: the official logo (top right), film grain, vignette, and a flash for cuts.

export const LOGO_SRC = staticFile("brand/hello-wokil-logo.png"); // 1320x798, transparent

export const Logo: React.FC<{ hideFrom?: number }> = ({ hideFrom = Infinity }) => {
  const f = useCurrentFrame();
  const out = Number.isFinite(hideFrom) ? interpolate(f, [hideFrom, hideFrom + 8], [1, 0], clamp) : 1;
  if (out <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 118, right: 44, width: 112, opacity: out }}>
      {/* soft dark halo so the white sticker edge reads on bright footage */}
      <div style={{ position: "absolute", inset: "-10px -12px", borderRadius: 24, background: "radial-gradient(closest-side, rgba(6,11,24,.42), rgba(6,11,24,0))" }} />
      <Img src={LOGO_SRC} style={{ position: "relative", width: "100%", height: "auto", filter: "drop-shadow(0 4px 10px rgba(0,0,0,.45))" }} />
    </div>
  );
};

// Fine animated grain (SVG turbulence with a per-frame seed) + gentle vignette.
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.075 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(rand(f) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "overlay" }}>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(120% 85% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)" }} />
    </AbsoluteFill>
  );
};

// Short white/gold flash for hard cuts.
export const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({ at, dur = 7, color = "#fff", max = 0.75 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const o = interpolate(f, [at, at + 1, at + dur], [0, max, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

// Small source/illustration tag in the lower-left of a shot.
export const Tag: React.FC<{ children: React.ReactNode; at?: number; bottom?: number }> = ({ children, at = 0, bottom = 360 }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10, ease.out);
  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        bottom,
        padding: "8px 16px",
        borderRadius: 12,
        background: "rgba(6,11,24,.6)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,.14)",
        color: C.text,
        fontFamily: F.dev,
        fontWeight: 500,
        fontSize: 24,
        opacity: p,
        transform: `translateX(${(1 - p) * -20}px)`,
      }}
    >
      {children}
    </div>
  );
};
