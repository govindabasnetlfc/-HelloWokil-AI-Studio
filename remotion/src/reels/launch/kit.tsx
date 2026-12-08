import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, type CalculateMetadataFunction } from "remotion";
import { colors, easeInOut, easeOut, fonts, glass } from "../../brand";
import { BrandEnding, brandEndingFrames, loadBrandEnding } from "../../components/BrandEnding";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { loadNarrationTiming, type Cue, type NarrationSpec, type ResolvedTiming } from "../narration-timing";

// Shared kit for the HelloWokil launch feature reels (one reel per feature), taken from the
// नजिर खोज reel (src/reels/launch-najir/). Style rules: the hellowokil-reel-style skill.
// Each reel = narration.json (Ananta, eleven_v4; no CTA, it ends on a punch line) + an old-way hook
// scene + real app screens as ShotCards/PopOuts + the shared BrandEnding.

export const FPS = 30;
export const W = 1080;
export const RED = "#E3101E";
export const NAVY = "#0A1A3F";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number, ease = easeOut) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
export const cap = (p: string) => staticFile(`launch-capture/${p}.png`);
export type Cues = Record<string, Cue>;
export const wordAt = (C: Cues, id: string, i: number) => C[id].words![Math.min(i, C[id].words!.length - 1)].start;
// The ending's first frames (office scene, no voice) may overlap the last word of the punch line.
const END_GAP = -8;

export type LaunchProps = { timing: ResolvedTiming; ending: ResolvedTiming; cover?: boolean };
export const launchDefaults: LaunchProps = {
  timing: { source: "estimate", audio: null, cues: {}, captions: [], speechEndSec: 0 },
  ending: { source: "estimate", audio: null, cues: {}, captions: [], speechEndSec: 0 },
};
// Metadata: the reel's own voice, then the shared ending right after its last cue (`lastCue`).
export const launchMetadata =
  (spec: NarrationSpec, lastCue: string): CalculateMetadataFunction<LaunchProps> =>
  async ({ props }) => {
    const t = await loadNarrationTiming(spec, FPS, staticFile);
    const ending = await loadBrandEnding(FPS);
    const endAt = (t.cues[lastCue]?.end ?? 0) + END_GAP;
    return { fps: FPS, durationInFrames: endAt + brandEndingFrames(ending), props: { ...props, timing: t, ending } };
  };
export const endAtOf = (C: Cues, lastCue: string) => C[lastCue].end + END_GAP;

// ---------- kinetic phrase: each word arrives on its spoken timestamp ----------
export const Phrase: React.FC<{
  f: number;
  cue: Cue;
  exitAt: number;
  size: number;
  top: number;
  align?: "center" | "left";
  display?: string[];
  pills?: number[];
  tone?: "main" | "pain";
}> = ({ f, cue, exitAt, size, top, align = "center", display, pills = [], tone = "main" }) => {
  if (!cue?.words || f < cue.start - 2 || f > exitAt + 8) return null;
  const out = ramp(f, exitAt - 2, exitAt + 7, easeInOut);
  const words = cue.words;
  const disp = display ?? words.map((w) => w.text);
  const groups: { idx: number[]; pill: boolean }[] = [];
  disp.forEach((_, i) => {
    const isPill = pills.includes(i);
    const last = groups[groups.length - 1];
    if (last && last.pill && isPill && last.idx[last.idx.length - 1] === i - 1) last.idx.push(i);
    else groups.push({ idx: [i], pill: isPill });
  });
  const wordEl = (i: number, inPill: boolean) => {
    if (!disp[i] || !words[i]) return null;
    const p = spring({ frame: f - words[i].start, fps: FPS, config: { damping: 15, stiffness: 190, mass: 0.7 } });
    const pc = Math.min(1, Math.max(0, p));
    return (
      <span
        key={i}
        style={{
          display: "inline-block",
          margin: inPill ? "0 0.12em" : "0 0.14em",
          opacity: pc,
          transform: `translateY(${(1 - p) * 0.55 * size}px) scale(${0.92 + 0.08 * pc})`,
          filter: `blur(${(1 - pc) * 10}px)`,
        }}
      >
        {disp[i]}
      </span>
    );
  };
  const pain = tone === "pain";
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top,
        textAlign: align,
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.32,
        color: "#fff",
        opacity: 1 - out,
        transform: `translateY(${-out * 40}px)`,
        filter: `blur(${out * 8}px)`,
        textShadow: "0 6px 24px rgba(4,10,24,.45)",
        zIndex: 30,
      }}
    >
      {groups.map((g, gi) => {
        if (!g.pill) return wordEl(g.idx[0], false);
        const at = words[g.idx[0]]?.start ?? cue.start;
        const pp = spring({ frame: f - at, fps: FPS, config: { damping: 14, stiffness: 160 } });
        return (
          <span
            key={`g${gi}`}
            style={{
              display: "inline-block",
              margin: "0.06em 0.1em",
              padding: "0.02em 0.22em 0.08em",
              borderRadius: size * 0.26,
              backgroundColor: pain ? "#ffffff" : RED,
              color: pain ? RED : "#ffffff",
              transform: `scale(${0.6 + 0.4 * Math.min(1, pp)})`,
              opacity: Math.min(1, pp * 1.4),
              boxShadow: pain ? "0 10px 34px -8px rgba(255,255,255,.45)" : "0 12px 36px -8px rgba(227,16,30,.75)",
            }}
          >
            {g.idx.map((i) => wordEl(i, true))}
          </span>
        );
      })}
    </div>
  );
};

// ---------- background ----------
export const Backdrop: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(165deg, #0d2152 0%, #071533 52%, #030a1d 100%)" }}>
    <div
      style={{
        position: "absolute",
        width: 1200,
        height: 1200,
        left: -300 + Math.sin(f / 70) * 80,
        top: 900 + Math.cos(f / 90) * 90,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(227,16,30,.16) 0%, rgba(227,16,30,0) 62%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        width: 1000,
        height: 1000,
        right: -360 + Math.cos(f / 80) * 70,
        top: -260 + Math.sin(f / 60) * 60,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(72,104,180,.28) 0%, rgba(72,104,180,0) 65%)",
      }}
    />
  </AbsoluteFill>
);

// ---------- transitions and logo ----------
export const GlowRing: React.FC<{ f: number; at: number; y?: number }> = ({ f, at, y = 970 }) => {
  if (f < at || f > at + 30) return null;
  const t = ramp(f, at, at + 26, easeOut);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: W / 2 - 200,
          top: y - 200,
          width: 400,
          height: 400,
          borderRadius: "50%",
          border: `${18 * (1 - t) + 2}px solid rgba(255,255,255,${0.9 * (1 - t)})`,
          boxShadow: `0 0 120px 40px rgba(227,16,30,${0.55 * (1 - t)}), inset 0 0 80px rgba(255,255,255,${0.4 * (1 - t)})`,
          transform: `scale(${0.2 + t * 4.2})`,
        }}
      />
      <AbsoluteFill style={{ backgroundColor: `rgba(255,246,225,${0.32 * Math.sin(Math.PI * Math.min(1, t * 1.6))})` }} />
    </AbsoluteFill>
  );
};

export const LogoReveal: React.FC<{ f: number; from: number; to: number; y: number; width: number }> = ({ f, from, to, y, width }) => {
  if (f < from - 2 || f > to + 10) return null;
  const s = spring({ frame: f - from, fps: FPS, config: { damping: 15, stiffness: 110 } });
  const out = ramp(f, to - 4, to + 8, easeInOut);
  const shine = ramp(f, from + 12, from + 34, easeInOut);
  const logo = staticFile("brand/hello-wokil-logo.png");
  const h = width * (798 / 1320);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - width / 2,
        top: y - h / 2,
        width,
        height: h,
        opacity: Math.min(1, s * 1.4) * (1 - out),
        transform: `scale(${(0.82 + 0.18 * s) * (1 - out * 0.15)}) translateY(${-out * 60}px)`,
        filter: `blur(${(1 - Math.min(1, s)) * 22 + out * 10}px) drop-shadow(0 20px 50px rgba(0,0,0,.45))`,
      }}
    >
      <Img src={logo} style={{ width: "100%", height: "100%" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine * 140 - 40}%, rgba(255,255,255,.85) ${shine * 140 - 25}%, rgba(255,255,255,0) ${shine * 140 - 10}%)`,
          WebkitMaskImage: `url(${logo})`,
          WebkitMaskSize: "100% 100%",
          maskImage: `url(${logo})`,
          maskSize: "100% 100%",
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

// ---------- the real app: one card per screen, each with its own entrance and exit ----------
export type Rect = { x: number; y: number; w: number; h: number };
export type CamKey = { f: number; cx: number; cy: number; vw: number };
export type Shot = { f: number; src: string; fade?: number };
export type Mark = { from: number; to: number; r: Rect; kind?: "marker" | "ring" | "pulse" };
export type CursorKey = { f: number; x: number; y: number };
export type Enter = "rise" | "zoomIn" | "swing" | "slideRight" | "push";
export type Exit = "zoomThrough" | "whip" | "drop" | "back" | "fold" | "none";

export const VIEW_W = 1440;
export const VIEW_H = 900;
export const CARD = { x: 40, y: 560, w: 1000, h: 860 };

export const camAt = (f: number, keys: CamKey[]) => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = easeInOut(Math.min(1, Math.max(0, (f - a.f) / Math.max(1, b.f - a.f))));
      return { f, cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), vw: lerp(a.vw, b.vw, t) };
    }
  }
  return keys[keys.length - 1];
};

// Places a 1440x900 capture so that the camera (centre and visible width, in page px) fills the box.
// minX keeps the app's left sidebar out of the shot.
export const view = (c0: CamKey, boxW: number, boxH: number, minX = 0) => {
  const c = { ...c0, vw: Math.min(c0.vw, VIEW_W - minX) };
  const s = boxW / c.vw;
  const vh = boxH / s;
  const cx = Math.min(Math.max(c.cx, minX + c.vw / 2), VIEW_W - c.vw / 2);
  const cy = vh >= VIEW_H ? VIEW_H / 2 : Math.min(Math.max(c.cy, vh / 2), VIEW_H - vh / 2);
  return { s, left: boxW / 2 - cx * s, top: boxH / 2 - cy * s };
};

export const MarkEl: React.FC<{ f: number; m: Mark; s: number }> = ({ f, m, s }) => {
  if (f < m.from || f > m.to + 8) return null;
  const p = ramp(f, m.from, m.from + 9, easeOut);
  const o = 1 - ramp(f, m.to, m.to + 8);
  const pad = 6;
  const base: React.CSSProperties = {
    position: "absolute",
    left: (m.r.x - pad) * s,
    top: (m.r.y - pad) * s,
    width: (m.r.w + pad * 2) * s,
    height: (m.r.h + pad * 2) * s,
    borderRadius: 10 * s,
    opacity: o,
  };
  const kind = m.kind ?? "marker";
  if (kind === "marker")
    return (
      <div style={{ ...base, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, width: `${p * 100}%`, backgroundColor: "rgba(227,16,30,.13)" }} />
        <div style={{ position: "absolute", inset: 0, border: `${2.5 * s}px solid rgba(227,16,30,${p})`, borderRadius: 10 * s, boxShadow: `0 0 ${18 * s}px rgba(227,16,30,${0.35 * p})` }} />
      </div>
    );
  if (kind === "pulse") {
    const k = ((f - m.from) % 24) / 24;
    return <div style={{ ...base, borderRadius: "50%", border: `${3 * s}px solid rgba(227,16,30,${(1 - k) * o})`, transform: `scale(${1 + k * 1.2})` }} />;
  }
  return <div style={{ ...base, border: `${3 * s}px solid rgba(227,16,30,${p})`, boxShadow: `0 0 ${26 * s}px rgba(227,16,30,${0.55 * p})` }} />;
};

export const Pointer: React.FC<{ f: number; cursor: CursorKey[]; clicks: number[]; s: number }> = ({ f, cursor, clicks, s }) => {
  if (!cursor.length || f < cursor[0].f) return null;
  let pos = cursor[cursor.length - 1];
  for (let i = 0; i < cursor.length - 1; i++) {
    const a = cursor[i];
    const b = cursor[i + 1];
    if (f <= b.f) {
      const t = easeInOut(Math.min(1, Math.max(0, (f - a.f) / Math.max(1, b.f - a.f))));
      pos = { f, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
      break;
    }
  }
  const pressed = clicks.some((k) => f >= k && f < k + 5);
  return (
    <div style={{ position: "absolute", left: pos.x * s, top: pos.y * s, width: 0, height: 0 }}>
      {clicks.map((k) =>
        f >= k && f < k + 16 ? (
          <div
            key={k}
            style={{
              position: "absolute",
              left: -40 * s,
              top: -40 * s,
              width: 80 * s,
              height: 80 * s,
              borderRadius: "50%",
              border: `${3 * s}px solid rgba(227,16,30,${1 - (f - k) / 16})`,
              transform: `scale(${0.3 + ((f - k) / 16) * 1.2})`,
            }}
          />
        ) : null,
      )}
      <svg width={26 * s} height={38 * s} viewBox="0 0 26 38" style={{ position: "absolute", left: -3 * s, top: -2 * s, transform: `scale(${pressed ? 0.86 : 1})`, filter: "drop-shadow(0 3px 5px rgba(0,0,0,.45))" }}>
        <path d="M2 2 L2 31 L9.5 24 L14.5 35.5 L19 33.5 L14 22.5 L24 22.5 Z" fill="#111" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// One real screen as a floating card. It arrives with its own move, the camera drifts inside it,
// and it leaves with its own move, so each screen is a shot of its own.
export const ShotCard: React.FC<{
  f: number;
  from: number;
  to: number;
  shots: Shot[];
  cams: CamKey[];
  enter: Enter;
  exit: Exit;
  marks?: Mark[];
  cursor?: CursorKey[];
  clicks?: number[];
  box?: Rect;
  z?: number;
  minX?: number;
  pushed?: number[];
  foldDelay?: number;
}> = ({ f, from, to, shots, cams, enter, exit, marks = [], cursor = [], clicks = [], box = CARD, z = 1, minX = 0, pushed = [], foldDelay = 0 }) => {
  if (f < from - 1 || f > to + 16 + foldDelay) return null;
  // cards stacked on top push this one back, like a deck
  const depth = pushed.reduce((d, at) => d + ramp(f, at, at + 14, easeInOut), 0);
  const e = spring({ frame: f - from, fps: FPS, config: { damping: 17, stiffness: 120, mass: 0.9 } });
  const ec = Math.min(1, e);
  const x = ramp(f, to - 4, to + 12, easeInOut);
  let tf = depth ? `translateY(${-depth * 70}px) scale(${1 - depth * 0.07}) rotateX(${depth * 9}deg) ` : "";
  let blur = depth * 1.5;
  let op = Math.min(1, e * 1.6);
  if (enter === "rise") {
    tf += `translateY(${(1 - e) * 700}px) rotateX(${(1 - ec) * 28}deg) `;
    blur += (1 - ec) * 14;
  } else if (enter === "zoomIn") {
    tf += `scale(${0.72 + 0.28 * e}) `;
    blur += (1 - ec) * 24;
  } else if (enter === "swing") {
    tf += `translateX(${(1 - e) * 900}px) rotateY(${(1 - ec) * -38}deg) `;
    blur += (1 - ec) * 12;
  } else if (enter === "slideRight") {
    tf += `translateX(${(1 - e) * 1100}px) rotate(${(1 - ec) * 6}deg) `;
    blur += (1 - ec) * 16;
  } else if (enter === "push") {
    tf += `translateY(${(1 - e) * 1300}px) scale(${0.94 + 0.06 * ec}) `;
  }
  if (exit === "zoomThrough") {
    tf += `scale(${1 + x * 0.45}) `;
    blur += x * 18;
    op *= 1 - Math.min(1, x * 1.6);
  } else if (exit === "whip") {
    tf += `translateX(${-x * 1300}px) skewX(${x * 8}deg) `;
    blur += x * 22;
    op *= 1 - x * 0.6;
  } else if (exit === "drop") {
    tf += `translateY(${x * 420}px) scale(${1 - x * 0.25}) rotateX(${-x * 22}deg) `;
    blur += x * 14;
    op *= 1 - x;
  } else if (exit === "fold") {
    const k = ramp(f, to - 4 + foldDelay, to + 12 + foldDelay, easeInOut);
    tf += `translateY(${-k * 260}px) rotateX(${k * 88}deg) `;
    op *= 1 - ramp(f, to + 4 + foldDelay, to + 12 + foldDelay);
  } else if (exit === "back") {
    tf += `scale(${1 - x * 0.12}) translateY(${-x * 60}px) `;
    blur += x * 8;
    op *= 1 - x * 0.85;
  }
  // a slow drift keeps every card alive
  tf += `rotateY(${Math.sin((f - from) / 60) * 2}deg) rotateX(${Math.cos((f - from) / 75) * 1.2}deg)`;
  const c = camAt(f, cams);
  const RIM = 12;
  const v = view(c, box.w - RIM * 2, box.h - RIM * 2, minX);
  let cur = 0;
  shots.forEach((sh, i) => {
    if (f >= sh.f) cur = i;
  });
  const prev = cur > 0 ? cur - 1 : -1;
  const fade = shots[cur].fade ?? 0;
  const curAlpha = fade ? ramp(f, shots[cur].f, shots[cur].f + fade, easeInOut) : 1;
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, perspective: 2200, zIndex: z }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 42,
          ...glass,
          backgroundColor: "rgba(255,255,255,.14)",
          border: "1.5px solid rgba(255,255,255,.5)",
          transform: tf,
          transformOrigin: exit === "fold" ? "50% 0%" : "50% 50%",
          filter: `${blur > 0.2 ? `blur(${blur}px) ` : ""}brightness(${1 - depth * 0.22})`,
          opacity: op,
          boxShadow: "0 50px 110px -30px rgba(0,0,0,.85), 0 0 60px -10px rgba(227,16,30,.3), inset 0 1px 0 rgba(255,255,255,.4)",
        }}
      >
      <div style={{ position: "absolute", inset: RIM, borderRadius: 32, overflow: "hidden", backgroundColor: "#fff" }}>
        <div style={{ position: "absolute", left: v.left, top: v.top, width: VIEW_W * v.s, height: VIEW_H * v.s }}>
          {prev >= 0 && curAlpha < 1 ? <Img src={shots[prev].src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
          <Img src={shots[cur].src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: curAlpha }} />
          {marks.map((m, i) => (
            <MarkEl key={i} f={f} m={m} s={v.s} />
          ))}
          <Pointer f={f} cursor={cursor} clicks={clicks} s={v.s} />
        </div>
        {/* glass sheen across the card */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(120deg, rgba(255,255,255,0) ${20 + Math.sin((f - from) / 40) * 6}%, rgba(255,255,255,.16) ${32 + Math.sin((f - from) / 40) * 6}%, rgba(255,255,255,0) ${46 + Math.sin((f - from) / 40) * 6}%)`,
            pointerEvents: "none",
          }}
        />
      </div>
      </div>
    </div>
  );
};

// A real piece of the screen, lifted out and magnified on a glass card.
export const PopOut: React.FC<{
  f: number;
  from: number;
  to: number;
  src: string;
  r: Rect;
  y: number;
  width: number;
  ring?: Rect;
  label?: string;
}> = ({ f, from, to, src, r, y, width, ring, label }) => {
  if (f < from - 1 || f > to + 10) return null;
  const e = spring({ frame: f - from, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const ec = Math.min(1, e);
  const o = 1 - ramp(f, to - 2, to + 8);
  const s = width / r.w;
  const h = r.h * s;
  const pad = 14;
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - width / 2 - pad,
        top: y,
        width: width + pad * 2,
        padding: pad,
        borderRadius: 30,
        ...glass,
        backgroundColor: "rgba(255,255,255,.16)",
        border: "1.5px solid rgba(255,255,255,.55)",
        boxShadow: "0 40px 90px -20px rgba(0,0,0,.8), 0 0 50px -6px rgba(227,16,30,.55)",
        transform: `translateY(${(1 - e) * 120}px) scale(${0.78 + 0.22 * e})`,
        opacity: Math.min(1, ec * 1.5) * o,
        filter: ec < 0.98 ? `blur(${(1 - ec) * 10}px)` : undefined,
        zIndex: 20,
      }}
    >
      {label ? (
        <div style={{ position: "absolute", top: -26, left: 24, padding: "4px 18px 8px", borderRadius: 16, backgroundColor: RED, color: "#fff", fontFamily: fonts.sans, fontWeight: 700, fontSize: 28 }}>{label}</div>
      ) : null}
      <div style={{ position: "relative", width, height: h, overflow: "hidden", borderRadius: 18, backgroundColor: "#fff" }}>
        <Img src={src} style={{ position: "absolute", left: -r.x * s, top: -r.y * s, width: VIEW_W * s, height: VIEW_H * s }} />
        {ring ? (
          <div
            style={{
              position: "absolute",
              left: (ring.x - r.x - 5) * s,
              top: (ring.y - r.y - 5) * s,
              width: (ring.w + 10) * s,
              height: (ring.h + 10) * s,
              borderRadius: 10 * s,
              border: `${2.5 * s}px solid rgba(227,16,30,${ramp(f, from + 8, from + 16)})`,
              boxShadow: `0 0 ${20 * s}px rgba(227,16,30,.5)`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

export const Chapter: React.FC<{ f: number; from: number; to: number; text: string }> = ({ f, from, to, text }) => {
  if (f < from - 2 || f > to + 8) return null;
  const p = ramp(f, from, from + 10);
  const o = 1 - ramp(f, to - 2, to + 6);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 172,
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: 1,
        color: "#ffffff",
        opacity: p * o,
        transform: `translateX(${(1 - p) * -30}px)`,
      }}
    >
      <span style={{ width: 46 * p, height: 4, borderRadius: 2, backgroundColor: RED, display: "inline-block" }} />
      {text}
    </div>
  );
};

export const toDev = (n: number) => n.toLocaleString("en-IN").replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);

// The real count line from the app, magnified, with the number counting up to it.
export const CountCard: React.FC<{
  f: number;
  from: number;
  to: number;
  src: string;
  value?: number;
  r?: Rect;
  top?: number;
  prefix?: string;
  suffix?: string;
}> = ({ f, from, to, src, value = 11067, r = { x: 284, y: 258, w: 410, h: 26 }, top = 1210, prefix = "", suffix = "+" }) => {
  if (f < from - 1 || f > to + 10) return null;
  const e = spring({ frame: f - from, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const n = Math.round(value * ramp(f, from, from + 34, easeOut));
  const o = 1 - ramp(f, to - 2, to + 8);
  const width = 860;
  const s = width / r.w;
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - width / 2 - 20,
        top,
        width: width + 40,
        padding: "26px 20px 20px",
        borderRadius: 34,
        ...glass,
        backgroundColor: "rgba(10,26,63,.72)",
        border: "1.5px solid rgba(255,255,255,.45)",
        boxShadow: "0 40px 90px -20px rgba(0,0,0,.85), 0 0 60px -10px rgba(227,16,30,.6)",
        transform: `translateY(${(1 - e) * 140}px) scale(${0.8 + 0.2 * Math.min(1, e)})`,
        opacity: Math.min(1, e * 1.5) * o,
        zIndex: 20,
        textAlign: "center",
      }}
    >
      <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: 120, lineHeight: 1, color: "#fff", textShadow: "0 0 40px rgba(227,16,30,.6)" }}>
        {prefix}
        {toDev(n)}
        <span style={{ color: RED }}>{suffix}</span>
      </div>
      <div style={{ position: "relative", width, height: r.h * s, marginTop: 18, borderRadius: 14, overflow: "hidden", backgroundColor: "#fff" }}>
        <Img src={src} style={{ position: "absolute", left: -r.x * s, top: -r.y * s, width: VIEW_W * s, height: VIEW_H * s }} />
      </div>
    </div>
  );
};


// ---------- old-way props (illustrations, never shown as real records) ----------
export const appear = (f: number, at: number, leave: number, inLen = 10, outLen = 10) =>
  ramp(f, at - 2, at + inLen) * (1 - ramp(f, leave - outLen / 2, leave + outLen / 2));

// A messy stack of paper sheets that piles up.
export const PaperStack: React.FC<{ f: number; at: number; leave: number; x?: number; y?: number; n?: number; dim?: number }> = ({ f, at, leave, x = W / 2, y = 1300, n = 9, dim = 0 }) => {
  const a = appear(f, at, leave);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 260, top: y - 40, width: 520, height: 400, opacity: a, filter: `brightness(${1 - dim * 0.45})` }}>
      {Array.from({ length: n }).map((_, i) => {
        const s = spring({ frame: f - at - i * 3, fps: FPS, config: { damping: 12, stiffness: 160 } });
        const rot = [-4, 3, -2, 5, -6, 2, -3, 4, -1, 6, -5][i % 11];
        const dx = [-14, 18, -6, 22, -20, 8, -10, 14, 0, -16, 12][i % 11];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 40 + dx,
              top: 300 - i * 16,
              width: 440,
              height: 300,
              borderRadius: 6,
              backgroundColor: i % 2 ? "#f4f1ea" : "#ebe6da",
              boxShadow: "0 10px 26px -10px rgba(0,0,0,.6)",
              transform: `translateY(${(1 - s) * -900}px) rotate(${rot}deg)`,
              padding: "28px 30px",
              boxSizing: "border-box",
            }}
          >
            {Array.from({ length: 7 }).map((__, j) => (
              <div key={j} style={{ height: 9, width: `${60 + ((i * 7 + j * 13) % 35)}%`, backgroundColor: "rgba(40,40,60,.18)", borderRadius: 4, marginTop: j ? 14 : 0 }} />
            ))}
          </div>
        );
      })}
    </div>
  );
};

// A clock whose hands spin fast.
export const ClockFace: React.FC<{ f: number; at: number; leave: number; x?: number; y?: number; size?: number }> = ({ f, at, leave, x = W / 2, y = 960, size = 380 }) => {
  if (f < at - 2 || f > leave + 10) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 160 } });
  const out = ramp(f, leave - 8, leave + 4);
  const t = f - at;
  const k = size / 380;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, ...glass, borderRadius: "50%", transform: `scale(${(0.5 + 0.5 * s) * (1 + out * 0.3)})`, opacity: Math.min(1, s * 1.5) * (1 - out) }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: size / 2 - 4, top: 18 * k, width: 8, height: (i % 3 === 0 ? 34 : 20) * k, borderRadius: 4, backgroundColor: colors.onInk2, transformOrigin: `4px ${size / 2 - 18 * k}px`, transform: `rotate(${i * 30}deg)` }} />
      ))}
      <div style={{ position: "absolute", left: size / 2 - 6, top: size / 2 - 120 * k, width: 12, height: 122 * k, borderRadius: 6, backgroundColor: RED, transformOrigin: `6px ${120 * k}px`, transform: `rotate(${t * 28}deg)` }} />
      <div style={{ position: "absolute", left: size / 2 - 5, top: size / 2 - 80 * k, width: 10, height: 82 * k, borderRadius: 5, backgroundColor: "#fff", transformOrigin: `5px ${80 * k}px`, transform: `rotate(${60 + t * 3}deg)` }} />
      <div style={{ position: "absolute", left: size / 2 - 14, top: size / 2 - 14, width: 28, height: 28, borderRadius: "50%", backgroundColor: RED }} />
    </div>
  );
};

// A rubber stamp that slams down.
export const StampMark: React.FC<{ f: number; at: number; leave: number; text: string; x?: number; y?: number; size?: number }> = ({ f, at, leave, text, x = W / 2, y = 1100, size = 92 }) => {
  if (f < at || f > leave + 8) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 220 } });
  const out = ramp(f, leave - 4, leave + 6);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(-11deg) scale(${2.2 - 1.2 * Math.min(1.05, s)})`,
        padding: "14px 40px 22px",
        border: `10px solid ${RED}`,
        borderRadius: 26,
        color: RED,
        fontFamily: fonts.sans,
        fontWeight: 800,
        fontSize: size,
        whiteSpace: "nowrap",
        backgroundColor: "rgba(244,240,230,.9)",
        opacity: Math.min(1, s * 2) * (1 - out),
        boxShadow: "0 30px 60px -20px rgba(0,0,0,.6)",
        zIndex: 25,
      }}
    >
      {text}
    </div>
  );
};

// Sticky notes and a diary page swirling in.
export const StickyNotes: React.FC<{ f: number; at: number; leave: number; notes: string[]; y?: number }> = ({ f, at, leave, notes, y = 1000 }) => {
  const a = appear(f, at, leave);
  if (a <= 0) return null;
  const spots = [
    { x: 170, y: -260, r: -8 },
    { x: 640, y: -220, r: 6 },
    { x: 90, y: 60, r: 5 },
    { x: 700, y: 120, r: -7 },
    { x: 380, y: -40, r: 3 },
    { x: 420, y: 300, r: -4 },
  ];
  const tints = ["#ffe27a", "#ffb3c1", "#a8e6ff", "#c7f5a1", "#ffd59e", "#e0c8ff"];
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {notes.map((n, i) => {
        const s = spring({ frame: f - at - i * 4, fps: FPS, config: { damping: 12, stiffness: 150 } });
        const sp = spots[i % spots.length];
        const wob = Math.sin((f - at) / 9 + i) * 3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: sp.x,
              top: y + sp.y,
              width: 270,
              minHeight: 200,
              padding: "26px 22px",
              boxSizing: "border-box",
              backgroundColor: tints[i % tints.length],
              boxShadow: "0 20px 40px -14px rgba(0,0,0,.6)",
              transform: `translateY(${(1 - s) * 700}px) rotate(${sp.r + wob}deg) scale(${0.6 + 0.4 * Math.min(1, s)})`,
              fontFamily: fonts.sans,
              fontWeight: 700,
              fontSize: 34,
              lineHeight: 1.3,
              color: "#2a2a3a",
            }}
          >
            {n}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// A row of browser tabs that multiplies and squeezes.
export const BrowserTabs: React.FC<{ f: number; at: number; leave: number; y?: number; max?: number }> = ({ f, at, leave, y = 900, max = 20 }) => {
  const a = appear(f, at, leave);
  if (a <= 0) return null;
  const n = Math.max(1, Math.min(max, Math.floor((f - at) / 2) + 1));
  const tabW = Math.max(26, Math.min(220, 960 / n));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, height: 560, opacity: a, ...glass, borderRadius: 28, backgroundColor: "rgba(255,255,255,.08)", overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 4, padding: "18px 14px 0" }}>
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} style={{ width: tabW, height: 46, borderRadius: "12px 12px 0 0", backgroundColor: i === n - 1 ? "#fff" : "rgba(255,255,255,.35)", display: "flex", alignItems: "center", paddingLeft: 10, overflow: "hidden" }}>
            <div style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: i % 3 === 0 ? RED : NAVY, flexShrink: 0 }} />
          </div>
        ))}
      </div>
      <div style={{ margin: "0 14px", height: 470, backgroundColor: "#fff", borderRadius: "0 0 18px 18px", padding: 30, boxSizing: "border-box" }}>
        {Array.from({ length: 10 }).map((_, j) => (
          <div key={j} style={{ height: 12, width: `${55 + ((j * 17 + n) % 40)}%`, backgroundColor: "rgba(10,26,63,.14)", borderRadius: 6, marginTop: j ? 22 : 0 }} />
        ))}
      </div>
    </div>
  );
};

// A pocket calculator with a blinking display.
export const Calculator: React.FC<{ f: number; at: number; leave: number; x?: number; y?: number; text?: string }> = ({ f, at, leave, x = W / 2, y = 1150, text = "?" }) => {
  const a = appear(f, at, leave);
  if (a <= 0) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", left: x - 190, top: y - 260, width: 380, height: 520, borderRadius: 36, background: "linear-gradient(160deg,#2b3550,#141b2e)", boxShadow: "0 40px 80px -20px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.2)", opacity: a, transform: `scale(${0.6 + 0.4 * Math.min(1, s)}) rotate(${(1 - Math.min(1, s)) * -10}deg)` }}>
      <div style={{ margin: 28, height: 110, borderRadius: 16, backgroundColor: "#c9d7b8", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 24, fontFamily: "monospace", fontSize: 64, color: "#26301d", opacity: Math.floor(f / 8) % 2 ? 1 : 0.55 }}>{text}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, padding: "0 28px" }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} style={{ height: 62, borderRadius: 14, backgroundColor: i % 4 === 3 ? RED : "rgba(255,255,255,.16)" }} />
        ))}
      </div>
    </div>
  );
};

// A thick closed law book.
export const LawBook: React.FC<{ f: number; at: number; leave: number; title: string; x?: number; y?: number; color?: string; rot?: number }> = ({ f, at, leave, title, x = W / 2, y = 1100, color = "#6b1a26", rot = -4 }) => {
  const a = appear(f, at, leave);
  if (a <= 0) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: x - 210, top: y - 280, width: 420, height: 560, borderRadius: "10px 18px 18px 10px", background: `linear-gradient(90deg, rgba(0,0,0,.35), rgba(255,255,255,.08) 12%, rgba(0,0,0,0) 30%), ${color}`, boxShadow: "18px 24px 0 -6px #e9e2cf, 0 40px 80px -20px rgba(0,0,0,.8)", opacity: a, transform: `translateY(${(1 - s) * 500}px) rotate(${rot}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, color: "#e8dfc6", fontFamily: fonts.serif, fontWeight: 700 }}>
      <div style={{ width: 300, height: 4, backgroundColor: "#e8dfc6", opacity: 0.8 }} />
      <div style={{ fontSize: 50, textAlign: "center", padding: "0 30px", lineHeight: 1.25 }}>{title}</div>
      <div style={{ width: 300, height: 4, backgroundColor: "#e8dfc6", opacity: 0.8 }} />
    </div>
  );
};

// A punch-line search bar with a blinking caret.
export const SearchBar: React.FC<{ f: number; at: number; leave: number; y?: number; text?: string }> = ({ f, at, leave, y = 1330, text = "" }) => {
  if (f < at - 2 || f > leave + 6) return null;
  const bar = spring({ frame: f - at, fps: FPS, config: { damping: 15, stiffness: 130 } });
  const o = 1 - ramp(f, leave - 4, leave + 4);
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, height: 130, ...glass, borderRadius: 65, backgroundColor: "rgba(255,255,255,.12)", border: `2px solid rgba(255,255,255,${0.4 + 0.6 * bar})`, boxShadow: `0 0 ${70 * bar}px rgba(227,16,30,.5)`, display: "flex", alignItems: "center", paddingLeft: 48, gap: 22, transform: `scale(${0.7 + 0.3 * Math.min(1, bar)})`, opacity: Math.min(1, bar * 1.4) * o, fontFamily: fonts.sans, fontWeight: 700, fontSize: 46, color: "#fff" }}>
      <svg width="54" height="54" viewBox="0 0 24 24">
        <circle cx="10.5" cy="10.5" r="6.5" stroke="#fff" strokeWidth="2.6" fill="none" />
        <path d="M15.5 15.5 L21 21" stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
      </svg>
      {text}
      <span style={{ width: 4, height: 60, borderRadius: 2, backgroundColor: "#fff", opacity: caret ? 1 : 0 }} />
    </div>
  );
};

// ---------- frame: background, logo badge, voice, music, sound, the shared ending ----------
export const LaunchFrame: React.FC<{
  f: number;
  timing: ResolvedTiming;
  ending: ResolvedTiming;
  endAt: number;
  cutAt: number;
  sfx: SfxCue[];
  cover?: boolean;
  children: React.ReactNode;
}> = ({ f, timing, ending, endAt, cutAt, sfx, cover, children }) => {
  const end = endAt + brandEndingFrames(ending);
  const music = (fr: number) => Math.max(0, interpolate(fr, [0, 15], [0, 0.07], clamp) + 0.04 * ramp(fr, endAt - 4, endAt + 10) - 0.11 * ramp(fr, end - 30, end));
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      <Backdrop f={f} />
      {children}
      <Sequence from={endAt} name="Ending (shared)">
        <BrandEnding timing={ending} cover={cover} />
      </Sequence>
      <LogoBadge />
      {!cover && timing.audio ? (
        <Sequence from={0} durationInFrames={cutAt} layout="none" name="Voice (Ananta)">
          <Audio src={timing.audio} />
        </Sequence>
      ) : null}
      {!cover ? <Audio src={staticFile("reels/bir-pharmacy/audio/bed.wav")} volume={music} /> : null}
      {!cover ? <SfxTrack cues={sfx} /> : null}
    </AbsoluteFill>
  );
};
