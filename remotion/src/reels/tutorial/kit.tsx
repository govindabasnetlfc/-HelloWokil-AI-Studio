import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { easeInOut, easeOut, fonts } from "../../brand";
import type { Box, Shot } from "./shots";
import { CHAPTERS, WORDS, f as toF } from "./timing";

// 16:9 tutorial stage: the real app in a browser window (1600×900 CSS px at 1:1), a chapter rail on
// the left, captions under the window, the logo top-right.
export const RED = "#E3101E";
export const NAVY = "#0b1428";
export const VIEW = { x: 160, y: 20, bar: 44, w: 1600, h: 900 }; // browser window on the 1920×1080 stage
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (fr: number, a: number, b: number, ease = easeOut) => interpolate(fr, [a, b], [0, 1], { ...clamp, easing: ease });

export type Beat = {
  at: number;
  shot: Shot;
  cam?: Box; // zoom target (CSS px of the shot); none = the whole page
  click?: Box | true; // cursor goes here and clicks (true = the box the capture recorded)
  ring?: Box | true; // highlight ring (true = the capture's box)
  step?: string; // "चरण n" chip text
  blur?: Box[]; // private text, blurred
  dots?: Box[]; // a field shown as •••• (nothing real is typed)
  cut?: boolean; // no crossfade (typing runs)
};

type Cam = { cx: number; cy: number; s: number };
const FULL: Cam = { cx: 800, cy: 450, s: 1 };
const camOf = (b?: Box): Cam => {
  if (!b) return FULL;
  const s = Math.max(1, Math.min(2.3, Math.min(1600 / (b.w * 1.3), 900 / (b.h * 1.3))));
  const hw = 800 / s, hh = 450 / s;
  const cx = Math.min(1600 - hw, Math.max(hw, b.x + b.w / 2));
  const cy = Math.min(900 - hh, Math.max(hh, b.y + b.h / 2));
  return { cx, cy, s };
};
const mix = (a: Cam, b: Cam, t: number): Cam => ({ cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, s: a.s + (b.s - a.s) * t });
const toScreen = (c: Cam, x: number, y: number) => ({ x: (x - c.cx) * c.s + 800, y: (y - c.cy) * c.s + 450 });
const boxOf = (b: Beat, k: "click" | "ring") => {
  const v = b[k];
  if (v === true) return b.shot.click ?? b.shot.box;
  return v;
};

const camAt = (beats: Beat[], fr: number): Cam => {
  let cur = FULL;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (b.at > fr) break;
    const prev = cur;
    const target = camOf(b.cam);
    cur = mix(prev, target, ramp(fr, b.at, b.at + 22, easeInOut));
  }
  return cur;
};

// Cursor: glides to each click target, clicks just before the next shot appears.
const cursorAt = (beats: Beat[], fr: number) => {
  let pos = { x: 1180, y: 760 };
  let ripple = -1;
  for (let i = 0; i < beats.length; i++) {
    const b = beats[i];
    if (b.at > fr) break;
    const box = boxOf(b, "click");
    if (!box) continue;
    const target = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
    const t = ramp(fr, b.at, b.at + 16, easeInOut);
    pos = { x: pos.x + (target.x - pos.x) * t, y: pos.y + (target.y - pos.y) * t };
    const next = beats[i + 1];
    const clickAt = next && next.at - b.at < 150 ? Math.max(b.at + 18, next.at - 5) : b.at + 22;
    ripple = clickAt;
  }
  return { pos, ripple };
};

export const clickTimes = (beats: Beat[]) =>
  beats
    .map((b, i) => {
      if (!boxOf(b, "click")) return -1;
      const next = beats[i + 1];
      return next && next.at - b.at < 150 ? Math.max(b.at + 18, next.at - 5) : b.at + 22;
    })
    .filter((x) => x >= 0);

const Page: React.FC<{ shot: Shot; blur?: Box[]; dots?: Box[] }> = ({ shot, blur, dots }) => {
  const h = (1600 * shot.h) / shot.w;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, overflow: "hidden", background: "#f5f4f0" }}>
      <Img src={shot.src} style={{ position: "absolute", left: 0, top: 0, width: 1600, height: h }} />
      {(blur ?? []).map((b, i) => (
        <div key={i} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, overflow: "hidden", borderRadius: 6 }}>
          <Img src={shot.src} style={{ position: "absolute", left: -b.x, top: -b.y, width: 1600, height: h, filter: "blur(9px)" }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(245,244,240,.35)" }} />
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
  <svg width="34" height="40" viewBox="0 0 34 40" style={{ filter: "drop-shadow(0 3px 5px rgba(0,0,0,.35))" }}>
    <path d="M3 2 L3 31 L11 24 L17 37 L23 34 L17 22 L28 22 Z" fill="#fff" stroke="#111" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>
);

// The browser window with the current beat's real screen, the camera, cursor, ring and step chip.
export const Browser: React.FC<{ beats: Beat[]; from: number; to: number; hideCursor?: boolean }> = ({ beats, from, to, hideCursor }) => {
  const fr = useCurrentFrame();
  if (fr < from - 12 || fr > to + 12 || beats.length === 0) return null;
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (beats[k].at <= fr) i = k;
  const cur = beats[i];
  const prev = i > 0 ? beats[i - 1] : undefined;
  const fade = cur.cut || !prev ? 1 : ramp(fr, cur.at, cur.at + 8);
  const cam = camAt(beats, fr);
  const tr = `translate(${800 - cam.cx * cam.s}px, ${450 - cam.cy * cam.s}px) scale(${cam.s})`;
  const { pos, ripple } = cursorAt(beats, fr);
  const cp = toScreen(cam, pos.x, pos.y);
  const rp = ramp(fr, ripple, ripple + 14);
  const ringBox = boxOf(cur, "ring");
  const ringOn = ringBox ? ramp(fr, cur.at + 4, cur.at + 14) : 0;
  const r1 = ringBox ? toScreen(cam, ringBox.x - 6, ringBox.y - 6) : null;
  const r2 = ringBox ? toScreen(cam, ringBox.x + ringBox.w + 6, ringBox.y + ringBox.h + 6) : null;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin((fr - cur.at) / 9));
  // step chips: numbered within this browser run
  let stepN = 0, stepText = "", stepAt = 0;
  for (let k = 0; k <= i; k++) if (beats[k].step) { stepN++; stepText = beats[k].step!; stepAt = beats[k].at; }
  const stepOn = stepText ? ramp(fr, stepAt, stepAt + 10) : 0;
  const enter = ramp(fr, from - 12, from + 4);
  const exit = 1 - ramp(fr, to, to + 12);
  return (
    <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h + VIEW.bar, opacity: Math.min(enter, exit), borderRadius: 14, overflow: "hidden", boxShadow: "0 30px 80px -20px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.12)", background: "#e9e7e1" }}>
      <div style={{ height: VIEW.bar, background: "#1b2440", display: "flex", alignItems: "center", gap: 9, paddingLeft: 16 }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
        <div style={{ marginLeft: 24, height: 28, minWidth: 520, padding: "0 16px", borderRadius: 14, background: "rgba(255,255,255,.1)", color: "#d8deee", display: "flex", alignItems: "center", fontFamily: fonts.sans, fontSize: 15 }}>
          <svg width="13" height="15" viewBox="0 0 13 15" style={{ marginRight: 8 }}><rect x="1" y="6.5" width="11" height="8" rx="2" fill="#9fb0d6" /><path d="M3.5 6.5V4.6a3 3 0 0 1 6 0v1.9" fill="none" stroke="#9fb0d6" strokeWidth="1.6" /></svg>{cur.shot.url}
        </div>
      </div>
      <div style={{ position: "absolute", top: VIEW.bar, left: 0, width: 1600, height: 900, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1600, height: 900, transform: tr, transformOrigin: "0 0" }}>
          {prev && fade < 1 ? <Page shot={prev.shot} blur={prev.blur} dots={prev.dots} /> : null}
          <div style={{ position: "absolute", inset: 0, opacity: fade }}>
            <Page shot={cur.shot} blur={cur.blur} dots={cur.dots} />
          </div>
        </div>
        {r1 && r2 ? (
          <div style={{ position: "absolute", left: r1.x, top: r1.y, width: r2.x - r1.x, height: r2.y - r1.y, borderRadius: 12, border: `4px solid ${RED}`, opacity: ringOn, boxShadow: `0 0 ${18 + 16 * pulse}px rgba(227,16,30,${0.35 + 0.3 * pulse})` }} />
        ) : null}
        {!hideCursor ? (
          <div style={{ position: "absolute", left: cp.x - 3, top: cp.y - 2 }}>
            {rp > 0 && rp < 1 ? (
              <div style={{ position: "absolute", left: 3 - 28 * rp, top: 2 - 28 * rp, width: 56 * rp, height: 56 * rp, borderRadius: "50%", border: `3px solid ${RED}`, opacity: 1 - rp }} />
            ) : null}
            <div style={{ transform: `scale(${1 - 0.15 * Math.sin(Math.PI * rp)})`, transformOrigin: "3px 2px" }}>
              <Arrow />
            </div>
          </div>
        ) : null}
        {stepText ? (
          <div style={{ position: "absolute", left: 24, bottom: 22, opacity: stepOn, transform: `translateY(${(1 - stepOn) * 16}px)`, display: "flex", alignItems: "center", gap: 12, padding: "10px 20px 10px 10px", borderRadius: 40, background: "rgba(11,20,40,.86)", border: "1px solid rgba(255,255,255,.18)", boxShadow: "0 14px 34px -10px rgba(0,0,0,.6)", fontFamily: fonts.sans, color: "#fff" }}>
            <span style={{ background: RED, borderRadius: 30, padding: "4px 14px", fontWeight: 700, fontSize: 22 }}>चरण {np(stepN)}</span>
            <span style={{ fontSize: 26, fontWeight: 600 }}>{stepText}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};

const DIG = "०१२३४५६७८९";
export const np = (n: number) => String(n).replace(/\d/g, (d) => DIG[+d]);

// Chapter rail on the left: १–१२, the current one in red.
export const Rail: React.FC<{ starts: number[] }> = ({ starts }) => {
  const fr = useCurrentFrame();
  let cur = 0;
  starts.forEach((s, i) => { if (fr >= s) cur = i; });
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 150, height: 1080, fontFamily: fonts.sans }}>
      {CHAPTERS.map((c, i) => {
        const y = 92 + i * 76;
        const state = i < cur ? "done" : i === cur ? "now" : "next";
        const k = state === "now" ? ramp(fr, starts[i], starts[i] + 14) : 0;
        return (
          <div key={c.n} style={{ position: "absolute", left: 0, top: y, width: 150, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, transform: `scale(${1 + 0.18 * k})`,
              background: state === "now" ? RED : state === "done" ? "rgba(255,255,255,.16)" : "transparent", color: state === "next" ? "rgba(255,255,255,.55)" : "#fff",
              border: state === "next" ? "2px solid rgba(255,255,255,.3)" : "2px solid transparent", boxShadow: state === "now" ? "0 0 24px rgba(227,16,30,.6)" : "none" }}>
              {state === "done" ? "✓" : np(c.n)}
            </div>
            <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.15, textAlign: "center", width: 140, color: state === "now" ? "#fff" : "rgba(255,255,255,.55)", fontWeight: state === "now" ? 700 : 500 }}>{c.title}</div>
          </div>
        );
      })}
    </div>
  );
};

// "भाग ४ / १२" card at the start of each chapter, over a dimmed screen.
export const ChapterCard: React.FC<{ at: number; n: number; title: string; sub: string }> = ({ at, n, title, sub }) => {
  const fr = useCurrentFrame();
  const len = 66;
  if (fr < at - 2 || fr > at + len + 14) return null;
  const a = ramp(fr, at, at + 12);
  const b = 1 - ramp(fr, at + len, at + len + 12);
  const o = Math.min(a, b);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h + VIEW.bar, borderRadius: 14, background: "rgba(8,14,30,.62)", opacity: o, backdropFilter: "blur(6px)" }} />
      <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h + VIEW.bar, display: "flex", alignItems: "center", justifyContent: "center", opacity: o }}>
        <div style={{ transform: `scale(${0.92 + 0.08 * a})`, padding: "44px 80px", borderRadius: 32, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.25)", boxShadow: "0 30px 80px -20px rgba(0,0,0,.6)", textAlign: "center", fontFamily: fonts.sans, color: "#fff" }}>
          <div style={{ display: "inline-block", background: RED, borderRadius: 30, padding: "6px 22px", fontSize: 26, fontWeight: 700 }}>भाग {np(n)} / १२</div>
          <div style={{ fontSize: 84, fontWeight: 800, marginTop: 18, lineHeight: 1.2 }}>{title}</div>
          <div style={{ fontSize: 30, marginTop: 8, color: "#c8d0e4" }}>{sub}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// "याद गर्नुस्" card near the end of a chapter.
export const Recap: React.FC<{ from: number; to: number; text: string }> = ({ from, to, text }) => {
  const fr = useCurrentFrame();
  if (fr < from - 2 || fr > to + 12) return null;
  const o = Math.min(ramp(fr, from, from + 12), 1 - ramp(fr, to, to + 12));
  return (
    <div style={{ position: "absolute", left: VIEW.x + VIEW.w / 2, top: VIEW.y + VIEW.bar + 26, transform: `translateX(-50%) translateY(${(1 - o) * -14}px)`, opacity: o, display: "flex", alignItems: "center", gap: 16, padding: "14px 30px 14px 16px", borderRadius: 40, background: "rgba(11,20,40,.92)", border: "1px solid rgba(255,255,255,.2)", boxShadow: "0 20px 50px -14px rgba(0,0,0,.7)", fontFamily: fonts.sans, color: "#fff", whiteSpace: "nowrap" }}>
      <span style={{ width: 44, height: 44, borderRadius: 22, background: "#1f9d61", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 800 }}>✓</span>
      <span style={{ fontSize: 24, color: "#9fe0bd", fontWeight: 700 }}>याद गर्नुस्:</span>
      <span style={{ fontSize: 30, fontWeight: 700 }}>{text}</span>
    </div>
  );
};

// Captions under the window: the spoken line, the current word lit.
type Line = { from: number; to: number; words: { w: string; s: number; e: number }[] };
const LINES: Line[] = (() => {
  const out: Line[] = [];
  let cur: Line | null = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 10 || (prev && /[।?!]$/.test(prev.w)) || (prev && w.s - prev.e > 0.7);
    if (brk) { cur = { from: toF(w.s), to: toF(w.e), words: [] }; out.push(cur); }
    cur!.words.push({ w: w.w, s: toF(w.s), e: toF(w.e) });
    cur!.to = toF(w.e);
  });
  return out;
})();

export const Captions: React.FC<{ hideFrom?: number }> = ({ hideFrom = Infinity }) => {
  const fr = useCurrentFrame();
  if (fr >= hideFrom) return null;
  const line = LINES.find((l, i) => fr >= l.from - 4 && fr < (LINES[i + 1]?.from ?? l.to + 30) - 4);
  if (!line) return null;
  return (
    <div style={{ position: "absolute", left: VIEW.x, width: VIEW.w, top: VIEW.y + VIEW.h + VIEW.bar + 14, height: 90, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.sans, fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,.6)", gap: 11, flexWrap: "nowrap", whiteSpace: "nowrap" }}>
      {line.words.map((w, i) => {
        const on = fr >= w.s - 2;
        return (
          <span key={i} style={{ color: on ? "#fff" : "rgba(255,255,255,.5)", textShadow: fr >= w.s - 2 && fr < w.e + 2 ? "0 0 18px rgba(227,16,30,.75)" : "none" }}>{w.w}</span>
        );
      })}
    </div>
  );
};
