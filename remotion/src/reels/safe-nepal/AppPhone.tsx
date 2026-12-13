import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";

// The real HelloWokil app, recorded in phone view (390x844 CSS px, 3x screenshots) by
// scripts/safe-nepal/capture-app-lawsearch.cjs. Two phases:
//  1) "shots": the recorded screenshots shown in order (typing in "कुन कानून, कुन दफा?", the
//     "सिधै दफामा" suggestion, Enter) — each one exactly as the app drew it;
//  2) "reader": the section, stitched into one tall strip (stitch-app.py) under the app's own fixed
//     header and bottom bars, scrolled smoothly; highlights sit on the measured line boxes of the
//     real words (strip.json marks, doc coordinates in CSS px).
// Nothing here draws UI of its own except the phone body and the marker.

export type Box = { x: number; y: number; w: number; h: number };
export type StripData = { scale: number; top: number; bottom: number; dMin: number; dMax: number; marks: Record<string, Box[]> };

import s219 from "../../../public/reels/safe-nepal/app/dafa-219/strip.json";
import s41 from "../../../public/reels/safe-nepal/app/dafa-41/strip.json";
import s16 from "../../../public/reels/safe-nepal/app/dhara-16/strip.json";
export const STRIPS: Record<string, StripData> = { "dafa-219": s219 as StripData, "dafa-41": s41 as StripData, "dhara-16": s16 as StripData };

const APP = (cap: string, f: string) => staticFile(`reels/safe-nepal/app/${cap}/${f}`);

export const PHONE_W = 390;
export const PHONE_H = 844;

// Keyframed number: [[frame, value], ...] eased in-out between keys, held outside.
export const keyed = (f: number, keys: [number, number][], e = ease.inOut) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, va] = keys[i - 1];
    const [b, vb] = keys[i];
    if (f <= b) return va + (vb - va) * e(Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));
  }
  return keys[keys.length - 1][1];
};

// Phone body: dark bezel, soft glass rim, a floor shadow. Children are drawn in CSS px (390x844).
export const PhoneBody: React.FC<{ k: number; children: React.ReactNode; glow?: string }> = ({ k, children, glow = "rgba(232,185,84,.22)" }) => {
  const r = 46;
  return (
    <div style={{ position: "relative", width: PHONE_W * k, height: PHONE_H * k }}>
      <div style={{ position: "absolute", inset: -60, borderRadius: r * k, background: `radial-gradient(60% 50% at 50% 50%, ${glow}, rgba(0,0,0,0) 70%)`, filter: "blur(20px)" }} />
      <div
        style={{
          position: "absolute",
          inset: -11 * k * 0.5,
          borderRadius: (r + 6) * k * 0.5 + 18,
          background: "linear-gradient(150deg, #2a3246 0%, #0b0f19 40%, #1b2234 100%)",
          boxShadow: "0 60px 120px -30px rgba(0,0,0,.75), 0 0 0 2px rgba(255,255,255,.08) inset",
        }}
      />
      <div style={{ position: "absolute", inset: 0, borderRadius: r * k * 0.5 + 6, overflow: "hidden", background: "#f5f4f0" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: PHONE_W, height: PHONE_H, transform: `scale(${k})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
      {/* glass sheen */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: r * k * 0.5 + 6,
          background: "linear-gradient(115deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,.05) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

// Phase 1: recorded screenshots in order. `seq` = [[frame, file], ...] (local frames).
export const Shots: React.FC<{ cap: string; seq: [number, string][] }> = ({ cap, seq }) => {
  const f = useCurrentFrame();
  let cur = seq[0][1];
  for (const [at, file] of seq) if (f >= at) cur = file;
  return <Img src={APP(cap, cur)} style={{ position: "absolute", left: 0, top: 0, width: PHONE_W, height: PHONE_H }} />;
};

// A marker sweep over measured line boxes (CSS px, already in screen space).
export const MarkLines: React.FC<{ lines: Box[]; at: number; dur?: number; color?: string; pad?: number }> = ({ lines, at, dur = 12, color = "rgba(255,214,64,.62)", pad = 3 }) => {
  const f = useCurrentFrame();
  const total = lines.reduce((n, l) => n + l.w, 0);
  let acc = 0;
  return (
    <>
      {lines.map((l, i) => {
        const a = at + (acc / total) * dur;
        const b = at + ((acc + l.w) / total) * dur;
        acc += l.w;
        const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease.inOut });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: l.x - pad,
              top: l.y - 1,
              width: (l.w + pad * 2) * p,
              height: l.h + 3,
              background: color,
              mixBlendMode: "multiply",
              borderRadius: 3,
            }}
          />
        );
      })}
    </>
  );
};

// Phase 2: the stitched section under the real header and bottom bars, scrolled to `doc` (the doc y
// shown at the top of the content band). `marks` = [[phrase, frame], ...] highlight on their frames.
export const Reader: React.FC<{ cap: string; doc: number; marks?: [string, number, string?][]; ring?: [string, number][] }> = ({ cap, doc, marks = [], ring = [] }) => {
  const f = useCurrentFrame();
  const s = STRIPS[cap];
  const y0 = s.top; // where the band starts on screen
  const shift = doc - s.top; // doc value at the top of the band = s.top + shift
  const toScreen = (b: Box): Box => ({ ...b, y: b.y - shift });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: y0, width: PHONE_W, height: s.bottom - s.top, overflow: "hidden", background: "#faf8f2" }}>
        <Img
          src={APP(cap, "strip.png")}
          style={{ position: "absolute", left: 0, top: (s.dMin - doc), width: PHONE_W, height: (s.dMax - s.dMin) }}
        />
        <div style={{ position: "absolute", left: 0, top: -y0, width: PHONE_W, height: PHONE_H }}>
          {marks.map(([p, at, color]) => (s.marks[p]?.length ? <MarkLines key={p} lines={s.marks[p].map(toScreen)} at={at} color={color} /> : null))}
          {ring.map(([p, at]) => {
            const ls = (s.marks[p] || []).map(toScreen);
            if (!ls.length) return null;
            const x0 = Math.min(...ls.map((l) => l.x)) - 8;
            const x1 = Math.max(...ls.map((l) => l.x + l.w)) + 8;
            const t0 = ls[0].y - 6;
            const t1 = ls[ls.length - 1].y + ls[ls.length - 1].h + 6;
            const p2 = ramp(f, at, at + 14, ease.out);
            return (
              <div
                key={`r-${p}`}
                style={{
                  position: "absolute",
                  left: x0,
                  top: t0,
                  width: x1 - x0,
                  height: t1 - t0,
                  borderRadius: 8,
                  border: `2.5px solid ${C.red}`,
                  opacity: p2,
                  transform: `scale(${1.25 - 0.25 * p2})`,
                  boxShadow: `0 0 0 ${6 * (1 - p2)}px rgba(227,20,31,.25)`,
                }}
              />
            );
          })}
        </div>
      </div>
      <Img src={APP(cap, "header.png")} style={{ position: "absolute", left: 0, top: 0, width: PHONE_W, height: s.top }} />
      <Img src={APP(cap, "footer.png")} style={{ position: "absolute", left: 0, top: s.bottom, width: PHONE_W, height: PHONE_H - s.bottom }} />
    </AbsoluteFill>
  );
};

// A tap ripple (finger) at CSS px (x, y) on frame `at`.
export const Tap: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at - 8 || f > at + 18) return null;
  const pre = ramp(f, at - 8, at, ease.out);
  const p = ramp(f, at, at + 16, ease.out);
  return (
    <div style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "rgba(14,26,51,.18)", border: "2px solid rgba(255,255,255,.9)", opacity: pre * (1 - p), transform: `scale(${0.7 + 0.3 * pre})` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 99, border: `2px solid ${C.gold}`, opacity: 1 - p, transform: `scale(${1 + p * 1.4})` }} />
    </div>
  );
};

// Small source line under the phone: "HelloWokil app · मुलुकी अपराध संहिता, २०७४ · दफा २१९".
export const SourceTag: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 22px 12px",
        borderRadius: 999,
        background: "rgba(6,11,24,.72)",
        border: "1px solid rgba(255,226,160,.35)",
        color: C.goldHi,
        fontFamily: F.dev,
        fontWeight: 700,
        fontSize: 28,
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
