import React, { useContext } from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { TypeCtx, Word, type TypeStyle } from "../startup/type";
export { F, clamp, ease, ramp, rand, TypeCtx, Word };
export type { TypeStyle };

// Photocopy reel: shared look. Navy, white, HelloWokil red, one yellow marker, green for success; office cream and mint for the illustrated rooms.
export const L = { night: "#050b18", navy: "#09172F", navy2: "#12294f", ink: "#0b1a35", blue: "#3185FF", blueHi: "#a9cdff", yellow: "#FFD447", red: "#F0263A", redDeep: "#b81a28", white: "#fff", text: "#C9D3E6", dim: "#8f9bb8", ivory: "#fffdf8", green: "#17B978", greenHi: "#48E6A9", cream: "#f1e7d2", mint: "#a9cdbf", mintDeep: "#6ea393", wood: "#a9713f", woodDeep: "#7b4e29", paper: "#fbf9f2", line: "#c8ced9" };
export const isEn = (s: string) => /^[\x00-\x7F\s–—₹…]+$/.test(s);
export const font = (s: string) => (isEn(s) ? F.en : F.dev);
export const url = (src: string) => staticFile(`footage/${src}`); // "photocopy/x.mp4"
export type Rect = [number, number, number, number];

// Real footage or a photo with a slow camera, on the absolute timeline [a, b).
const GRADE = { none: "none", day: "contrast(1.06) saturate(1.06)", cool: "contrast(1.08) saturate(.85) brightness(.88)", warm: "contrast(1.05) saturate(1.1) sepia(.08)", mute: "saturate(.4) brightness(.62)", dark: "contrast(1.05) brightness(.5)" };
export const Clip: React.FC<{ src: string; a: number; b: number; from?: number; rate?: number; zoom?: [number, number]; pan?: [number, number]; panY?: [number, number]; pos?: string; grade?: keyof typeof GRADE; style?: React.CSSProperties; blur?: number }> = ({ src, a, b, from = 0, rate = 1, zoom = [1.03, 1.12], pan = [0, 0], panY = [0, 0], pos = "center", grade = "day", style, blur = 0 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = interpolate(f, [a, b], [0, 1], clamp), m = (r: [number, number]) => r[0] + (r[1] - r[0]) * p;
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: pos };
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <AbsoluteFill style={{ transform: `translate(${m(pan)}px,${m(panY)}px) scale(${m(zoom)})`, filter: `${GRADE[grade] === "none" ? "" : GRADE[grade]}${blur ? ` blur(${blur}px)` : ""}` || undefined }}>
        {/\.(mp4|webm|mov)$/i.test(src) ? <Sequence from={a} layout="none"><OffthreadVideo src={url(src)} muted trimBefore={Math.round(from * 30)} playbackRate={rate} style={st} /></Sequence> : <Img src={url(src)} style={st} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Dark: React.FC<{ top?: number; bottom?: number; all?: number }> = ({ top = 0.6, bottom = 0.6, all = 0 }) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,11,24,${top}) 0%, rgba(5,11,24,${all}) 38%, rgba(5,11,24,${all}) 62%, rgba(5,11,24,${bottom}) 100%)` }} />;

// Big headline: rows of [word, frame, color?]. Whole words only. The way they arrive is set by the scene (TypeCtx) or `st`.
export type W3 = [string, number, string?];
export const Big: React.FC<{ rows: W3[][]; top: number; size: number | number[]; align?: "left" | "center"; out?: number; left?: number; right?: number; st?: TypeStyle; gap?: number; shadow?: boolean; lh?: number }> = ({ rows, top, size, align = "center", out = 99999, left = 60, right = 60, st, gap = 0.24, shadow = true, lh = 1.14 }) => {
  const f = useCurrentFrame(), cur = useContext(TypeCtx), o = 1 - ramp(f, out, out + 7);
  if (o <= 0) return null;
  let i = 0;
  const body = rows.map((r, k) => { const s = Array.isArray(size) ? size[k] : size; return (
    <div key={k} style={{ display: "flex", flexWrap: "nowrap", justifyContent: align === "center" ? "center" : "flex-start", gap: s * gap, lineHeight: lh, whiteSpace: "nowrap" }}>
      {r.map(([w, a, c]) => <Word key={w + a} at={a} i={i++} base={{ display: "inline-block", fontFamily: font(w), fontWeight: 800, fontSize: s * (isEn(w) ? 0.94 : 1), color: c ?? "#fff", letterSpacing: isEn(w) ? -s * 0.02 : 0, textShadow: shadow ? "0 6px 26px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.4)" : "none" }}>{w}</Word>)}
    </div>); });
  return <div style={{ position: "absolute", left, right, top, opacity: o }}><TypeCtx.Provider value={st ?? cur}>{body}</TypeCtx.Provider></div>;
};
// Small label, always readable: tone by meaning.
export const Tag: React.FC<{ children: React.ReactNode; a?: number; b?: number; style?: React.CSSProperties; tone?: "dark" | "light" | "red" | "yellow" | "green"; size?: number }> = ({ children, a = -99, b = 99999, style, tone = "dark", size = 30 }) => {
  const f = useCurrentFrame(), p = ramp(f, a, a + 8), o = p * (1 - ramp(f, b, b + 6));
  if (o <= 0) return null;
  const [bg, fg] = { dark: ["rgba(6,11,24,.78)", "#fff"], light: ["rgba(255,253,248,.95)", L.ink], red: [L.red, "#fff"], yellow: [L.yellow, L.ink], green: [L.green, "#fff"] }[tone];
  return <div style={{ position: "absolute", opacity: o, transform: `translateY(${(1 - p) * 14}px)`, padding: "0.26em 0.72em 0.34em", borderRadius: size * 0.5, background: bg, color: fg, fontFamily: F.dev, fontWeight: 700, fontSize: size, lineHeight: 1.2, whiteSpace: "nowrap", ...style }}>{children}</div>;
};
export const GLASS: React.CSSProperties = { background: "rgba(12,26,56,.62)", backdropFilter: "blur(18px) saturate(140%)", border: "1.5px solid rgba(169,205,255,.28)", boxShadow: "0 30px 70px -28px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.12)", borderRadius: 34 };
// spring-like 0→1 with one small overshoot (cards, stamps, icons)
export const boing = (f: number, a: number, d = 16) => { const t = (f - a) / d; return t <= 0 ? 0 : t >= 1.8 ? 1 : 1 - Math.exp(-4.6 * t) * Math.cos(t * 6.2); };
export const shake = (f: number, a: number, amp = 14, d = 12): React.CSSProperties => { const k = f - a, m = k >= 0 && k < d * 2 ? amp * Math.exp(-k / (d / 2.4)) : 0; return m > 0.3 ? { transform: `translate(${Math.sin(k * 2.7) * m}px,${Math.cos(k * 3.3) * m * 0.7}px)` } : {}; };
export const Tick: React.FC<{ a: number; s?: number; c?: string; style?: React.CSSProperties }> = ({ a, s = 60, c = L.green, style }) => { const f = useCurrentFrame(), p = boing(f, a, 12), d = ramp(f, a + 3, a + 12); return p <= 0 ? null : <svg width={s} height={s} viewBox="0 0 60 60" style={{ transform: `scale(${p})`, ...style }}><circle cx={30} cy={30} r={28} fill={c} /><path d="M 17 31 L 26.5 40 L 44 21" fill="none" stroke="#fff" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d} /></svg>; };

// A real capture in a fixed viewport: the camera moves between source rects; markers sweep over the exact words.
export type Mk = { at: number; r: Rect; color?: string; dur?: number };
export const Doc: React.FC<{ src: string; sw: number; sh: number; w: number; h: number; keys: { at: number; r: Rect; dur?: number }[]; marks?: Mk[]; dimAt?: number; dimAmt?: number; style?: React.CSSProperties; imgs?: { src: string; at: number }[] }> = ({ src, sw, sh, w, h, keys, marks = [], dimAt = 99999, dimAmt = 0.45, style, imgs = [] }) => {
  const f = useCurrentFrame();
  let r = keys[0].r;
  for (const k of keys.slice(1)) { const p = ramp(f, k.at, k.at + (k.dur ?? 20), ease.inOut); if (p > 0) r = r.map((v, j) => v + (k.r[j] - v) * p) as Rect; }
  const s = Math.min(w / r[2], h / r[3]), tx = w / 2 - (r[0] + r[2] / 2) * s, ty = h / 2 - (r[1] + r[3] / 2) * s, dim = ramp(f, dimAt, dimAt + 12) * dimAmt;
  const cur = [{ src, at: -1 }, ...imgs].filter((i) => f >= i.at).pop()!.src, box = (m: Mk, pad = 0) => ({ position: "absolute" as const, left: (m.r[0] - pad) * s, top: (m.r[1] - pad) * s, width: (m.r[2] + 2 * pad) * s, height: (m.r[3] + 2 * pad) * s });
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: "#fff", ...style }}>
      <div style={{ position: "absolute", left: tx, top: ty, width: sw * s, height: sh * s }}>
        <Img src={url(cur)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        {dim > 0 && <svg width={sw * s} height={sh * s} style={{ position: "absolute", inset: 0 }}><path fillRule="evenodd" fill={`rgba(9,20,44,${dim})`} d={`M 0 0 H ${sw * s} V ${sh * s} H 0 Z ` + marks.filter((m) => f >= m.at).map((m) => { const x = (m.r[0] - 4) * s, y = (m.r[1] - 3) * s, W = (m.r[2] + 8) * s, H = (m.r[3] + 6) * s; return `M ${x} ${y} v ${H} h ${W} v ${-H} Z`; }).join(" ")} /></svg>}
        {marks.map((m, i) => { const p = ramp(f, m.at, m.at + (m.dur ?? 12), ease.inOut); return p <= 0 ? null : <div key={i} style={{ ...box(m), width: m.r[2] * s * p, background: m.color ?? "rgba(255,212,0,.6)", mixBlendMode: "multiply", borderRadius: 5 }} />; })}
      </div>
    </div>
  );
};
// Browser window around a real page: the address is the real one.
export const Browser: React.FC<{ url: string; w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ url: u, w, children, style }) => (
  <div style={{ width: w, borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: "0 40px 90px -30px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.2)", ...style }}>
    <div style={{ height: 58, background: "#e9edf4", display: "flex", alignItems: "center", gap: 11, padding: "0 22px" }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}<div style={{ flex: 1, height: 36, borderRadius: 18, background: "#fff", marginLeft: 10, padding: "0 20px", display: "flex", alignItems: "center", fontFamily: F.en, fontWeight: 600, fontSize: 21, color: "#44506b", whiteSpace: "nowrap", overflow: "hidden" }}>{u}</div></div>
    {children}
  </div>
);
export const Phone: React.FC<{ w?: number; h?: number; children: React.ReactNode; style?: React.CSSProperties; bg?: string }> = ({ w = 560, h = 1130, children, style, bg = "#f4f6fb" }) => (
  <div style={{ position: "absolute", width: w, height: h, borderRadius: w * 0.12, background: "#0c1018", padding: w * 0.024, boxShadow: "0 50px 110px -30px rgba(0,0,0,.75), inset 0 0 0 2px rgba(255,255,255,.22)", ...style }}><div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.098, overflow: "hidden", background: bg }}>{children}<div style={{ position: "absolute", top: w * 0.02, left: "50%", width: w * 0.24, height: w * 0.05, marginLeft: -w * 0.12, borderRadius: w * 0.03, background: "#0c1018" }} /></div></div>
);
export const Bubble: React.FC<{ a: number; b?: number; text: string; style?: React.CSSProperties; size?: number; tail?: "left" | "right"; tone?: string; fg?: string }> = ({ a, b = 99999, text, style, size = 50, tail = "left", tone = "#fff", fg = L.ink }) => {
  const f = useCurrentFrame(), p = boing(f, a, 13), o = 1 - ramp(f, b, b + 6);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: "absolute", transformOrigin: `${tail === "left" ? 18 : 82}% 120%`, transform: `scale(${p})`, opacity: o, background: tone, color: fg, borderRadius: 34, padding: `${size * 0.36}px ${size * 0.66}px ${size * 0.44}px`, fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.2, whiteSpace: "pre", textAlign: "center", boxShadow: "0 22px 50px -18px rgba(5,11,24,.55)", ...style }}>{text}<svg width={46} height={36} style={{ position: "absolute", bottom: -30, [tail]: 46 }}><path d={tail === "left" ? "M 4 0 L 40 0 C 30 12 16 26 0 34 C 6 22 7 10 4 0 Z" : "M 42 0 L 6 0 C 16 12 30 26 46 34 C 40 22 39 10 42 0 Z"} fill={tone} /></svg></div>;
};
// A sheet of paper with grey text lines (never a real person's document).
export const Sheet: React.FC<{ w: number; h: number; lines?: number; title?: string; style?: React.CSSProperties; children?: React.ReactNode; c?: string }> = ({ w, h, lines = 7, title, style, children, c = L.paper }) => (
  <div style={{ position: "absolute", width: w, height: h, background: c, borderRadius: 5, boxShadow: "0 14px 34px -12px rgba(5,11,24,.5)", overflow: "hidden", ...style }}>
    {title && <div style={{ textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: w * 0.1, color: L.ink, marginTop: h * 0.05 }}>{title}</div>}
    {Array.from({ length: lines }).map((_, i) => <div key={i} style={{ height: h * 0.022, width: `${54 + rand(i * 3.7 + w) * 28}%`, margin: `${i ? h * 0.045 : h * 0.06}px 0 0 9%`, background: "#b9c1cf", borderRadius: 9 }} />)}
    {children}
  </div>
);
export type Fx = { f: number; s: string; v?: number }; // a sound cue: frame, name in public/sfx/photocopy, gain
