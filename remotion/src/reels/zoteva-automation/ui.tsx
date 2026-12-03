import type React from "react";
import { graphemes } from "../../components/TypeOn";
import { easeInOut, prog, Z, zFont } from "../zoteva-multimodal/zoteva-brand";
import type { AutoLang, Seg } from "./timeline";

// Small building blocks for the Zoteva reels (time `t` in seconds).
export const W = 1080;
export const lin = (x: number) => x;
export const bump = (t: number, at: number, dur: number) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
export const abs = (x: number, y: number): React.CSSProperties => ({ position: "absolute", left: x, top: y });
export const typed = (text: string, t: number, a: number, b: number) => {
  const g = graphemes(text);
  return g.slice(0, Math.floor(prog(t, a, b, lin) * g.length + 1e-6)).join("");
};
// Scene envelope: 0 before `a`, 1 while on, back to 0 after `b`.
export const env = (t: number, a: number, b: number, inDur = 0.45, outDur = 0.4) => ({
  in: prog(t, a, a + inDur),
  out: prog(t, b - outDur, b, easeInOut),
});

export const card: React.CSSProperties = {
  background: "rgba(253,253,253,.96)",
  border: `2px solid ${Z.line}`,
  borderRadius: 36,
  boxShadow: "0 26px 60px -28px rgba(38, 34, 98, 0.38), 0 2px 6px rgba(38, 34, 98, 0.06)",
  fontFamily: zFont,
  color: Z.ink,
};

// Vertical reveal inside a mask. Padding keeps Devanagari matras and Latin descenders inside it.
export const Mask: React.FC<{ p: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties }> = ({
  p, children, dy = 105, style,
}) => (
  <div style={{ overflow: "hidden", padding: "0.32em 0.12em 0.26em", margin: "-0.32em -0.12em -0.26em", ...style }}>
    <div style={{ transform: `translateY(${(1 - p) * dy}%)`, opacity: Math.min(1, p * 1.6) }}>{children}</div>
  </div>
);

export const Marker: React.FC<{ p: number; color?: string }> = ({ p, color = "rgba(79,62,179,.2)" }) => (
  <div style={{ position: "absolute", left: "-2%", bottom: "0.04em", height: "0.22em", width: `${104 * p}%`, borderRadius: 8, background: color }} />
);


// One line of words, each revealed on its spoken time; `hl` words are violet with a marker.
export const Words: React.FC<{ t: number; segs: Seg[]; gap?: number; marker?: boolean }> = ({ t, segs, gap = 18, marker = true }) => (
  <div style={{ display: "flex", gap, alignItems: "baseline", justifyContent: "center", flexWrap: "nowrap" }}>
    {segs.map((sg, k) => (
      <Mask key={k} p={prog(t, sg.at - 0.04, sg.at + 0.32)}>
        <span style={{ position: "relative", display: "inline-block", color: sg.hl ? Z.violet : "inherit", whiteSpace: "pre" }}>
          {sg.hl && marker ? <Marker p={prog(t, sg.at + 0.12, sg.at + 0.55)} /> : null}
          {sg.text}
        </span>
      </Mask>
    ))}
  </div>
);

// The headline block at the top of the content area: an optional small muted line and a big line.
export const Heading: React.FC<{
  t: number; from: number; to: number; small?: Seg[]; big: Seg[]; size?: number;
}> = ({ t, from, to, small, big, size = 76 }) => {
  if (t < from - 0.1 || t > to + 0.1) return null;
  const out = prog(t, to - 0.22, to + 0.06, easeInOut);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      {small ? (
        <div style={{ position: "absolute", left: 0, width: W, top: 214, fontFamily: zFont, fontWeight: 600, fontSize: 44, color: Z.muted }}>
          <Words t={t} segs={small} gap={14} marker={false} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, width: W, top: small ? 282 : 262, fontFamily: zFont, fontWeight: 800, fontSize: size, color: Z.ink, letterSpacing: -0.5 }}>
        <Words t={t} segs={big} />
      </div>
    </div>
  );
};

// Pointer cursor (for visible clicks).
export const Pointer: React.FC<{ x: number; y: number; press: number; op: number }> = ({ x, y, press, op }) => (
  <svg width={58} height={58} viewBox="0 0 24 24" style={{ ...abs(x - 8, y - 6), opacity: op, transform: `scale(${1 - 0.14 * press})`, transformOrigin: "8px 6px", filter: "drop-shadow(0 6px 10px rgba(19,23,45,.3))" }}>
    <path d="M4 2.5l15 9.2-6.6 1.4 3.8 7.4-2.9 1.4-3.7-7.5L4 18.6z" fill="#fff" stroke={Z.ink} strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

export const Ripple: React.FC<{ cx: number; cy: number; p: number; size?: number; color?: string }> = ({ cx, cy, p, size = 220, color = Z.violet }) =>
  p > 0 && p < 1 ? (
    <div style={{ ...abs(cx - (size * p) / 2, cy - (size * p) / 2), width: size * p, height: size * p, borderRadius: 999, border: `3px solid ${color}`, opacity: 0.6 * (1 - p) }} />
  ) : null;

// Captions: one or two lines above the footer; the spoken word turns violet.
export const Captions: React.FC<{ t: number; L: AutoLang }> = ({ t, L }) => {
  const { words: WORDS, captionPages: CAPTION_PAGES, captionSpelling: CAPTION_SPELLING } = L;
  const pages = CAPTION_PAGES.map(([a, b], k) => {
    const next = CAPTION_PAGES[k + 1];
    const start = WORDS[a].start - 0.12;
    const end = next ? Math.min(WORDS[next[0]].start - 0.06, WORDS[b].end + 0.7) : WORDS[b].end + 0.5;
    return { a, b, start, end };
  });
  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;
  const inP = prog(t, page.start, page.start + 0.16);
  const outP = 1 - prog(t, page.end - 0.12, page.end);
  // Join words spelled "" into the one before ("ए" + "आई" -> "AI").
  const tokens: { text: string; start: number; end: number }[] = [];
  for (let i = page.a; i <= page.b; i++) {
    const w = WORDS[i];
    const shown = CAPTION_SPELLING[i] ?? w.text;
    if (shown === "" && tokens.length) tokens[tokens.length - 1].end = w.end;
    else tokens.push({ text: shown, start: w.start, end: w.end });
  }
  return (
    <div style={{ position: "absolute", left: 0, width: W, bottom: 1920 - 1676, display: "flex", justifyContent: "center", opacity: Math.min(inP, outP), transform: `translateY(${(1 - inP) * 14}px)` }}>
      <div
        style={{
          maxWidth: 960, padding: "14px 34px 16px", borderRadius: 28, background: "rgba(255,255,255,.92)",
          border: `2px solid ${Z.line}`, boxShadow: "0 18px 40px -22px rgba(38,34,98,.45)",
          fontFamily: zFont, fontWeight: 600, fontSize: 42, lineHeight: 1.5, textAlign: "center", textWrap: "balance", color: Z.ink,
        }}
      >
        {tokens.map((w, k) => {
          const said = t >= w.start - 0.03;
          const now = said && t < w.end + 0.08;
          return (
            <span key={k}>
              <span style={{ color: now ? Z.violet : Z.ink, opacity: said ? 1 : 0.32 }}>{w.text}</span>
              {k < tokens.length - 1 ? " " : null}
            </span>
          );
        })}
      </div>
    </div>
  );
};
