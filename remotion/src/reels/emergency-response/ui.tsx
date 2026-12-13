import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { fontFor } from "../traffic-jam/Type";

// Emergency-response reel: shared pieces. The problem half is dark (navy, the notebook at night);
// from "आज solution" the reel turns light: ivory paper, a fine navy grid, navy type, gold and a calm
// green for confirmations. Every proposed interface carries the "प्रस्तावित प्रणाली" label.

export const L = {
  bg: "#f6f1e6",
  bg2: "#efe7d6",
  card: "#fffdf8",
  ink: "#0e1a33",
  sub: "#4b5875",
  faint: "#8a93a8",
  line: "rgba(14,26,51,.10)",
  gold: "#B8862F",
  goldSoft: "#E8B954",
  green: "#1f9d61",
  greenSoft: "#d9f2e5",
  red: "#d6332b",
  blue: "#2a64d6",
  blueSoft: "#dfe9fb",
};

export const DEV = "०१२३४५६७८९";
export const dev = (s: string | number) => String(s).replace(/[0-9]/g, (d) => DEV[Number(d)]);

// Fade/slide in at `at`, out over [out-8, out].
export const useInOut = (at: number, out = Infinity, dist = 26) => {
  const f = useCurrentFrame();
  const i = ramp(f, at, at + 12, ease.out);
  const o = Number.isFinite(out) ? interpolate(f, [out - 8, out], [1, 0], clamp) : 1;
  return { op: Math.min(i, o), y: (1 - i) * dist, i, o };
};

// A spring 0→1 from `at` (gentle, no bounce for the serious half; a soft pop for the solutions).
export const usePop = (at: number, soft = false) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return 0;
  return spring({ frame: f - at, fps, config: soft ? { damping: 20, stiffness: 150 } : { damping: 14, stiffness: 190, mass: 0.8 } });
};

// Light paper with a fine grid (the solution half).
export const Paper: React.FC<{ drift?: number; dim?: number }> = ({ drift = 0, dim = 0 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 38%, ${L.card} 0%, ${L.bg} 55%, ${L.bg2} 100%)` }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${L.line} 1.5px, transparent 1.5px), linear-gradient(90deg, ${L.line} 1.5px, transparent 1.5px)`,
        backgroundSize: "60px 60px",
        backgroundPosition: `${drift * 0.4}px ${drift}px`,
        opacity: 0.75,
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(rgba(14,26,51,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(14,26,51,.045) 1px, transparent 1px)`,
        backgroundSize: "15px 15px",
        backgroundPosition: `${drift * 0.4}px ${drift}px`,
      }}
    />
    {dim > 0 ? <AbsoluteFill style={{ background: "#0b1428", opacity: dim }} /> : null}
  </AbsoluteFill>
);

// Dark backdrop for the problem half.
export const Night: React.FC<{ glow?: string; y?: number }> = ({ glow = "rgba(232,185,84,.08)", y = 40 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% ${y}%, ${glow}, rgba(0,0,0,0) 70%), linear-gradient(180deg, #02050b 0%, #071227 55%, #050a16 100%)` }} />
);

// "प्रस्तावित प्रणाली" label: every proposed interface wears it.
export const Proposed: React.FC<{ at?: number; text?: string; dark?: boolean; style?: React.CSSProperties }> = ({ at = 0, text = "प्रस्तावित प्रणाली", dark = false, style }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "7px 18px 9px 14px",
        borderRadius: 999,
        background: dark ? "rgba(6,11,24,.7)" : "rgba(255,253,248,.92)",
        border: `1.5px solid ${dark ? "rgba(255,226,160,.45)" : "rgba(184,134,47,.55)"}`,
        color: dark ? C.goldHi : L.gold,
        fontFamily: F.dev,
        fontWeight: 700,
        fontSize: 26,
        boxShadow: dark ? "none" : "0 8px 22px -10px rgba(14,26,51,.35)",
        opacity: p,
        transform: `translateY(${(1 - p) * -10}px)`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <svg width={22} height={22} viewBox="0 0 24 24">
        <circle cx={12} cy={12} r={10} fill="none" stroke="currentColor" strokeWidth={2.4} strokeDasharray="4 3" />
        <circle cx={12} cy={12} r={3.6} fill="currentColor" />
      </svg>
      {text}
    </div>
  );
};

// Small honest tag for stand-in footage and illustrations.
export const Illus: React.FC<{ children?: React.ReactNode; at?: number; style?: React.CSSProperties; light?: boolean }> = ({ children = "प्रतीकात्मक दृश्य", at = 0, style, light = false }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 10);
  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        bottom: 420,
        padding: "6px 14px 8px",
        borderRadius: 10,
        background: light ? "rgba(255,253,248,.85)" : "rgba(6,11,24,.62)",
        border: light ? `1px solid ${L.line}` : "1px solid rgba(255,255,255,.18)",
        color: light ? L.sub : C.text,
        fontFamily: F.dev,
        fontWeight: 600,
        fontSize: 23,
        opacity: p,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Words that rise through a mask on their own spoken frames.
export const Rise: React.FC<{ words: [string, number][]; size?: number; color?: string; weight?: number; gap?: number; align?: "center" | "left"; style?: React.CSSProperties; shadow?: string }> = ({
  words,
  size = 96,
  color = "#fff",
  weight = 800,
  gap = 0.26,
  align = "center",
  style,
  shadow = "0 8px 30px rgba(0,0,0,.45)",
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * gap, ...style }}>
      {words.map(([t, a], i) => {
        const p = ramp(f, a, a + 9, ease.snap);
        return (
          <div key={i} style={{ overflow: "hidden", paddingTop: size * 0.06, paddingBottom: size * 0.14 }}>
            <div
              style={{
                fontFamily: fontFor(t),
                fontWeight: weight,
                fontSize: size,
                lineHeight: 1.08,
                color,
                transform: `translateY(${(1 - p) * 110}%)`,
                opacity: f < a ? 0 : 1,
                textShadow: shadow,
                whiteSpace: "nowrap",
              }}
            >
              {t}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// A modern phone, front view, no brand. Screen is 100% of the inner box; children draw the screen.
export const PhoneShell: React.FC<{ w: number; h: number; children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({ w, h, children, dark = false, style }) => {
  const r = w * 0.15;
  const b = w * 0.032;
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: r,
        background: "linear-gradient(145deg, #2c3346, #0c111d 45%, #1d2433)",
        boxShadow: "0 60px 120px -40px rgba(6,11,24,.75), 0 22px 40px -20px rgba(6,11,24,.6), inset 0 0 0 2px rgba(255,255,255,.12)",
        ...style,
      }}
    >
      <div style={{ position: "absolute", inset: b, borderRadius: r - b, overflow: "hidden", background: dark ? "#0b1428" : L.card }}>
        {children}
        {/* dynamic island */}
        <div style={{ position: "absolute", top: w * 0.035, left: "50%", width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: 99, background: "#05070d" }} />
        {/* glass sheen */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 32%)", pointerEvents: "none" }} />
      </div>
      {/* side buttons */}
      <div style={{ position: "absolute", left: -4, top: h * 0.2, width: 4, height: h * 0.07, borderRadius: 2, background: "#262d3d" }} />
      <div style={{ position: "absolute", left: -4, top: h * 0.3, width: 4, height: h * 0.07, borderRadius: 2, background: "#262d3d" }} />
      <div style={{ position: "absolute", right: -4, top: h * 0.25, width: 4, height: h * 0.11, borderRadius: 2, background: "#262d3d" }} />
    </div>
  );
};

// Status chip: grey (waiting) → ticked green. `state` 0 waiting, 1 done.
export const StepRow: React.FC<{ label: string; sub?: string; on: number; done: number; size?: number; q?: boolean }> = ({ label, sub, on, done, size = 34, q = false }) => {
  const f = useCurrentFrame();
  const p = ramp(f, on, on + 10);
  const d = ramp(f, done, done + 8, ease.snap);
  const spin = (f * 9) % 360;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
      <div style={{ width: size * 1.25, height: size * 1.25, borderRadius: 999, position: "relative", flex: "none", background: d > 0.5 ? L.green : q ? "#fbe3e1" : "#e9e4d8", border: `2px solid ${d > 0.5 ? L.green : q ? "#f0a7a1" : "#d6cfbf"}`, transform: `scale(${1 + 0.18 * Math.sin(d * Math.PI)})` }}>
        {d > 0.5 ? (
          <svg viewBox="0 0 24 24" style={{ position: "absolute", inset: "18%" }}>
            <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - d)} />
          </svg>
        ) : q ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: size * 0.72, color: L.red }}>?</div>
        ) : (
          <svg viewBox="0 0 24 24" style={{ position: "absolute", inset: "16%", transform: `rotate(${spin}deg)` }}>
            <path d="M12 3 A9 9 0 0 1 21 12" fill="none" stroke={L.faint} strokeWidth={3} strokeLinecap="round" />
          </svg>
        )}
      </div>
      <div>
        <div style={{ fontFamily: fontFor(label), fontWeight: 800, fontSize: size, color: L.ink, lineHeight: 1.1 }}>{label}</div>
        {sub ? <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: size * 0.62, color: L.sub, marginTop: 2 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

// Section number badge for the three solutions ("०१ / ०३").
export const Num: React.FC<{ n: number; of: number; at: number; label: string }> = ({ n, of, at, label }) => {
  const s = usePop(at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * -24}px)` }}>
      <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 30, color: "#fff", background: L.ink, borderRadius: 14, padding: "6px 16px 8px", letterSpacing: 1 }}>
        {String(n).padStart(2, "0")} <span style={{ opacity: 0.5 }}>/ {String(of).padStart(2, "0")}</span>
      </div>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 36, color: L.ink }}>{label}</div>
    </div>
  );
};
