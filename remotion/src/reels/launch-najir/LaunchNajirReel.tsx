import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  type CalculateMetadataFunction,
} from "remotion";
import { colors, easeInOut, easeOut, fonts, glass, useBrandFonts } from "../../brand";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { Chips, LogoMark, logoStingSfx } from "../../logo/LogoSting";
import { loadNarrationTiming, type Cue, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import narrationJson from "./narration.json";

// HelloWokil launch reel 1: नजिर खोज. 1080x1920, 30 fps, about 55 s.
// Voice: ElevenLabs "Prince - Warm, Confident Nepali" (eleven_v4), one take as generated.
// Old way (NKP volumes on a shelf, index pages, "भेटिएन", a pile, the clock) -> HelloWokil logo ->
// the real app (demo account, captured 8 Dec 2026 by scripts/capture-launch.cjs): Romanized search
// that turns into Devanagari, 11,067 judgments, tabs, the Niti AI summary of a judgment, the
// cited laws, a real two-judgment comparison, copy citation -> CTA.
// Every move starts on a word timestamp from public/narration/launch-najir/alignment.json.

const narration = narrationJson as unknown as NarrationSpec;
const FPS = 30;
const END_HOLD = 75;
const W = 1080;

// Colours of the official logo: deep navy, bright red, white.
const RED = "#E3101E";
const NAVY = "#0A1A3F";
const FOIL = "#e8dfc6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (f: number, a: number, b: number, ease = easeOut) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
const cap = (p: string) => staticFile(`launch-capture/${p}.png`);

export type LaunchNajirProps = { timing: ResolvedTiming; cover?: boolean };

export const calculateLaunchNajirMetadata: CalculateMetadataFunction<LaunchNajirProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  const end = Math.round(t.speechEndSec * FPS) + END_HOLD;
  return { fps: FPS, durationInFrames: end, props: { ...props, timing: t } };
};

// ---------- word timing helpers ----------
type Cues = Record<string, Cue>;
const wordAt = (C: Cues, id: string, i: number) => C[id].words![Math.min(i, C[id].words!.length - 1)].start;

// What the screen shows for each spoken word ("" hides a word; the brand name and English words
// are spoken in Devanagari for the voice but shown as written).
const DISPLAY: Record<string, string[]> = {
  shelf: ["दराजबाट", "ने.का.प.का", "मोटा", "भोल्युम", "झिक्नुहुन्छ,"],
  hw: ["HelloWokil मा", "", "भने", "आफ्नै", "शब्दमा", "लेखे", "पुग्छ।"],
  roman: ["jagga", "khichola", "भनेर", "रोमन", "अक्षरमै", "लेख्दै", "जानुहोस्,"],
  count: ["सर्वोच्च", "अदालतका", "११,०००", "भन्दा", "बढी", "नजिर,"],
  open: ["नजिर", "खोल्नासाथ", "नीति", "AI ले", "प्रश्न,", "ठहर", "र", "सिद्धान्त", "छोटकरीमा", "देखाइदिन्छ,"],
  cmp: ["दुई", "नजिर", "दाँज्नुपर्यो", "भने", "दुवैमा", "टिक", "लगाएर", "नीति", "AI मा", "तुलना", "गर्नुहोस्,"],
};
// Key words drawn in a pill (indices into the words); "red" pills for the old way's pain.
const PILLS: Record<string, { idx: number[]; tone?: "main" | "pain" }> = {
  q: { idx: [1] },
  shelf: { idx: [1] },
  index: { idx: [0] },
  miss: { idx: [0], tone: "pain" },
  hours: { idx: [0], tone: "pain" },
  hw: { idx: [3, 4] },
  roman: { idx: [0, 1] },
  conv: { idx: [1] },
  count: { idx: [2, 3, 4] },
  tabs: { idx: [0, 3, 4] },
  open: { idx: [4, 5, 7] },
  cites: { idx: [1, 3] },
  cmp: { idx: [5, 9] },
  copy: { idx: [0, 5] },
  punch: { idx: [4] },
};
const ORDER = ["q", "shelf", "index", "miss", "hours", "hw", "roman", "conv", "count", "tabs", "open", "cites", "cmp", "copy", "punch", "cta"];

// ---------- kinetic phrase ----------
const Phrase: React.FC<{
  C: Cues;
  id: string;
  f: number;
  size: number;
  top: number;
  align?: "center" | "left";
  color?: string;
  until?: number;
}> = ({ C, id, f, size, top, align = "center", color = colors.onInk, until }) => {
  const cue = C[id];
  const next = ORDER[ORDER.indexOf(id) + 1];
  const exitAt = until ?? (next ? C[next].start : cue.end + 20);
  if (f < cue.start - 2 || f > exitAt + 8) return null;
  const out = ramp(f, exitAt - 2, exitAt + 7, easeInOut);
  const words = cue.words!;
  const disp = DISPLAY[id] ?? words.map((w) => w.text);
  const pill = PILLS[id] ?? { idx: [] };
  // group consecutive pill words so a pill can hold several words
  const groups: { idx: number[]; pill: boolean }[] = [];
  disp.forEach((_, i) => {
    const isPill = pill.idx.includes(i);
    const last = groups[groups.length - 1];
    if (last && last.pill && isPill && last.idx[last.idx.length - 1] === i - 1) last.idx.push(i);
    else groups.push({ idx: [i], pill: isPill });
  });
  const wordEl = (i: number, inPill: boolean) => {
    if (!disp[i]) return null;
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
        color,
        opacity: 1 - out,
        transform: `translateY(${-out * 40}px)`,
        filter: `blur(${out * 8}px)`,
        textShadow: "0 6px 24px rgba(4,10,24,.45)",
      }}
    >
      {groups.map((g, gi) => {
        if (!g.pill) return wordEl(g.idx[0], false);
        const at = words[g.idx[0]].start;
        const pp = spring({ frame: f - at, fps: FPS, config: { damping: 14, stiffness: 160 } });
        const pain = pill.tone === "pain";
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

// ---------- backgrounds ----------
const Backdrop: React.FC<{ f: number }> = ({ f }) => (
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

// ---------- old way: NKP volumes ----------
const BOOK_COLORS = ["#7a1f2b", "#1f4d3a", "#22396a", "#6b4a2b", "#5a1a24", "#3b2a52", "#1d5a4b", "#7a1f2b", "#2b3d5e", "#6b4a2b", "#1f4d3a", "#5a1a24", "#22396a"];
const YEARS = ["२०५८", "२०६०", "२०६१", "२०६२", "२०६३", "२०६४", "२०६५", "२०६६", "२०६७", "२०६८", "२०६९", "२०७०", "२०७१"];

const Spine: React.FC<{ color: string; year: string; w: number; h: number }> = ({ color, year, w, h }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: "6px 6px 3px 3px",
      background: `linear-gradient(90deg, rgba(0,0,0,.35) 0%, rgba(255,255,255,.12) 18%, rgba(0,0,0,0) 40%, rgba(0,0,0,.28) 100%), ${color}`,
      boxShadow: "inset 0 0 0 1px rgba(0,0,0,.25)",
      position: "relative",
      overflow: "hidden",
    }}
  >
    {[34, 46, h - 52, h - 40].map((y) => (
      <div key={y} style={{ position: "absolute", left: 6, right: 6, top: y, height: 3, backgroundColor: FOIL, opacity: 0.85 }} />
    ))}
    <div style={{ position: "absolute", top: 58, width: "100%", textAlign: "center", color: FOIL, fontFamily: fonts.serif, fontWeight: 700, fontSize: 15 }}>
      ने.का.प.
    </div>
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "52%",
        transform: "translate(-50%,-50%) rotate(-90deg)",
        color: "#f3e3bd",
        fontFamily: fonts.serif,
        fontWeight: 700,
        fontSize: 26,
        whiteSpace: "nowrap",
        letterSpacing: 1,
      }}
    >
      {year}
    </div>
  </div>
);

const Shelf: React.FC<{ f: number; C: Cues }> = ({ f, C }) => {
  const enter = C.shelf.start;
  const pull = wordAt(C, "shelf", 4);
  const leave = C.index.start;
  const widths = [64, 72, 58, 70, 66, 74, 80, 62, 70, 60, 72, 66, 64];
  const heights = [430, 460, 420, 470, 440, 450, 480, 430, 465, 425, 455, 440, 470];
  const total = widths.reduce((a, b) => a + b + 6, 0);
  let x = (W - total) / 2;
  const baseY = 1480;
  const alpha = ramp(f, enter - 6, enter + 10) * (1 - ramp(f, leave - 4, leave + 8));
  if (alpha <= 0) return null;
  const pulled = 6;
  return (
    <AbsoluteFill style={{ opacity: alpha }}>
      {/* shelf board */}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: baseY,
          height: 40,
          borderRadius: 8,
          background: "linear-gradient(180deg, #8a5a2e 0%, #5d3a1a 100%)",
          boxShadow: "0 30px 60px -20px rgba(0,0,0,.7)",
          transform: `translateY(${(1 - ramp(f, enter - 8, enter + 12)) * 300}px)`,
        }}
      />
      {widths.map((w, i) => {
        const left = x;
        x += w + 6;
        const h = heights[i];
        const s = spring({ frame: f - enter - i * 1.6, fps: FPS, config: { damping: 13, stiffness: 150 } });
        let ty = (1 - s) * 700;
        let sc = 1;
        let tx = 0;
        let rot = 0;
        let z = 1;
        let dim = 0;
        if (i === pulled) {
          const p = ramp(f, pull - 2, pull + 12, easeInOut);
          const q = ramp(f, pull + 8, leave + 2, easeInOut);
          ty -= p * 140 + q * 180;
          sc = 1 + q * 1.1;
          tx = q * (W / 2 - (left + w / 2));
          rot = q * -4;
          z = 5;
        } else dim = ramp(f, pull + 6, pull + 20);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left,
              top: baseY - h,
              zIndex: z,
              transform: `translate(${tx}px, ${ty}px) scale(${sc}) rotate(${rot}deg)`,
              transformOrigin: "50% 100%",
              filter: `brightness(${1 - dim * 0.45}) blur(${dim * 3}px)`,
            }}
          >
            <Spine color={BOOK_COLORS[i]} year={YEARS[i]} w={w} h={h} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const PageLines: React.FC<{ n: number; from?: number; widthPct?: number[] }> = ({ n, from = 0, widthPct }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div
        key={i}
        style={{
          height: 9,
          width: `${widthPct ? widthPct[i % widthPct.length] : 70 + ((i * 37) % 28)}%`,
          backgroundColor: "rgba(60,46,30,.22)",
          borderRadius: 4,
          marginTop: i === 0 ? from : 15,
        }}
      />
    ))}
  </>
);

const INDEX_ROWS = ["अंश", "करार", "जग्गा", "दर्ता", "बिगो", "मानाचामल", "हदम्याद", "हक कायम"];

const OpenBook: React.FC<{ f: number; C: Cues }> = ({ f, C }) => {
  const from = C.index.start;
  const out = C.miss.start + 26;
  const alpha = ramp(f, from - 6, from + 6) * (1 - ramp(f, out, out + 10));
  if (alpha <= 0) return null;
  const open = spring({ frame: f - from, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const flipFrom = wordAt(C, "index", 2) - 4;
  const PAGE_W = 400;
  const PAGE_H = 540;
  const cx = W / 2;
  const top = 860;
  const flips = Math.max(0, Math.floor((f - flipFrom) / 6) + 1);
  const shown = Math.min(flips, 7);
  const dim = ramp(f, C.miss.start, C.miss.start + 10);
  const page: React.CSSProperties = {
    position: "absolute",
    top: 0,
    width: PAGE_W,
    height: PAGE_H,
    backgroundColor: "#f4ecd8",
    padding: "36px 34px",
    boxSizing: "border-box",
  };
  return (
    <AbsoluteFill style={{ opacity: alpha, filter: `brightness(${1 - dim * 0.4})` }}>
      <div style={{ position: "absolute", left: cx - PAGE_W, top, width: PAGE_W * 2, height: PAGE_H, perspective: 2200, transform: `scale(${0.7 + 0.3 * open})` }}>
        {/* cover */}
        <div style={{ position: "absolute", left: -18, top: -18, width: PAGE_W * 2 + 36, height: PAGE_H + 36, borderRadius: 14, backgroundColor: "#6b1a26", boxShadow: "0 50px 90px -30px rgba(0,0,0,.8)" }} />
        {/* left page: the index */}
        <div style={{ ...page, left: 0, borderRadius: "8px 0 0 8px", boxShadow: "inset -26px 0 30px -18px rgba(60,40,20,.45)" }}>
          <div style={{ fontFamily: fonts.serif, fontWeight: 700, fontSize: 34, color: "#3a2a1a", borderBottom: "2px solid rgba(58,42,26,.4)", paddingBottom: 8 }}>
            अनुक्रमणिका
          </div>
          {INDEX_ROWS.map((r, i) => (
            <div key={r} style={{ display: "flex", alignItems: "center", marginTop: 16, fontFamily: fonts.serif, fontSize: 25, color: "#4a3826" }}>
              <span>{r}</span>
              <span style={{ flex: 1, borderBottom: "2px dotted rgba(74,56,38,.45)", margin: "0 10px 6px" }} />
              <span style={{ width: 24, height: 9, borderRadius: 4, backgroundColor: "rgba(60,46,30,.25)", opacity: 0.6 + (i % 3) * 0.1 }} />
            </div>
          ))}
        </div>
        {/* right page */}
        <div style={{ ...page, left: PAGE_W, borderRadius: "0 8px 8px 0", boxShadow: "inset 26px 0 30px -18px rgba(60,40,20,.45)" }}>
          <PageLines n={17} />
        </div>
        {/* flipping leaves */}
        {Array.from({ length: shown }).map((_, i) => {
          const t = ramp(f, flipFrom + i * 6, flipFrom + i * 6 + 9, easeInOut);
          return (
            <div
              key={i}
              style={{
                ...page,
                left: PAGE_W,
                transformOrigin: "0% 50%",
                transform: `rotateY(${-178 * t}deg)`,
                borderRadius: "0 8px 8px 0",
                boxShadow: `0 0 40px rgba(0,0,0,${0.25 * Math.sin(Math.PI * t)})`,
                backfaceVisibility: "hidden",
              }}
            >
              <PageLines n={17} widthPct={[92, 78, 88, 64, 95, 72]} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ f: number; C: Cues }> = ({ f, C }) => {
  const at = C.miss.start;
  if (f < at || f > C.hours.start + 6) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 220 } });
  const out = ramp(f, at + 26, at + 36);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - 230,
        top: 1010,
        width: 460,
        padding: "18px 0",
        textAlign: "center",
        border: `10px solid ${colors.seal}`,
        borderRadius: 26,
        color: colors.seal,
        fontFamily: fonts.sans,
        fontWeight: 800,
        fontSize: 96,
        backgroundColor: "rgba(244,236,216,.82)",
        transform: `rotate(-11deg) scale(${2.2 - 1.2 * Math.min(1.05, s)})`,
        opacity: Math.min(1, s * 2) * (1 - out),
        boxShadow: "0 30px 60px -20px rgba(0,0,0,.6)",
      }}
    >
      ✕ भेटिएन
    </div>
  );
};

const Pile: React.FC<{ f: number; C: Cues }> = ({ f, C }) => {
  const drops = [wordAt(C, "miss", 1) - 2, wordAt(C, "miss", 3) + 2, wordAt(C, "miss", 5), C.hours.start + 4];
  const leave = C.hw.start;
  const alpha = 1 - ramp(f, leave - 6, leave + 4);
  if (f < drops[0] - 4 || alpha <= 0) return null;
  const dim = ramp(f, C.hours.start + 6, C.hours.start + 20);
  return (
    <AbsoluteFill style={{ opacity: alpha, filter: `brightness(${1 - 0.45 * dim}) blur(${dim * 2}px)` }}>
      {drops.map((at, i) => {
        if (f < at - 1) return null;
        const s = spring({ frame: f - at, fps: FPS, config: { damping: 10, stiffness: 170 } });
        const y = 1640 - i * 82;
        const rot = [-2.5, 3, -1.5, 2][i];
        const dx = [0, 26, -30, 12][i];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: W / 2 - 300 + dx,
              top: y,
              width: 600,
              height: 78,
              borderRadius: 8,
              background: `linear-gradient(180deg, rgba(255,255,255,.14), rgba(0,0,0,.25)), ${BOOK_COLORS[(i * 3 + 1) % BOOK_COLORS.length]}`,
              boxShadow: "0 18px 30px -12px rgba(0,0,0,.7)",
              transform: `translateY(${(1 - s) * -900}px) rotate(${rot}deg)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 26,
              color: FOIL,
              fontFamily: fonts.serif,
              fontWeight: 700,
              fontSize: 26,
            }}
          >
            <span style={{ width: 70, height: 3, backgroundColor: FOIL, opacity: 0.8 }} />
            ने.का.प. {YEARS[(i * 4 + 2) % YEARS.length]}
            <span style={{ width: 70, height: 3, backgroundColor: FOIL, opacity: 0.8 }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Clock: React.FC<{ f: number; C: Cues }> = ({ f, C }) => {
  const at = C.hours.start - 4;
  const leave = C.hw.start;
  if (f < at || f > leave + 6) return null;
  const s = spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 160 } });
  const out = ramp(f, leave - 8, leave + 2);
  const t = f - at;
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - 190,
        top: 780,
        width: 380,
        height: 380,
        ...glass,
        borderRadius: "50%",
        transform: `scale(${(0.5 + 0.5 * s) * (1 + out * 0.4)})`,
        opacity: Math.min(1, s * 1.5) * (1 - out),
      }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{ position: "absolute", left: 186, top: 18, width: 8, height: i % 3 === 0 ? 34 : 20, borderRadius: 4, backgroundColor: colors.onInk2, transformOrigin: "4px 172px", transform: `rotate(${i * 30}deg)` }}
        />
      ))}
      <div style={{ position: "absolute", left: 184, top: 70, width: 12, height: 122, borderRadius: 6, backgroundColor: RED, transformOrigin: "6px 120px", transform: `rotate(${t * 28}deg)` }} />
      <div style={{ position: "absolute", left: 185, top: 110, width: 10, height: 82, borderRadius: 5, backgroundColor: colors.onInk, transformOrigin: "5px 80px", transform: `rotate(${60 + t * 3}deg)` }} />
      <div style={{ position: "absolute", left: 176, top: 176, width: 28, height: 28, borderRadius: "50%", backgroundColor: RED }} />
    </div>
  );
};

const GlowRing: React.FC<{ f: number; at: number; y?: number }> = ({ f, at, y = 970 }) => {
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

const LogoReveal: React.FC<{ f: number; from: number; to: number; y: number; width: number }> = ({ f, from, to, y, width }) => {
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
type Rect = { x: number; y: number; w: number; h: number };
type CamKey = { f: number; cx: number; cy: number; vw: number };
type Shot = { f: number; src: string; fade?: number };
type Mark = { from: number; to: number; r: Rect; kind?: "marker" | "ring" | "pulse" };
type CursorKey = { f: number; x: number; y: number };
type Enter = "rise" | "zoomIn" | "swing" | "slideRight" | "push";
type Exit = "zoomThrough" | "whip" | "drop" | "back" | "fold" | "none";

const VIEW_W = 1440;
const VIEW_H = 900;
const CARD = { x: 40, y: 560, w: 1000, h: 860 };

const camAt = (f: number, keys: CamKey[]) => {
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
const view = (c0: CamKey, boxW: number, boxH: number, minX = 0) => {
  const c = { ...c0, vw: Math.min(c0.vw, VIEW_W - minX) };
  const s = boxW / c.vw;
  const vh = boxH / s;
  const cx = Math.min(Math.max(c.cx, minX + c.vw / 2), VIEW_W - c.vw / 2);
  const cy = vh >= VIEW_H ? VIEW_H / 2 : Math.min(Math.max(c.cy, vh / 2), VIEW_H - vh / 2);
  return { s, left: boxW / 2 - cx * s, top: boxH / 2 - cy * s };
};

const MarkEl: React.FC<{ f: number; m: Mark; s: number }> = ({ f, m, s }) => {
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

const Pointer: React.FC<{ f: number; cursor: CursorKey[]; clicks: number[]; s: number }> = ({ f, cursor, clicks, s }) => {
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
const ShotCard: React.FC<{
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
const PopOut: React.FC<{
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

const Chapter: React.FC<{ f: number; from: number; to: number; text: string }> = ({ f, from, to, text }) => {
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

const toDev = (n: number) => n.toLocaleString("en-IN").replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);

// The real count line from the app, magnified, with the number counting up to it.
const CountCard: React.FC<{ f: number; from: number; to: number; src: string }> = ({ f, from, to, src }) => {
  if (f < from - 1 || f > to + 10) return null;
  const e = spring({ frame: f - from, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const n = Math.round(11067 * ramp(f, from, from + 34, easeOut));
  const o = 1 - ramp(f, to - 2, to + 8);
  const r = { x: 284, y: 258, w: 410, h: 26 };
  const width = 860;
  const s = width / r.w;
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - width / 2 - 20,
        top: 1210,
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
        {toDev(n)}
        <span style={{ color: RED }}>+</span>
      </div>
      <div style={{ position: "relative", width, height: r.h * s, marginTop: 18, borderRadius: 14, overflow: "hidden", backgroundColor: "#fff" }}>
        <Img src={src} style={{ position: "absolute", left: -r.x * s, top: -r.y * s, width: VIEW_W * s, height: VIEW_H * s }} />
      </div>
    </div>
  );
};

// ---------- end card ----------
// The 6 s logo sting (src/logo/LogoSting.tsx) played in 3 s: office 0–46 -> 0–20, merge and build
// 46–108 -> 20–56, typing 108–156 -> 56–80, shine 156–180 -> 80–90.
const STING_IN = [0, 20, 56, 80, 90];
const STING_OUT = [0, 46, 108, 156, 180];
const stingFrame = (t: number) => interpolate(t, STING_IN, STING_OUT, clamp);
const stingAt = (g: number) => interpolate(g, STING_OUT, STING_IN, clamp);
const EndCard: React.FC<{ f: number; C: Cues; end: number }> = ({ f, C, end }) => {
  const from = C.cta.start;
  if (f < from - 4) return null;
  const trial = wordAt(C, "cta", 2);
  const demo = wordAt(C, "cta", 7);
  const tail = wordAt(C, "cta", 11) + 4;
  const bg = ramp(f, from - 4, from + 10);
  const pillIn = (at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 13, stiffness: 150 } });
  const a = pillIn(trial);
  const b = pillIn(demo);
  const c = ramp(f, tail, tail + 14);
  const pulse = 1 + 0.025 * Math.sin((f - trial) / 6) * ramp(f, trial + 20, trial + 30);
  return (
    <AbsoluteFill style={{ opacity: bg }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 36%, rgba(255,255,255,.12) 0%, rgba(255,255,255,0) 70%)" }} />
      {/* the logo sting, squeezed into 3 s: the lawyer at his laptop, the pop-ups merge into H and W, he settles into the W, "HelloWokil" types on */}
      <AbsoluteFill style={{ transform: "translateY(-330px) scale(0.8)" }}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <LogoMark frame={stingFrame(f - from)} />
        </AbsoluteFill>
        <Chips frame={stingFrame(f - from)} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 1000,
          textAlign: "center",
          padding: "34px 20px 40px",
          borderRadius: 40,
          backgroundColor: RED,
          color: "#fff",
          fontFamily: fonts.sans,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.2,
          transform: `scale(${(0.6 + 0.4 * Math.min(1, a)) * pulse})`,
          opacity: Math.min(1, a * 1.5),
          boxShadow: "0 30px 80px -20px rgba(227,16,30,.75)",
        }}
      >
        आजै Free Trial
        <br />
        सुरु गर्नुहोस्
      </div>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 1290,
          textAlign: "center",
          padding: "26px 20px 30px",
          borderRadius: 34,
          border: "3px solid rgba(255,255,255,.9)",
          color: "#fff",
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 52,
          transform: `scale(${0.6 + 0.4 * Math.min(1, b)})`,
          opacity: Math.min(1, b * 1.5),
          backgroundColor: "rgba(255,255,255,.08)",
        }}
      >
        निःशुल्क Demo बुक गर्नुहोस्
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: fonts.sans, opacity: c, transform: `translateY(${(1 - c) * 20}px)` }}>
        <div style={{ fontSize: 56, fontWeight: 800, color: "#fff", letterSpacing: 1 }}>hellowokil.com</div>
        <div style={{ fontSize: 34, fontWeight: 600, color: colors.onInk2, marginTop: 18 }}>नजिर खोज · मस्यौदा · मुद्दा व्यवस्थापन</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- punch line ----------
const Punch: React.FC<{ f: number; C: Cues }> = ({ f, C }) => {
  const from = C.punch.start;
  const to = C.cta.start;
  if (f < from - 4 || f > to + 6) return null;
  const strikeAt = wordAt(C, "punch", 2);
  const barAt = wordAt(C, "punch", 3);
  const o = 1 - ramp(f, to - 4, to + 4);
  const books = spring({ frame: f - from, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const strike = ramp(f, strikeAt - 2, strikeAt + 6);
  const bar = spring({ frame: f - barAt, fps: FPS, config: { damping: 15, stiffness: 130 } });
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: W / 2 - 150, top: 640, width: 300, height: 260, transform: `scale(${0.6 + 0.4 * books})`, opacity: Math.min(1, books) * (1 - 0.5 * ramp(f, barAt, barAt + 10)) }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", left: 20 + i * 8, top: 170 - i * 62, width: 260, height: 54, borderRadius: 8, backgroundColor: BOOK_COLORS[i * 2], boxShadow: "0 10px 20px -8px rgba(0,0,0,.6)" }} />
        ))}
        <div style={{ position: "absolute", left: -10, top: 120, width: 320 * strike, height: 14, borderRadius: 7, backgroundColor: RED, transform: "rotate(-24deg)", transformOrigin: "0 50%", boxShadow: "0 6px 18px rgba(227,16,30,.6)" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 1330,
          height: 130,
          ...glass,
          borderRadius: 65,
          backgroundColor: "rgba(255,255,255,.12)",
          border: `2px solid rgba(255,255,255,${0.4 + 0.6 * bar})`,
          boxShadow: `0 0 ${70 * bar}px rgba(227,16,30,.5)`,
          display: "flex",
          alignItems: "center",
          paddingLeft: 48,
          gap: 26,
          transform: `scale(${0.7 + 0.3 * Math.min(1, bar)})`,
          opacity: Math.min(1, bar * 1.4),
        }}
      >
        <svg width="54" height="54" viewBox="0 0 24 24">
          <circle cx="10.5" cy="10.5" r="6.5" stroke="#fff" strokeWidth="2.6" fill="none" />
          <path d="M15.5 15.5 L21 21" stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
        <span style={{ width: 4, height: 60, borderRadius: 2, backgroundColor: "#fff", opacity: caret ? 1 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- the reel ----------
export const LaunchNajirReel: React.FC<LaunchNajirProps> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.cta?.words) return <AbsoluteFill style={{ backgroundColor: NAVY }} />;
  const end = Math.round(timing.speechEndSec * FPS) + END_HOLD;

  const appFrom = C.roman.start - 4;
  const appTo = C.punch.start - 2;
  const R = (i: number) => wordAt(C, "roman", i);
  const conv = C.conv.start;
  const mic = wordAt(C, "conv", 4);
  const count = C.count.start;
  const tabs = C.tabs.start;
  const tB = wordAt(C, "tabs", 0);
  const tR = wordAt(C, "tabs", 3);
  const open = C.open.start;
  const oQ = wordAt(C, "open", 4);
  const oT = wordAt(C, "open", 5);
  const oS = wordAt(C, "open", 7);
  const cites = C.cites.start;
  const cmp = C.cmp.start;
  const k1 = wordAt(C, "cmp", 4);
  const k2 = wordAt(C, "cmp", 5);
  const kGo = wordAt(C, "cmp", 8);
  const kRes = wordAt(C, "cmp", 9);
  const kCopy = wordAt(C, "copy", 5);
  const copyIn = wordAt(C, "copy", 2);
  const LIST = cap("najir/001-list");

  // sound
  const sfx: SfxCue[] = [
    { at: C.shelf.start, sfx: "swoosh", volume: 0.35 },
    { at: wordAt(C, "shelf", 4), sfx: "swoosh", volume: 0.3 },
    ...Array.from({ length: 7 }).map((_, i) => ({ at: wordAt(C, "index", 2) - 4 + i * 6 + 3, sfx: "tick" as const, volume: 0.16 })),
    { at: C.miss.start, sfx: "hit", volume: 0.5 },
    { at: wordAt(C, "miss", 1) + 4, sfx: "hit", volume: 0.25 },
    { at: wordAt(C, "miss", 3) + 8, sfx: "hit", volume: 0.25 },
    { at: wordAt(C, "miss", 5) + 6, sfx: "hit", volume: 0.25 },
    ...Array.from({ length: 6 }).map((_, i) => ({ at: C.hours.start + i * 7, sfx: "tick" as const, volume: 0.14 })),
    { at: C.hw.start - 4, sfx: "whoosh", volume: 0.45 },
    { at: C.hw.start + 6, sfx: "chime", volume: 0.35 },
    { at: appFrom, sfx: "swoosh", volume: 0.32 },
    ...[R(1), R(2), R(3), R(4), R(5)].map((at) => ({ at, sfx: "tick" as const, volume: 0.2 })),
    { at: conv, sfx: "pop", volume: 0.35 },
    { at: mic, sfx: "pop", volume: 0.22 },
    { at: count - 4, sfx: "whoosh", volume: 0.3 },
    { at: count + 34, sfx: "chime", volume: 0.2 },
    { at: tabs - 4, sfx: "swoosh", volume: 0.28 },
    { at: tB, sfx: "swoosh", volume: 0.24 },
    { at: tR, sfx: "swoosh", volume: 0.24 },
    { at: open - 4, sfx: "whoosh", volume: 0.28 },
    ...[oQ, oT, oS].map((at) => ({ at, sfx: "pop" as const, volume: 0.22 })),
    { at: cites - 4, sfx: "whoosh", volume: 0.26 },
    { at: cmp - 4, sfx: "swoosh", volume: 0.26 },
    ...[k1, k2, kGo, kCopy].map((at) => ({ at, sfx: "click" as const, volume: 0.42 })),
    { at: kRes, sfx: "whoosh", volume: 0.26 },
    { at: kRes + 8, sfx: "chime", volume: 0.28 },
    { at: copyIn - 2, sfx: "swoosh", volume: 0.24 },
    { at: wordAt(C, "punch", 2), sfx: "hit", volume: 0.3 },
    { at: wordAt(C, "punch", 3), sfx: "whoosh", volume: 0.35 },
    ...logoStingSfx(0, 0.9).map((c) => ({ ...c, at: C.cta.start + Math.round(stingAt(c.at)) })),
    { at: wordAt(C, "cta", 2), sfx: "pop", volume: 0.3 },
    { at: wordAt(C, "cta", 7), sfx: "pop", volume: 0.26 },
  ];
  const music = (fr: number) =>
    interpolate(fr, [0, 15], [0, 0.07], clamp) + 0.04 * ramp(fr, C.cta.start - 4, C.cta.start + 10) - 0.11 * ramp(fr, end - 30, end);

  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      <Backdrop f={f} />
      {/* old way */}
      <Shelf f={f} C={C} />
      <OpenBook f={f} C={C} />
      <Pile f={f} C={C} />
      <Stamp f={f} C={C} />
      <Clock f={f} C={C} />
      <GlowRing f={f} at={C.hw.start - 6} />
      <LogoReveal f={f} from={C.hw.start - 2} to={C.roman.start - 2} y={760} width={600} />
      <Phrase C={C} id="q" f={f} size={104} top={720} />
      {["shelf", "index", "miss", "hours"].map((id) => (
        <Phrase key={id} C={C} id={id} f={f} size={84} top={300} />
      ))}
      <Phrase C={C} id="hw" f={f} size={74} top={1130} />
      {["roman", "conv", "count", "tabs", "open", "cites", "cmp", "copy"].map((id) => (
        <Phrase key={id} C={C} id={id} f={f} size={60} top={232} align="left" />
      ))}
      <Phrase C={C} id="punch" f={f} size={96} top={1000} />
      <Chapter f={f} from={appFrom} to={count - 4} text="०१ · आफ्नै शब्दमा खोज" />
      <Chapter f={f} from={count} to={open - 4} text="०२ · सबै नजिर एकै ठाउँमा" />
      <Chapter f={f} from={open} to={cmp - 4} text="०३ · नीति AI को सार" />
      <Chapter f={f} from={cmp} to={C.copy.start - 4} text="०४ · दुई नजिर तुलना" />
      <Chapter f={f} from={C.copy.start} to={appTo} text="०५ · उद्धरण एक थिचाइमा" />

      {/* 01 search: Romanized typing that turns into Nepali */}
      <ShotCard
        f={f}
        from={appFrom}
        to={count - 4}
        enter="rise"
        exit="zoomThrough"
        minX={272}
        shots={[
          { f: appFrom, src: cap("najir/002-type-1") },
          { f: R(1), src: cap("najir/003-type-2") },
          { f: R(2), src: cap("najir/004-type-3") },
          { f: R(3), src: cap("najir/005-type-4") },
          { f: R(4), src: cap("najir/006-type-5") },
          { f: R(5), src: cap("najir/007-type-6") },
          { f: conv, src: cap("najir/008-type-7") },
        ]}
        cams={[
          { f: appFrom, cx: 720, cy: 420, vw: 1200 },
          { f: appFrom + 20, cx: 560, cy: 200, vw: 600 },
          { f: mic - 4, cx: 620, cy: 200, vw: 600 },
          { f: mic + 10, cx: 1160, cy: 190, vw: 560 },
        ]}
        marks={[
          { from: conv, to: count, r: { x: 322, y: 136, w: 98, h: 32 } },
          { from: mic, to: count, r: { x: 1262, y: 137, w: 30, h: 30 }, kind: "pulse" },
        ]}
      />
      <PopOut f={f} from={conv + 2} to={mic - 2} src={cap("najir/008-type-7")} r={{ x: 292, y: 128, w: 470, h: 50 }} y={1330} width={940} ring={{ x: 322, y: 136, w: 98, h: 32 }} label="आफैँ नेपालीमा" />
      <PopOut f={f} from={mic} to={count - 4} src={cap("najir/008-type-7")} r={{ x: 1150, y: 128, w: 160, h: 50 }} y={1330} width={560} ring={{ x: 1262, y: 137, w: 30, h: 30 }} label="बोलेर खोज्नुहोस्" />

      {/* 02 all judgments: the real count */}
      <ShotCard
        f={f}
        from={count - 4}
        to={tabs - 4}
        enter="zoomIn"
        exit="whip"
        minX={272}
        shots={[{ f: count - 4, src: LIST }]}
        cams={[
          { f: count - 4, cx: 720, cy: 450, vw: 1440 },
          { f: count + 16, cx: 560, cy: 330, vw: 820 },
          { f: tabs, cx: 600, cy: 360, vw: 760 },
        ]}
        marks={[{ from: count + 10, to: tabs, r: { x: 286, y: 259, w: 116, h: 24 } }]}
      />
      <CountCard f={f} from={count + 8} to={tabs - 6} src={LIST} />

      {/* tabs: the list, then bulletin and landmark judgments land on top like a deck; then the deck folds away */}
      <ShotCard
        f={f}
        from={tabs - 4}
        to={open - 4}
        enter="swing"
        exit="fold"
        foldDelay={6}
        minX={272}
        pushed={[tB + 2, tR + 2]}
        shots={[{ f: tabs - 4, src: LIST }]}
        cams={[
          { f: tabs - 4, cx: 560, cy: 200, vw: 640 },
          { f: open, cx: 600, cy: 260, vw: 760 },
        ]}
        marks={[
          { from: tB, to: open, r: { x: 496, y: 70, w: 48, h: 28 }, kind: "ring" },
          { from: tR, to: open, r: { x: 406, y: 70, w: 64, h: 28 }, kind: "ring" },
        ]}
      />
      <ShotCard
        f={f}
        from={tB + 2}
        to={open - 4}
        enter="slideRight"
        exit="fold"
        foldDelay={3}
        z={2}
        minX={272}
        pushed={[tR + 2]}
        box={{ x: 70, y: 640, w: 940, h: 800 }}
        shots={[{ f: tB, src: cap("najir/028-bulletin") }]}
        cams={[
          { f: tB, cx: 800, cy: 380, vw: 1000 },
          { f: open, cx: 820, cy: 360, vw: 920 },
        ]}
      />
      <ShotCard
        f={f}
        from={tR + 2}
        to={open - 4}
        enter="slideRight"
        exit="fold"
        z={3}
        minX={272}
        box={{ x: 100, y: 720, w: 880, h: 760 }}
        shots={[{ f: tR, src: cap("najir/027-ratna") }]}
        cams={[
          { f: tR, cx: 800, cy: 360, vw: 1000 },
          { f: open, cx: 820, cy: 340, vw: 920 },
        ]}
      />
      <PopOut f={f} from={tB} to={open - 4} src={LIST} r={{ x: 292, y: 62, w: 370, h: 44 }} y={1440} width={900} ring={{ x: 404, y: 68, w: 144, h: 32 }} />

      {/* 03 the Niti AI summary of a judgment */}
      <ShotCard
        f={f}
        from={open - 4}
        to={cites - 4}
        enter="swing"
        exit="zoomThrough"
        minX={392}
        shots={[{ f: open - 4, src: cap("najir/022-reader-top") }]}
        cams={[
          { f: open - 4, cx: 720, cy: 430, vw: 1200 },
          { f: open + 18, cx: 745, cy: 470, vw: 700 },
          { f: cites, cx: 745, cy: 440, vw: 640 },
        ]}
        marks={[
          { from: oQ, to: cites, r: { x: 508, y: 366, w: 64, h: 26 } },
          { from: oS, to: cites, r: { x: 643, y: 366, w: 96, h: 26 } },
          { from: oT, to: cites, r: { x: 467, y: 420, w: 558, h: 48 } },
        ]}
      />
      <PopOut f={f} from={oT} to={cites - 4} src={cap("najir/022-reader-top")} r={{ x: 462, y: 414, w: 570, h: 60 }} y={1330} width={980} label="ठहर" />

      {/* the laws and judgments it cites */}
      <ShotCard
        f={f}
        from={cites - 4}
        to={cmp - 4}
        enter="zoomIn"
        exit="whip"
        shots={[{ f: cites - 4, src: LIST }]}
        cams={[
          { f: cites - 4, cx: 1100, cy: 520, vw: 820 },
          { f: cmp, cx: 1120, cy: 680, vw: 640 },
        ]}
        marks={[
          { from: cites + 8, to: cmp, r: { x: 888, y: 726, w: 156, h: 22 } },
          { from: wordAt(C, "cites", 4), to: cmp, r: { x: 892, y: 760, w: 523, h: 92 }, kind: "ring" },
        ]}
      />
      <PopOut f={f} from={wordAt(C, "cites", 3)} to={cmp - 4} src={LIST} r={{ x: 884, y: 722, w: 536, h: 134 }} y={1300} width={980} label="उल्लेख भएका कानून र नजिर" />

      {/* 04 compare two judgments, for real */}
      <ShotCard
        f={f}
        from={cmp - 4}
        to={kRes}
        enter="rise"
        exit="back"
        minX={272}
        shots={[
          { f: cmp - 4, src: cap("najir2/010-compare-1-before") },
          { f: k1 + 3, src: cap("najir2/011-compare-2-before") },
          { f: k2 + 3, src: cap("najir2/012-compare-go-before") },
        ]}
        cams={[
          { f: cmp - 4, cx: 600, cy: 560, vw: 900 },
          { f: cmp + 14, cx: 560, cy: 580, vw: 780 },
          { f: kGo - 10, cx: 560, cy: 600, vw: 780 },
          { f: kGo + 2, cx: 540, cy: 740, vw: 700 },
        ]}
        marks={[{ from: kGo - 6, to: kRes, r: { x: 414, y: 839, w: 217, h: 40 }, kind: "ring" }]}
        cursor={[
          { f: cmp + 6, x: 640, y: 620 },
          { f: k1 - 2, x: 318, y: 335 },
          { f: k2 - 2, x: 318, y: 820 },
          { f: kGo - 2, x: 500, y: 860 },
        ]}
        clicks={[k1, k2, kGo]}
      />
      <ShotCard
        f={f}
        from={kRes - 2}
        to={copyIn}
        enter="push"
        exit="zoomThrough"
        z={2}
        minX={340}
        shots={[{ f: kRes - 2, src: cap("najir2/028-compare-14") }]}
        cams={[
          { f: kRes - 2, cx: 870, cy: 330, vw: 900 },
          { f: copyIn, cx: 870, cy: 380, vw: 780 },
        ]}
        marks={[
          { from: kRes + 10, to: copyIn, r: { x: 558, y: 372, w: 132, h: 24 } },
          { from: kRes + 16, to: copyIn, r: { x: 1122, y: 404, w: 96, h: 22 } },
        ]}
      />
      <PopOut f={f} from={kRes + 6} to={copyIn} src={cap("najir2/028-compare-14")} r={{ x: 520, y: 368, w: 716, h: 94 }} y={1300} width={980} label="१५ स्रोत पढेर तुलना" />

      {/* 05 copy the citation */}
      <ShotCard
        f={f}
        from={copyIn - 2}
        to={appTo}
        enter="swing"
        exit="drop"
        shots={[{ f: copyIn - 2, src: cap("najir2/012-compare-go-before") }]}
        cams={[
          { f: copyIn - 2, cx: 1100, cy: 360, vw: 800 },
          { f: kCopy, cx: 1110, cy: 400, vw: 620 },
        ]}
        marks={[{ from: kCopy - 6, to: appTo, r: { x: 1053, y: 422, w: 104, h: 34 }, kind: "ring" }]}
        cursor={[
          { f: copyIn + 2, x: 980, y: 560 },
          { f: kCopy - 2, x: 1104, y: 440 },
        ]}
        clicks={[kCopy]}
      />
      <PopOut f={f} from={kCopy - 4} to={appTo} src={cap("najir2/012-compare-go-before")} r={{ x: 888, y: 416, w: 480, h: 46 }} y={1360} width={980} ring={{ x: 1053, y: 422, w: 104, h: 34 }} />

      <Punch f={f} C={C} />
      <EndCard f={f} C={C} end={end} />
      <LogoBadge />
      {!cover && timing.audio ? <Audio src={timing.audio} /> : null}
      {!cover ? <Audio src={staticFile("reels/bir-pharmacy/audio/bed.wav")} volume={(fr) => Math.max(0, music(fr))} /> : null}
      {!cover ? <SfxTrack cues={sfx} /> : null}
    </AbsoluteFill>
  );
};
