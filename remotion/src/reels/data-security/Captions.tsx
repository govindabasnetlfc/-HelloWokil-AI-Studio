import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp } from "./kit";
import { FPS, WORDS, type Word } from "./timing";

// Phrase captions at the bottom: whole words only (never cut inside a Devanagari word), at most two lines,
// the spoken word lit in brass. Pages break at sentence ends, then at the comma or word nearest the middle.
type Page = { words: Word[]; s: number; e: number };
const MAX = 58;
const isEnd = (w: string) => /([।?!]|…)[”"]?$/.test(w);
const JOINED = /^(को|मा|मै|ले|लाई|बाट|हरू|छ|त|र|नै|पनि)$/;
export const buildPages = (words: Word[] = WORDS): Page[] => {
  const sentences: Word[][] = []; let cur: Word[] = [];
  for (const w of words) { cur.push(w); if (isEnd(w.w)) { sentences.push(cur); cur = []; } }
  if (cur.length) sentences.push(cur);
  const len = (ws: Word[]) => ws.reduce((n, x) => n + x.w.length + 1, 0) - 1;
  const split = (ws: Word[]): Word[][] => {
    if (len(ws) <= MAX || ws.length < 2) return [ws];
    const total = len(ws); let best = 1, bestScore = Infinity, acc = 0;
    for (let i = 1; i < ws.length; i++) { acc += ws[i - 1].w.length + 1; const sc = Math.abs(acc - total / 2) - (/,$/.test(ws[i - 1].w) ? 10 : 0) + (JOINED.test(ws[i].w) ? 30 : 0) + (/^[\x00-\x7F]+$/.test(ws[i].w) && /^[\x00-\x7F]+$/.test(ws[i - 1].w) ? 40 : 0); if (sc < bestScore) { bestScore = sc; best = i; } }
    return [...split(ws.slice(0, best)), ...split(ws.slice(best))];
  };
  return sentences.flatMap(split).map((ws) => ({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e }));
};
export const PAGES = buildPages();

export const Captions: React.FC<{ hideFrom?: number }> = ({ hideFrom = Infinity }) => {
  const f = useCurrentFrame(), t = f / FPS;
  if (f >= hideFrom) return null;
  let idx = -1;
  for (let i = 0; i < PAGES.length; i++) if (PAGES[i].s - 0.05 <= t) idx = i;
  if (idx < 0) return null;
  const page = PAGES[idx], next = PAGES[idx + 1];
  const until = next ? Math.min(next.s - 0.05, page.e + 0.8) : page.e + 0.8;
  if (t > until) return null;
  const inP = interpolate(t, [page.s - 0.05, page.s + 0.12], [0, 1], clamp), outP = interpolate(t, [until - 0.12, until], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 200, right: 200, top: 962, display: "flex", justifyContent: "center", opacity: Math.min(inP, outP), transform: `translateY(${(1 - inP) * 10}px)` }}>
      <div style={{ maxWidth: 1400, padding: "10px 30px 12px", borderRadius: 22, background: "rgba(14,26,51,.78)", backdropFilter: "blur(14px) saturate(130%)", border: "1px solid rgba(255,255,255,.12)", textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 36, lineHeight: 1.35, color: "#fff", wordBreak: "keep-all" }}>
        {page.words.map((w, i) => { const on = t >= w.s - 0.03, now = on && t < w.e + 0.05; return <span key={i} style={{ color: now ? C.brassHi : on ? "#fff" : "rgba(255,255,255,.55)", fontFamily: /^[\x00-\x7F]+$/.test(w.w) ? F.en : F.dev }}>{w.w}{i < page.words.length - 1 ? " " : ""}</span>; })}
      </div>
    </div>
  );
};

const ts = (s: number) => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), x = Math.floor((ms % 60000) / 1000); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
export const srt = () => PAGES.map((p, i) => { const next = PAGES[i + 1]; const end = next ? Math.min(next.s - 0.05, p.e + 0.8) : p.e + 0.8; return `${i + 1}\n${ts(p.s)} --> ${ts(end)}\n${p.words.map((w) => w.w).join(" ")}\n`; }).join("\n");
