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
import { colors, easeInOut, easeOut, fonts, glass, heroGradient, useBrandFonts } from "../../brand";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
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
const END_HOLD = 100;
const W = 1080;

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
const PILLS: Record<string, { idx: number[]; tone?: "brass" | "red" }> = {
  q: { idx: [1] },
  shelf: { idx: [1] },
  index: { idx: [0] },
  miss: { idx: [0], tone: "red" },
  hours: { idx: [0], tone: "red" },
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
        const red = pill.tone === "red";
        return (
          <span
            key={`g${gi}`}
            style={{
              display: "inline-block",
              margin: "0.06em 0.1em",
              padding: "0.02em 0.22em 0.08em",
              borderRadius: size * 0.26,
              backgroundColor: red ? colors.seal : colors.brass,
              color: red ? "#fff" : colors.ink950,
              transform: `scale(${0.6 + 0.4 * Math.min(1, pp)})`,
              opacity: Math.min(1, pp * 1.4),
              boxShadow: red ? "0 10px 30px -8px rgba(179,38,62,.7)" : "0 10px 34px -8px rgba(217,183,121,.75)",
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
  <AbsoluteFill style={{ background: heroGradient }}>
    <div
      style={{
        position: "absolute",
        width: 1200,
        height: 1200,
        left: -300 + Math.sin(f / 70) * 80,
        top: 900 + Math.cos(f / 90) * 90,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(217,183,121,.16) 0%, rgba(217,183,121,0) 62%)",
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
      <div key={y} style={{ position: "absolute", left: 6, right: 6, top: y, height: 3, backgroundColor: colors.brass, opacity: 0.85 }} />
    ))}
    <div style={{ position: "absolute", top: 58, width: "100%", textAlign: "center", color: colors.brass, fontFamily: fonts.serif, fontWeight: 700, fontSize: 15 }}>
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
              color: colors.brass,
              fontFamily: fonts.serif,
              fontWeight: 700,
              fontSize: 26,
            }}
          >
            <span style={{ width: 70, height: 3, backgroundColor: colors.brass, opacity: 0.8 }} />
            ने.का.प. {YEARS[(i * 4 + 2) % YEARS.length]}
            <span style={{ width: 70, height: 3, backgroundColor: colors.brass, opacity: 0.8 }} />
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
      <div style={{ position: "absolute", left: 184, top: 70, width: 12, height: 122, borderRadius: 6, backgroundColor: colors.brass, transformOrigin: "6px 120px", transform: `rotate(${t * 28}deg)` }} />
      <div style={{ position: "absolute", left: 185, top: 110, width: 10, height: 82, borderRadius: 5, backgroundColor: colors.onInk, transformOrigin: "5px 80px", transform: `rotate(${60 + t * 3}deg)` }} />
      <div style={{ position: "absolute", left: 176, top: 176, width: 28, height: 28, borderRadius: "50%", backgroundColor: colors.brass }} />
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
          border: `${18 * (1 - t) + 2}px solid rgba(217,183,121,${0.9 * (1 - t)})`,
          boxShadow: `0 0 120px 40px rgba(217,183,121,${0.5 * (1 - t)}), inset 0 0 80px rgba(217,183,121,${0.4 * (1 - t)})`,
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

// ---------- the real app on a floating screen ----------
type Rect = { x: number; y: number; w: number; h: number };
type CamKey = { f: number; cx: number; cy: number; vw: number };
type Shot = { f: number; src: string; fade?: number };
type Mark = { from: number; to: number; r: Rect; kind?: "marker" | "ring" | "pulse" };
type CursorKey = { f: number; x: number; y: number };

const SCREEN = { x: 30, y: 560, w: 1020, h: 1080 };
const VIEW_W = 1440;
const VIEW_H = 900;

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

const Screen: React.FC<{
  f: number;
  from: number;
  to: number;
  cams: CamKey[];
  shots: Shot[];
  marks: Mark[];
  cursor: CursorKey[];
  clicks: number[];
}> = ({ f, from, to, cams, shots, marks, cursor, clicks }) => {
  if (f < from - 2 || f > to + 14) return null;
  const enter = spring({ frame: f - from, fps: FPS, config: { damping: 18, stiffness: 90 } });
  const out = ramp(f, to - 2, to + 12, easeInOut);
  const c = camAt(f, cams);
  const s = SCREEN.w / c.vw;
  const vh = SCREEN.h / s;
  const cx = c.vw >= VIEW_W ? VIEW_W / 2 : Math.min(Math.max(c.cx, c.vw / 2), VIEW_W - c.vw / 2);
  const cy = vh >= VIEW_H ? VIEW_H / 2 : Math.min(Math.max(c.cy, vh / 2), VIEW_H - vh / 2);
  const left = SCREEN.w / 2 - cx * s;
  const top = SCREEN.h / 2 - cy * s;
  // which captured frame, with a short crossfade
  let cur = 0;
  shots.forEach((sh, i) => {
    if (f >= sh.f) cur = i;
  });
  const prev = cur > 0 ? cur - 1 : -1;
  const fade = shots[cur].fade ?? 0;
  const curAlpha = fade ? ramp(f, shots[cur].f, shots[cur].f + fade, easeInOut) : 1;
  // cursor
  let cpos: CursorKey | null = null;
  if (cursor.length && f >= cursor[0].f) {
    cpos = cursor[cursor.length - 1];
    for (let i = 0; i < cursor.length - 1; i++) {
      const a = cursor[i];
      const b = cursor[i + 1];
      if (f <= b.f) {
        const t = easeInOut(Math.min(1, Math.max(0, (f - a.f) / Math.max(1, b.f - a.f))));
        cpos = { f, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
        break;
      }
    }
  }
  const pressed = clicks.some((k) => f >= k && f < k + 5);
  return (
    <div
      style={{
        position: "absolute",
        left: SCREEN.x,
        top: SCREEN.y,
        width: SCREEN.w,
        height: SCREEN.h,
        perspective: 2400,
        opacity: Math.min(1, enter * 1.3) * (1 - out),
        transform: `translateY(${(1 - enter) * 420 + out * 80}px) scale(${1 - out * 0.12})`,
        filter: `blur(${out * 14}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -14,
          ...glass,
          borderRadius: 44,
          transform: `rotateX(${(1 - enter) * 18}deg) rotateY(${Math.sin(f / 85) * 2.2}deg)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 14,
            borderRadius: 32,
            overflow: "hidden",
            backgroundColor: "#fff",
            boxShadow: "0 40px 90px -30px rgba(0,0,0,.75)",
          }}
        >
          <div style={{ position: "absolute", left, top, width: VIEW_W * s, height: VIEW_H * s }}>
            {prev >= 0 && curAlpha < 1 ? <Img src={shots[prev].src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : null}
            <Img src={shots[cur].src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: curAlpha }} />
            {marks.map((m, i) => {
              if (f < m.from || f > m.to + 8) return null;
              const p = ramp(f, m.from, m.from + 9, easeOut);
              const o = 1 - ramp(f, m.to, m.to + 8);
              const kind = m.kind ?? "marker";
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
              if (kind === "marker")
                return (
                  <div key={i} style={{ ...base, overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, width: `${p * 100}%`, backgroundColor: "rgba(246,203,92,.38)", mixBlendMode: "multiply" }} />
                    <div style={{ position: "absolute", inset: 0, border: `${2.5 * s}px solid rgba(217,163,60,${p})`, borderRadius: 10 * s }} />
                  </div>
                );
              if (kind === "pulse") {
                const k = ((f - m.from) % 24) / 24;
                return (
                  <div key={i} style={{ ...base, borderRadius: "50%", border: `${3 * s}px solid rgba(217,163,60,${(1 - k) * o})`, transform: `scale(${1 + k * 1.2})` }} />
                );
              }
              return <div key={i} style={{ ...base, border: `${3 * s}px solid rgba(217,163,60,${p})`, boxShadow: `0 0 ${24 * s}px rgba(217,163,60,${0.6 * p})` }} />;
            })}
            {cpos ? (
              <div style={{ position: "absolute", left: cpos.x * s, top: cpos.y * s, width: 0, height: 0 }}>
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
                        border: `${3 * s}px solid rgba(217,163,60,${1 - (f - k) / 16})`,
                        transform: `scale(${0.3 + ((f - k) / 16) * 1.2})`,
                      }}
                    />
                  ) : null,
                )}
                <svg width={26 * s} height={38 * s} viewBox="0 0 26 38" style={{ position: "absolute", left: -3 * s, top: -2 * s, transform: `scale(${pressed ? 0.86 : 1})`, filter: "drop-shadow(0 3px 5px rgba(0,0,0,.45))" }}>
                  <path d="M2 2 L2 31 L9.5 24 L14.5 35.5 L19 33.5 L14 22.5 L24 22.5 Z" fill="#111" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
                </svg>
              </div>
            ) : null}
          </div>
        </div>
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
        color: colors.brass,
        opacity: p * o,
        transform: `translateX(${(1 - p) * -30}px)`,
      }}
    >
      <span style={{ width: 46 * p, height: 3, backgroundColor: colors.brass, display: "inline-block" }} />
      {text}
    </div>
  );
};

// A glass chip that counts up to the real number shown in the app.
const toDev = (n: number) => n.toLocaleString("en-IN").replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]);
const Counter: React.FC<{ f: number; from: number; to: number; value: number }> = ({ f, from, to, value }) => {
  if (f < from || f > to + 8) return null;
  const s = spring({ frame: f - from, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const n = Math.round(value * ramp(f, from, from + 34, easeOut));
  const o = 1 - ramp(f, to, to + 8);
  return (
    <div
      style={{
        position: "absolute",
        right: 70,
        top: SCREEN.y + SCREEN.h - 210,
        ...glass,
        backgroundColor: "rgba(14,26,51,.72)",
        padding: "22px 34px",
        transform: `scale(${0.7 + 0.3 * s})`,
        opacity: Math.min(1, s * 1.4) * o,
        fontFamily: fonts.sans,
        color: colors.onInk,
      }}
    >
      <div style={{ fontSize: 84, fontWeight: 800, color: colors.brass, lineHeight: 1 }}>{toDev(n)}</div>
      <div style={{ fontSize: 30, fontWeight: 600, marginTop: 6, color: colors.onInk2 }}>फैसला भेटिए · सर्वोच्च नजिर</div>
    </div>
  );
};

// ---------- end card ----------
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
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 38%, rgba(217,183,121,.22) 0%, rgba(217,183,121,0) 70%)" }} />
      <LogoReveal f={f} from={from} to={end + 40} y={650} width={560} />
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 960,
          textAlign: "center",
          padding: "34px 20px 40px",
          borderRadius: 40,
          backgroundColor: colors.brass,
          color: colors.ink950,
          fontFamily: fonts.sans,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.2,
          transform: `scale(${(0.6 + 0.4 * Math.min(1, a)) * pulse})`,
          opacity: Math.min(1, a * 1.5),
          boxShadow: "0 30px 80px -20px rgba(217,183,121,.65)",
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
          top: 1250,
          textAlign: "center",
          padding: "26px 20px 30px",
          borderRadius: 34,
          border: `3px solid ${colors.brass}`,
          color: colors.onInk,
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 52,
          transform: `scale(${0.6 + 0.4 * Math.min(1, b)})`,
          opacity: Math.min(1, b * 1.5),
          ...{ backgroundColor: "rgba(255,255,255,.06)" },
        }}
      >
        निःशुल्क Demo बुक गर्नुहोस्
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: fonts.sans, opacity: c, transform: `translateY(${(1 - c) * 20}px)` }}>
        <div style={{ fontSize: 56, fontWeight: 800, color: colors.onInk, letterSpacing: 1 }}>hellowokil.com</div>
        <div style={{ fontSize: 34, fontWeight: 600, color: colors.onInk3, marginTop: 18 }}>नजिर खोज · मस्यौदा · मुद्दा व्यवस्थापन</div>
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
        <div style={{ position: "absolute", left: -10, top: 120, width: 320 * strike, height: 14, borderRadius: 7, backgroundColor: colors.seal, transform: "rotate(-24deg)", transformOrigin: "0 50%", boxShadow: "0 6px 18px rgba(179,38,62,.6)" }} />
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
          border: `2px solid rgba(217,183,121,${0.4 + 0.6 * bar})`,
          boxShadow: `0 0 ${60 * bar}px rgba(217,183,121,.45)`,
          display: "flex",
          alignItems: "center",
          paddingLeft: 48,
          gap: 26,
          transform: `scale(${0.7 + 0.3 * Math.min(1, bar)})`,
          opacity: Math.min(1, bar * 1.4),
        }}
      >
        <svg width="54" height="54" viewBox="0 0 24 24">
          <circle cx="10.5" cy="10.5" r="6.5" stroke={colors.brass} strokeWidth="2.6" fill="none" />
          <path d="M15.5 15.5 L21 21" stroke={colors.brass} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <span style={{ width: 4, height: 60, borderRadius: 2, backgroundColor: colors.onInk, opacity: caret ? 1 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- the reel ----------
export const LaunchNajirReel: React.FC<LaunchNajirProps> = ({ timing, cover }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const C = timing.cues as Cues;
  if (!C.cta?.words) return <AbsoluteFill style={{ backgroundColor: colors.ink950 }} />;
  const end = Math.round(timing.speechEndSec * FPS) + END_HOLD;

  // app part: one floating screen from "जग्गा खिचोला" to the punch line
  const appFrom = C.roman.start - 4;
  const appTo = C.punch.start - 2;
  const R = (i: number) => wordAt(C, "roman", i);
  const conv = C.conv.start;
  const mic = wordAt(C, "conv", 4);
  const count = C.count.start;
  const tabs = C.tabs.start;
  const tB = wordAt(C, "tabs", 0);
  const tR = wordAt(C, "tabs", 3);
  const tOne = wordAt(C, "tabs", 5);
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

  const shots: Shot[] = [
    { f: appFrom, src: cap("najir/002-type-1") },
    { f: R(1), src: cap("najir/003-type-2") },
    { f: R(2), src: cap("najir/004-type-3") },
    { f: R(3), src: cap("najir/005-type-4") },
    { f: R(4), src: cap("najir/006-type-5") },
    { f: R(5), src: cap("najir/007-type-6") },
    { f: conv, src: cap("najir/008-type-7") },
    { f: count - 2, src: cap("najir/001-list"), fade: 8 },
    { f: tB + 4, src: cap("najir/028-bulletin"), fade: 8 },
    { f: tR + 4, src: cap("najir/027-ratna"), fade: 8 },
    { f: tOne, src: cap("najir/001-list"), fade: 8 },
    { f: open - 2, src: cap("najir/022-reader-top"), fade: 8 },
    { f: cites - 2, src: cap("najir/001-list"), fade: 8 },
    { f: cmp - 2, src: cap("najir2/010-compare-1-before"), fade: 8 },
    { f: k1 + 3, src: cap("najir2/011-compare-2-before") },
    { f: k2 + 3, src: cap("najir2/012-compare-go-before") },
    { f: kRes, src: cap("najir2/028-compare-14"), fade: 8 },
    { f: copyIn, src: cap("najir2/012-compare-go-before"), fade: 8 },
  ];
  const cams: CamKey[] = [
    { f: appFrom, cx: 720, cy: 450, vw: 1440 },
    { f: appFrom + 18, cx: 560, cy: 180, vw: 560 },
    { f: mic - 4, cx: 600, cy: 180, vw: 560 },
    { f: mic + 10, cx: 1180, cy: 170, vw: 520 },
    { f: count - 2, cx: 1180, cy: 170, vw: 520 },
    { f: count + 14, cx: 520, cy: 300, vw: 720 },
    { f: tabs - 2, cx: 520, cy: 300, vw: 720 },
    { f: tabs + 12, cx: 470, cy: 160, vw: 640 },
    { f: tB + 6, cx: 640, cy: 330, vw: 1000 },
    { f: tOne - 2, cx: 640, cy: 330, vw: 1000 },
    { f: tOne + 12, cx: 720, cy: 450, vw: 1440 },
    { f: open - 2, cx: 720, cy: 450, vw: 1440 },
    { f: open + 14, cx: 745, cy: 470, vw: 720 },
    { f: oT, cx: 745, cy: 450, vw: 680 },
    { f: cites - 2, cx: 745, cy: 450, vw: 680 },
    { f: cites + 14, cx: 1120, cy: 700, vw: 640 },
    { f: cmp - 2, cx: 1120, cy: 700, vw: 640 },
    { f: cmp + 14, cx: 560, cy: 560, vw: 760 },
    { f: kGo - 10, cx: 560, cy: 560, vw: 760 },
    { f: kGo + 2, cx: 540, cy: 720, vw: 700 },
    { f: kRes - 1, cx: 540, cy: 720, vw: 700 },
    { f: kRes + 14, cx: 870, cy: 390, vw: 800 },
    { f: copyIn, cx: 870, cy: 390, vw: 800 },
    { f: copyIn + 14, cx: 1110, cy: 400, vw: 640 },
  ];
  const marks: Mark[] = [
    { from: conv, to: count - 4, r: { x: 322, y: 136, w: 98, h: 32 } },
    { from: mic, to: count - 4, r: { x: 1262, y: 137, w: 30, h: 30 }, kind: "pulse" },
    { from: count + 12, to: tabs - 2, r: { x: 286, y: 259, w: 116, h: 24 } },
    { from: tB, to: tB + 10, r: { x: 496, y: 70, w: 48, h: 28 }, kind: "ring" },
    { from: tR, to: tR + 10, r: { x: 406, y: 70, w: 64, h: 28 }, kind: "ring" },
    { from: oQ, to: cites - 4, r: { x: 508, y: 366, w: 64, h: 26 } },
    { from: oT, to: cites - 4, r: { x: 467, y: 420, w: 558, h: 48 } },
    { from: oS, to: cites - 4, r: { x: 643, y: 366, w: 96, h: 26 } },
    { from: cites + 12, to: cmp - 4, r: { x: 888, y: 726, w: 156, h: 22 } },
    { from: wordAt(C, "cites", 4), to: cmp - 4, r: { x: 892, y: 760, w: 523, h: 92 }, kind: "ring" },
    { from: kGo - 6, to: kRes - 2, r: { x: 414, y: 839, w: 217, h: 40 }, kind: "ring" },
    { from: kRes + 12, to: copyIn - 2, r: { x: 558, y: 372, w: 132, h: 24 } },
    { from: kRes + 18, to: copyIn - 2, r: { x: 1122, y: 404, w: 96, h: 22 } },
    { from: kCopy - 6, to: appTo, r: { x: 1053, y: 422, w: 104, h: 34 }, kind: "ring" },
  ];
  const cursor: CursorKey[] = [
    { f: cmp + 6, x: 640, y: 620 },
    { f: k1 - 2, x: 318, y: 335 },
    { f: k2 - 2, x: 318, y: 820 },
    { f: kGo - 2, x: 500, y: 860 },
    { f: kRes - 2, x: 520, y: 860 },
    { f: copyIn + 2, x: 980, y: 560 },
    { f: kCopy - 2, x: 1104, y: 440 },
  ];
  const clicks = [k1, k2, kGo, kCopy];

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
    { at: appFrom, sfx: "swoosh", volume: 0.3 },
    ...[R(1), R(2), R(3), R(4), R(5)].map((at) => ({ at, sfx: "tick" as const, volume: 0.2 })),
    { at: conv, sfx: "pop", volume: 0.35 },
    { at: mic, sfx: "pop", volume: 0.22 },
    { at: count + 2, sfx: "swoosh", volume: 0.22 },
    { at: count + 30, sfx: "chime", volume: 0.2 },
    { at: tB, sfx: "click", volume: 0.3 },
    { at: tR, sfx: "click", volume: 0.3 },
    { at: open - 2, sfx: "swoosh", volume: 0.25 },
    ...[oQ, oT, oS].map((at) => ({ at, sfx: "pop" as const, volume: 0.22 })),
    { at: cites - 2, sfx: "swoosh", volume: 0.22 },
    { at: cmp - 2, sfx: "swoosh", volume: 0.2 },
    ...clicks.map((at) => ({ at, sfx: "click" as const, volume: 0.42 })),
    { at: kRes + 6, sfx: "chime", volume: 0.28 },
    { at: wordAt(C, "punch", 2), sfx: "hit", volume: 0.3 },
    { at: wordAt(C, "punch", 3), sfx: "whoosh", volume: 0.35 },
    { at: C.cta.start, sfx: "chime", volume: 0.38 },
    { at: wordAt(C, "cta", 2), sfx: "pop", volume: 0.3 },
    { at: wordAt(C, "cta", 7), sfx: "pop", volume: 0.26 },
  ];
  const music = (fr: number) =>
    interpolate(fr, [0, 15], [0, 0.07], clamp) + 0.04 * ramp(fr, C.cta.start - 4, C.cta.start + 10) - 0.11 * ramp(fr, end - 30, end);

  const hookTop = 300;
  return (
    <AbsoluteFill style={{ backgroundColor: colors.ink950, overflow: "hidden" }}>
      <Backdrop f={f} />
      {/* old way */}
      <Shelf f={f} C={C} />
      <OpenBook f={f} C={C} />
      <Pile f={f} C={C} />
      <Stamp f={f} C={C} />
      <Clock f={f} C={C} />
      <GlowRing f={f} at={C.hw.start - 6} />
      <LogoReveal f={f} from={C.hw.start - 2} to={C.roman.start - 2} y={760} width={600} />
      {/* words: big and centred for the story, smaller and left for the app */}
      <Phrase C={C} id="q" f={f} size={104} top={720} />
      {["shelf", "index", "miss", "hours"].map((id) => (
        <Phrase key={id} C={C} id={id} f={f} size={84} top={hookTop} />
      ))}
      <Phrase C={C} id="hw" f={f} size={74} top={1130} />
      {["roman", "conv", "count", "tabs", "open", "cites", "cmp", "copy"].map((id) => (
        <Phrase key={id} C={C} id={id} f={f} size={60} top={232} align="left" />
      ))}
      <Phrase C={C} id="punch" f={f} size={96} top={1000} />
      <Chapter f={f} from={appFrom} to={C.count.start - 4} text="०१ · आफ्नै शब्दमा खोज" />
      <Chapter f={f} from={C.count.start} to={C.open.start - 4} text="०२ · सबै नजिर एकै ठाउँमा" />
      <Chapter f={f} from={C.open.start} to={C.cmp.start - 4} text="०३ · नीति AI को सार" />
      <Chapter f={f} from={C.cmp.start} to={C.copy.start - 4} text="०४ · दुई नजिर तुलना" />
      <Chapter f={f} from={C.copy.start} to={appTo} text="०५ · उद्धरण एक थिचाइमा" />
      <Screen f={f} from={appFrom} to={appTo} cams={cams} shots={shots} marks={marks} cursor={cursor} clicks={clicks} />
      <Counter f={f} from={count + 8} to={tabs - 2} value={11067} />
      <Punch f={f} C={C} />
      <EndCard f={f} C={C} end={end} />
      <LogoBadge />
      {!cover && timing.audio ? <Audio src={timing.audio} /> : null}
      {!cover ? <Audio src={staticFile("reels/bir-pharmacy/audio/bed.wav")} volume={(fr) => Math.max(0, music(fr))} /> : null}
      {!cover ? <SfxTrack cues={sfx} /> : null}
    </AbsoluteFill>
  );
};
