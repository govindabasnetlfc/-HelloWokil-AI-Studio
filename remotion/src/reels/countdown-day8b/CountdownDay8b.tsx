import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { colors, easeInOut, fonts, useBrandFonts } from "../../brand";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { EndScene, LogoBridge, cueT, type T } from "../countdown-day9/CountdownDay9";
import { Chip, FPS, Kinetic, LightBg, Mark, Tap, glassDark, glassLight, pop, ramp, type Box } from "../countdown-day9/ui";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming, type TimedCaption } from "../narration-timing";
import narrationJson from "./narration.json";

// HelloWokil launch countdown, Day 8 (8 days to launch, 16 December 2026), about 51 s, 1080x1920.
// Topic: "भ्रष्टाचार नियन्त्रण शाही आयोग अधिकारक्षेत्र". Real captures of app.hellowokil.com (1440x900 at 3x,
// public/countdown/day8b/, scripts/capture-najir-flow.cjs, text rectangles in flow.json) and of the same
// judgment on nkp.gov.np/full_detail/2166. Owner feedback on the first Day 8: voice louder than music and
// pops, a slower spoken script, and a different entrance for every screen (3D rise, swing, drop, zoom-through,
// flip), glass cards that pop in one by one and big words that land with the voice (after the owner's reference).
const narration = narrationJson as unknown as NarrationSpec;

export type CountdownDay8bProps = { timing: ResolvedTiming };
export const calculateCountdownDay8bMetadata: CalculateMetadataFunction<CountdownDay8bProps> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  console.log(`[CountdownDay8b] ${t.note}`);
  const end = Math.ceil(((t.speechEndSec || 50.2) + 2.6) * FPS);
  return { fps: FPS, durationInFrames: Math.max(1560, end), props: { ...props, timing: t } };
};

const D = "countdown/day8b/";
const PAGE_W = 1440;
const PAGE_H = 900;
const WIN_W = 1000;
const WIN_H = 1060;
const WIN_TOP = 330;
const BAR = 54;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Key = { at: number; cx: number; cy: number; z: number };
type Layer = { from: number; src: string; x?: number; y?: number; w?: number; until?: number; slide?: number };
type Enter = "rise" | "swing" | "drop" | "zoom" | "flip";
type Exit = "zoomIn" | "flipOut" | "fall" | "shrink" | "swipe";

const camAt = (keys: Key[], f: number) => {
  if (f <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f < b.at) {
      const t = interpolate(f, [a.at, b.at], [0, 1], { ...clamp, easing: easeInOut });
      const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t);
      return { at: f, cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, z };
    }
  }
  return keys[keys.length - 1];
};

// Each screen arrives and leaves its own way.
const enterStyle = (kind: Enter, e: number): React.CSSProperties => {
  const r = 1 - e;
  switch (kind) {
    case "rise":
      return { transform: `translateY(${r * 520}px) rotateX(${r * 48}deg) scale(${0.82 + 0.18 * e})` };
    case "swing":
      return { transform: `translateX(${r * 820}px) rotateY(${r * -62}deg) scale(${0.88 + 0.12 * e})` };
    case "drop":
      return { transform: `translateY(${r * -640}px) rotateX(${r * -42}deg) rotateZ(${r * -4}deg)` };
    case "zoom":
      return { transform: `scale(${1 + r * 0.9})`, filter: `blur(${r * 18}px)` };
    case "flip":
      return { transform: `rotateY(${r * 96}deg) scale(${0.9 + 0.1 * e})` };
  }
};
const exitStyle = (kind: Exit, x: number): React.CSSProperties => {
  switch (kind) {
    case "zoomIn":
      return { transform: `scale(${1 + x * 1.6})`, filter: `blur(${x * 16}px)` };
    case "flipOut":
      return { transform: `rotateY(${x * -80}deg) translateX(${x * -500}px)` };
    case "fall":
      return { transform: `translateY(${x * 700}px) rotateX(${x * 30}deg)` };
    case "shrink":
      return { transform: `scale(${1 - x * 0.35})`, filter: `blur(${x * 12}px)` };
    case "swipe":
      return { transform: `translateX(${x * -1100}px) rotateZ(${x * -6}deg)` };
  }
};

// A glass browser window with a camera over a real page. Children use page CSS px.
const Screen: React.FC<{
  f: number;
  from: number;
  to: number;
  enter: Enter;
  exit: Exit;
  keys: Key[];
  layers: Layer[];
  url: string;
  hide?: Box[];
  children?: React.ReactNode;
}> = ({ f, from, to, enter, exit, keys, layers, url, hide = [], children }) => {
  const e = Math.min(1.08, pop(f, from, 14, 0.9));
  const x = ramp(f, to - 10, to + 4, easeInOut);
  if (f < from - 1 || x >= 1) return null;
  const cam = camAt(keys, f);
  const prev = camAt(keys, f - 1);
  const speed = Math.hypot((cam.cx - prev.cx) * cam.z, (cam.cy - prev.cy) * cam.z) + Math.abs(cam.z - prev.z) * 400;
  const z = cam.z * (1 + 0.01 * Math.sin((f - from) / 40));
  const viewH = WIN_H - BAR;
  const halfW = WIN_W / 2 / z;
  const halfH = viewH / 2 / z;
  const cx = halfW * 2 >= PAGE_W ? PAGE_W / 2 : Math.min(PAGE_W - halfW, Math.max(halfW, cam.cx));
  const cy = halfH * 2 >= PAGE_H ? PAGE_H / 2 : Math.min(PAGE_H - halfH, Math.max(halfH, cam.cy));
  const tx = WIN_W / 2 - cx * z;
  const ty = viewH / 2 - cy * z;
  const es = enterStyle(enter, Math.min(1, e));
  const xs = x > 0 ? exitStyle(exit, x) : {};
  const sway = `rotateX(${Math.sin((f - from) / 50) * 0.8}deg) rotateY(${Math.cos((f - from) / 65) * 1.2}deg)`;
  return (
    <div style={{ position: "absolute", top: WIN_TOP, left: (1080 - WIN_W) / 2, width: WIN_W, height: WIN_H, perspective: 1700 }}>
      <div
        style={{
          ...glassLight,
          width: WIN_W,
          height: WIN_H,
          padding: 0,
          overflow: "hidden",
          borderRadius: 30,
          opacity: Math.min(1, e * 1.6) * (1 - x * x),
          transform: `${xs.transform ?? ""} ${es.transform ?? ""} ${sway}`,
          filter: [es.filter, xs.filter].filter(Boolean).join(" ") || undefined,
          boxShadow: "0 60px 120px -40px rgba(14,26,51,0.55), 0 0 0 1px rgba(255,255,255,0.9), 0 0 70px -10px rgba(217,183,121,0.4)",
        }}
      >
        <div style={{ height: BAR, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", background: "rgba(255,255,255,0.78)", borderBottom: "1px solid rgba(14,26,51,0.08)" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
          ))}
          <div style={{ marginLeft: 18, flex: 1, height: 32, borderRadius: 10, background: "rgba(14,26,51,0.06)", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: fonts.sans, fontSize: 20, color: colors.muted }}>
            🔒 {url}
          </div>
        </div>
        <div style={{ position: "relative", width: WIN_W, height: viewH, overflow: "hidden", background: "#fff" }}>
          <div style={{ position: "absolute", left: 0, top: 0, translate: `${tx}px ${ty}px`, width: PAGE_W * z, height: PAGE_H * z, filter: speed > 6 ? `blur(${Math.min(2.4, (speed - 6) / 14)}px)` : undefined }}>
            {layers.map((l, i) => {
              const next = l.w ? undefined : layers.slice(i + 1).find((n) => !n.w);
              const o = Math.min(i === 0 ? 1 : ramp(f, l.from, l.from + 7), next ? 1 - ramp(f, next.from + 4, next.from + 8) : 1, l.until ? 1 - ramp(f, l.until, l.until + 6) : 1);
              if (o <= 0 || f < l.from - 1) return null;
              const slide = l.slide ? (1 - ramp(f, l.from, l.from + 12, easeInOut)) * l.slide : 0;
              return <Img key={i} src={staticFile(D + l.src)} style={{ position: "absolute", left: (l.x ?? 0) * z, top: ((l.y ?? 0) + slide) * z, width: (l.w ?? PAGE_W) * z, opacity: o, display: "block" }} />;
            })}
            <div style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: PAGE_H, transformOrigin: "0 0", scale: String(z) }}>
              {hide.map((b, i) => (
                <div key={i} style={{ position: "absolute", left: b[0], top: b[1], width: b[2] - b[0], height: b[3] - b[1], backdropFilter: "blur(9px)", background: "rgba(14,26,51,0.35)", borderRadius: 8 }} />
              ))}
              {children}
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 80px rgba(14,26,51,0.12)", pointerEvents: "none" }} />
        </div>
      </div>
    </div>
  );
};

const Glow: React.FC<{ b: Box; f: number; at: number; until?: number; color?: string }> = ({ b, f, at, until = 1e9, color = colors.seal }) => {
  const a = ramp(f, at, at + 8) * (1 - ramp(f, until, until + 8));
  if (a <= 0) return null;
  const pulse = 0.7 + 0.3 * Math.sin((f - at) / 5);
  return (
    <div
      style={{
        position: "absolute",
        left: b[0] - 4,
        top: b[1] - 4,
        width: b[2] - b[0] + 8,
        height: b[3] - b[1] + 8,
        borderRadius: 12,
        border: `2.5px solid ${color}`,
        boxShadow: `0 0 ${18 * pulse}px ${color}`,
        opacity: a,
      }}
    />
  );
};

// A crisp piece of a capture lifted out into a glass card. "flip" turns it in like a card, "rise" floats it up.
const Lift: React.FC<{
  f: number;
  at: number;
  out: number;
  src: string;
  box: Box;
  width: number;
  top: number;
  how?: "flip" | "rise" | "side";
  label?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ f, at, out, src, box, width, top, how = "rise", label, children }) => {
  const s = pop(f, at, 13, 0.8);
  const e = ramp(f, out - 6, out + 4);
  if (s <= 0.01 || e >= 1) return null;
  const k = width / (box[2] - box[0]);
  const h = (box[3] - box[1]) * k;
  const r = 1 - Math.min(1, s);
  const t =
    how === "flip"
      ? `rotateX(${r * 90}deg)`
      : how === "side"
        ? `translateX(${r * 700}px) rotateY(${r * -40}deg)`
        : `translateY(${r * 140}px) scale(${0.75 + 0.25 * s})`;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", perspective: 1400, opacity: Math.min(1, s * 1.5) * (1 - e) }}>
      <div style={{ ...glassLight, padding: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `${t} translateY(${-e * 40}px)`, boxShadow: "0 50px 100px -30px rgba(14,26,51,0.6), 0 0 0 5px rgba(217,183,121,0.45)" }}>
        <div style={{ width, height: h, overflow: "hidden", borderRadius: 14, position: "relative", background: "#fff" }}>
          <Img src={staticFile(D + src)} style={{ position: "absolute", left: -box[0] * k, top: -box[1] * k, width: PAGE_W * k }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: PAGE_H, transformOrigin: "0 0", scale: String(k), translate: `${-box[0] * k}px ${-box[1] * k}px` }}>{children}</div>
        </div>
        {label}
      </div>
    </div>
  );
};

// Section label under the window.
const Feature: React.FC<{ f: number; at: number; out: number; n?: string; title: string; accent?: string }> = ({ f, at, out, n, title, accent = colors.ink900 }) => {
  const s = pop(f, at, 12, 0.7);
  const e = ramp(f, out - 6, out + 2);
  if (s <= 0.01 || e >= 1) return null;
  return (
    <div style={{ position: "absolute", top: WIN_TOP + WIN_H + 34, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: Math.min(1, s * 1.5) * (1 - e), translate: `0px ${(1 - s) * 60}px` }}>
      {n ? (
        <div style={{ width: 64, height: 64, borderRadius: 32, background: colors.seal, color: "#fff", fontFamily: fonts.sans, fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px -8px rgba(179,38,62,0.7)", scale: String(0.6 + 0.4 * s) }}>{n}</div>
      ) : null}
      <Chip bg={accent} size={42}>{title}</Chip>
    </div>
  );
};

// Big words at the top that land with the voice: the current caption, word by word, the spoken word in red.
const TopWords: React.FC<{ f: number; captions: TimedCaption[]; hidden: boolean; dark?: boolean }> = ({ f, captions, hidden, dark }) => {
  const ms = (f / FPS) * 1000;
  const idx = captions.findIndex((c, i) => ms >= c.startMs - 120 && (i === captions.length - 1 || ms < captions[i + 1].startMs - 120));
  if (hidden || idx < 0) return null;
  const c = captions[idx];
  const words = c.words && c.words.length ? c.words : [{ text: c.text, startMs: c.startMs, endMs: c.endMs }];
  const base = dark ? "#fff" : colors.heading;
  const size = c.text.length > 34 ? 58 : 66;
  return (
    <div key={idx} style={{ position: "absolute", top: 120, left: 60, right: 150, height: 190, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.26, rowGap: 2, fontFamily: fonts.sans, fontWeight: 800, fontSize: size, lineHeight: 1.3 }}>
        {words.map((w, i) => {
          const at = (w.startMs / 1000) * FPS;
          const s = pop(f, at - 2, 11, 0.55);
          const now = f >= at - 1 && (i === words.length - 1 ? f < (c.endMs / 1000) * FPS + 6 : f < (words[i + 1].startMs / 1000) * FPS - 1);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: now ? colors.seal : base,
                opacity: Math.min(1, s * 1.6),
                translate: `0px ${(1 - s) * size * 0.7}px`,
                scale: String((0.8 + 0.2 * s) * (now ? 1.06 : 1)),
                filter: `blur(${(1 - Math.min(1, s)) * 8}px)`,
                textShadow: dark ? "0 6px 24px rgba(0,0,0,0.45)" : "0 6px 20px rgba(255,255,255,0.9)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// Hook on navy: chips of legal words drift like a cloud, the question lands word by word.
const Hook: React.FC<{ f: number; hook: T; nkp: T }> = ({ f, hook, nkp }) => {
  const out = ramp(f, nkp.s - 8, nkp.s + 4);
  if (out >= 1) return null;
  const chips = ["अधिकारक्षेत्र", "विशेष इजलास", "बन्दीप्रत्यक्षीकरण", "नि.नं. ?", "ठहर", "प्रकरण ?", "रिट", "२०६२", "उद्धरण", "संविधान"];
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
      {chips.map((t, i) => {
        const ang = (i / chips.length) * Math.PI * 2 + f / 90;
        const rx = 380 + 60 * random(`rx${i}`);
        const ry = 640 + 120 * random(`ry${i}`);
        const s = pop(f, 2 + i * 3, 14, 0.8);
        return (
          <div
            key={t}
            style={{
              ...glassDark,
              position: "absolute",
              left: 540 + Math.cos(ang) * rx - 110,
              top: 900 + Math.sin(ang) * ry * 0.75 - 30,
              padding: "12px 24px",
              borderRadius: 22,
              fontFamily: fonts.sans,
              fontWeight: 700,
              fontSize: 32,
              color: "rgba(255,255,255,0.85)",
              opacity: Math.min(1, s) * (0.55 + 0.45 * Math.sin(ang * 2) ** 2),
              scale: String(0.6 + 0.4 * s),
              filter: `blur(${(Math.sin(ang) + 1) * 1.6}px)`,
            }}
          >
            {t}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 640, left: 70, right: 70 }}>
        <Kinetic
          f={f}
          size={96}
          color="#fff"
          words={[
            { text: "भ्रष्टाचार", at: hook.w[0] },
            { text: "नियन्त्रण", at: hook.w[1] },
            { text: "शाही आयोगको", at: hook.w[2], pill: colors.seal },
            { text: "अधिकारक्षेत्रबारे", at: hook.w[4], pill: colors.brassInk },
          ]}
        />
      </div>
      <div style={{ position: "absolute", top: 1030, left: 70, right: 70, scale: String(1 + 0.06 * Math.sin(Math.PI * ramp(f, hook.w[6], hook.w[6] + 10))) }}>
        <Kinetic f={f} size={120} color={colors.brass} words={[{ text: "नजिर", at: hook.w[5] }, { text: "चाहियो?", at: hook.w[6] }]} />
      </div>
    </AbsoluteFill>
  );
};

// "नेकापमा यो फैसला एउटै लामो पानामा छ। ठहर भेट्न सुरुदेखि अन्त्यसम्म पढ्नुपर्छ।"
const NkpScene: React.FC<{ f: number; nkp: T; read: T; bridge: T }> = ({ f, nkp, read, bridge }) => {
  const s = pop(f, nkp.s - 2, 15, 0.9);
  const e = ramp(f, bridge.s - 10, bridge.s + 2, easeInOut);
  if (f < nkp.s - 3 || e >= 1) return null;
  const scroll = interpolate(f, [nkp.w[3], read.e], [0, 7600], { ...clamp, easing: (t) => t * t * (3 - 2 * t) * 0.6 + t * t * 0.4 });
  const sp = Math.abs(interpolate(f + 1, [nkp.w[3], read.e], [0, 7600], clamp) - interpolate(f, [nkp.w[3], read.e], [0, 7600], clamp));
  const r = 1 - Math.min(1, s);
  return (
    <AbsoluteFill style={{ opacity: 1 - e, filter: `blur(${e * 14}px)`, scale: String(1 - e * 0.1) }}>
      <div style={{ position: "absolute", top: 1440, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16, alignItems: "center", opacity: ramp(f, nkp.s, nkp.s + 8) }}>
        <Chip bg="#5f667b" size={40}>nkp.gov.np · निर्णय नं. ७६१८</Chip>
      </div>
      <div style={{ position: "absolute", top: WIN_TOP, left: (1080 - 940) / 2, width: 940, height: 1060, perspective: 1600 }}>
        <div style={{ ...glassDark, position: "absolute", inset: 0, padding: 0, overflow: "hidden", borderRadius: 30, background: "rgba(255,255,255,0.96)", transform: `translateY(${r * -700}px) rotateX(${r * -55}deg)`, opacity: Math.min(1, s * 1.5) }}>
          <div style={{ position: "absolute", left: 20, top: 20 - scroll, width: 900, filter: sp > 14 ? `blur(${Math.min(3, (sp - 14) / 10)}px)` : undefined }}>
            <Img src={staticFile(D + "nkp/nkp-column.jpg")} style={{ width: 900, display: "block" }} />
          </div>
          <div style={{ position: "absolute", right: 12, top: 20, bottom: 20, width: 12, borderRadius: 6, background: "rgba(14,26,51,0.1)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: `${(scroll / 7600) * 92}%`, height: "8%", borderRadius: 6, background: "rgba(14,26,51,0.5)" }} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 160, background: "linear-gradient(transparent, rgba(255,255,255,0.95))" }} />
        </div>
      </div>
      {/* the page keeps going: a long ruler fills while the voice says it */}
      <div style={{ position: "absolute", top: 1530, left: 140, right: 140, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.15)", overflow: "hidden", opacity: ramp(f, nkp.w[3], nkp.w[3] + 6) }}>
        <div style={{ width: `${interpolate(f, [nkp.w[3], read.e], [2, 100], clamp)}%`, height: "100%", background: "linear-gradient(90deg, #8a90a3, #d9b779)" }} />
      </div>
    </AbsoluteFill>
  );
};

// A red court-seal stamp of a real word from the ठहर.
const Stamp: React.FC<{ f: number; at: number; text: string; color?: string; rot?: number; size?: number }> = ({ f, at, text, color = colors.seal, rot = -8, size = 92 }) => {
  const s = ramp(f, at, at + 6, (t) => t * t);
  if (s <= 0) return null;
  const shake = f < at + 12 && f > at + 5 ? Math.sin(f * 3) * 4 * (1 - ramp(f, at + 5, at + 12)) : 0;
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: fonts.sans,
        fontWeight: 800,
        fontSize: size,
        color,
        padding: `0 ${size * 0.3}px`,
        border: `${size * 0.07}px solid ${color}`,
        borderRadius: size * 0.18,
        background: "rgba(255,255,255,0.75)",
        transform: `rotate(${rot}deg) scale(${2.6 - 1.6 * s}) translate(${shake}px, ${shake / 2}px)`,
        opacity: s,
        boxShadow: `0 0 0 ${size * 0.04}px rgba(255,255,255,0.8), 0 20px 50px -20px ${color}`,
        lineHeight: 1.25,
      }}
    >
      {text}
    </div>
  );
};

export const CountdownDay8b: React.FC<CountdownDay8bProps> = ({ timing }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const c = Object.fromEntries(Object.entries(timing.cues).map(([k, v]) => [k, cueT(v)])) as Record<string, T>;
  const { hook, nkp, read, bridge, type, count, pick, open, sar, verdict, where, p50, jump, laws, dhara, cite, copy, launch, cta } = c;

  // search box typing: one strip per typed word
  const typedK = f < type.w[2] ? 0 : Math.min(5, 1 + Math.floor(((f - type.w[2]) / Math.max(1, type.e - 6 - type.w[2])) * 5));
  const searchTap = type.e + 2;
  const resultsAt = searchTap + 8;
  const cardTap = open.w[0];
  const openTap = open.w[7] + 4;
  const rowTap = jump.w[1];
  const citeTap = cite.w[1] - 2;
  const optTap = copy.w[1];

  const v = 0.55; // SFX sit well under the voice (owner: the voice was too quiet against pops and music)
  const sfx: SfxCue[] = [
    { at: 0, sfx: "hit", volume: 0.34 * v },
    ...[2, 5, 8, 11, 14, 17, 20, 23, 26, 29].map((k) => ({ at: k, sfx: "tick" as const, volume: 0.08 * v })),
    { at: hook.w[2], sfx: "pop", volume: 0.24 * v },
    { at: hook.w[4], sfx: "pop", volume: 0.24 * v },
    { at: nkp.s - 4, sfx: "whoosh", volume: 0.36 * v },
    { at: nkp.w[3], sfx: "swoosh", volume: 0.22 * v },
    { at: bridge.s - 6, sfx: "whoosh", volume: 0.4 * v },
    { at: bridge.s + 8, sfx: "chime", volume: 0.3 * v },
    { at: type.s - 2, sfx: "swoosh", volume: 0.3 * v },
    ...[0, 1, 2, 3, 4].map((k) => ({ at: Math.round(type.w[2] + ((type.e - 6 - type.w[2]) * k) / 5), sfx: "tick" as const, volume: 0.18 * v })),
    { at: searchTap, sfx: "click", volume: 0.34 * v },
    { at: count.w[2], sfx: "pop", volume: 0.26 * v },
    { at: pick.s, sfx: "swoosh", volume: 0.24 * v },
    { at: pick.w[1], sfx: "pop", volume: 0.24 * v },
    { at: cardTap, sfx: "click", volume: 0.32 * v },
    { at: openTap, sfx: "click", volume: 0.34 * v },
    { at: sar.s - 6, sfx: "whoosh", volume: 0.36 * v },
    { at: verdict.w[2], sfx: "hit", volume: 0.3 * v },
    { at: verdict.w[5], sfx: "pop", volume: 0.24 * v },
    { at: where.s - 4, sfx: "whoosh", volume: 0.34 * v },
    { at: p50.w[3], sfx: "pop", volume: 0.24 * v },
    { at: rowTap, sfx: "click", volume: 0.34 * v },
    { at: rowTap + 6, sfx: "swoosh", volume: 0.24 * v },
    { at: laws.s - 4, sfx: "whoosh", volume: 0.34 * v },
    ...[0, 1, 2].map((i) => ({ at: laws.w[7] + i * 5, sfx: "pop" as const, volume: 0.18 * v })),
    { at: cite.s - 4, sfx: "whoosh", volume: 0.34 * v },
    { at: citeTap, sfx: "click", volume: 0.32 * v },
    { at: optTap, sfx: "click", volume: 0.32 * v },
    { at: copy.w[4], sfx: "chime", volume: 0.3 * v },
    { at: launch.s - 3, sfx: "whoosh", volume: 0.34 * v },
    { at: launch.w[4], sfx: "hit", volume: 0.34 * v },
    { at: cta.s - 4, sfx: "whoosh", volume: 0.34 * v },
    { at: cta.s + 26, sfx: "chime", volume: 0.28 * v },
  ];

  const hideName: Box[] = [[12, 818, 262, 884]];
  const hideAvatar: Box[] = [[14, 832, 66, 880]];
  const light = f >= bridge.s + 8;

  return (
    <AbsoluteFill style={{ background: colors.ink950, fontFamily: fonts.sans }}>
      {timing.audio ? <Audio src={timing.audio} /> : null}
      <Audio src={staticFile(D + "bed.wav")} volume={0.28} />
      <SfxTrack cues={sfx} />

      <Hook f={f} hook={hook} nkp={nkp} />
      <NkpScene f={f} nkp={nkp} read={read} bridge={bridge} />
      {light && f < cta.s + 10 ? (
        <AbsoluteFill style={{ clipPath: f < bridge.s + 44 ? `circle(${ramp(f, bridge.s + 8, bridge.s + 40, easeInOut) * 120}% at 50% 46%)` : undefined }}>
          <LightBg f={f} />
        </AbsoluteFill>
      ) : null}
      {f >= bridge.s - 10 && f < type.s + 20 ? <LogoBridge f={f} bridge={bridge} type={type} /> : null}

      {/* 1. Search -> ७४१ results -> scroll to नि.नं. ७६१८ -> preview -> पूरा फैसला  (rises in, zooms through) */}
      <Screen
        f={f}
        from={type.s - 2}
        to={sar.s - 2}
        enter="rise"
        exit="zoomIn"
        url="app.hellowokil.com/najir"
        hide={hideName}
        keys={[
          { at: type.s - 2, cx: 548, cy: 154, z: 2.0 },
          { at: type.e - 8, cx: 552, cy: 154, z: 2.0 },
          { at: searchTap - 3, cx: 1190, cy: 158, z: 2.0 },
          { at: count.w[0], cx: 600, cy: 320, z: 1.3 },
          { at: count.w[3], cx: 470, cy: 300, z: 1.7 },
          { at: pick.s + 6, cx: 560, cy: 560, z: 1.35 },
          { at: pick.w[2], cx: 570, cy: 650, z: 1.75 },
          { at: cardTap + 2, cx: 600, cy: 640, z: 1.6 },
          { at: open.w[3], cx: 1150, cy: 450, z: 1.55 },
          { at: openTap, cx: 1060, cy: 560, z: 1.9 },
          { at: sar.s, cx: 970, cy: 596, z: 2.6 },
        ]}
        layers={[
          { from: type.s - 2, src: "q-0.png" },
          { from: type.s - 2, src: `qt-${Math.max(1, typedK)}.png`, x: 280, y: 115, w: 1160, until: typedK === 0 ? type.s - 8 : resultsAt + 6 },
          { from: resultsAt, src: "r-top.png" },
          { from: pick.s + 2, src: "r-card.png", slide: 160 },
          { from: cardTap + 4, src: "r-preview.png" },
        ]}
      >
        <Tap x={1367} y={153} f={f} at={searchTap} size={26} />
        <Mark b={[287, 227, 384, 249]} f={f} at={count.w[2]} />
        {f >= pick.s ? (
          <>
            <Glow b={[290, 562, 848, 800]} f={f} at={pick.w[1]} until={open.w[3]} />
            <Mark b={[318, 624, 392, 642]} f={f} at={pick.w[1] + 2} />
            <Mark b={[349, 577, 606, 595]} f={f} at={open.w[2]} ring={false} />
            <Tap x={470} y={586} f={f} at={cardTap} size={24} />
          </>
        ) : null}
        {f >= cardTap + 4 ? (
          <>
            <Mark b={[933, 434, 962, 452]} f={f} at={open.w[5]} />
            <Glow b={[889, 572, 1048, 618]} f={f} at={open.w[7] - 4} color="#0f6e56" />
            <Tap x={968} y={595} f={f} at={openTap} size={24} />
          </>
        ) : null}
      </Screen>
      <Feature f={f} at={type.s + 4} out={count.s} title="नजिर खोज" />
      <Feature f={f} at={count.s} out={pick.s} title="७४१ फैसला भेटिए" accent={colors.brassInk} />
      <Feature f={f} at={pick.s} out={sar.s - 4} title="विशेष इजलास · नि.नं. ७६१८" accent={colors.ink900} />
      <Lift f={f} at={count.w[3]} out={pick.s} src="r-top.png" box={[280, 220, 600, 256]} width={720} top={1160} how="flip" />
      <Lift f={f} at={open.w[2] + 2} out={open.w[7]} src="r-card.png" box={[300, 566, 845, 745]} width={880} top={1120} how="side" />

      {/* 2. नीति AI को सार: the ठहर, straight away  (swings in from the right, flips out) */}
      <Screen
        f={f}
        from={sar.s - 6}
        to={where.s}
        enter="swing"
        exit="flipOut"
        url="app.hellowokil.com/najir/… · नि.नं. ७६१८"
        hide={hideAvatar}
        keys={[
          { at: sar.s - 6, cx: 720, cy: 450, z: 0.7 },
          { at: sar.w[1], cx: 720, cy: 450, z: 0.72 },
          { at: sar.w[3], cx: 745, cy: 560, z: 1.65 },
          { at: verdict.w[2], cx: 750, cy: 578, z: 1.8 },
          { at: where.s, cx: 760, cy: 578, z: 1.9 },
        ]}
        layers={[{ from: sar.s - 6, src: "j-top.png" }]}
      >
        <Mark b={[467, 438, 558, 457]} f={f} at={sar.w[1]} ring={false} />
        <Glow b={[467, 527, 1025, 633]} f={f} at={sar.w[3]} />
        <Mark b={[614, 568, 849, 590]} f={f} at={verdict.w[0]} ring={false} />
        <Mark b={[856, 568, 934, 590]} f={f} at={verdict.w[4]} ring={false} />
        <Mark b={[877, 600, 960, 618]} f={f} at={verdict.w[5] + 4} />
      </Screen>
      <Feature f={f} at={sar.s} out={verdict.w[2] - 2} n="१" title="नीति AI को सार · ठहर" />
      <Lift f={f} at={verdict.w[0] - 2} out={where.s} src="j-top.png" box={[470, 532, 1022, 628]} width={940} top={1120} how="flip">
        <Mark b={[614, 568, 849, 590]} f={f} at={verdict.w[0] + 2} ring={false} />
        <Mark b={[856, 568, 934, 590]} f={f} at={verdict.w[4]} ring={false} />
      </Lift>
      {f >= verdict.w[2] && f < where.s + 4 ? (
        <div style={{ position: "absolute", top: 1335, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 50, opacity: 1 - ramp(f, where.s - 6, where.s + 2) }}>
          <Stamp f={f} at={verdict.w[2]} text="खारेज" size={84} />
          <div>
            <Stamp f={f} at={verdict.w[5]} text="थुनाबाट मुक्त" color="#0f6e56" rot={5} size={58} />
          </div>
        </div>
      ) : null}

      {/* 3. फैसलाको क्रम -> प्रकरण ५०, one click  (drops in from the top, falls away) */}
      <Screen
        f={f}
        from={where.s - 4}
        to={laws.s - 2}
        enter="drop"
        exit="fall"
        url="app.hellowokil.com/najir/… · नि.नं. ७६१८"
        hide={hideAvatar}
        keys={[
          { at: where.s - 4, cx: 600, cy: 450, z: 0.9 },
          { at: where.w[2], cx: 250, cy: 470, z: 1.5 },
          { at: p50.w[1], cx: 245, cy: 610, z: 1.9 },
          { at: rowTap + 2, cx: 250, cy: 660, z: 2.0 },
          { at: rowTap + 16, cx: 700, cy: 300, z: 1.55 },
          { at: laws.s, cx: 720, cy: 300, z: 1.65 },
        ]}
        layers={[
          { from: where.s - 4, src: "j-top.png" },
          { from: rowTap + 6, src: "j-jump.png" },
        ]}
      >
        {f < rowTap + 8 ? (
          <>
            <Mark b={[125, 193, 204, 212]} f={f} at={where.w[1]} ring={false} />
            <Mark b={[109, 584, 179, 603]} f={f} at={p50.w[1]} ring={false} />
            {[618, 648, 679, 709].map((y, i) => (
              <Mark key={y} b={[321, y, 377, y + 18]} f={f} at={p50.w[2] + i * 3} ring={i === 2} color={i === 2 ? "rgba(255,205,64,0.75)" : undefined} />
            ))}
            <Tap x={220} y={688} f={f} at={rowTap} size={22} />
          </>
        ) : (
          <>
            <Glow b={[112, 672, 382, 704]} f={f} at={rowTap + 8} />
            <Glow b={[400, 218, 1020, 364]} f={f} at={rowTap + 12} color={colors.brassInk} />
            <Mark b={[408, 263, 428, 281]} f={f} at={rowTap + 14} />
            <Mark b={[448, 332, 794, 357]} f={f} at={jump.w[3]} ring={false} />
          </>
        )}
      </Screen>
      <Feature f={f} at={where.s} out={laws.s - 4} n="२" title="फैसलाको क्रम · प्रकरण ५०" />
      <Lift f={f} at={p50.w[2]} out={rowTap + 2} src="j-top.png" box={[92, 575, 385, 765]} width={560} top={1090} how="side">
        <Mark b={[321, 679, 377, 697]} f={f} at={p50.w[3]} />
      </Lift>

      {/* 4. कानून र नजिर: 16 laws, which धारा, how many times  (zooms through, swipes away) */}
      <Screen
        f={f}
        from={laws.s - 4}
        to={cite.s - 2}
        enter="zoom"
        exit="swipe"
        url="app.hellowokil.com/najir/… · कानून र नजिर"
        hide={hideAvatar}
        keys={[
          { at: laws.s - 4, cx: 720, cy: 450, z: 0.7 },
          { at: laws.w[1], cx: 1000, cy: 400, z: 1.0 },
          { at: laws.w[5], cx: 1265, cy: 330, z: 1.85 },
          { at: dhara.s, cx: 1265, cy: 420, z: 1.75 },
          { at: dhara.w[2], cx: 1290, cy: 470, z: 1.75 },
          { at: cite.s, cx: 1290, cy: 470, z: 1.8 },
        ]}
        layers={[{ from: laws.s - 4, src: "j-laws.png" }]}
      >
        <Mark b={[1115, 184, 1234, 202]} f={f} at={laws.w[5]} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Glow key={i} b={[1115, 215 + 86 * i, 1426, 293 + 86 * i]} f={f} at={laws.w[7] + i * 3} until={dhara.s + 4} color={colors.brassInk} />
        ))}
        <Mark b={[1129, 257, 1289, 281]} f={f} at={dhara.w[1]} ring={false} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Mark key={i} b={[1362, 224 + 86 * i, 1410, 248 + 86 * i]} f={f} at={dhara.w[3] + i * 2} ring={i === 0} />
        ))}
      </Screen>
      <Feature f={f} at={laws.s} out={cite.s - 4} n="३" title="कानून र नजिर · १६ कानून" />
      {[0, 1, 2].map((i) => (
        <Lift key={i} f={f} at={laws.w[7] + 2 + i * 6} out={dhara.w[1]} src="j-laws.png" box={[1115, 215 + 86 * i, 1426, 293 + 86 * i]} width={540} top={1080 + i * 125} how="side" />
      ))}

      {/* 5. उद्धरण, प्रकरण नम्बरसहित  (flips in, shrinks away) */}
      <Screen
        f={f}
        from={cite.s - 4}
        to={launch.s}
        enter="flip"
        exit="shrink"
        url="app.hellowokil.com/najir/… · उद्धरण"
        hide={hideAvatar}
        keys={[
          { at: cite.s - 4, cx: 720, cy: 420, z: 0.75 },
          { at: citeTap - 4, cx: 870, cy: 200, z: 1.8 },
          { at: optTap - 6, cx: 960, cy: 250, z: 2.0 },
          { at: copy.w[3], cx: 960, cy: 320, z: 2.3 },
          { at: launch.s, cx: 960, cy: 330, z: 2.5 },
        ]}
        layers={[
          { from: cite.s - 4, src: "j-jump.png" },
          { from: citeTap + 4, src: "c-menu.png" },
          { from: optTap + 3, src: "c-copied.png" },
        ]}
      >
        <Tap x={861} y={89} f={f} at={citeTap} size={22} />
        {f >= citeTap + 4 ? (
          <>
            <Mark b={[827, 325, 888, 343]} f={f} at={copy.w[2]} ring={false} />
            <Tap x={957} y={356} f={f} at={optTap} size={22} />
            <Glow b={[820, 318, 1100, 372]} f={f} at={copy.w[3]} color="#0f6e56" />
            <Mark b={[1000, 347, 1087, 365]} f={f} at={copy.w[3] + 2} />
          </>
        ) : null}
      </Screen>
      <Feature f={f} at={cite.s} out={launch.s - 2} n="४" title="उद्धरण · प्रकरणसहित" />
      <Lift
        f={f}
        at={copy.w[4]}
        out={launch.s}
        src="c-copied.png"
        box={[822, 343, 1094, 369]}
        width={920}
        top={1150}
        how="flip"
        label={<Chip bg="#0f6e56" size={34}>✓ कपी भयो</Chip>}
      />

      {f >= launch.s - 4 && f < cta.s + 8 ? <CountScene f={f} launch={launch} cta={cta} /> : null}
      {f >= cta.s - 4 ? <EndScene f={f} cta={cta} /> : null}

      <TopWords f={f} captions={timing.captions} dark={!light || f < bridge.s + 30} hidden={f < nkp.s - 2 || (f >= bridge.s - 4 && f < type.s) || f >= launch.s - 2} />
      <LogoBadge />
    </AbsoluteFill>
  );
};

// "हेलोवकिल लन्च हुन अब आठ दिन बाँकी।"
const CountScene: React.FC<{ f: number; launch: T; cta: T }> = ({ f, launch, cta }) => {
  const o = Math.min(ramp(f, launch.s - 4, launch.s + 6), 1 - ramp(f, cta.s - 4, cta.s + 6));
  const n = pop(f, launch.w[4] - 1, 9, 0.9);
  const ring = ramp(f, launch.w[4], launch.w[4] + 24);
  return (
    <AbsoluteFill style={{ opacity: o, justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "absolute", top: 330, left: 60, right: 60 }}>
        <Kinetic
          f={f}
          size={78}
          words={[
            { text: "HelloWokil", at: launch.w[0], color: colors.ink900 },
            { text: "लन्च", at: launch.w[1], pill: colors.seal },
            { text: "हुन", at: launch.w[2] },
          ]}
        />
      </div>
      <div style={{ position: "absolute", top: 520, width: 640, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `6px solid rgba(179,38,62,${0.7 * (1 - ring)})`, scale: String(0.6 + ring * 0.7) }} />
        <div style={{ ...glassLight, position: "absolute", inset: 70, borderRadius: "50%", opacity: Math.min(1, n * 1.4) }} />
        <div style={{ fontFamily: fonts.sans, fontSize: 400, fontWeight: 800, color: colors.seal, lineHeight: 1, scale: String(0.3 + 0.7 * n), opacity: Math.min(1, n * 1.5), translate: "0px 30px", textShadow: "0 20px 50px rgba(179,38,62,0.35)" }}>८</div>
      </div>
      <div style={{ position: "absolute", top: 1190, left: 60, right: 60 }}>
        <Kinetic f={f} size={96} words={[{ text: "दिन", at: launch.w[5] }, { text: "बाँकी", at: launch.w[6] }]} />
      </div>
      <div style={{ position: "absolute", top: 1370, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: ramp(f, launch.w[6] + 4, launch.w[6] + 12), scale: String(0.8 + 0.2 * pop(f, launch.w[6] + 4)) }}>
        <Chip bg={colors.brassInk} size={46}>१६ डिसेम्बर</Chip>
      </div>
    </AbsoluteFill>
  );
};
