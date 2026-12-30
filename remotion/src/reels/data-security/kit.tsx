import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { FPS, shiftSec, toFrame } from "./timing";

// Data-security explainer (landscape 1920×1080): clean light stage, deep navy type, restrained green for "secure",
// brass for the brand accent. Reusable pieces: connector lines with moving packets, nodes, the confidential document,
// the scramble, a laptop that plays the real app recordings, chips and the kinetic headline.
export const C = {
  bg: "#f4f6fa", bg2: "#e9eef6", card: "#ffffff", line: "#d8dfeb", ink: "#0e1a33", ink2: "#33415f", muted: "#6b7690",
  navy: "#16264a", brass: "#c9a25c", brassHi: "#f3e3bd", green: "#1e9e6a", greenHi: "#d9f3e7", blue: "#2f6fe4", blueHi: "#dbe7fd",
  grey: "#b8c0cf", orange: "#e8873a", red: "#d4453b", paper: "#fffdf7", seal: "#b3263e",
};
export const F = { dev: '"Noto Sans Devanagari", "Mukta", sans-serif', en: '"Manrope", "Noto Sans Devanagari", sans-serif', serif: '"Noto Serif Devanagari", serif' };
export const isEn = (s: string) => /^[\x00-\x7F\s·–—]+$/.test(s);
export const font = (s: string) => (isEn(s) ? F.en : F.dev);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = { out: Easing.bezier(0.16, 1, 0.3, 1), inOut: Easing.bezier(0.65, 0, 0.35, 1), back: Easing.bezier(0.34, 1.56, 0.64, 1) };
export const ramp = (f: number, a: number, b: number, e: (t: number) => number = ease.out) => (!Number.isFinite(a) ? (a > 0 ? 0 : 1) : interpolate(f, [a, b], [0, 1], { ...clamp, easing: e }));
export const rand = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export type XY = [number, number];

// fonts: hold the render until the Devanagari and Latin faces are loaded
const DEV = "U+0900-097F, U+1CD0-1CF4, U+1CF7-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2190-21FF, U+2212, U+2215, U+FEFF, U+FFFD";
let loaded: Promise<void> | null = null;
const load = () => {
  if (!loaded) {
    const faces: [string, string, string, string][] = [
      ["Noto Sans Devanagari", "fonts/NotoSansDevanagari-devanagari.woff2", DEV, "100 900"],
      ["Noto Sans Devanagari", "fonts/NotoSansDevanagari-latin.woff2", LAT, "100 900"],
      ["Noto Serif Devanagari", "fonts/NotoSerifDevanagari-devanagari.woff2", DEV, "100 900"],
      ["Mukta", "fonts/mukta-devanagari-800-normal.woff2", DEV, "800"],
      ["Manrope", "fonts/manrope-latin-600-normal.woff2", LAT, "600"],
      ["Manrope", "fonts/manrope-latin-800-normal.woff2", LAT, "800"],
    ];
    loaded = Promise.all(faces.map(([fam, file, ur, w]) => new FontFace(fam, `url(${staticFile(file)}) format("woff2")`, { weight: w, unicodeRange: ur, display: "block" }).load())).then((fs) => fs.forEach((x) => document.fonts.add(x)));
  }
  return loaded;
};
export const useFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [h] = useState(() => delayRender("data-security fonts"));
  useEffect(() => { load().then(() => continueRender(h)).catch((e) => cancelRender(e)); }, [h, continueRender, cancelRender]);
};

/** a soft light stage: paper-white with a faint grid and a cool glow */
export const Stage: React.FC<{ tint?: string; grid?: boolean; children?: React.ReactNode }> = ({ tint = C.bg, grid = true, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(70% 60% at 70% 20%, #ffffff 0%, ${tint} 60%, ${C.bg2} 100%)` }}>
      {grid && <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.line}55 1px, transparent 1px), linear-gradient(90deg, ${C.line}55 1px, transparent 1px)`, backgroundSize: "64px 64px", backgroundPosition: `${(f * 0.25) % 64}px ${(f * 0.12) % 64}px`, maskImage: "radial-gradient(80% 70% at 50% 45%, #000 30%, transparent 100%)" }} />}
      {children}
    </AbsoluteFill>
  );
};

/** words that arrive one by one on their spoken frames; never splits a Devanagari word */
export type KW = [string, number, string?]; // text, frame, colour
export const Kinetic: React.FC<{ rows: KW[][]; size: number; x?: number; y: number; align?: "left" | "center"; w?: number; out?: number; weight?: number; lh?: number }> = ({ rows, size, x = 0, y, align = "left", w = 1920, out = Infinity, weight = 800, lh = 1.18 }) => {
  const f = useCurrentFrame();
  const o = 1 - ramp(f, out, out + 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, opacity: o }}>
      {rows.map((r, i) => (
        <div key={i} style={{ lineHeight: lh, whiteSpace: "nowrap" }}>
          {r.map(([t, a, c], k) => { const p = ramp(f, a, a + 12, ease.back), q = ramp(f, a, a + 8); return <span key={k} style={{ display: "inline-block", marginRight: size * 0.26, fontFamily: font(t), fontWeight: weight, fontSize: size, color: c ?? C.ink, opacity: q, transform: `translateY(${(1 - p) * size * 0.5}px) scale(${0.85 + 0.15 * p})`, letterSpacing: isEn(t) ? -size * 0.02 : 0 }}>{t}</span>; })}
        </div>
      ))}
    </div>
  );
};

/** a type-on line with a blinking caret (whole graphemes only) */
export const TypeOn: React.FC<{ text: string; a: number; cps?: number; size: number; color?: string; weight?: number; style?: React.CSSProperties; caret?: boolean }> = ({ text, a, cps = 26, size, color = C.ink, weight = 700, style, caret = true }) => {
  const f = useCurrentFrame();
  const g = [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(text)].map((s) => s.segment);
  const n = Math.max(0, Math.min(g.length, Math.floor(((f - a) / FPS) * cps)));
  if (f < a) return null;
  const done = n >= g.length, blink = Math.floor(f / 15) % 2 === 0;
  return <div style={{ fontFamily: font(text), fontWeight: weight, fontSize: size, color, whiteSpace: "nowrap", ...style }}>{g.slice(0, n).join("")}{caret && (!done || blink) && <span style={{ display: "inline-block", width: size * 0.06, height: size * 0.95, marginLeft: 4, background: C.brass, verticalAlign: "-0.12em" }} />}</div>;
};

/** the section label "01. Encryption · जानकारीलाई गोप्य राख्ने प्रविधि" */
export const SectionTag: React.FC<{ n: string; en: string; ne?: string; a: number; out?: number; x?: number; y?: number; dark?: boolean }> = ({ n, en, ne, a, out = Infinity, x = 110, y = 96, dark }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 16), o = Math.min(p, 1 - ramp(f, out, out + 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateX(${(1 - p) * -40}px)`, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 30, color: dark ? C.brassHi : C.brass, letterSpacing: 1 }}>{n}</div>
      <div style={{ width: 2, height: 54, background: dark ? "rgba(255,255,255,.3)" : C.line }} />
      <div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 46, color: dark ? "#fff" : C.ink, letterSpacing: -1, lineHeight: 1.05 }}>{en}</div>
        {ne && <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 26, color: dark ? "rgba(255,255,255,.75)" : C.muted, marginTop: 4 }}>{ne}</div>}
      </div>
    </div>
  );
};

/** a rounded chip that pops in */
export const Chip: React.FC<{ a: number; out?: number; tone?: "green" | "blue" | "grey" | "brass" | "ink" | "orange"; children: React.ReactNode; style?: React.CSSProperties; size?: number; icon?: React.ReactNode }> = ({ a, out = Infinity, tone = "ink", children, style, size = 28, icon }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 12, ease.back), o = Math.min(ramp(f, a, a + 6), 1 - ramp(f, out, out + 8));
  if (o <= 0) return null;
  const T = { green: [C.greenHi, C.green], blue: [C.blueHi, C.blue], grey: ["#eef1f6", C.muted], brass: [C.brassHi, "#8a6a2c"], ink: [C.navy, "#fff"], orange: ["#fde8d6", "#b4591a"] }[tone];
  const txt = typeof children === "string" ? children : "";
  return <div style={{ position: "absolute", display: "flex", alignItems: "center", gap: 10, padding: `${size * 0.32}px ${size * 0.7}px`, borderRadius: 999, background: T[0], color: T[1], fontFamily: font(txt), fontWeight: 700, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 10px 30px -14px rgba(14,26,51,.35)", opacity: o, transform: `scale(${0.7 + 0.3 * p})`, ...style }}>{icon}{children}</div>;
};

/** frosted card on the light stage */
export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean }> = ({ style, children, dark }) => (
  <div style={{ position: "absolute", borderRadius: 28, background: dark ? "rgba(14,26,51,.82)" : "rgba(255,255,255,.78)", backdropFilter: "blur(22px) saturate(140%)", border: `1px solid ${dark ? "rgba(255,255,255,.14)" : "rgba(14,26,51,.08)"}`, boxShadow: "0 30px 70px -30px rgba(14,26,51,.35), inset 0 1px 0 rgba(255,255,255,.6)", ...style }}>{children}</div>
);

/** thin connector line drawn from a to b, with packets running along it */
export const Link: React.FC<{ a: XY; b: XY; at: number; color?: string; dots?: number; dashed?: boolean; bend?: number; cut?: number; width?: number; speed?: number; dim?: number; bad?: number[] }> = ({ a, b, at, color = C.navy, dots = 3, dashed, bend = 0, cut = Infinity, width = 3, speed = 45, dim = 0, bad = [] }) => {
  const f = useCurrentFrame();
  const draw = ramp(f, at, at + 18, ease.inOut);
  if (draw <= 0) return null;
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const d = `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`;
  const pt = (t: number): XY => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * my + t * t * b[1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.1;
  const broken = f >= cut, gap = ramp(f, cut, cut + 14, ease.out);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: 1 - dim * 0.7 }} width={1920} height={1080}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "2 14" : `${len} ${len}`} strokeDashoffset={dashed ? -f * 0.6 : len * (1 - draw)} opacity={broken ? 1 - gap * 0.85 : 0.85} />
      {broken && <g>{[0.46, 0.54].map((t, i) => { const p = pt(t); return <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.bg} stroke={C.red} strokeWidth={3} opacity={gap} />; })}</g>}
      {!broken && draw >= 1 && Array.from({ length: dots }).map((_, i) => { const t = (((f - at) / speed + i / dots) % 1 + 1) % 1; const p = pt(t); const isBad = bad.includes(i); const stop = isBad && t > 0.5; if (stop) return null; return <circle key={i} cx={p[0]} cy={p[1]} r={isBad ? 8 : 7} fill={isBad ? C.orange : color} opacity={Math.sin(Math.PI * t) * 0.9 + 0.1} />; })}
    </svg>
  );
};

/** a round node: icon in a white disc, label under it */
export const Node: React.FC<{ x: number; y: number; a: number; r?: number; label?: string; sub?: string; icon: React.ReactNode; tone?: string; on?: number; dim?: number; future?: boolean }> = ({ x, y, a, r = 64, label, sub, icon, tone = C.navy, on = Infinity, dim = 0, future }) => {
  const f = useCurrentFrame();
  const p = ramp(f, a, a + 14, ease.back);
  if (p <= 0) return null;
  const lit = ramp(f, on, on + 10);
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, opacity: Math.min(1, p * 1.4) * (1 - dim * 0.65), transform: `scale(${0.6 + 0.4 * p})` }}>
      <div style={{ width: r * 2, height: r * 2, borderRadius: "50%", background: "#fff", border: `${future ? "2.5px dashed" : "2px solid"} ${lit ? C.green : C.line}`, boxShadow: `0 18px 40px -18px rgba(14,26,51,.45), 0 0 0 ${lit * 10}px ${C.green}22`, display: "flex", alignItems: "center", justifyContent: "center", color: tone }}>{icon}</div>
      {label && <div style={{ position: "absolute", top: r * 2 + 12, left: -120, width: r * 2 + 240, textAlign: "center", fontFamily: font(label), fontWeight: 800, fontSize: 25, color: C.ink, whiteSpace: "nowrap" }}>{label}</div>}
      {sub && <div style={{ position: "absolute", top: r * 2 + 48, left: -120, width: r * 2 + 240, textAlign: "center", fontFamily: font(sub), fontWeight: 600, fontSize: 21, color: C.muted, whiteSpace: "nowrap" }}>{sub}</div>}
      {lit > 0 && <div style={{ position: "absolute", right: -6, top: -6, width: 34, height: 34, borderRadius: "50%", background: C.green, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lit})`, boxShadow: "0 6px 14px -4px rgba(30,158,106,.6)" }}><Check s={20} /></div>}
    </div>
  );
};

// ---------- icons (simple strokes) ----------
const ic = (s: number, c: string, d: React.ReactNode, sw = 2.2) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
export const Check: React.FC<{ s?: number; c?: string }> = ({ s = 24, c = "#fff" }) => ic(s, c, <path d="M5 12.5l4.2 4.2L19 7" />, 3);
export const Lock: React.FC<{ s?: number; c?: string; open?: number }> = ({ s = 48, c = C.navy, open = 0 }) => ic(s, c, <><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d={`M8 10.5V7.5a4 4 0 0 1 8 0${open ? "" : "v3"}`} transform={open ? `translate(0 ${-2 * open})` : undefined} /><circle cx="12" cy="15.5" r="1.4" fill={c} /></>);
export const Shield: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z" /><path d="M8.6 12.2l2.4 2.4 4.6-4.8" /></>);
export const User: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6" /></>);
export const Server: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><rect x="4" y="3.5" width="16" height="7" rx="1.8" /><rect x="4" y="13.5" width="16" height="7" rx="1.8" /><circle cx="8" cy="7" r=".9" fill={c} /><circle cx="8" cy="17" r=".9" fill={c} /><path d="M12 7h5M12 17h5" /></>);
export const Db: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><ellipse cx="12" cy="5.5" rx="7" ry="2.6" /><path d="M5 5.5v13c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-13M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" /></>);
export const Cloud: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <path d="M7 18.5h10.5a4 4 0 0 0 .5-8 5.6 5.6 0 0 0-10.8-1.5A4.8 4.8 0 0 0 7 18.5z" />);
export const Eye: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>);
export const Pen: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><path d="M4 20l4.2-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5.2 16z" /><path d="M14 7l3 3" /></>);
export const Ban: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><circle cx="12" cy="12" r="8.5" /><path d="M6 6l12 12" /></>);
export const Clock: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>);
export const List: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />, 2.6);
export const Finger: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><path d="M7.5 18.5c-1-2-1.5-4.2-1.5-6.5a6 6 0 0 1 10.6-3.9" /><path d="M10 20.5c-.8-2.4-1.2-5-1.2-8.5a3.2 3.2 0 0 1 6.4 0c0 2.2.2 3.8.6 5.2" /><path d="M12 12c0 3.4.6 6.3 1.6 8.6M18 11.5c.2 2.4.1 4.4-.4 6.3" /></>, 1.8);
export const Chip3: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9.5 9.5h5v5h-5zM9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3" /></>, 1.8);
export const Key: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><circle cx="8" cy="15" r="4" /><path d="M11 12.5l8.5-8.5M16 7l2.5 2.5M14 9l2 2" /></>);
export const Doc: React.FC<{ s?: number; c?: string }> = ({ s = 48, c = C.navy }) => ic(s, c, <><path d="M6 2.8h8.5l4 4v14.4H6z" /><path d="M14.5 2.8v4h4M8.8 11h6.5M8.8 14.5h6.5M8.8 18h4" /></>);

/** the one confidential document that travels through the whole video (fictional, stamped नमुना) */
export const CASE_LINES = ["लेनदेन मुद्दा · काठमाडौं जिल्ला अदालत", "वादी: गीता देवी अधिकारी", "प्रतिवादी: हरि प्रसाद ढकाल", "बिगो रु. ५,००,०००/-", "तमसुक मिति: २०८१/०६/१०", "भाका: २०८२ असोज मसान्त"];
export const GLYPHS = "▙▟▚▞▛▜█▓▒░◆◇◈⬢⬡⌬∑∆Ωπλμ#$%&@*+=/\\|<>";
export const scramble = (s: string, k: number, seed: number) => [...new Intl.Segmenter("ne", { granularity: "grapheme" }).segment(s)].map((g, i) => (g.segment === " " ? " " : rand(seed * 31 + i * 7) < k ? GLYPHS[Math.floor(rand(seed * 13 + i * 3 + Math.floor(k * 9)) * GLYPHS.length)] : g.segment)).join("");
export const CaseDoc: React.FC<{ w?: number; enc?: number; seed?: number; stamp?: boolean; glow?: number; style?: React.CSSProperties; lines?: number }> = ({ w = 420, enc = 0, seed = 1, stamp = true, glow = 0, style, lines = 6 }) => {
  const k = w / 420;
  return (
    <div style={{ width: w, height: w * 1.32, borderRadius: 18 * k, background: C.paper, border: `1px solid ${C.line}`, boxShadow: `0 30px 60px -26px rgba(14,26,51,.45), 0 0 ${glow * 50}px ${glow * 6}px ${C.green}55`, padding: 34 * k, boxSizing: "border-box", position: "relative", overflow: "hidden", ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * k }}><div style={{ width: 34 * k, height: 34 * k, borderRadius: 8 * k, background: C.navy, color: C.brassHi, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 18 * k }}>गो</div><div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 22 * k, color: enc > 0.5 ? C.muted : C.seal }}>{enc > 0.02 ? scramble("गोप्य कागजात", enc, seed + 99) : "गोप्य कागजात"}</div></div>
      <div style={{ height: 2 * k, background: C.line, margin: `${18 * k}px 0 ${16 * k}px` }} />
      {CASE_LINES.slice(0, lines).map((l, i) => <div key={i} style={{ fontFamily: enc > 0.4 ? F.en : F.dev, fontWeight: i === 0 ? 800 : 600, fontSize: (i === 0 ? 21 : 20) * k, color: enc > 0.4 ? "#5a6a8a" : C.ink, lineHeight: 1.75, whiteSpace: "nowrap", overflow: "hidden" }}>{enc > 0.02 ? scramble(l, enc, seed + i) : l}</div>)}
      {Array.from({ length: 3 }).map((_, i) => <div key={i} style={{ height: 9 * k, borderRadius: 5, background: C.bg2, width: `${88 - i * 18}%`, marginTop: 12 * k }} />)}
      {stamp && <div style={{ position: "absolute", right: 26 * k, bottom: 28 * k, transform: "rotate(-12deg)", border: `3px solid ${C.seal}88`, color: `${C.seal}aa`, borderRadius: 10 * k, padding: `${4 * k}px ${14 * k}px`, fontFamily: F.dev, fontWeight: 800, fontSize: 22 * k }}>नमुना</div>}
    </div>
  );
};

/** laptop frame; children fill the 16:9.5 screen (1280×760 app) */
export const Laptop: React.FC<{ w: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const sw = w, sh = (w * 760) / 1280, bez = w * 0.022;
  return (
    <div style={{ position: "absolute", width: sw + bez * 2, ...style }}>
      <div style={{ background: "#0d1322", borderRadius: bez * 1.4, padding: bez, boxShadow: "0 40px 80px -30px rgba(14,26,51,.6)" }}>
        <div style={{ width: sw, height: sh, overflow: "hidden", borderRadius: bez * 0.4, background: "#fff", position: "relative" }}>{children}</div>
      </div>
      <div style={{ height: bez * 1.3, margin: `0 ${-bez * 3}px`, background: "linear-gradient(#cfd6e2, #a9b3c4)", borderRadius: `0 0 ${bez * 2}px ${bez * 2}px`, boxShadow: "0 20px 30px -18px rgba(14,26,51,.5)" }} />
    </div>
  );
};

type ClipMeta = { from: number; frames: number; width: number; height: number; cursor: [number, number][]; clicks: number[]; rects: Record<string, { f: number; x: number; y: number; w: number; h: number }> };
const META: Record<string, ClipMeta> = {
  roles: require("../../../public/reels/data-security/desk/roles.json"),
  actlog: require("../../../public/reels/data-security/desk/actlog.json"),
  cover: require("../../../public/reels/data-security/desk/cover.json"),
  twofa: require("../../../public/reels/data-security/desk/twofa.json"),
  ai: require("../../../public/reels/data-security/desk/ai.json"),
  login: require("../../../public/reels/data-security/desk/login.json"),
};
export const clipMeta = (n: string) => META[n];
/** a real app recording, placed on the narration's clock (its first frame is at meta.from seconds); holds its last frame after */
export const AppClip: React.FC<{ name: string; w: number; cursor?: boolean }> = ({ name, w, cursor = true }) => {
  const f = useCurrentFrame();
  const m = META[name], a = toFrame(shiftSec(m.from)), k = Math.max(0, Math.min(m.frames - 1, f - a)), s = w / m.width;
  const [cx, cy] = m.cursor[Math.min(k, m.cursor.length - 1)] ?? [0, 0];
  const click = m.clicks.some((c) => k >= c && k < c + 8);
  const vid = <OffthreadVideo muted src={staticFile(`reels/data-security/desk/${name}.mp4`)} style={{ position: "absolute", left: 0, top: 0, width: w, height: m.height * s }} />;
  return (
    <AbsoluteFill>
      {f - a >= m.frames - 1 ? <Freeze frame={m.frames - 1}>{vid}</Freeze> : f < a ? <Freeze frame={0}>{vid}</Freeze> : <Sequence from={a} layout="none">{vid}</Sequence>}
      {cursor && f >= a && <div style={{ position: "absolute", left: cx * s - 4, top: cy * s - 3, transform: `scale(${click ? 0.86 : 1})`, transformOrigin: "4px 3px" }}>
        {click && <div style={{ position: "absolute", left: -18, top: -18, width: 44, height: 44, borderRadius: "50%", border: `3px solid ${C.brass}`, opacity: 0.8 }} />}
        <svg width={30} height={36} viewBox="0 0 30 36"><path d="M3 2l22 17-10 1.6 6 11.4-4.4 2.2-6-11.6L3 30z" fill="#0e1a33" stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" /></svg>
      </div>}
    </AbsoluteFill>
  );
};
/** box (in laptop-screen px) of a recorded rect */
export const rectOf = (name: string, key: string, w: number) => { const m = META[name], r = m.rects[key], s = w / m.width; return r ? { x: r.x * s, y: r.y * s, w: r.w * s, h: r.h * s } : null; };
/** a brass ring drawn around a part of the recorded screen */
export const Ring: React.FC<{ name: string; k: string; w: number; a: number; out?: number; pad?: number; color?: string }> = ({ name, k, w, a, out = Infinity, pad = 8, color = C.brass }) => {
  const f = useCurrentFrame(); const r = rectOf(name, k, w); const p = ramp(f, a, a + 12), o = Math.min(p, 1 - ramp(f, out, out + 8));
  if (!r || o <= 0) return null;
  return <div style={{ position: "absolute", left: r.x - pad, top: r.y - pad, width: r.w + pad * 2, height: r.h + pad * 2, borderRadius: 12, border: `4px solid ${color}`, boxShadow: `0 0 0 ${8 * (1 - p)}px ${color}44, 0 0 30px ${color}55`, opacity: o }} />;
};

/** the official logo, small, top right, for the whole video */
export const Logo: React.FC<{ hideFrom?: number }> = ({ hideFrom = Infinity }) => {
  const f = useCurrentFrame(); const o = 1 - ramp(f, hideFrom, hideFrom + 10);
  if (o <= 0) return null;
  return <div style={{ position: "absolute", top: 38, right: 46, width: 112, opacity: o }}><Img src={staticFile("brand/hello-wokil-logo-clear.png")} style={{ width: "100%", filter: "drop-shadow(0 4px 10px rgba(14,26,51,.18))" }} /></div>;
};

/** small grey footnote (source or caveat) */
export const Foot: React.FC<{ a: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, out = Infinity, children, style }) => {
  const f = useCurrentFrame(); const o = Math.min(ramp(f, a, a + 12), 1 - ramp(f, out, out + 8));
  if (o <= 0) return null;
  return <div style={{ position: "absolute", fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: C.muted, opacity: o, ...style }}>{children}</div>;
};

export type Fx = { f: number; s: string; v?: number };
