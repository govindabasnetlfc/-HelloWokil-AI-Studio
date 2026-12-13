import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, clamp, ease, ramp } from "../traffic-jam/theme";
import { keyed } from "./AppPhone";

// The Ministry of Law's real notice (३ pages, scanned at 300 dpi, 2479x3229 px each), exactly as
// the owner sent it ("सूचना_२०८३_०८_२६.pdf"). A camera moves over the paper; highlights sweep over the
// measured word boxes (page px, from a line/word projection of the scans).

export const PAGE_W = 2479;
export const PAGE_H = 3229;
export const pageSrc = (n: 1 | 2 | 3) => staticFile(`reels/safe-nepal/notice/page-${n}.jpg`);

type Rect = [number, number, number, number]; // x0, y0, x1, y1 (page px)
export const NOTICE: Record<string, { page: 1 | 2 | 3; rects: Rect[] }> = {
  // p1, title line "अत्यन्त जरूरी सूचना"
  urgent: { page: 1, rects: [[1063, 758, 1425, 802]] },
  // p1 बुँदा १: "... आधिकारिक / परिचय खुल्ने कागजात"
  id: { page: 1, rects: [[1990, 1680, 2191, 1735], [382, 1776, 794, 1822]] },
  // p1 बुँदा ३: "अभिभावक वा संरक्षकसँग फोन सम्पर्क गरी निजको सहमति"
  guardian: { page: 1, rects: [[568, 2708, 1622, 2756]] },
  // p2 बुँदा ८: "दुईजना वा सो भन्दा बढी बालिग व्यक्तिसँगै बस्ने" … "स्वतन्त्र र सुसूचित सहमति"
  adults: { page: 2, rects: [[364, 1646, 1246, 1704]] },
  free: { page: 2, rects: [[1698, 1646, 2171, 1704]] },
  // p3 अनुसूची: "एउटै कोठामा सँगै बस्न मञ्जुर" and "स्वतन्त्र र / सुसूचित सहमति"
  room: { page: 3, rects: [[1161, 1052, 1724, 1108]] },
  freeForm: { page: 3, rects: [[2076, 1052, 2256, 1108], [495, 1143, 889, 1183]] },
};
// the three signature lines on the अनुसूची (end of "हस्ताक्षर", where the dots run)
export const SIGN_LINES = [
  { x0: 1990, x1: 2175, base: 1392 },
  { x0: 1990, x1: 2175, base: 1500 },
  { x0: 1990, x1: 2175, base: 1608 },
];

export type CamKey = { f: number; cx: number; cy: number; s: number; rot?: number };

// One page under a moving camera. (cx, cy) in page px lands at the screen anchor; s = screen px per page px.
export const PageCam: React.FC<{
  page: 1 | 2 | 3;
  keys: CamKey[];
  anchor?: [number, number];
  marks?: { key: keyof typeof NOTICE; at: number; dur?: number; color?: string }[];
  children?: React.ReactNode; // extra layers in page px (signatures)
  shadow?: boolean;
}> = ({ page, keys, anchor = [540, 860], marks = [], children, shadow = true }) => {
  const f = useCurrentFrame();
  const kk = (name: "cx" | "cy" | "s" | "rot") => keys.map((k) => [k.f, (k[name] ?? 0) as number] as [number, number]);
  const cx = keyed(f, kk("cx"));
  const cy = keyed(f, kk("cy"));
  const s = keyed(f, kk("s"));
  const rot = keyed(f, kk("rot"));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: anchor[0],
          top: anchor[1],
          width: PAGE_W,
          height: PAGE_H,
          transformOrigin: "0 0",
          transform: `rotate(${rot}deg) scale(${s}) translate(${-cx}px, ${-cy}px)`,
          boxShadow: shadow ? "0 40px 120px rgba(0,0,0,.55), 0 0 0 1px rgba(0,0,0,.06)" : undefined,
          background: "#fff",
        }}
      >
        <Img src={pageSrc(page)} style={{ position: "absolute", inset: 0, width: PAGE_W, height: PAGE_H }} />
        {marks
          .filter((m) => NOTICE[m.key].page === page)
          .map((m, i) => {
            const rects = NOTICE[m.key].rects;
            const total = rects.reduce((n, r) => n + (r[2] - r[0]), 0);
            let acc = 0;
            const dur = m.dur ?? 14;
            return rects.map((r, j) => {
              const a = m.at + (acc / total) * dur;
              const b = m.at + ((acc + r[2] - r[0]) / total) * dur;
              acc += r[2] - r[0];
              const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease.inOut });
              return (
                <div
                  key={`${i}-${j}`}
                  style={{
                    position: "absolute",
                    left: r[0] - 14,
                    top: r[1] - 8,
                    width: (r[2] - r[0] + 28) * p,
                    height: r[3] - r[1] + 16,
                    background: m.color ?? "rgba(255,220,60,.66)",
                    mixBlendMode: "multiply",
                    borderRadius: 10,
                  }}
                />
              );
            });
          })}
        {children}
      </div>
    </AbsoluteFill>
  );
};

// A handwritten-looking signature drawn on page px along a line, from `at` over `dur` frames.
// `shake` makes the pen hesitate (the blackmail beat): it stops, trembles and goes on.
export const Signature: React.FC<{ x0: number; base: number; width: number; at: number; dur?: number; shake?: number; ink?: string; seed?: number }> = ({
  x0,
  base,
  width,
  at,
  dur = 26,
  shake = 0,
  ink = "#1b2a6b",
  seed = 1,
}) => {
  const f = useCurrentFrame();
  // a loose cursive: a tall loop, a run of waves, a final flourish (unit box 0..1 x, -1..0.4 y)
  const pts: [number, number][] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = t;
    let y = Math.sin(t * Math.PI * (7 + seed)) * 0.28 * (1 - t * 0.5);
    if (t < 0.14) y = -Math.sin((t / 0.14) * Math.PI) * 0.95; // first tall stroke
    if (t > 0.86) y = 0.25 * Math.sin(((t - 0.86) / 0.14) * Math.PI); // underline flourish
    if (shake) y += Math.sin(t * 90 + seed) * 0.05 * shake;
    pts.push([x, y]);
  }
  const H = 70;
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${(x0 + x * width).toFixed(1)} ${(base - 18 + y * H).toFixed(1)}`).join(" ");
  // progress: with a hesitation at 45 % (the pen stops and trembles before going on)
  const raw = (f - at) / dur;
  let p = Math.max(0, Math.min(1, raw));
  if (shake) {
    const stopAt = 0.42;
    const hold = 0.55; // fraction of dur spent hesitating
    const t = (f - at) / dur;
    p = t < stopAt ? t : t < stopAt + hold ? stopAt + Math.sin((t - stopAt) * 40) * 0.006 : stopAt + (t - stopAt - hold) * 1.4;
    p = Math.max(0, Math.min(1, p));
  }
  const L = width * 3.2;
  const tip = pts[Math.min(N, Math.round(p * N))];
  const tx = x0 + tip[0] * width;
  const ty = base - 18 + tip[1] * H;
  const penOn = f >= at - 6 && f <= at + dur * (shake ? 1.9 : 1) + 10;
  const penIn = ramp(f, at - 6, at, ease.out);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: PAGE_H, overflow: "visible" }}>
        <path d={d} fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} opacity={f >= at ? 0.92 : 0} />
      </svg>
      {penOn ? (
        // a plain ballpoint pen, nib on the stroke tip
        <div style={{ position: "absolute", left: tx, top: ty, width: 0, height: 0, opacity: penIn }}>
          <div style={{ position: "absolute", left: -6, top: -460, width: 46, height: 470, transformOrigin: "6px 460px", transform: `rotate(28deg)` }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "0", borderBottom: "26px solid #c9ccd3" }} />
            <div style={{ position: "absolute", left: -10, bottom: 24, width: 32, height: 60, borderRadius: "6px 6px 14px 14px", background: "linear-gradient(90deg,#9aa1ad,#e6e9ee 45%,#8c93a0)" }} />
            <div style={{ position: "absolute", left: -13, bottom: 82, width: 38, height: 380, borderRadius: 14, background: "linear-gradient(90deg,#0b1226,#2a3b6e 40%,#101a36 70%,#070c1a)", boxShadow: "8px 18px 30px rgba(0,0,0,.35)" }} />
            <div style={{ position: "absolute", left: 18, bottom: 300, width: 8, height: 140, borderRadius: 4, background: "linear-gradient(90deg,#c9a35a,#ffe2a0,#a5802f)" }} />
          </div>
        </div>
      ) : null}
    </>
  );
};

// Soft paper-room backdrop for the document scenes (dark desk, warm lamp).
export const Desk: React.FC<{ warm?: number }> = ({ warm = 1 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(70% 50% at 50% 42%, rgba(255,214,150,${0.16 * warm}), rgba(0,0,0,0) 70%), linear-gradient(180deg, #120d0b 0%, #1c1512 50%, #0c0908 100%)`,
    }}
  >
    <AbsoluteFill style={{ background: "repeating-linear-gradient(92deg, rgba(255,255,255,.012) 0 3px, rgba(0,0,0,0) 3px 9px)" }} />
  </AbsoluteFill>
);

export const NoticeTag: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 250,
        padding: "10px 20px 12px",
        borderRadius: 14,
        background: "rgba(6,11,24,.72)",
        border: "1px solid rgba(255,226,160,.4)",
        color: C.goldHi,
        fontFamily: '"Mukta", sans-serif',
        fontWeight: 700,
        fontSize: 27,
        lineHeight: 1.3,
        opacity: p,
        transform: `translateY(${(1 - p) * -10}px)`,
      }}
    >
      कानून, न्याय तथा संसदीय मामिला मन्त्रालय
      <div style={{ color: C.text, fontWeight: 600, fontSize: 23 }}>मूल सूचना · मिति २०८३/०८/२६</div>
    </div>
  );
};
