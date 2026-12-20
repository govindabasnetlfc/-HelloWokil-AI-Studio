import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  interpolateColors,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import timelineJson from "./timeline.json";

/*
 * "STRESS LEVEL: 100%" snooker reel, v2. 1080x1920, 60 fps, about 40 s.
 * 8 real pots in the same grey t-shirt (each verified frame by frame). The meter drops on the
 * frame the ball goes below the pocket lip. Four reds on other tables, then the brick-hall break
 * red -> brown -> red -> brown. Ball slow motion is motion-interpolated from 60 fps footage.
 * Everything is driven by timeline.json (written by scripts/snooker/prep.py).
 * Sound is muxed afterwards (scripts/snooker/mix.py), so the composition itself is silent.
 */

type Seg = {
  id: string;
  clip: string;
  src: string;
  from: number;
  frames: number;
  role: "face" | "pot" | "reaction";
  out?: string | null;
  cue?: number;
  coll?: number;
  pot?: number;
  drop?: number | null;
  pocket?: [number, number];
  slowFrom?: number;
  slowTo?: number;
  potIndex?: number;
};
type Timeline = {
  fps: number;
  segments: Seg[];
  videoEnd: number;
  satStart: number;
  linesIn: number;
  titleFrame: number;
  totalFrames: number;
};
const TL = timelineJson as unknown as Timeline;

export const SNOOKER_FPS = 60;
export const SNOOKER_FRAMES = TL.totalFrames;
export const TITLE_FRAME = TL.titleFrame;

const SEGS = TL.segments;
const seg = (id: string) => SEGS.find((s) => s.id === id)!;
const F = (t: number) => Math.round(t * SNOOKER_FPS);
const POT_SEGS = SEGS.filter((s) => s.role === "pot");
const POTS = POT_SEGS.map((s) => ({ frame: F(s.pot!), coll: F(s.coll!), cue: F(s.cue!) }));
const STEP = 100 / POTS.length; // 12.5 % per pot (8 pots)
const BOOM = POTS[0].cue;
const FINAL_POT = POTS[POTS.length - 1].frame;
const SAT_START = TL.satStart;
const SAT_END = SAT_START + 54;
const REACTION = seg("reaction");
const LINES_IN = TL.linesIn;
const HUD_OUT = TITLE_FRAME - 20;
const FINAL_FACE = SEGS.find((s) => s.id === "pot8_face")!;

// ---------------------------------------------------------------- fonts
const FONT = "Barlow Condensed";
const fontHandle = delayRender("snooker fonts");
Promise.all(
  [300, 500, 600, 700].map((w) => {
    const f = new FontFace(FONT, `url(${staticFile(`snooker/fonts/BarlowCondensed-${w}.woff2`)}) format('woff2')`, {
      weight: String(w),
    });
    return f.load().then((ff) => document.fonts.add(ff));
  }),
)
  .then(() => continueRender(fontHandle))
  .catch(() => continueRender(fontHandle));

// ---------------------------------------------------------------- stress level over time
const COLORS = ["#7a0a12", "#c8141e", "#ff3b1f", "#ff6a13", "#ff9a0a", "#ffc400", "#d9e021", "#9be22d", "#3ddc6a", "#18c98b", "#7dffd8"];
const withAlpha = (c: string, a: number) => {
  const m = c.match(/[\d.]+/g) || ["255", "255", "255"];
  return `rgba(${m[0]}, ${m[1]}, ${m[2]}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
};
const levelColor = (level: number) => interpolateColors(100 - level, COLORS.map((_, i) => i * 10), COLORS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function stressAt(frame: number) {
  if (frame < 18) return 0;
  if (frame < 108) return interpolate(frame, [18, 108], [0, 100], { easing: Easing.bezier(0.5, 0, 0.3, 1) });
  let level = 100;
  for (let i = 0; i < POTS.length; i++) {
    const p = POTS[i].frame;
    if (frame >= p) {
      level = interpolate(frame, [p, p + 14], [100 - STEP * i, 100 - STEP * (i + 1)], { ...clamp, easing: Easing.out(Easing.cubic) });
    }
  }
  return level;
}
const fmtPct = (v: number) => (Math.abs(v - Math.round(v)) < 0.01 ? String(Math.round(v)) : v.toFixed(1));

// heartbeat schedule (same as mix.py) for visual pulses
const HEARTBEATS: number[] = (() => {
  const out: number[] = [];
  let t = 0.2;
  let period = 0.9;
  while (t < BOOM / SNOOKER_FPS - 0.5) {
    out.push(F(t));
    t += period;
    period = Math.max(0.7, period * 0.95);
  }
  return out;
})();
const beatPulse = (frame: number, beats: number[]) => {
  let v = 0;
  for (const b of beats) {
    const d = frame - b;
    if (d >= 0 && d < 30) v = Math.max(v, Math.exp(-d / 6) + (d >= 12 ? 0.6 * Math.exp(-(d - 12) / 6) : 0));
  }
  return v;
};

// ---------------------------------------------------------------- camera: zooms + transitions
type Cam = { scale: number; ox: number; oy: number; whipX: number; whipY: number; blur: number; bright: number };
const ease = Easing.bezier(0.45, 0, 0.2, 1);

function camera(s: Seg, f: number, prevOut: string | null | undefined): Cam {
  const abs = s.from + f;
  const len = s.frames;
  const cam: Cam = { scale: 1, ox: 0.5, oy: 0.45, whipX: 0, whipY: 0, blur: 0, bright: 1 };
  if (s.role === "face") {
    cam.scale = interpolate(f, [0, len], [1.0, 1.1], { ...clamp, easing: ease });
    cam.oy = 0.42;
    if (s.id === "intro_face") cam.bright = interpolate(f, [0, 16], [0, 1], clamp);
    if (s.id === "intro_eyes") cam.scale = interpolate(f, [0, len], [1.03, 1.1], clamp);
    if (s.id === "intro_hand") cam.scale = interpolate(f, [0, len], [1.08, 1.0], clamp);
  } else if (s.role === "reaction") {
    cam.scale = interpolate(f, [0, len], [1.0, 1.08], { ...clamp, easing: ease });
    cam.oy = 0.35;
  } else {
    const p = F(s.pot!);
    const c = F(s.coll!);
    const [px, py] = s.pocket ?? [0.5, 0.7];
    cam.ox = px;
    cam.oy = py;
    const slow = s.slowFrom !== undefined;
    const zin = slow ? 1.34 : 1.2;
    const settle = interpolate(f, [0, 22], [1.05, 1.0], { ...clamp, easing: Easing.out(Easing.cubic) });
    // push toward the pocket as the object ball travels (deeper during slow motion)
    const pushStart = slow ? Math.min(c, s.slowFrom! - 10) : c;
    const push = interpolate(abs, [pushStart, p + 4], [1, zin], { ...clamp, easing: ease });
    // release: zoom back out after the ball drops
    const release = interpolate(abs, [p + 10, p + 46], [1, 1.07 / zin], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    cam.scale = settle * push * release;
  }
  // ---- outgoing transitions (end of this shot)
  const outT = (n: number) => interpolate(f, [len - n, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  switch (s.out) {
    case "whipH": {
      const w = outT(7);
      cam.whipX = -w;
      cam.blur = w * 70;
      break;
    }
    case "whipV": {
      const w = outT(7);
      cam.whipY = -w;
      cam.blur = w * 70;
      break;
    }
    case "pocketBlack": {
      const w = outT(13);
      cam.scale *= 1 + w * 2.4;
      cam.bright = Math.min(cam.bright, 1 - interpolate(f, [len - 9, len], [0, 1], clamp));
      break;
    }
    case "zoomThrough": {
      const w = outT(10);
      cam.scale *= 1 + w * 0.7;
      cam.blur = w * 24;
      cam.ox = 0.5;
      break;
    }
    case "dipBlack":
      cam.bright = Math.min(cam.bright, interpolate(f, [len - 10, len], [1, 0], clamp));
      break;
    default:
      break;
  }
  // ---- incoming transitions (start of this shot)
  const inT = (n: number) => interpolate(f, [0, n], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  switch (prevOut) {
    case "whipH": {
      const w = inT(8);
      cam.whipX = w;
      cam.blur = Math.max(cam.blur, w * 70);
      break;
    }
    case "whipV": {
      const w = inT(8);
      cam.whipY = w;
      cam.blur = Math.max(cam.blur, w * 70);
      break;
    }
    case "pocketBlack":
      cam.bright = Math.min(cam.bright, interpolate(f, [0, 12], [0, 1], clamp));
      cam.scale *= interpolate(f, [0, 30], [1.14, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      break;
    case "zoomThrough": {
      const w = inT(10);
      cam.scale *= 1 - w * 0.2;
      cam.blur = Math.max(cam.blur, w * 24);
      break;
    }
    case "dipBlack":
      cam.bright = Math.min(cam.bright, interpolate(f, [0, 12], [0, 1], clamp));
      break;
    default:
      break;
  }
  return cam;
}

const Shot: React.FC<{ s: Seg; prevOut?: string | null; frozenAt?: number }> = ({ s, prevOut, frozenAt }) => {
  const live = useCurrentFrame();
  const f = frozenAt ?? live;
  const m = camera(s, f, prevOut);
  const filterId = `mb-${s.id}`;
  const dirX = Math.abs(m.whipX) > 0 ? m.blur : m.whipY !== 0 ? 0 : m.blur;
  const dirY = Math.abs(m.whipY) > 0 ? m.blur : 0;
  const useFilter = m.blur > 0.5;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      {useFilter ? (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={`${m.whipX || m.whipY ? dirX : m.blur} ${m.whipX || m.whipY ? dirY : m.blur}`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          // whips: short travel + scale so the frame edge never shows; the speed comes from the blur
          transform: `translate(${m.whipX * 130}px, ${m.whipY * 220}px) scale(${1 + Math.max(Math.abs(m.whipX), Math.abs(m.whipY)) * 0.3})`,
          transformOrigin: "50% 50%",
          filter: `${useFilter ? `url(#${filterId}) ` : ""}brightness(${m.bright})`,
        }}
      >
        <AbsoluteFill style={{ transform: `scale(${m.scale})`, transformOrigin: `${m.ox * 100}% ${m.oy * 100}%` }}>
          <OffthreadVideo src={staticFile(s.src)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// cue wipe: a dark, slightly glossy diagonal bar (like a cue shaft) sweeps over the cut
const CueWipes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {SEGS.filter((s) => s.out === "cueWipe").map((s) => {
        const cut = s.from + s.frames;
        const d = frame - cut;
        if (d < -9 || d > 9) return null;
        const x = interpolate(d, [-9, 9], [-1500, 1500], { easing: Easing.inOut(Easing.cubic) });
        return (
          <AbsoluteFill key={s.id} style={{ pointerEvents: "none" }}>
            <div
              style={{
                position: "absolute",
                left: 540 - 700 + x,
                top: -400,
                width: 1400,
                height: 2720,
                transform: "rotate(18deg)",
                background:
                  "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(10,8,6,0.95) 18%, #1c140c 40%, #6b4a2a 49%, #1c140c 58%, rgba(10,8,6,0.95) 82%, rgba(0,0,0,0) 100%)",
                filter: "blur(6px)",
              }}
            />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- HUD: stress / satisfaction meter
const Meter: React.FC = () => {
  const frame = useCurrentFrame();
  const level = stressAt(frame);
  const intro = frame < BOOM;
  const show =
    interpolate(frame, [8, 26], [0, 1], clamp) * interpolate(frame, [HUD_OUT, HUD_OUT + 14], [1, 0], clamp);
  const satT = interpolate(frame, [SAT_START, SAT_END], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const isSat = frame >= SAT_START - 8;
  const swapT = interpolate(frame, [SAT_START - 10, SAT_START + 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const EMERALD = "#19d68f";
  const color = isSat
    ? interpolateColors(satT, [0, 1], ["#7dffd8", EMERALD])
    : frame < 120
      ? interpolateColors(level, [0, 60, 100], ["#5a0a10", "#b3121c", "#d0141e"])
      : levelColor(level);
  const shown = isSat ? satT * 100 : level;

  let pulse = 0;
  let lastPot = -1;
  POTS.forEach((p, i) => {
    const d = frame - p.frame;
    if (d >= 0 && d < 40) {
      pulse = Math.max(pulse, Math.exp(-d / 7));
      lastPot = i;
    }
  });
  const boomKick = frame >= BOOM ? Math.exp(-(frame - BOOM) / 5) : 0;
  const hb = intro ? beatPulse(frame, HEARTBEATS) : 0;
  const complete = frame >= FINAL_POT ? Math.exp(-(frame - FINAL_POT) / 10) : 0;
  const scale = 1 + pulse * 0.06 + hb * 0.02 + boomKick * 0.04 + complete * 0.05;

  const W = 840;
  const segs = POTS.length;
  const gap = 8;
  const segW = (W - 64 - gap * (segs - 1)) / segs;
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: 232, width: W, opacity: show, transform: `scale(${scale})` }}>
      <div
        style={{
          position: "relative",
          padding: "22px 32px 26px",
          borderRadius: 30,
          background: "linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))",
          border: "1.5px solid rgba(255,255,255,0.22)",
          backdropFilter: "blur(22px) saturate(140%)",
          WebkitBackdropFilter: "blur(22px) saturate(140%)",
          boxShadow: `0 18px 60px rgba(0,0,0,0.35), 0 0 ${30 + pulse * 70 + complete * 90}px ${withAlpha(color, 0.25 + pulse * 0.5)}`,
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: 74 }}>
          <div style={{ position: "relative", height: 44, overflow: "hidden", flex: 1 }}>
            <div
              style={{
                position: "absolute",
                top: -swapT * 44,
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: 36,
                letterSpacing: 7,
                color: "rgba(255,255,255,0.92)",
                lineHeight: "44px",
              }}
            >
              <div>STRESS LEVEL</div>
              <div style={{ color: EMERALD }}>SATISFACTION LEVEL</div>
            </div>
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 80,
              lineHeight: "74px",
              color: "#fff",
              textShadow: `0 0 ${18 + pulse * 30}px ${color}`,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fmtPct(Math.round(shown * 2) / 2)}
            <span style={{ fontSize: 46, fontWeight: 500, marginLeft: 2 }}>%</span>
          </div>
        </div>
        <div style={{ display: "flex", gap, marginTop: 14, position: "relative" }}>
          {new Array(segs).fill(0).map((_, i) => {
            const segLo = (i / segs) * 100;
            const fill = Math.max(0, Math.min(1, (shown - segLo) / (100 / segs)));
            const breaking = lastPot >= 0 && !isSat && i === segs - 1 - lastPot ? frame - POTS[lastPot].frame : -1;
            const flash = breaking >= 0 ? Math.exp(-breaking / 5) : 0;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  width: segW,
                  height: 24,
                  borderRadius: 7,
                  background: "rgba(255,255,255,0.10)",
                  overflow: "hidden",
                  boxShadow: flash > 0.02 ? `0 0 ${24 * flash}px rgba(255,255,255,${0.9 * flash})` : undefined,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${fill * 100}%`,
                    background: `linear-gradient(90deg, ${color}, ${interpolateColors(0.35, [0, 1], [color, "#ffffff"])})`,
                    boxShadow: `0 0 16px ${color}`,
                  }}
                />
                {flash > 0.02 ? <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${flash})` }} /> : null}
              </div>
            );
          })}
          {isSat ? (
            <div
              style={{
                position: "absolute",
                top: -6,
                bottom: -6,
                width: 120,
                left: interpolate(frame, [SAT_START, SAT_END + 16], [-160, W], clamp),
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)",
                mixBlendMode: "screen",
                transform: "skewX(-20deg)",
              }}
            />
          ) : null}
        </div>
      </div>
      {POTS.map((p, i) => {
        const d = frame - p.frame;
        if (d < 0 || d > 54 || frame >= SAT_START) return null;
        const y = interpolate(d, [0, 54], [150, 100], { easing: Easing.out(Easing.cubic) });
        const o = interpolate(d, [0, 5, 36, 54], [0, 1, 1, 0]);
        const s = interpolate(d, [0, 8], [1.5, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              right: 40,
              top: y,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 60,
              color: levelColor(100 - STEP * (i + 1)),
              opacity: o,
              transform: `scale(${s})`,
              transformOrigin: "100% 50%",
              textShadow: "0 4px 24px rgba(0,0,0,0.5)",
            }}
          >
            −{fmtPct(STEP)}%
          </div>
        );
      })}
      {POTS.map((p, i) => {
        const d = frame - p.frame;
        if (d < 0 || d > 26) return null;
        const segIdx = segs - 1 - i;
        const cx = 32 + segIdx * (segW + gap) + segW / 2;
        const cy = 22 + 74 + 14 + 12;
        return new Array(10).fill(0).map((_, j) => {
          const a = random(`a${i}${j}`) * Math.PI * 2;
          const v = 6 + random(`v${i}${j}`) * 10;
          return (
            <div
              key={`${i}-${j}`}
              style={{
                position: "absolute",
                left: cx + Math.cos(a) * v * d,
                top: cy + Math.sin(a) * v * d * 0.6 + 0.25 * d * d,
                width: 7,
                height: 7,
                borderRadius: 2,
                background: levelColor(100 - STEP * i),
                opacity: 1 - d / 26,
                boxShadow: `0 0 10px ${levelColor(100 - STEP * i)}`,
              }}
            />
          );
        });
      })}
      {frame >= FINAL_POT && frame < FINAL_POT + 40 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 200,
            height: 200,
            marginLeft: -100,
            marginTop: -100,
            borderRadius: "50%",
            border: "4px solid #7dffd8",
            transform: `scale(${interpolate(frame - FINAL_POT, [0, 40], [0.5, 6], { easing: Easing.out(Easing.cubic) })})`,
            opacity: interpolate(frame - FINAL_POT, [0, 40], [0.9, 0]),
          }}
        />
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- intro kinetic type
const IntroType: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame > BOOM + 4) return null;
  const level = stressAt(frame);
  const out = interpolate(frame, [BOOM - 30, BOOM - 14], [1, 0], clamp);
  const hb = beatPulse(frame, HEARTBEATS);
  const word = (text: string, start: number, size: number, spacing: number, weight: number) => (
    <div style={{ display: "flex", justifyContent: "center" }}>
      {text.split("").map((ch, i) => {
        const p = interpolate(frame - start - i * 2, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily: FONT,
              fontWeight: weight,
              fontSize: size,
              letterSpacing: spacing,
              color: "#fff",
              opacity: p,
              transform: `translateY(${(1 - p) * 26}px) scale(${1 + (1 - p) * 0.5})`,
              filter: `blur(${(1 - p) * 10}px)`,
              whiteSpace: "pre",
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
  const red = interpolateColors(level, [0, 60, 100], ["#5a0a10", "#b3121c", "#ff2a2a"]);
  const glitch = frame >= 108 && frame < 122 ? (random(`g${frame}`) - 0.5) * 14 : 0;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 1250, width: "100%", transform: `scale(${1 + hb * 0.03})` }}>
        {word("STRESS LEVEL", 10, 76, 14, 600)}
        <div
          style={{
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 250,
            lineHeight: "250px",
            marginTop: 6,
            color: "#fff",
            fontVariantNumeric: "tabular-nums",
            opacity: interpolate(frame, [16, 26], [0, 1], clamp),
            textShadow: `${glitch}px 0 0 rgba(255,40,40,0.85), ${-glitch}px 0 0 rgba(40,220,255,0.6), 0 0 ${40 + hb * 50}px ${red}`,
          }}
        >
          {Math.round(level)}
          <span style={{ fontSize: 140 }}>%</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ending type
const EightBall: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "inline-block", verticalAlign: "middle" }}>
    <defs>
      <radialGradient id="eb" cx="38%" cy="32%" r="70%">
        <stop offset="0%" stopColor="#5a5a5a" />
        <stop offset="35%" stopColor="#1a1a1a" />
        <stop offset="100%" stopColor="#000" />
      </radialGradient>
      <radialGradient id="ebh" cx="35%" cy="28%" r="22%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#eb)" />
    <circle cx="50" cy="46" r="20" fill="#f4f1e8" />
    <text x="50" y="55" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="26" fill="#111">
      8
    </text>
    <circle cx="50" cy="50" r="48" fill="url(#ebh)" />
  </svg>
);

const EndType: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < LINES_IN) return null;
  const line = (text: string, start: number, color: string, size: number, glow?: string) => {
    const p = interpolate(frame - start, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (
      <div style={{ overflow: "hidden", height: size * 1.05 }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: size,
            lineHeight: `${size * 1.05}px`,
            letterSpacing: 4,
            color,
            transform: `translateY(${(1 - p) * size}px)`,
            textShadow: glow ? `0 0 34px ${glow}` : "0 6px 30px rgba(0,0,0,0.5)",
            textAlign: "center",
          }}
        >
          {text}
        </div>
      </div>
    );
  };
  const linesOut = interpolate(frame, [TITLE_FRAME - 14, TITLE_FRAME - 2], [1, 0], clamp);
  const titleP = interpolate(frame, [TITLE_FRAME, TITLE_FRAME + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const loopOut = interpolate(frame, [SNOOKER_FRAMES - 16, SNOOKER_FRAMES - 2], [1, 0], clamp);
  const ballSpin = interpolate(frame, [TITLE_FRAME + 6, TITLE_FRAME + 30], [-200, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 1160, width: "100%", opacity: linesOut }}>
        {line("STRESS 0%", LINES_IN, "rgba(255,255,255,0.95)", 104)}
        {line("SATISFACTION 100%", LINES_IN + 10, "#19d68f", 104, "rgba(25,214,143,0.75)")}
      </div>
      {frame >= TITLE_FRAME ? (
        <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center", opacity: titleP * loopOut }}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 300,
              fontSize: 40,
              letterSpacing: 16,
              color: "rgba(255,255,255,0.8)",
              transform: `translateY(${(1 - titleP) * 20}px)`,
            }}
          >
            STRESS 0% · SATISFACTION 100%
          </div>
          <div
            style={{
              marginTop: 26,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 112,
              lineHeight: "112px",
              letterSpacing: 5,
              color: "#fff",
              textShadow: "0 0 40px rgba(25,214,143,0.45)",
              transform: `translateY(${(1 - titleP) * 40}px)`,
              clipPath: `inset(0 ${(1 - titleP) * 100}% 0 0)`,
            }}
          >
            MY KIND OF
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 150,
              lineHeight: "160px",
              letterSpacing: 6,
              color: "#19d68f",
              textShadow: "0 0 50px rgba(25,214,143,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 22,
              transform: `translateY(${(1 - titleP) * 50}px)`,
            }}
          >
            <span style={{ clipPath: `inset(0 ${(1 - titleP) * 100}% 0 0)` }}>THERAPY.</span>
            <span style={{ transform: `rotate(${ballSpin}deg) translateX(${ballSpin * 0.6}px)` }}>
              <EightBall size={118} />
            </span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- grade / mood / effects
const Mood: React.FC = () => {
  const frame = useCurrentFrame();
  const calm = frame >= SAT_START ? 1 : 1 - stressAt(Math.max(frame, 108)) / 100;
  return (
    <>
      <AbsoluteFill style={{ background: `rgba(40,110,190,${interpolate(calm, [0, 1], [0.22, 0])})`, mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: `rgba(255,165,80,${interpolate(calm, [0, 1], [0, 0.2])})`, mixBlendMode: "soft-light" }} />
    </>
  );
};

const Vignette: React.FC = () => {
  const frame = useCurrentFrame();
  const inSlow = POT_SEGS.some((s) => s.slowFrom !== undefined && frame >= s.slowFrom - 6 && frame <= s.slowTo! + 10);
  const strong = frame < BOOM || (frame >= FINAL_FACE.from && frame < FINAL_FACE.from + FINAL_FACE.frames + 30) || inSlow;
  const v = strong ? 0.62 : 0.4;
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,${v}) 100%)` }}
    />
  );
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  const boom = interpolate(frame - BOOM, [0, 2, 10], [0, 0.45, 0], clamp);
  const bloom = interpolate(frame - REACTION.from, [-4, 0, 12], [0, 0.42, 0], clamp);
  const finalPot = interpolate(frame - FINAL_POT, [0, 3, 22], [0, 0.3, 0], clamp);
  let flash = 0;
  for (const s of SEGS) {
    if (s.out === "flash") flash = Math.max(flash, interpolate(frame - (s.from + s.frames), [-3, 0, 7], [0, 0.8, 0], clamp));
  }
  return (
    <>
      <AbsoluteFill style={{ background: "#fff", opacity: boom + flash, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#ffe3b8", opacity: bloom + finalPot, mixBlendMode: "screen" }} />
    </>
  );
};

const Shade: React.FC = () => {
  const frame = useCurrentFrame();
  const endDark =
    interpolate(frame, [LINES_IN - 10, LINES_IN + 20], [0, 0.35], clamp) +
    interpolate(frame, [TITLE_FRAME - 12, TITLE_FRAME + 10], [0, 0.25], clamp);
  return (
    <>
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }}
      />
      <AbsoluteFill style={{ background: "#000", opacity: endDark }} />
    </>
  );
};

// ---------------------------------------------------------------- main
export const SnookerStress: React.FC = () => {
  const frame = useCurrentFrame();
  const calm = frame >= SAT_START ? 1 : 1 - stressAt(Math.max(frame, 108)) / 100;
  const intro = frame < BOOM;
  const saturate = intro ? 0.42 : 0.74 + 0.38 * calm;
  const shake = frame >= BOOM && frame < BOOM + 16 ? Math.exp(-(frame - BOOM) / 4) : 0;
  const sx = (random(`sx${frame}`) - 0.5) * 18 * shake;
  const sy = (random(`sy${frame}`) - 0.5) * 18 * shake;
  const titleBlur = interpolate(frame, [TITLE_FRAME - 16, TITLE_FRAME + 10], [0, 9], clamp);
  const loopIn = interpolate(frame, [SNOOKER_FRAMES - 16, SNOOKER_FRAMES - 1], [0, 1], clamp);
  const holdFrom = REACTION.from + REACTION.frames;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${sx}px, ${sy}px)`,
          filter: `saturate(${saturate}) contrast(${intro ? 1.08 : 1.03}) blur(${titleBlur}px)`,
        }}
      >
        {SEGS.map((s, i) => (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames} premountFor={30}>
            <Shot s={s} prevOut={i > 0 ? SEGS[i - 1].out : null} />
          </Sequence>
        ))}
        <Sequence from={holdFrom} durationInFrames={SNOOKER_FRAMES - holdFrom}>
          <Freeze frame={REACTION.frames - 1}>
            <Shot s={REACTION} />
          </Freeze>
        </Sequence>
        <Mood />
      </AbsoluteFill>
      <CueWipes />
      <Sequence from={SNOOKER_FRAMES - 16}>
        <AbsoluteFill style={{ opacity: loopIn, filter: "saturate(0.42) contrast(1.08) brightness(0.9)" }}>
          <Freeze frame={0}>
            <OffthreadVideo src={staticFile(seg("intro_face").src)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      <Vignette />
      <Shade />
      <Flashes />
      <IntroType />
      <Meter />
      <EndType />
    </AbsoluteFill>
  );
};
