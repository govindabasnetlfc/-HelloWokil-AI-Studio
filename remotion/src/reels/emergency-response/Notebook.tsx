import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import NB from "./notebook.json";
import { dev } from "./ui";

// The real handwritten notebook the sister made public (private numbers blurred in the asset itself;
// the times, 100, 112 and her notes stay readable). A macro camera travels to each time as it is
// spoken; a yellow marker sweeps under it and a thin pen circle closes round it. The notebook is the
// family's own account, so it is never labelled as "unanswered" call by call.

export const NB_SRC = staticFile("reels/emergency-response/notebook.png");
type Box = [number, number, number, number];
export const BOX = NB.times as unknown as Record<string, Box>;
const CALLS100 = NB.calls100 as unknown as Box[];
const CALL112 = NB.call112 as unknown as Box;

export type CamKey = { f: number; cx: number; cy: number; s: number; rot?: number; dur?: number; sx?: number; sy?: number };
export type Mark = { box: Box; at: number; label?: string; circle?: boolean };
export type Glow = { box: Box; at: number; out?: number };

const center = (b: Box): [number, number] => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
export const focusOn = (key: string, f: number, s: number, extra: Partial<CamKey> = {}): CamKey => {
  const [cx, cy] = center(BOX[key]);
  return { f, cx, cy, s, ...extra };
};

const camAt = (keys: CamKey[], f: number) => {
  let cur = keys[0];
  let k = { cx: cur.cx, cy: cur.cy, s: cur.s, rot: cur.rot ?? -1.5, sx: cur.sx ?? 540, sy: cur.sy ?? 800 };
  for (let i = 1; i < keys.length; i++) {
    const n = keys[i];
    const d = n.dur ?? 12;
    if (f < n.f) break;
    const t = ramp(f, n.f, n.f + d, ease.inOut);
    // zoom in log space so the moves feel even
    const ls = Math.log(k.s) + (Math.log(n.s) - Math.log(k.s)) * t;
    k = {
      cx: k.cx + (n.cx - k.cx) * t,
      cy: k.cy + (n.cy - k.cy) * t,
      s: Math.exp(ls),
      rot: k.rot + ((n.rot ?? k.rot) - k.rot) * t,
      sx: k.sx + ((n.sx ?? k.sx) - k.sx) * t,
      sy: k.sy + ((n.sy ?? k.sy) - k.sy) * t,
    };
    cur = n;
  }
  return k;
};

// a hand-drawn loop round a box (two passes, slightly off each other), as a path of unit length
const loopPath = (b: Box, seed: number) => {
  const [cx, cy] = center(b);
  const rx = (b[2] - b[0]) / 2 + 26;
  const ry = (b[3] - b[1]) / 2 + 18;
  const pts: string[] = [];
  const n = 44;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2 * 1.12 - 0.5;
    const wob = 1 + 0.05 * Math.sin(t * 3 + seed) + (i / n) * 0.06;
    pts.push(`${(cx + Math.cos(t) * rx * wob).toFixed(1)} ${(cy + Math.sin(t) * ry * wob - (i / n) * 6).toFixed(1)}`);
  }
  return "M" + pts.join(" L");
};

export const NotebookCam: React.FC<{
  keys: CamKey[];
  marks?: Mark[];
  glows?: Glow[];
  dim?: number;
  blur?: number;
  debug?: boolean;
  desk?: number; // opacity of the desk behind the page (0 lets a layer underneath show through)
}> = ({ keys, marks = [], glows = [], dim = 0, blur = 0, debug = false, desk = 1 }) => {
  const f = useCurrentFrame();
  const k = camAt(keys, f);
  // a hand-held drift, very small
  const dx = Math.sin(f / 37) * 5 + Math.sin(f / 13) * 1.2;
  const dy = Math.cos(f / 43) * 4;
  const rot = k.rot + Math.sin(f / 51) * 0.35;
  const T = `translate(${k.sx + dx}px, ${k.sy + dy}px) rotate(${rot}deg) scale(${k.s}) translate(${-k.cx}px, ${-k.cy}px)`;
  const dof = Math.max(0, Math.min(6, (k.s - 1.1) * 6));
  const W = NB.size[0];
  const H = NB.size[1];
  const page = (withMarks: boolean) => (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: T }}>
      {/* soft contact shadow under the notebook */}
      <div style={{ position: "absolute", left: 30, top: 40, width: W - 40, height: H - 40, borderRadius: 30, background: "rgba(0,0,0,.55)", filter: "blur(40px)" }} />
      <Img src={NB_SRC} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />
      {withMarks ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {glows.map((g, i) => {
            const p = ramp(f, g.at, g.at + 8);
            const o = g.out !== undefined ? interpolate(f, [g.out - 8, g.out], [1, 0], clamp) : 1;
            if (p <= 0 || o <= 0) return null;
            const [x0, y0, x1, y1] = g.box;
            return (
              <g key={`g${i}`} opacity={p * o}>
                <rect x={x0 - 10} y={y0 - 8} width={x1 - x0 + 20} height={y1 - y0 + 16} rx={14} fill="rgba(255,214,92,.30)" style={{ mixBlendMode: "multiply" }} />
                <rect x={x0 - 10} y={y0 - 8} width={x1 - x0 + 20} height={y1 - y0 + 16} rx={14} fill="none" stroke={C.goldDeep} strokeWidth={4} />
              </g>
            );
          })}
          {marks.map((m, i) => {
            const [x0, , x1, y1] = m.box;
            const u = ramp(f, m.at, m.at + 9, ease.inOut);
            const c = ramp(f, m.at + 5, m.at + 19, ease.inOut);
            if (u <= 0) return null;
            return (
              <g key={i}>
                {/* marker: translucent yellow, multiplied into the paper like a real highlighter */}
                <path
                  d={`M ${x0 - 10} ${y1 - 12} L ${x1 + 12} ${y1 - 16}`}
                  stroke="#ffe14a"
                  strokeWidth={26}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - u}
                  opacity={0.78}
                  style={{ mixBlendMode: "multiply" }}
                />
                {m.circle !== false ? (
                  <path d={loopPath(m.box, i * 1.7)} fill="none" stroke="#c92a2a" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} opacity={0.9} />
                ) : null}
              </g>
            );
          })}
          {debug
            ? Object.entries(BOX).map(([key, b]) => (
                <g key={key}>
                  <rect x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} fill="none" stroke="#00a" strokeWidth={3} />
                  <text x={b[0]} y={b[1] - 6} fontSize={22} fill="#00a">{key}</text>
                </g>
              ))
            : null}
          {debug
            ? [...CALLS100, CALL112].map((b, i) => <rect key={`c${i}`} x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} fill="none" stroke="#a00" strokeWidth={3} />)
            : null}
        </svg>
      ) : null}
    </div>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* desk at night: a warm lamp pool from the upper left */}
      <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 30% 20%, #3a2c1c 0%, #15110c 45%, #07090f 100%)", opacity: desk }} />
      <AbsoluteFill style={{ filter: blur > 0 ? `blur(${blur}px)` : undefined }}>
        {page(true)}
        {/* shallow depth of field: a blurred copy outside the focus circle (only in close-ups) */}
        {dof > 0.3 ? (
        <AbsoluteFill
          style={{
            filter: `blur(${dof.toFixed(2)}px)`,
            WebkitMaskImage: "radial-gradient(60% 34% at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,1) 100%)",
            maskImage: "radial-gradient(60% 34% at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,1) 100%)",
          }}
        >
          {page(true)}
        </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      {/* lamp warmth and a vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 35% 30%, rgba(255,196,120,.16), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.6) 100%)" }} />
      {dim > 0 ? <AbsoluteFill style={{ background: "#03060d", opacity: dim }} /> : null}
    </AbsoluteFill>
  );
};

export const CALLS = { c100: CALLS100, c112: CALL112 };

// Big digital time beside the marked entry: the digits roll in from below.
export const DigiTime: React.FC<{ items: { t: string; at: number }[]; out: number; top?: number; label?: string }> = ({ items, out, top = 1150, label = "कापीमा टिपिएको समय" }) => {
  const f = useCurrentFrame();
  const first = items[0].at;
  if (f < first || f > out + 10) return null;
  const inP = ramp(f, first, first + 10);
  const outP = interpolate(f, [out - 8, out], [1, 0], clamp);
  let cur = 0;
  items.forEach((it, i) => {
    if (f >= it.at) cur = i;
  });
  const it = items[cur];
  const roll = ramp(f, it.at, it.at + 7, ease.snap);
  const prev = cur > 0 ? items[cur - 1] : null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(inP, outP) }}>
      <div
        style={{
          position: "relative",
          padding: "8px 46px 18px",
          borderRadius: 34,
          background: "linear-gradient(160deg, rgba(14,22,44,.72), rgba(6,11,24,.6))",
          backdropFilter: "blur(16px)",
          border: "1.5px solid rgba(255,226,160,.3)",
          boxShadow: "0 30px 70px -30px rgba(0,0,0,.8)",
          overflow: "hidden",
          height: 196,
          minWidth: 420,
        }}
      >
        {prev ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, textAlign: "center", transform: `translateY(${-roll * 100}%)`, opacity: 1 - roll, fontFamily: F.dev, fontWeight: 800, fontSize: 168, lineHeight: 1.05, color: C.goldHi }}>
            {dev(prev.t)}
          </div>
        ) : null}
        <div style={{ position: "relative", textAlign: "center", transform: `translateY(${(1 - roll) * 100}%)`, fontFamily: F.dev, fontWeight: 800, fontSize: 168, lineHeight: 1.05, color: C.goldHi, textShadow: "0 0 40px rgba(232,185,84,.45)" }}>
          {dev(it.t)}
        </div>
      </div>
      <div style={{ marginTop: 14, fontFamily: F.dev, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,.75)" }}>{label}</div>
    </div>
  );
};
