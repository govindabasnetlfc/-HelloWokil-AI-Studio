import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { easeInOut, easeOut, fonts } from "../../brand";
import type { Box, Shot } from "../tutorial/shots";
import { BODIES, PARTS, np, type AbsWord, type BodyId, type Item } from "./data";

// Stage for the 16:9 tutorial v6: a moving navy background, the real app in a frosted-glass
// browser (1600×900 CSS px at 1:1), captions under it, a part rail on the left.
export const RED = "#E3101E";
export const GOLD = "#d9b779";
export const GREEN = "#2fbf7a";
export const VIEW = { x: 160, y: 22, bar: 44, w: 1600, h: 900 };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (fr: number, a: number, b: number, ease = easeOut) => interpolate(fr, [a, b], [0, 1], { ...clamp, easing: ease });
export const glassDark: React.CSSProperties = {
  background: "rgba(12,22,46,.62)",
  backdropFilter: "blur(18px) saturate(140%)",
  border: "1px solid rgba(255,255,255,.18)",
  boxShadow: "0 24px 60px -20px rgba(2,6,18,.75), inset 0 1px 0 rgba(255,255,255,.14)",
};
export const glassLight: React.CSSProperties = {
  background: "rgba(255,255,255,.09)",
  backdropFilter: "blur(22px) saturate(150%)",
  border: "1px solid rgba(255,255,255,.22)",
  boxShadow: "0 30px 70px -24px rgba(2,6,18,.75), inset 0 1px 0 rgba(255,255,255,.22)",
};

// ---------- background ----------
export const Background: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  const p = (a: number, b: number, sp: number, ph: number) => a + b * Math.sin(t * sp + ph);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #13234a 0%, #0e1a33 52%, #0a1226 100%)" }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(640px 460px at ${p(1500, 260, 0.11, 0)}px ${p(180, 120, 0.13, 1)}px, rgba(227,16,30,.17), transparent 70%)`,
            `radial-gradient(760px 560px at ${p(380, 240, 0.09, 2)}px ${p(820, 140, 0.12, 0.5)}px, rgba(70,110,255,.22), transparent 70%)`,
            `radial-gradient(560px 420px at ${p(980, 300, 0.07, 4)}px ${p(520, 200, 0.1, 3)}px, rgba(217,183,121,.12), transparent 70%)`,
          ].join(","),
        }}
      />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.055) 1.2px, transparent 1.2px)", backgroundSize: "30px 30px", opacity: 0.8 }} />
    </AbsoluteFill>
  );
};

// ---------- icons (simple line icons for the rail and cards) ----------
const ICON: Record<BodyId | "lock" | "globe" | "check" | "play", string> = {
  login: "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z M12 15v3",
  lock: "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z",
  home: "M3 11 12 4l9 7 M5 10v10h14V10 M10 20v-6h4v6",
  najir: "M4 5h7v14H4z M13 5h7v14h-7z M6.5 9h2 M15.5 9h2",
  niti: "M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8z M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z",
  laws: "M12 4v16 M7 20h10 M5 8h14 M5 8l-2.5 6a3 3 0 0 0 5 0z M19 8l-2.5 6a3 3 0 0 0 5 0z",
  draft: "M4 20l4-1 11-11-3-3L5 16z M14 7l3 3",
  cases: "M3 7h6l2 2h10v10H3z",
  notes: "M5 4h10l4 4v12H5z M8 11h8 M8 15h6",
  company: "M4 20V6l6-2v16 M10 9h10v11 M13 12h1 M16 12h1 M13 15h1 M16 15h1 M6 9h2 M6 13h2",
  tools: "M3 9h18v10H3z M9 9V6h6v3 M3 13h18",
  globe: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c3 3.5 3 14.5 0 18 M12 3c-3 3.5-3 14.5 0 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  play: "M8 5l11 7-11 7z",
};
export const Icon: React.FC<{ name: keyof typeof ICON; size?: number; color?: string; width?: number }> = ({ name, size = 28, color = "#fff", width = 1.9 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
    <path d={ICON[name]} />
  </svg>
);

// ---------- the browser ----------
export type Beat = {
  at: number;
  shot: Shot;
  cam?: Box; // zoom target (CSS px); none = the whole page
  click?: Box | true; // the cursor goes here and clicks (true = the box the capture recorded)
  ring?: Box | true; // highlight with a spotlight (true = the capture's box)
  step?: string; // instruction chip
  blur?: Box[]; // private text, blurred
  dots?: Box[]; // a password field shown as dots
  cut?: boolean; // no crossfade (typing runs)
};

type Cam = { cx: number; cy: number; s: number };
const FULL: Cam = { cx: 800, cy: 450, s: 1 };
const fit = (c: Cam): Cam => {
  const hw = 800 / c.s, hh = 450 / c.s;
  return { s: c.s, cx: Math.min(1600 - hw, Math.max(hw, c.cx)), cy: Math.min(900 - hh, Math.max(hh, c.cy)) };
};
const camOf = (b?: Box): Cam => {
  if (!b) return FULL;
  const s = Math.max(1, Math.min(2.05, Math.min(1600 / (b.w * 1.32), 900 / (b.h * 1.32))));
  return fit({ cx: b.x + b.w / 2, cy: b.y + b.h / 2, s });
};
// Moves between two zoomed views pull back a little on the way, like a camera operator would.
const path = (a: Cam, b: Cam, t: number): Cam => {
  const far = Math.hypot(a.cx - b.cx, a.cy - b.cy) > 420 && Math.min(a.s, b.s) > 1.05;
  const dip = far ? (Math.min(a.s, b.s) - 1) * 0.6 : 0;
  return fit({ cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, s: Math.max(1, a.s + (b.s - a.s) * t - dip * Math.sin(Math.PI * t)) });
};
const newPage = (beats: Beat[], i: number) => i === 0 || (!beats[i].cut && beats[i - 1].shot.src !== beats[i].shot.src);
const HOLD_FULL = 16; // a new page is first seen whole, then the camera moves in
const zoomStart = (beats: Beat[], i: number) => beats[i].at + (newPage(beats, i) && beats[i].cam ? HOLD_FULL : 0);

// Camera of beat i at frame fr.
const camState = (beats: Beat[], i: number, fr: number): Cam => {
  let from = FULL;
  for (let k = 0; k <= i; k++) {
    const st = zoomStart(beats, k);
    if (k > 0 && !newPage(beats, k)) {
      // continue from where the previous beat's camera was when this one started
      const pk = beats[k - 1];
      const pst = zoomStart(beats, k - 1);
      const prevFrom = from;
      from = path(prevFrom, camOf(pk.cam), ramp(beats[k].at, pst, pst + 24, easeInOut));
    } else from = FULL;
    if (k === i) return path(from, camOf(beats[k].cam), ramp(fr, st, st + 24, easeInOut));
  }
  return FULL;
};

const boxOf = (b: Beat, k: "click" | "ring") => {
  const v = b[k];
  if (v === true) return b.shot.click ?? b.shot.box;
  return v;
};
const clickAt = (beats: Beat[], i: number) => {
  const b = beats[i];
  const next = beats[i + 1];
  const st = zoomStart(beats, i);
  return next && next.at - b.at < 150 ? Math.max(st + 18, next.at - 5) : st + 24;
};
export const clickTimes = (beats: Beat[]) => beats.map((b, i) => (boxOf(b, "click") ? clickAt(beats, i) : -1)).filter((x) => x >= 0);

const cursorAt = (beats: Beat[], fr: number) => {
  let pos = { x: 1180, y: 760 };
  let ripple = -999;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (b.at > fr) break;
    const box = boxOf(b, "click");
    if (!box) continue;
    const target = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    const st = zoomStart(beats, i);
    const t = ramp(fr, st, st + 16, easeInOut);
    pos = { x: pos.x + (target.x - pos.x) * t, y: pos.y + (target.y - pos.y) * t };
    ripple = clickAt(beats, i);
  }
  return { pos, ripple };
};

const Page: React.FC<{ shot: Shot; blur?: Box[]; dots?: Box[] }> = ({ shot, blur, dots }) => {
  const h = (1600 * shot.h) / shot.w;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, overflow: "hidden", background: "#f5f4f0" }}>
      <Img src={shot.src} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: h }} />
      {(blur ?? []).map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, overflow: "hidden", borderRadius: 6 }}>
          <Img src={shot.src} style={{ position: "absolute", left: -b.x, top: -b.y, width: 1600, height: h, filter: "blur(10px)" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(245,244,240,.4)" }} />
        </div>
      ))}
      {(dots ?? []).map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x + 2, top: b.y + 2, width: b.w - 4, height: b.h - 4, background: "#fff", borderRadius: 6, display: "flex", alignItems: "center", paddingLeft: 14, fontSize: 22, letterSpacing: 4, color: "#3a4256" }}>
          ••••••••••
        </div>
      ))}
    </div>
  );
};

const Arrow: React.FC = () => (
  <svg width="34" height="40" viewBox="0 0 34 40" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,.4))" }}>
    <path d="M3 2 L3 31 L11 24 L17 37 L23 34 L17 22 L28 22 Z" fill="#fff" stroke="#111" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>
);

const tr = (c: Cam) => `translate(${800 - c.cx * c.s}px, ${450 - c.cy * c.s}px) scale(${c.s})`;
const toScreen = (c: Cam, x: number, y: number) => ({ x: (x - c.cx) * c.s + 800, y: (y - c.cy) * c.s + 450 });

export const GlassBrowser: React.FC<{ beats: Beat[]; from: number; to: number }> = ({ beats, from, to }) => {
  const fr = useCurrentFrame();
  if (fr < from - 16 || fr > to + 14 || beats.length === 0) return null;
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (beats[k].at <= fr) i = k;
  const cur = beats[i];
  const prev = i > 0 ? beats[i - 1] : undefined;
  const fade = cur.cut || !prev ? 1 : ramp(fr, cur.at, cur.at + 10);
  const cam = camState(beats, i, fr);
  const pcam = prev ? camState(beats, i - 1, fr) : cam;
  const { pos, ripple } = cursorAt(beats, fr);
  const cp = toScreen(cam, pos.x, pos.y);
  const rp = ramp(fr, ripple, ripple + 14);
  const ringBox = boxOf(cur, "ring");
  const ringFrom = zoomStart(beats, i) + (newPage(beats, i) && cur.cam ? 12 : 6);
  const ringOn = ringBox ? ramp(fr, ringFrom, ringFrom + 10) : 0;
  const r1 = ringBox ? toScreen(cam, ringBox.x - 7, ringBox.y - 7) : null;
  const r2 = ringBox ? toScreen(cam, ringBox.x + ringBox.w + 7, ringBox.y + ringBox.h + 7) : null;
  const pulse = 0.5 + 0.5 * Math.abs(Math.sin((fr - ringFrom) / 10));
  let stepText = "", stepAt = 0, stepN = 0;
  for (let k = 0; k <= i; k++) if (beats[k].step) { stepN++; stepText = beats[k].step!; stepAt = beats[k].at; }
  const stepOn = stepText ? ramp(fr, stepAt, stepAt + 12) : 0;
  const enter = ramp(fr, from - 16, from + 8);
  const exit = 1 - ramp(fr, to - 2, to + 14, easeInOut);
  const vis = Math.min(enter, exit);
  const scale = 0.93 + 0.07 * enter - 0.04 * (1 - exit);
  const incoming = 1.015 - 0.015 * fade;
  return (
    <div style={{ position: "absolute", left: VIEW.x - 12, top: VIEW.y - 12, width: VIEW.w + 24, height: VIEW.h + VIEW.bar + 24, opacity: vis, transform: `translateY(${(1 - enter) * 34}px) scale(${scale})`, transformOrigin: "50% 50%" }}>
      {/* frosted bezel */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, ...glassLight, background: "linear-gradient(180deg, rgba(255,255,255,.16), rgba(255,255,255,.05))" }} />
      <div style={{ position: "absolute", left: 12, top: 12, width: VIEW.w, height: VIEW.h + VIEW.bar, borderRadius: 14, overflow: "hidden", background: "#e9e7e1", boxShadow: "0 0 0 1px rgba(255,255,255,.2)" }}>
        <div style={{ height: VIEW.bar, background: "linear-gradient(180deg,#1f2a4a,#18223d)", display: "flex", alignItems: "center", gap: 9, paddingLeft: 16 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
          <div style={{ marginLeft: 24, height: 28, minWidth: 560, padding: "0 16px", borderRadius: 14, background: "rgba(255,255,255,.1)", color: "#d8deee", display: "flex", alignItems: "center", fontFamily: fonts.sans, fontSize: 15 }}>
            <svg width="13" height="15" viewBox="0 0 13 15" style={{ marginRight: 8 }}><rect x="1" y="6.5" width="11" height="8" rx="2" fill="#9fb0d6" /><path d="M3.5 6.5V4.6a3 3 0 0 1 6 0v1.9" fill="none" stroke="#9fb0d6" strokeWidth="1.6" /></svg>
            {cur.shot.url}
          </div>
        </div>
        <div style={{ position: "absolute", top: VIEW.bar, left: 0, width: 1600, height: 900, overflow: "hidden" }}>
          {prev && fade < 1 ? (
            <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, transform: tr(pcam), transformOrigin: "0 0" }}>
              <Page shot={prev.shot} blur={prev.blur} dots={prev.dots} />
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, opacity: fade, transform: `${tr(cam)}`, transformOrigin: "0 0" }}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${incoming})`, transformOrigin: `${cam.cx}px ${cam.cy}px` }}>
              <Page shot={cur.shot} blur={cur.blur} dots={cur.dots} />
            </div>
          </div>
          {r1 && r2 ? (
            <div style={{ position: "absolute", left: r1.x, top: r1.y, width: r2.x - r1.x, height: r2.y - r1.y, borderRadius: 14, opacity: ringOn, border: `3.5px solid ${RED}`,
              boxShadow: `0 0 0 9999px rgba(6,12,30,${0.34 * ringOn}), 0 0 ${16 + 18 * pulse}px rgba(227,16,30,${0.4 + 0.3 * pulse}), inset 0 0 14px rgba(227,16,30,.25)` }} />
          ) : null}
          <div style={{ position: "absolute", left: cp.x - 3, top: cp.y - 2 }}>
            {rp > 0 && rp < 1 ? <div style={{ position: "absolute", left: 3 - 30 * rp, top: 2 - 30 * rp, width: 60 * rp, height: 60 * rp, borderRadius: "50%", border: `3px solid ${RED}`, opacity: 1 - rp }} /> : null}
            <div style={{ transform: `scale(${1 - 0.16 * Math.sin(Math.PI * rp)})`, transformOrigin: "3px 2px" }}><Arrow /></div>
          </div>
          {stepText ? (
            <div style={{ position: "absolute", left: 26, bottom: 24, opacity: stepOn, transform: `translateY(${(1 - stepOn) * 18}px)`, display: "flex", alignItems: "center", gap: 14, padding: "10px 24px 10px 10px", borderRadius: 40, ...glassDark, fontFamily: fonts.sans, color: "#fff" }}>
              <span style={{ background: RED, borderRadius: 30, padding: "4px 14px", fontWeight: 700, fontSize: 21, boxShadow: "0 6px 16px -6px rgba(227,16,30,.8)" }}>चरण {np(stepN)}</span>
              <span style={{ fontSize: 27, fontWeight: 600 }}>{stepText}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

// ---------- captions ----------
type Line = { from: number; to: number; words: AbsWord[] };
export const buildLines = (words: AbsWord[]): Line[] => {
  const out: Line[] = [];
  let cur: Line | null = null;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const ends = /[।!]$/.test(prev?.w ?? "") || (!prev?.ui && /[?:]$/.test(prev?.w ?? "")); // a button name like "पासवर्ड बिर्सनुभयो?" does not end the line
    const brk = !cur || !prev || prev.item !== w.item || cur.words.length >= 9 || ends || w.s - prev.e > 18;
    if (brk) { cur = { from: w.s, to: w.e, words: [] }; out.push(cur); }
    cur!.words.push(w);
    cur!.to = w.e;
  });
  return out;
};

export const Captions: React.FC<{ lines: Line[]; hide?: (fr: number) => boolean }> = ({ lines, hide }) => {
  const fr = useCurrentFrame();
  if (hide && hide(fr)) return null;
  const idx = lines.findIndex((l, i) => fr >= l.from - 4 && fr < Math.min((lines[i + 1]?.from ?? l.to + 40) - 4, l.to + 40));
  if (idx < 0) return null;
  const line = lines[idx];
  const o = Math.min(ramp(fr, line.from - 4, line.from + 4), 1 - ramp(fr, line.to + 30, line.to + 40));
  // group the quoted UI names (consecutive ui words) into one pill
  const groups: { ui: boolean; words: AbsWord[] }[] = [];
  line.words.forEach((w) => {
    const last = groups[groups.length - 1];
    if (last && last.ui === !!w.ui) last.words.push(w);
    else groups.push({ ui: !!w.ui, words: [w] });
  });
  const word = (w: AbsWord, k: number) => {
    const said = fr >= w.s - 2;
    const now = fr >= w.s - 2 && fr < w.e + 3;
    return (
      <span key={k} style={{ color: said ? "#fff" : "rgba(255,255,255,.42)", textShadow: now ? "0 0 18px rgba(227,16,30,.9)" : "none", display: "inline-block", transform: `translateY(${now ? -2 : 0}px)` }}>{w.w}</span>
    );
  };
  return (
    <div style={{ position: "absolute", left: VIEW.x, width: VIEW.w, top: VIEW.y + VIEW.h + VIEW.bar + 18, height: 84, display: "flex", alignItems: "center", justifyContent: "center", opacity: o }}>
      <div style={{ ...glassDark, background: "rgba(10,18,38,.5)", borderRadius: 22, padding: "10px 28px", display: "flex", alignItems: "center", gap: 11, fontFamily: fonts.sans, fontSize: 33, fontWeight: 600, whiteSpace: "nowrap" }}>
        {groups.map((g, gi) =>
          g.ui ? (
            <span key={gi} style={{ display: "inline-flex", gap: 9, padding: "2px 14px", borderRadius: 12, background: "rgba(217,183,121,.16)", border: `1.5px solid rgba(217,183,121,.75)`, color: "#ffe6b0" }}>
              {g.words.map((w, k) => word(w, k))}
            </span>
          ) : (
            <React.Fragment key={gi}>{g.words.map((w, k) => word(w, k))}</React.Fragment>
          ),
        )}
      </div>
    </div>
  );
};

// ---------- the part rail ----------
export type RailPart = { body: BodyId; from: number; to: number };
export const Rail: React.FC<{ parts: RailPart[]; label: string; showFrom: number; showTo: number }> = ({ parts, label, showFrom, showTo }) => {
  const fr = useCurrentFrame();
  const o = Math.min(ramp(fr, showFrom - 10, showFrom + 10), 1 - ramp(fr, showTo, showTo + 16));
  if (o <= 0) return null;
  let cur = -1;
  parts.forEach((p, i) => { if (fr >= p.from - 30) cur = i; });
  const gap = parts.length > 6 ? 92 : 120;
  const top = Math.max(96, 540 - (parts.length * gap) / 2);
  return (
    <div style={{ position: "absolute", left: 10, top: 22, width: 130, height: 1036, borderRadius: 24, ...glassDark, background: "rgba(12,22,46,.42)", fontFamily: fonts.sans, opacity: o }}>
      <div style={{ position: "absolute", top: 18, left: 0, width: 130, textAlign: "center", color: GOLD, fontSize: 15, fontWeight: 700, letterSpacing: 1 }}>{label}</div>
      {parts.map((p, i) => {
        const state = i < cur ? "done" : i === cur ? "now" : "next";
        const k = state === "now" ? ramp(fr, p.from - 30, p.from - 10) : 0;
        return (
          <div key={p.body} style={{ position: "absolute", left: 0, top: top + i * gap, width: 130, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 50, height: 50, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.12 * k})`,
              background: state === "now" ? RED : state === "done" ? "rgba(47,191,122,.22)" : "rgba(255,255,255,.06)",
              border: state === "next" ? "1.5px solid rgba(255,255,255,.22)" : "1.5px solid transparent", boxShadow: state === "now" ? "0 0 26px rgba(227,16,30,.6)" : "none" }}>
              {state === "done" ? <Icon name="check" size={26} color="#7ef0b4" width={2.6} /> : <Icon name={p.body} size={26} color={state === "now" ? "#fff" : "rgba(255,255,255,.6)"} />}
            </div>
            <div style={{ marginTop: 6, fontSize: 15, lineHeight: 1.15, textAlign: "center", width: 124, color: state === "now" ? "#fff" : "rgba(255,255,255,.55)", fontWeight: state === "now" ? 700 : 500 }}>{PARTS[p.body].title}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- "there vs here" comparison ----------
export type Compare = { from: number; to: number; leftAt: number; rightAt: number; left: { title: string; rows: string[] }; right: { title: string; rows: string[] }; note: string };
export const CompareCard: React.FC<Compare> = ({ from, to, leftAt, rightAt, left, right, note }) => {
  const fr = useCurrentFrame();
  if (fr < from - 4 || fr > to + 16) return null;
  const o = Math.min(ramp(fr, from, from + 12), 1 - ramp(fr, to, to + 14));
  const lo = ramp(fr, leftAt, leftAt + 14);
  const ro = ramp(fr, rightAt, rightAt + 14);
  const col = (side: "l" | "r") => {
    const d = side === "l" ? left : right;
    const on = side === "l" ? lo : ro;
    const t0 = side === "l" ? leftAt : rightAt;
    return (
      <div style={{ width: 600, padding: "34px 36px", borderRadius: 30, opacity: on, transform: `translateY(${(1 - on) * 30}px) scale(${0.96 + 0.04 * on})`,
        ...(side === "l" ? { ...glassDark, background: "rgba(40,48,72,.55)" } : { ...glassLight, background: "rgba(255,255,255,.12)", border: "1.5px solid rgba(126,240,180,.55)", boxShadow: "0 30px 80px -24px rgba(0,0,0,.7), 0 0 40px rgba(47,191,122,.18)" }) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22 }}>
          {side === "l" ? (
            <div style={{ width: 56, height: 56, borderRadius: 18, background: "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="globe" size={32} color="#b9c2da" /></div>
          ) : (
            <div style={{ width: 56, height: 56, borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("brand/hello-wokil-logo.png")} style={{ width: 46 }} /></div>
          )}
          <div style={{ fontSize: 36, fontWeight: 800, color: side === "l" ? "#c9d1e6" : "#fff" }}>{d.title}</div>
        </div>
        {d.rows.map((r, k) => {
          const ro2 = ramp(fr, t0 + 10 + k * 12, t0 + 22 + k * 12);
          return (
            <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: 14, marginTop: 14, opacity: ro2, transform: `translateX(${(1 - ro2) * (side === "l" ? -20 : 20)}px)` }}>
              {side === "l" ? (
                <span style={{ marginTop: 14, width: 10, height: 10, borderRadius: 5, background: "#8f9ab6", flex: "none" }} />
              ) : (
                <span style={{ marginTop: 4, width: 34, height: 34, borderRadius: 17, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", boxShadow: "0 6px 16px -6px rgba(47,191,122,.9)" }}><Icon name="check" size={22} width={3} /></span>
              )}
              <span style={{ fontSize: 31, lineHeight: 1.35, color: side === "l" ? "#b9c2da" : "#fff", fontWeight: side === "l" ? 500 : 650 }}>{r}</span>
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h + VIEW.bar, borderRadius: 16, overflow: "hidden", opacity: o }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(6,12,30,.58)", backdropFilter: "blur(7px)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: fonts.sans }}>
        <div style={{ display: "flex", alignItems: "stretch", gap: 40 }}>
          {col("l")}
          <div style={{ alignSelf: "center", width: 74, height: 74, borderRadius: 37, ...glassLight, display: "flex", alignItems: "center", justifyContent: "center", opacity: ro, transform: `scale(${0.7 + 0.3 * ro})` }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14 M13 6l6 6-6 6" /></svg>
          </div>
          {col("r")}
        </div>
        <div style={{ marginTop: 34, fontSize: 21, color: "rgba(255,255,255,.55)", opacity: ro }}>{note}</div>
      </div>
    </div>
  );
};

// The parts of a video, for the rail.
export const railParts = (items: Item[]): RailPart[] =>
  items.filter((it) => it.kind === "body").map((it) => ({ body: it.body!, from: it.from, to: it.from + it.len }));
export const ALL_BODIES = BODIES;
