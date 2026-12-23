import React, { createContext, useContext } from "react";
import { AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { CLIPS, ClipName, FROM, Box } from "../clips";
import { C, FPS, UI_H, UI_W, ease, easeOut, up } from "../theme";

/** seconds of the whole video, also inside sequences */
export const Clock = createContext(0);
export const useT = () => { const f = useCurrentFrame(); return useContext(Clock) + f / FPS; };

/** the window the app sits in; its place never changes, the camera moves inside it */
export const FRAME = { x: 96, y: 84, w: 1728, h: 972, r: 20 };
export const BrowserFrame: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; box?: { x: number; y: number; w: number; h: number; r: number } }> = ({ children, style, box = FRAME }) => (
  <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: box.r, overflow: "hidden", background: "#f4f5f4", boxShadow: "0 40px 90px -34px rgba(11,24,53,.42), 0 10px 26px -12px rgba(11,24,53,.20), 0 0 0 1px rgba(11,24,53,.08)", ...style }}>{children}</div>
);

/** one camera move: from `t`, travel for `d` seconds to centre (x, y) at zoom z (UI px) */
export type Key = { t: number; x?: number; y?: number; z: number; d?: number };
const camera = (keys: Key[], t: number) => {
  let c = { x: keys[0].x ?? UI_W / 2, y: keys[0].y ?? UI_H / 2, z: keys[0].z };
  for (const k of keys) { const p = up(t, k.t, k.d ?? 0.6, ease); const x = k.x ?? UI_W / 2, y = k.y ?? UI_H / 2; if (p > 0) { const z = c.z + (k.z - c.z) * p; c = { x: c.x + (x - c.x) * p, y: c.y + (y - c.y) * p, z }; } }
  return c;
};
const Zoom = createContext(1);
export const useZoom = () => useContext(Zoom);

/** SmartZoom: moves and scales everything filmed plus everything drawn on it, never past the edge of the screen */
export const SmartZoom: React.FC<{ keys: Key[]; w: number; h: number; /** size of the screen at zoom 1; normally it fills the width */ base?: number; drift?: number; children: React.ReactNode }> = ({ keys, w, h, base = w / UI_W, drift = 0, children }) => {
  const t = useT(); const c = camera(keys, t); const z = c.z * (1 + drift * Math.max(0, t - keys[0].t)); const s = base * z;
  const vw = w / s, vh = h / s; const x = Math.min(Math.max(c.x - vw / 2, 0), Math.max(0, UI_W - vw)), y = Math.min(Math.max(c.y - vh / 2, 0), Math.max(0, UI_H - vh));
  return <div style={{ position: "absolute", left: 0, top: 0, width: UI_W, height: UI_H, transformOrigin: "0 0", transform: `scale(${s}) translate(${-x}px, ${-y}px)` }}><Zoom.Provider value={s}>{children}</Zoom.Provider></div>;
};

/** the filmed app at its natural speed. `hold` keeps it on one frame of the recording */
export const Film: React.FC<{ clip: ClipName; hold?: number }> = ({ clip, hold }) => {
  const t = useT(); const f = Math.min(Math.max(0, hold ?? Math.round((t - FROM[clip]) * FPS)), CLIPS[clip].frames - 1);
  return <Freeze frame={f}><OffthreadVideo muted src={staticFile(`introduction/clips/${clip}.mp4`)} style={{ position: "absolute", width: UI_W, height: UI_H }} /></Freeze>;
};
export const Shot: React.FC<{ name: string }> = ({ name }) => <Img src={staticFile(`introduction/shots/${name}.jpg`)} style={{ position: "absolute", width: UI_W, height: UI_H }} />;

/** CursorTracker + ClickRipple: drawn from the recorded mouse, always the same size on screen */
export const CursorTracker: React.FC<{ clip: ClipName; until?: number }> = ({ clip, until }) => {
  const t = useT(), s = useZoom(); const m = CLIPS[clip]; const f = Math.min(Math.max(0, Math.round((t - FROM[clip]) * FPS)), m.frames - 1); const [x, y] = m.cursor[f]; const k = 1.5 / s;
  const press = m.clicks.reduce((a, c) => Math.max(a, f >= c - 1 && f < c + 5 ? 1 - Math.abs(f - c - 1) / 5 : 0), 0);
  return <>
    {m.clicks.map((c) => <ClickRipple key={c} x={m.cursor[c][0]} y={m.cursor[c][1]} p={(f - c) / 9} s={s} />)}
    <svg width={24 * k} height={30 * k} viewBox="0 0 24 30" style={{ position: "absolute", left: x - 2 * k, top: y - 2 * k, transformOrigin: "10% 8%", transform: `scale(${1 - press * 0.16})`, opacity: until ? 1 - up(t, until, 0.3) : 1, filter: "drop-shadow(0 2px 3px rgba(11,24,53,.35))" }}>
      <path d="M2 2 L2 23.5 L7.4 18.6 L10.9 26.8 L14.7 25.2 L11.3 17.2 L18.6 16.6 Z" fill="#0b1428" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" /></svg>
  </>;
};
export const ClickRipple: React.FC<{ x: number; y: number; p: number; s: number }> = ({ x, y, p, s }) => {
  if (p < 0 || p > 1) return null; const r = (10 + 30 * easeOut(p)) / s;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${2.4 / s}px solid ${C.blue}`, background: "rgba(31,73,198,.14)", opacity: 1 - p }} />;
};

/** FocusMask: everything around one part of the screen goes a little darker */
export const FocusMask: React.FC<{ box: Box; from: number; to: number; pad?: number; dim?: number; r?: number }> = ({ box, from, to, pad = 8, dim = 0.22, r = 12 }) => {
  const t = useT(), s = useZoom(); const o = Math.min(up(t, from, 0.35), 1 - up(t, to, 0.3)); if (o <= 0) return null;
  return <div style={{ position: "absolute", left: box.x - pad, top: box.y - pad, width: box.w + 2 * pad, height: box.h + 2 * pad, borderRadius: r, boxShadow: `0 0 0 3000px rgba(11,24,53,${dim})`, outline: `${2.4 / s}px solid rgba(31,73,198,.85)`, outlineOffset: 0, opacity: o }} />;
};
export const SpotlightHighlight = FocusMask;

/** TextHighlighter: a marker pen drawn over the real lines of text */
export const TextHighlighter: React.FC<{ lines: Box[]; from: number; perLine?: number; to?: number }> = ({ lines, from, perLine = 0.35, to }) => {
  const t = useT(); const o = to ? 1 - up(t, to, 0.3) : 1;
  return <>{[...lines].sort((a, b) => a.y - b.y).map((l, i) => <div key={i} style={{ position: "absolute", left: l.x - 3, top: l.y + l.h * 0.08, height: l.h * 0.9, width: (l.w + 6) * up(t, from + i * perLine, perLine, ease), background: C.marker, borderRadius: 3, mixBlendMode: "multiply", opacity: o }} />)}</>;
};

/** InterfaceTransition: the next screen slides over the last one; `last` fades out because nothing covers it */
export const InterfaceTransition: React.FC<{ from: number; to: number; first?: boolean; last?: boolean; children: React.ReactNode }> = ({ from, to, first, last, children }) => {
  const t = useT(); if (t < from - 0.25 || t > to + 0.3) return null;
  const a = first ? 1 : up(t, from - 0.2, 0.45), z = up(t, to - 0.2, last ? 0.3 : 0.45, last ? ease : easeOut);
  return <AbsoluteFill style={{ opacity: Math.min(a * 1.6, 1) * (last ? 1 - z : 1), transform: `translateX(${(1 - a) * 90 - z * 46}px) scale(${1 - (1 - a) * 0.025 - z * 0.02})` }}>{children}</AbsoluteFill>;
};
