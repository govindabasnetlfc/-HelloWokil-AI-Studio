import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { colors, easeInOut, fonts, useBrandFonts } from "../../brand";
import { KaraokeCaptions } from "../../components/KaraokeCaptions";
import { LogoBadge } from "../../components/LogoBadge";
import { SfxTrack, type SfxCue } from "../../components/SfxTrack";
import { DarkHook, EndScene, LogoBridge, cueT, type T } from "../countdown-day9/CountdownDay9";
import { Chip, FPS, Kinetic, LightBg, Mark, Tap, glassLight, pop, ramp, type Box } from "../countdown-day9/ui";
import { loadNarrationTiming, type NarrationSpec, type ResolvedTiming } from "../narration-timing";
import narrationJson from "./narration.json";

// HelloWokil launch countdown, Day 8 (8 days to launch, 16 December 2026). About 35 s, 1080x1920.
// Same search as Day 9 (अंशबण्डा -> नि.नं. ८२९), now selling what HelloWokil adds over the same
// judgment on nkp.gov.np: नीति AI सार, फैसलाको क्रम with one-click प्रकरण, judgments that cited it,
// मिल्दा नजिर and प्रकरणसहित उद्धरण. Real, sharp captures only (1440x900 at 3x, public/countdown/day8/,
// scripts/capture-najir-desktop.cjs; positions from scripts/measure-najir-desktop.cjs). A camera
// glides over each page ("flow motion", after the owner's reference recording).
const narration = narrationJson as unknown as NarrationSpec;

export type CountdownDay8Props = { timing: ResolvedTiming };
export const calculateCountdownDay8Metadata: CalculateMetadataFunction<CountdownDay8Props> = async ({ props }) => {
  const t = await loadNarrationTiming(narration, FPS, staticFile);
  console.log(`[CountdownDay8] ${t.note}`);
  const end = Math.ceil(((t.speechEndSec || 34.6) + 0.5) * FPS);
  return { fps: FPS, durationInFrames: Math.max(1035, end), props: { ...props, timing: t } };
};

const D = "countdown/day8/";
const PAGE_W = 1440;
const PAGE_H = 900;
const WIN_W = 980;
const WIN_H = 1150;
const BAR = 56;

type Key = { at: number; cx: number; cy: number; z: number };
type Layer = { from: number; src: string; x?: number; y?: number; w?: number; until?: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const camAt = (keys: Key[], f: number) => {
  if (f <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f < b.at) {
      const t = interpolate(f, [a.at, b.at], [0, 1], { ...clamp, easing: easeInOut });
      // zoom in log space so pushes feel even
      const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t);
      return { at: f, cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, z };
    }
  }
  return keys[keys.length - 1];
};

// A glass browser window with a camera over a real page. Children use page CSS px.
const Screen: React.FC<{
  f: number;
  from: number;
  to: number;
  keys: Key[];
  layers: Layer[];
  url: string;
  hide?: Box[]; // areas to blur (account name / avatar)
  children?: React.ReactNode;
}> = ({ f, from, to, keys, layers, url, hide = [], children }) => {
  const enter = pop(f, from, 15, 0.9);
  const exit = ramp(f, to - 8, to + 4, easeInOut);
  if (f < from - 1 || exit >= 1) return null;
  const cam = camAt(keys, f);
  const prev = camAt(keys, f - 1);
  const speed = Math.hypot((cam.cx - prev.cx) * cam.z, (cam.cy - prev.cy) * cam.z) + Math.abs(cam.z - prev.z) * 400;
  const drift = 1 + 0.012 * Math.sin((f - from) / 40);
  const z = cam.z * drift;
  const viewH = WIN_H - BAR;
  // keep the view inside the page (no empty bands at the edges)
  const halfW = WIN_W / 2 / z;
  const halfH = viewH / 2 / z;
  const cx = halfW * 2 >= PAGE_W ? PAGE_W / 2 : Math.min(PAGE_W - halfW, Math.max(halfW, cam.cx));
  const cy = halfH * 2 >= PAGE_H ? PAGE_H / 2 : Math.min(PAGE_H - halfH, Math.max(halfH, cam.cy));
  const tx = WIN_W / 2 - cx * z;
  const ty = viewH / 2 - cy * z;
  return (
    <div style={{ position: "absolute", top: 250, left: (1080 - WIN_W) / 2, width: WIN_W, height: WIN_H, perspective: 1800 }}>
      <div
        style={{
          ...glassLight,
          width: WIN_W,
          height: WIN_H,
          padding: 0,
          overflow: "hidden",
          borderRadius: 30,
          opacity: Math.min(1, enter * 1.4) * (1 - exit),
          transform: `rotateX(${(1 - enter) * 16 + Math.sin((f - from) / 50) * 0.8}deg) rotateY(${Math.cos((f - from) / 65) * 1.2}deg)`,
          translate: `0px ${(1 - enter) * 180 - exit * 50}px`,
          scale: String((0.9 + 0.1 * enter) * (1 - exit * 0.05)),
          filter: `blur(${(1 - Math.min(1, enter)) * 8 + exit * 10}px)`,
          boxShadow: "0 60px 120px -40px rgba(14,26,51,0.55), 0 0 0 1px rgba(255,255,255,0.9), 0 0 60px -10px rgba(217,183,121,0.35)",
        }}
      >
        {/* browser bar */}
        <div style={{ height: BAR, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", background: "rgba(255,255,255,0.75)", borderBottom: "1px solid rgba(14,26,51,0.08)" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
          ))}
          <div style={{ marginLeft: 18, flex: 1, height: 32, borderRadius: 10, background: "rgba(14,26,51,0.06)", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: fonts.sans, fontSize: 20, color: colors.muted }}>
            🔒 {url}
          </div>
        </div>
        <div style={{ position: "relative", width: WIN_W, height: viewH, overflow: "hidden", background: "#fff" }}>
          <div style={{ position: "absolute", left: 0, top: 0, translate: `${tx}px ${ty}px`, width: PAGE_W * z, height: PAGE_H * z, filter: speed > 6 ? `blur(${Math.min(2.2, (speed - 6) / 14)}px)` : undefined }}>
            {layers.map((l, i) => {
              const next = l.w ? undefined : layers.slice(i + 1).find((n) => !n.w);
              const o = Math.min(i === 0 ? 1 : ramp(f, l.from, l.from + 7), next ? 1 - ramp(f, next.from + 4, next.from + 8) : 1, l.until ? 1 - ramp(f, l.until, l.until + 6) : 1);
              if (o <= 0 || f < l.from - 1) return null;
              const w = (l.w ?? PAGE_W) * z;
              return <Img key={i} src={staticFile(D + l.src)} style={{ position: "absolute", left: (l.x ?? 0) * z, top: (l.y ?? 0) * z, width: w, opacity: o, display: "block" }} />;
            })}
            <div style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: PAGE_H, transformOrigin: "0 0", scale: String(z) }}>
              {hide.map((b, i) => (
                <div key={i} style={{ position: "absolute", left: b[0], top: b[1], width: b[2] - b[0], height: b[3] - b[1], backdropFilter: "blur(9px)", background: "rgba(14,26,51,0.25)", borderRadius: 8 }} />
              ))}
              {children}
            </div>
          </div>
          {/* soft vignette to keep focus in the middle */}
          <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 80px rgba(14,26,51,0.12)", pointerEvents: "none" }} />
        </div>
      </div>
    </div>
  );
};

// Glow ring around a block (page px), for cards and panels.
const Glow: React.FC<{ b: Box; f: number; at: number; until?: number }> = ({ b, f, at, until = 1e9 }) => {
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
        border: `2.5px solid ${colors.seal}`,
        boxShadow: `0 0 ${18 * pulse}px rgba(179,38,62,${0.55 * a})`,
        opacity: a,
      }}
    />
  );
};

// A crisp element lifted out of the page into a glass card.
const Lift: React.FC<{ f: number; at: number; out: number; src: string; box: Box; width: number; top: number; label?: React.ReactNode }> = ({ f, at, out, src, box, width, top, label }) => {
  const s = pop(f, at, 13, 0.8);
  const e = ramp(f, out - 6, out + 4);
  if (s <= 0.01 || e >= 1) return null;
  const k = width / (box[2] - box[0]);
  const h = (box[3] - box[1]) * k;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.5) * (1 - e), translate: `0px ${(1 - s) * 120 - e * 40}px`, scale: String(0.7 + 0.3 * s) }}>
      <div style={{ ...glassLight, padding: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, boxShadow: "0 50px 100px -30px rgba(14,26,51,0.6), 0 0 0 5px rgba(217,183,121,0.45)" }}>
        <div style={{ width, height: h, overflow: "hidden", borderRadius: 14, position: "relative", background: "#fff" }}>
          <Img src={staticFile(D + src)} style={{ position: "absolute", left: -box[0] * k, top: -box[1] * k, width: PAGE_W * k }} />
        </div>
        {label}
      </div>
    </div>
  );
};

// Feature label above the window: "१ · नीति AI को सार" style, kinetic.
const Feature: React.FC<{ f: number; at: number; out: number; n?: string; title: string; accent?: string }> = ({ f, at, out, n, title, accent = colors.ink900 }) => {
  const s = pop(f, at, 12, 0.7);
  const e = ramp(f, out - 6, out + 2);
  if (s <= 0.01 || e >= 1) return null;
  return (
    <div style={{ position: "absolute", top: 140, left: 60, display: "flex", alignItems: "center", gap: 16, opacity: Math.min(1, s * 1.5) * (1 - e), translate: `${(1 - s) * -60}px 0px` }}>
      {n ? (
        <div style={{ width: 60, height: 60, borderRadius: 30, background: colors.seal, color: "#fff", fontFamily: fonts.sans, fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px -8px rgba(179,38,62,0.7)" }}>{n}</div>
      ) : null}
      <Chip bg={accent} size={40}>{title}</Chip>
    </div>
  );
};

export const CountdownDay8: React.FC<CountdownDay8Props> = ({ timing }) => {
  useBrandFonts();
  const f = useCurrentFrame();
  const c = Object.fromEntries(Object.entries(timing.cues).map(([k, v]) => [k, cueT(v)])) as Record<string, T>;
  const { hook, how, bridge, type, count, top, nkp, sar, outline, jump, cited, related, cite, launch, cta } = c;

  const typedK = f < type.w[1] ? 0 : Math.min(4, 1 + Math.floor(((f - type.w[1]) / Math.max(1, type.e - type.w[1])) * 4));
  const searchTap = type.e + 2;
  const resultsAt = searchTap + 8;
  const jumpTap = jump.w[1] + 2;
  const lawsTap = cited.s - 2;
  const relatedTap = related.s - 2;
  const citeTap = cite.w[0];

  const sfx: SfxCue[] = [
    { at: 0, sfx: "hit", volume: 0.42 },
    ...[4, 10, 16, 22, 28, 34, 40].map((k) => ({ at: k, sfx: "tick" as const, volume: 0.1 })),
    { at: how.w[1] - 2, sfx: "pop", volume: 0.24 },
    { at: bridge.s - 4, sfx: "whoosh", volume: 0.42 },
    { at: bridge.s + 6, sfx: "swoosh", volume: 0.3 },
    { at: bridge.s + 14, sfx: "chime", volume: 0.3 },
    ...[0, 1, 2, 3].map((k) => ({ at: Math.round(type.w[1] + ((type.e - type.w[1]) * k) / 4), sfx: "tick" as const, volume: 0.2 })),
    { at: searchTap, sfx: "click", volume: 0.34 },
    { at: resultsAt, sfx: "swoosh", volume: 0.22 },
    { at: count.w[3], sfx: "pop", volume: 0.24 },
    { at: top.w[4], sfx: "pop", volume: 0.3 },
    { at: nkp.s - 4, sfx: "whoosh", volume: 0.34 },
    { at: sar.s - 4, sfx: "whoosh", volume: 0.34 },
    { at: sar.w[4], sfx: "pop", volume: 0.24 },
    { at: outline.s - 2, sfx: "swoosh", volume: 0.26 },
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ at: outline.w[2] + i * 3, sfx: "tick" as const, volume: 0.16 })),
    { at: jumpTap, sfx: "click", volume: 0.34 },
    { at: jumpTap + 6, sfx: "swoosh", volume: 0.24 },
    { at: lawsTap, sfx: "click", volume: 0.32 },
    { at: cited.w[2], sfx: "pop", volume: 0.24 },
    { at: relatedTap, sfx: "click", volume: 0.32 },
    ...[0, 1, 2].map((i) => ({ at: related.w[1] + i * 5, sfx: "pop" as const, volume: 0.2 })),
    { at: citeTap, sfx: "click", volume: 0.34 },
    { at: cite.w[2], sfx: "chime", volume: 0.3 },
    { at: launch.s - 3, sfx: "whoosh", volume: 0.34 },
    { at: launch.w[4], sfx: "hit", volume: 0.4 },
    { at: launch.w[4] + 2, sfx: "pop", volume: 0.3 },
    { at: cta.s - 4, sfx: "whoosh", volume: 0.34 },
    { at: cta.s + 8, sfx: "swoosh", volume: 0.3 },
    { at: cta.s + 26, sfx: "chime", volume: 0.3 },
    { at: cta.w[1], sfx: "pop", volume: 0.24 },
    { at: cta.w[4], sfx: "pop", volume: 0.24 },
  ];

  const hideSidebar: Box[] = [[0, 528, 182, 600]];
  const hideAvatar: Box[] = [[0, 545, 54, 600]];

  return (
    <AbsoluteFill style={{ background: colors.ink950, fontFamily: fonts.sans }}>
      {timing.audio ? <Audio src={timing.audio} /> : null}
      <Audio src={staticFile(D + "bed.wav")} volume={0.55} />
      <SfxTrack cues={sfx} />

      {f < bridge.s + 40 ? <DarkHook f={f} hook={hook} how={how} bridge={bridge} type={type} /> : null}
      {f >= bridge.s + 8 && f < cta.s + 10 ? (
        <AbsoluteFill style={{ clipPath: f < bridge.s + 44 ? `circle(${ramp(f, bridge.s + 8, bridge.s + 40, easeInOut) * 120}% at 50% 46%)` : undefined }}>
          <LightBg f={f} />
        </AbsoluteFill>
      ) : null}
      {f >= bridge.s - 10 && f < type.s + 20 ? <LogoBridge f={f} bridge={bridge} type={type} /> : null}

      {/* 1. Search -> results -> नि.नं. ८२९ */}
      <Screen
        f={f}
        from={type.s - 2}
        to={nkp.s}
        url="app.hellowokil.com/najir"
        hide={hideSidebar}
        keys={[
          { at: type.s - 2, cx: 505, cy: 158, z: 2.3 },
          { at: type.e - 6, cx: 520, cy: 156, z: 2.2 },
          { at: searchTap, cx: 1210, cy: 155, z: 2.2 },
          { at: count.w[1], cx: 520, cy: 250, z: 1.5 },
          { at: top.s + 4, cx: 470, cy: 330, z: 2.2 },
          { at: top.w[4] + 6, cx: 470, cy: 322, z: 2.8 },
          { at: nkp.s, cx: 520, cy: 340, z: 2.5 },
        ]}
        layers={[
          { from: type.s - 2, src: "d-typed.png" },
          { from: type.s - 2, src: `dt-${typedK}.png`, x: 300, y: 115, w: 1140, until: resultsAt + 6 },
          { from: resultsAt, src: "d-results.png" },
        ]}
      >
        <Tap x={1367} y={153} f={f} at={searchTap} size={26} />
        <Mark b={[288, 227, 391, 250]} f={f} at={count.w[3]} />
        <Mark b={[309, 338, 336, 368]} f={f} at={top.w[1]} ring={false} />
        <Mark b={[475, 305, 531, 323]} f={f} at={top.w[4]} />
        <Glow b={[192, 290, 600, 560]} f={f} at={top.s + 2} until={nkp.s - 8} />
      </Screen>
      <Feature f={f} at={type.s} out={count.s} title="नजिर खोज" />
      <Feature f={f} at={count.s} out={nkp.s} title="१४०७ फैसला · नि.नं. ८२९" accent={colors.brassInk} />
      <Lift f={f} at={top.w[4] + 4} out={nkp.s - 2} src="d-results.png" box={[343, 300, 590, 328]} width={900} top={1150} />

      {/* 2. NKP: the same judgment, one long page */}
      <NkpScene f={f} nkp={nkp} sar={sar} />

      {/* 3. HelloWokil judgment: सार -> क्रम -> jump -> cited by -> related -> उद्धरण */}
      <Screen
        f={f}
        from={sar.s - 4}
        to={launch.s}
        url="app.hellowokil.com/najir/… · नि.नं. ८२९"
        hide={hideAvatar}
        keys={[
          { at: sar.s - 4, cx: 720, cy: 450, z: 0.7 },
          { at: sar.w[1], cx: 720, cy: 440, z: 0.8 },
          { at: sar.w[3], cx: 745, cy: 470, z: 1.75 },
          { at: outline.s - 2, cx: 745, cy: 470, z: 1.8 },
          { at: outline.w[1], cx: 235, cy: 500, z: 1.65 },
          { at: jump.s, cx: 235, cy: 560, z: 1.65 },
          { at: jumpTap + 4, cx: 260, cy: 620, z: 1.7 },
          { at: jumpTap + 18, cx: 640, cy: 330, z: 1.45 },
          { at: cited.s - 6, cx: 700, cy: 360, z: 1.3 },
          { at: lawsTap + 6, cx: 1265, cy: 420, z: 1.9 },
          { at: related.s - 6, cx: 1265, cy: 520, z: 1.8 },
          { at: relatedTap + 8, cx: 1265, cy: 420, z: 1.75 },
          { at: cite.s - 6, cx: 1265, cy: 500, z: 1.7 },
          { at: citeTap + 2, cx: 900, cy: 240, z: 2.1 },
          { at: launch.s, cx: 900, cy: 260, z: 2.3 },
        ]}
        layers={[
          { from: sar.s - 4, src: "d-judgment.png" },
          { from: jumpTap + 6, src: "d-jump.png" },
          { from: lawsTap + 4, src: "d-tab-laws.png" },
          { from: relatedTap + 4, src: "d-tab-related.png" },
          { from: citeTap + 4, src: "d-cite-menu.png" },
          { from: cite.w[2] + 2, src: "d-cite-copied.png" },
        ]}
      >
        {f < outline.s + 6 ? (
          <>
            <Glow b={[466, 418, 1026, 527]} f={f} at={sar.w[3]} until={outline.s} />
            <Mark b={[513, 430, 975, 456]} f={f} at={sar.w[4]} ring={false} />
            <Mark b={[513, 456, 973, 484]} f={f} at={sar.w[4] + 6} ring={false} />
            <Mark b={[515, 494, 570, 510]} f={f} at={sar.w[5]} />
          </>
        ) : null}
        {f >= outline.s - 4 && f < jumpTap + 8 ? (
          <>
            <Mark b={[125, 193, 204, 212]} f={f} at={outline.w[0]} ring={false} />
            {[331, 423, 501, 548, 631, 689, 777].map((y, i) => (
              <Mark key={y} b={[i === 1 ? 300 : 321, y, 377, y + 18]} f={f} at={outline.w[2] + i * 3} ring={i === 5} />
            ))}
          </>
        ) : null}
        <Tap x={205} y={698} f={f} at={jumpTap} size={22} />
        {f >= jumpTap + 6 && f < lawsTap ? (
          <>
            <Glow b={[112, 676, 380, 720]} f={f} at={jumpTap + 8} />
            <Mark b={[516, 262, 537, 282]} f={f} at={jump.w[2]} />
          </>
        ) : null}
        <Tap x={1201} y={147} f={f} at={lawsTap} size={22} />
        {f >= lawsTap + 4 && f < relatedTap ? (
          <>
            <Mark b={[1115, 329, 1246, 347]} f={f} at={cited.w[0]} />
            <Glow b={[1115, 389, 1426, 598]} f={f} at={cited.w[2]} />
            <Glow b={[1115, 606, 1426, 772]} f={f} at={cited.w[2] + 4} />
            <Mark b={[1126, 400, 1263, 418]} f={f} at={cited.w[2] + 2} ring={false} />
            <Mark b={[1126, 617, 1263, 635]} f={f} at={cited.w[2] + 6} ring={false} />
          </>
        ) : null}
        <Tap x={1279} y={147} f={f} at={relatedTap} size={22} />
        {f >= relatedTap + 4 && f < citeTap ? (
          <>
            <Mark b={[1115, 184, 1252, 202]} f={f} at={related.w[0]} />
            {[[1115, 214, 1426, 387], [1115, 395, 1426, 591], [1115, 599, 1426, 773]].map((b, i) => (
              <Glow key={i} b={b as Box} f={f} at={related.w[1] + i * 5} />
            ))}
          </>
        ) : null}
        <Tap x={862} y={89} f={f} at={citeTap} size={22} />
        {f >= citeTap + 4 ? (
          <>
            <Glow b={[820, 320, 1100, 400]} f={f} at={cite.w[2]} />
            <Mark b={[830, 333, 891, 351]} f={f} at={cite.w[1]} />
          </>
        ) : null}
      </Screen>
      <Feature f={f} at={sar.s} out={outline.s} n="१" title="नीति AI को सार · ठहर" />
      <Feature f={f} at={outline.s} out={cited.s - 4} n="२" title="फैसलाको क्रम · प्रकरण" />
      <Feature f={f} at={cited.s - 4} out={related.s - 4} n="३" title="पछि उद्धृत गर्ने फैसला" />
      <Feature f={f} at={related.s - 4} out={cite.s - 2} n="४" title="मिल्दा नजिर" />
      <Feature f={f} at={cite.s - 2} out={launch.s} n="५" title="उद्धरण · प्रकरणसहित" />
      <Lift
        f={f}
        at={cite.w[2] + 6}
        out={launch.s}
        src="d-cite-copied.png"
        box={[826, 354, 1104, 398]}
        width={900}
        top={1130}
        label={<Chip bg="#0f6e56" size={32}>✓ कपी भयो</Chip>}
      />

      {f >= launch.s - 4 && f < cta.s + 8 ? <CountScene f={f} launch={launch} cta={cta} /> : null}
      {f >= cta.s - 4 ? <EndScene f={f} cta={cta} /> : null}

      <KaraokeCaptions captions={timing.captions} bottom={250} hidden={f < bridge.s || f >= launch.s - 2} />
      <LogoBadge />
    </AbsoluteFill>
  );
};

// "नेकापमा यही फैसला, एउटै लामो पाना।" — the official page scrolls and scrolls.
const NkpScene: React.FC<{ f: number; nkp: T; sar: T }> = ({ f, nkp, sar }) => {
  const s = pop(f, nkp.s - 2, 15, 0.9);
  const e = ramp(f, sar.s - 8, sar.s + 2, easeInOut);
  if (f < nkp.s - 3 || e >= 1) return null;
  const scroll = interpolate(f, [nkp.s + 6, sar.s - 4], [0, 4300], { ...clamp, easing: easeInOut });
  const len = interpolate(f, [nkp.w[3], nkp.w[4] + 10], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: Math.min(1, s * 1.4) * (1 - e), filter: `blur(${e * 12}px)`, scale: String(1 - e * 0.08) }}>
      <div style={{ position: "absolute", top: 140, left: 60, display: "flex", gap: 16, alignItems: "center" }}>
        <Chip bg="#5f667b" size={40}>ने.का.प. · nkp.gov.np</Chip>
        <span style={{ fontFamily: fonts.sans, fontWeight: 700, fontSize: 30, color: colors.muted }}>आधिकारिक स्रोत</span>
      </div>
      <div style={{ position: "absolute", top: 250, left: (1080 - WIN_W) / 2, width: WIN_W, height: 900, ...glassLight, padding: 0, overflow: "hidden", borderRadius: 30, translate: `0px ${(1 - s) * 160}px` }}>
        <div style={{ position: "absolute", left: 40, top: 20 - scroll * (900 / 900), width: 900 }}>
          <Img src={staticFile("countdown/day9/nkp/nkp-column.jpg")} style={{ width: 900, display: "block", filter: "saturate(0.6)" }} />
        </div>
        <div style={{ position: "absolute", right: 14, top: 20, bottom: 20, width: 10, borderRadius: 5, background: "rgba(14,26,51,0.08)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: `${(scroll / 4300) * 90}%`, height: "10%", borderRadius: 5, background: "rgba(14,26,51,0.45)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1180, left: 60, right: 60 }}>
        <Kinetic
          f={f}
          size={70}
          color={colors.text}
          words={[
            { text: "एउटै", at: nkp.w[3] },
            { text: "लामो", at: nkp.w[4], pill: "#5f667b" },
            { text: "पाना", at: nkp.w[5] },
          ]}
        />
        <div style={{ margin: "26px auto 0", width: 600, height: 14, borderRadius: 7, background: "rgba(14,26,51,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${len * 100}%`, height: "100%", background: "#5f667b" }} />
        </div>
      </div>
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
