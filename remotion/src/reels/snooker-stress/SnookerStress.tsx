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
import timeline from "./timeline.json";

/*
 * "STRESS LEVEL: 100%" snooker reel. 1080x1920, 60 fps.
 * Every pot is real (verified frame by frame); the meter drops exactly on the frame the ball
 * goes below the pocket lip. Same shirt, same hall; pots alternate red -> colour like a real break.
 * Sound is muxed afterwards (scripts/snooker/mix.py), so the composition itself is silent.
 */

export const SNOOKER_FPS = 60;
export const SNOOKER_FRAMES = 1350; // 22.5 s
export const TITLE_FRAME = 1232;

type Seg = (typeof timeline.segments)[number] & { cue?: number; coll?: number; pot?: number };
const SEGS = timeline.segments as Seg[];
const seg = (id: string) => SEGS.find((s) => s.id === id)!;
const F = (t: number) => Math.round(t * SNOOKER_FPS);

const POTS = SEGS.filter((s) => typeof s.pot === "number").map((s) => ({
  frame: F(s.pot as number),
  coll: F(s.coll as number),
  cue: F(s.cue as number),
  ball: (s as unknown as { ball: string }).ball,
}));
const STEP = 100 / POTS.length; // 25 % per pot (4 verified same-outfit pots)
const BOOM = POTS[0].cue;
const FINAL_POT = POTS[POTS.length - 1].frame;
const SAT_START = FINAL_POT + 45; // matches T_RESOLVE + 0.75 s in mix.py
const SAT_END = SAT_START + 54;
const REACTION = seg("reaction");
const LINES_IN = 1140;
const HUD_OUT = 1212;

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
const levelColor = (level: number) =>
  interpolateColors(100 - level, COLORS.map((_, i) => i * 10), COLORS);

function stressAt(frame: number) {
  if (frame < 18) return 0;
  if (frame < 108) return interpolate(frame, [18, 108], [0, 100], { easing: Easing.bezier(0.5, 0, 0.3, 1) });
  let level = 100;
  for (let i = 0; i < POTS.length; i++) {
    const p = POTS[i].frame;
    if (frame >= p) {
      level = interpolate(frame, [p, p + 14], [100 - STEP * i, 100 - STEP * (i + 1)], {
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
    }
  }
  return level;
}

// heartbeat schedule (same as mix.py) for visual pulses
const HEARTBEATS: number[] = (() => {
  const out: number[] = [];
  let t = 0.15;
  let period = 0.86;
  while (t < BOOM / SNOOKER_FPS - 0.55) {
    out.push(F(t));
    t += period;
    period = Math.max(0.62, period * 0.95);
  }
  return out;
})();
const beatPulse = (frame: number, beats: number[]) => {
  let v = 0;
  for (const b of beats) {
    const d = frame - b;
    if (d >= 0 && d < 30) v = Math.max(v, Math.exp(-d / 6) + 0.6 * Math.exp(-Math.max(0, d - 13) / 6) * (d >= 13 ? 1 : 0));
  }
  return v;
};

// ---------------------------------------------------------------- camera moves per segment
type Move = { scale: number; ox: number; oy: number; whip?: number; blurX?: number; bright?: number };

function cameraFor(id: string, f: number, len: number, abs: number): Move {
  const ease = Easing.bezier(0.45, 0, 0.2, 1);
  const k = (a: number, b: number, from: number, to: number) =>
    interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  switch (id) {
    case "intro_face":
      return { scale: k(0, len, 1.0, 1.1), ox: 0.5, oy: 0.4, bright: k(0, 14, 0, 1) };
    case "intro_eyes":
      return { scale: k(0, len, 1.02, 1.08), ox: 0.5, oy: 0.4 };
    case "intro_hand":
      return { scale: k(0, len, 1.06, 1.0), ox: 0.5, oy: 0.55 };
    case "intro_wide":
      return { scale: k(0, len, 1.0, 1.07), ox: 0.5, oy: 0.45 };
    case "pot1": {
      const p = POTS[0];
      const s = interpolate(abs, [p.coll, p.frame + 4], [1, 1.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
      // whip pan out over the last 7 frames
      const w = interpolate(f, [len - 7, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
      return { scale: s, ox: 0.08, oy: 0.72, whip: -w, blurX: w * 70 };
    }
    case "pot2_face": {
      const w = interpolate(f, [0, 8], [1, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      return { scale: k(0, len, 1.1, 1.0), ox: 0.5, oy: 0.42, whip: w, blurX: w * 70 };
    }
    case "pot2": {
      const p = POTS[1];
      const push = interpolate(abs, [p.coll, p.frame + 6], [1, 1.22], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
      const zoom = interpolate(f, [len - 12, len], [1, 3.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
      const dark = interpolate(f, [len - 9, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return { scale: push * zoom, ox: 0.2, oy: 0.71, bright: dark };
    }
    case "pot3": {
      const p = POTS[2];
      const open = interpolate(f, [0, 30], [1.14, 1.0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      const push = interpolate(abs, [p.coll, p.frame + 6], [1, 1.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
      const b = Math.min(
        interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" }),
        interpolate(f, [len - 7, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      );
      return { scale: open * push, ox: 0.62, oy: 0.66, bright: b };
    }
    case "pot4_face":
      return {
        scale: k(0, len, 1.0, 1.12),
        ox: 0.5,
        oy: 0.42,
        bright: interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" }),
      };
    case "pot4": {
      const p = POTS[3];
      const s0 = interpolate(f, [0, 20], [1.05, 1.0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      const push = interpolate(abs, [p.coll, p.frame + 10], [1, 1.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
      return { scale: s0 * push, ox: 0.37, oy: 0.7 };
    }
    case "reaction":
      return { scale: k(0, len, 1.0, 1.08), ox: 0.5, oy: 0.35 };
    default:
      return { scale: 1, ox: 0.5, oy: 0.5 };
  }
}

const Shot: React.FC<{ s: Seg }> = ({ s }) => {
  const f = useCurrentFrame();
  const abs = s.from + f;
  const m = cameraFor(s.id, f, s.frames, abs);
  const filterId = `whip-${s.id}`;
  const blur = m.blurX ?? 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      {blur > 0.5 ? (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id={filterId} x="-20%" y="0" width="140%" height="100%">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          // whip pan: short travel + scale so the frame edge never shows, the speed comes from the blur
          transform: `translateX(${(m.whip ?? 0) * 130}px) scale(${1 + Math.abs(m.whip ?? 0) * 0.28})`,
          transformOrigin: "50% 50%",
          filter: `${blur > 0.5 ? `url(#${filterId}) ` : ""}brightness(${m.bright ?? 1})`,
        }}
      >
        <AbsoluteFill style={{ transform: `scale(${m.scale})`, transformOrigin: `${m.ox * 100}% ${m.oy * 100}%` }}>
          <OffthreadVideo
            src={staticFile(s.src)}
            muted
            style={{ width: 1080, height: 1920, objectFit: "cover" }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- HUD: stress / satisfaction meter
const Meter: React.FC = () => {
  const frame = useCurrentFrame();
  const level = stressAt(frame);
  const intro = frame < BOOM;
  const show = interpolate(frame, [8, 26], [0, 1], { extrapolateRight: "clamp" }) *
    interpolate(frame, [HUD_OUT, HUD_OUT + 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const satT = interpolate(frame, [SAT_START, SAT_END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const isSat = frame >= SAT_START - 8;
  const swapT = interpolate(frame, [SAT_START - 10, SAT_START + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const EMERALD = "#19d68f";
  const color = isSat
    ? interpolateColors(satT, [0, 1], ["#7dffd8", EMERALD])
    : frame < 120
      ? interpolateColors(level, [0, 60, 100], ["#5a0a10", "#b3121c", "#d0141e"])
      : levelColor(level);
  const shown = isSat ? satT * 100 : level;

  // pulse on each pot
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
  const scale = 1 + pulse * 0.06 + hb * 0.02 + boomKick * 0.05 + complete * 0.05;

  const W = 820;
  const segs = 4;
  const gap = 10;
  const segW = (W - 64 - gap * (segs - 1)) / segs;
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - W) / 2,
        top: 232,
        width: W,
        opacity: show,
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%",
      }}
    >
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
          <div style={{ position: "relative", height: 40, overflow: "hidden", flex: 1 }}>
            <div
              style={{
                position: "absolute",
                top: -swapT * 44,
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: 34,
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
              fontSize: 78,
              lineHeight: "74px",
              color: "#fff",
              textShadow: `0 0 ${18 + pulse * 30}px ${color}`,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: 1,
            }}
          >
            {Math.round(shown)}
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
                  height: 26,
                  borderRadius: 8,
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
                {flash > 0.02 ? (
                  <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${flash})` }} />
                ) : null}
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
                left: interpolate(frame, [SAT_START, SAT_END + 16], [-160, W], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)",
                mixBlendMode: "screen",
                transform: "skewX(-20deg)",
              }}
            />
          ) : null}
        </div>
      </div>
      {/* -25% floats */}
      {POTS.map((p, i) => {
        const d = frame - p.frame;
        if (d < 0 || d > 54) return null;
        const y = interpolate(d, [0, 54], [150, 100], { easing: Easing.out(Easing.cubic) });
        const o = interpolate(d, [0, 5, 36, 54], [0, 1, 1, 0]);
        const s = interpolate(d, [0, 8], [1.5, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              right: 40,
              top: y,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 64,
              color: levelColor(100 - STEP * (i + 1)),
              opacity: o,
              transform: `scale(${s})`,
              textShadow: "0 4px 24px rgba(0,0,0,0.5)",
            }}
          >
            −{STEP}%
          </div>
        );
      })}
      {/* sparks from the breaking segment */}
      {POTS.map((p, i) => {
        const d = frame - p.frame;
        if (d < 0 || d > 26) return null;
        const segIdx = segs - 1 - i;
        const cx = 32 + segIdx * (segW + gap) + segW / 2;
        const cy = 22 + 74 + 14 + 13;
        return new Array(10).fill(0).map((_, j) => {
          const a = random(`a${i}${j}`) * Math.PI * 2;
          const v = 6 + random(`v${i}${j}`) * 10;
          const x = cx + Math.cos(a) * v * d;
          const y = cy + Math.sin(a) * v * d * 0.6 + 0.25 * d * d;
          return (
            <div
              key={`${i}-${j}`}
              style={{
                position: "absolute",
                left: x,
                top: y,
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
      {/* completion ring */}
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
            border: `4px solid #7dffd8`,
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
  const out = interpolate(frame, [BOOM - 30, BOOM - 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hb = beatPulse(frame, HEARTBEATS);
  const word = (text: string, start: number, size: number, spacing: number, weight: number) => (
    <div style={{ display: "flex", justifyContent: "center" }}>
      {text.split("").map((ch, i) => {
        const t = frame - start - i * 2;
        const p = interpolate(t, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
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
            opacity: interpolate(frame, [16, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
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
    <text x="50" y="55" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="26" fill="#111">8</text>
    <circle cx="50" cy="50" r="48" fill="url(#ebh)" />
  </svg>
);

const EndType: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < LINES_IN) return null;
  const line = (text: string, start: number, color: string, size: number, glow?: string) => {
    const p = interpolate(frame - start, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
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
  const linesOut = interpolate(frame, [TITLE_FRAME - 14, TITLE_FRAME - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleP = interpolate(frame, [TITLE_FRAME, TITLE_FRAME + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const loopOut = interpolate(frame, [SNOOKER_FRAMES - 16, SNOOKER_FRAMES - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ballSpin = interpolate(frame, [TITLE_FRAME + 6, TITLE_FRAME + 30], [-200, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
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
  const calm = 1 - stressAt(Math.max(frame, 108)) / 100; // 0 = stressed, 1 = calm
  const sat = frame >= SAT_START ? 1 : calm;
  const cool = `rgba(40,110,190,${interpolate(sat, [0, 1], [0.22, 0])})`;
  const warm = `rgba(255,165,80,${interpolate(sat, [0, 1], [0, 0.2])})`;
  return (
    <>
      <AbsoluteFill style={{ background: cool, mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: warm, mixBlendMode: "soft-light" }} />
    </>
  );
};

const Vignette: React.FC = () => {
  const frame = useCurrentFrame();
  const strong = frame < BOOM || (frame >= seg("pot4_face").from && frame < seg("pot4").from + 40);
  const v = strong ? 0.62 : 0.42;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,${v}) 100%)`,
      }}
    />
  );
};

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  const boom = interpolate(frame - BOOM, [0, 2, 10], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bloomT = frame - REACTION.from;
  const bloom = interpolate(bloomT, [-6, 0, 18], [0, 0.65, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const finalPot = interpolate(frame - FINAL_POT, [0, 3, 22], [0, 0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <AbsoluteFill style={{ background: "#fff", opacity: boom, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#ffe3b8", opacity: bloom + finalPot, mixBlendMode: "screen" }} />
    </>
  );
};

// top & bottom gradients so white type and the HUD stay readable on bright ceilings
const Shade: React.FC = () => {
  const frame = useCurrentFrame();
  const endDark = interpolate(frame, [LINES_IN - 10, LINES_IN + 20], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) +
    interpolate(frame, [TITLE_FRAME - 12, TITLE_FRAME + 10], [0, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill style={{ background: "#000", opacity: endDark }} />
    </>
  );
};

// ---------------------------------------------------------------- main
export const SnookerStress: React.FC = () => {
  const frame = useCurrentFrame();
  const calm = 1 - stressAt(Math.max(frame, 108)) / 100;
  const intro = frame < BOOM;
  const satBoost = frame >= SAT_START ? 0.06 : 0;
  const saturate = intro ? 0.42 : 0.72 + 0.4 * calm + satBoost;
  const shake = frame >= BOOM && frame < BOOM + 16 ? Math.exp(-(frame - BOOM) / 4) : 0;
  const sx = (random(`sx${frame}`) - 0.5) * 22 * shake;
  const sy = (random(`sy${frame}`) - 0.5) * 22 * shake;
  const titleBlur = interpolate(frame, [TITLE_FRAME - 16, TITLE_FRAME + 10], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const loopIn = interpolate(frame, [SNOOKER_FRAMES - 16, SNOOKER_FRAMES - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${sx}px, ${sy}px)`,
          filter: `saturate(${saturate}) contrast(${intro ? 1.08 : 1.03}) blur(${titleBlur}px)`,
        }}
      >
        {SEGS.map((s) => (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames} premountFor={30}>
            <Shot s={s} />
          </Sequence>
        ))}
        {/* hold the last reaction frame under the end title */}
        <Sequence from={REACTION.from + REACTION.frames} durationInFrames={SNOOKER_FRAMES - REACTION.from - REACTION.frames}>
          <Freeze frame={REACTION.frames - 1}>
            <Shot s={REACTION} />
          </Freeze>
        </Sequence>
        <Mood />
      </AbsoluteFill>
      {/* seamless loop: fade into the opening frame */}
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
