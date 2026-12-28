import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CAPTION_Y } from "../traffic-jam/layout";
import { F, FPS, clamp } from "../traffic-jam/theme";
import { WORDS, type Word } from "./timing";

// Small synchronized captions: whole words only (never cut inside a
// Devanagari word), at most two lines, the spoken word lit in gold.
type Page = { words: Word[]; s: number; e: number };

const MAX_CHARS = 38;
const isEnd = (w: string) => /([।?!—]|\.\.\.|…)[”"]?$/.test(w);
const JOINED = /^(को|मा|मै|ले|लाई|बाट|हरू|हरूलाई|छ|त|र)$/; // belongs to the word before it, so never first on a page
const isPause = (w: string) => /,$/.test(w);

export const buildPages = (words: Word[] = WORDS): Page[] => {
  // 1) sentences; 2) a sentence longer than one page is split at the comma or word boundary
  //    nearest its middle (never inside a word), recursively, so no page is a lone word.
  const sentences: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (isEnd(w.w)) {
      sentences.push(cur);
      cur = [];
    }
  }
  if (cur.length) sentences.push(cur);
  const len = (ws: Word[]) => ws.reduce((n, x) => n + x.w.length + 1, 0) - 1;
  const split = (ws: Word[]): Word[][] => {
    if (len(ws) <= MAX_CHARS || ws.length < 2) return [ws];
    const total = len(ws);
    let best = 1;
    let bestScore = Infinity;
    let acc = 0;
    for (let i = 1; i < ws.length; i++) {
      acc += ws[i - 1].w.length + 1;
      const score = Math.abs(acc - total / 2) - (isPause(ws[i - 1].w) ? 8 : 0) - (/^[“"]/.test(ws[i].w) ? 30 : 0) + (JOINED.test(ws[i].w) || /^(दफा|नियम|बुँदा|IT|पाँच|दुई|६०|१००)$/.test(ws[i - 1].w) ? 30 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    return [...split(ws.slice(0, best)), ...split(ws.slice(best))];
  };
  return sentences.flatMap(split).map((ws) => ({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e }));
};

const PAGES = buildPages();

export const Captions: React.FC<{ hideFrom?: number; hidden?: [number, number][] }> = ({ hideFrom = Infinity, hidden = [] }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (f >= hideFrom || hidden.some(([a, b]) => f >= a && f < b)) return null;
  // current page: the last one that has started, kept until the next starts (or 0.6 s after its end)
  let idx = -1;
  for (let i = 0; i < PAGES.length; i++) if (PAGES[i].s - 0.05 <= t) idx = i;
  if (idx < 0) return null;
  const page = PAGES[idx];
  const next = PAGES[idx + 1];
  const until = next ? Math.min(next.s - 0.05, page.e + 0.8) : page.e + 0.8;
  if (t > until) return null;
  const inP = interpolate(t, [page.s - 0.05, page.s + 0.12], [0, 1], clamp);
  const outP = interpolate(t, [until - 0.12, until], [1, 0], clamp);
  const op = Math.min(inP, outP);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: CAPTION_Y,
        display: "flex",
        justifyContent: "center",
        opacity: op,
        transform: `translateY(${(1 - inP) * 14}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 900,
          padding: "14px 30px 16px",
          borderRadius: 26,
          background: "rgba(6,11,24,.62)",
          backdropFilter: "blur(14px) saturate(130%)",
          border: "1px solid rgba(255,255,255,.12)",
          textAlign: "center",
          fontFamily: F.dev,
          fontWeight: 700,
          fontSize: 44,
          lineHeight: 1.32,
          color: "#fff",
          wordBreak: "keep-all",
          overflowWrap: "normal",
        }}
      >
        {page.words.map((w, i) => {
          const on = t >= w.s - 0.03;
          const now = t >= w.s - 0.03 && t < w.e + 0.05;
          return (
            <span key={i} style={{ color: now ? "#FFD447" : on ? "#fff" : "rgba(255,255,255,.5)", fontFamily: /^[\x00-\x7F]+$/.test(w.w) ? F.en : F.dev }}>
              {w.w}
              {i < page.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// SRT text of the same pages (for the deliverable).
export const srtFromPages = (pages: Page[] = PAGES) => {
  const ts = (s: number) => {
    const ms = Math.max(0, Math.round(s * 1000));
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    const r = ms % 1000;
    const p = (n: number, l = 2) => String(n).padStart(l, "0");
    return `${p(h)}:${p(m)}:${p(sec)},${p(r, 3)}`;
  };
  return pages
    .map((p, i) => {
      const next = pages[i + 1];
      const end = next ? Math.min(next.s - 0.05, p.e + 0.8) : p.e + 0.8;
      return `${i + 1}\n${ts(p.s)} --> ${ts(end)}\n${p.words.map((w) => w.w).join(" ")}\n`;
    })
    .join("\n");
};
