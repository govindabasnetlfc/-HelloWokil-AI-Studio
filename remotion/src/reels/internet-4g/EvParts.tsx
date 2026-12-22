import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { D, L, font, isEn } from "./kit";

// Shared parts for the evidence scenes (Claim, Income, Fine, Slow, Proof): kinetic type, a small 3D
// camera, batteries, clocks, a lattice tower, coins and a generic (illustrative) phone.

export const CAP = (n: string) => `reels/internet-4g/captures/${n}`;
export const devNum = (s: string | number) => String(s).replace(/[0-9]/g, (d) => D[Number(d)]);

export const sp = (f: number, at: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 14, stiffness: 190, mass: 0.8, ...cfg } });

// Keyed value: [frame, value, duration-into-it]
export type Key = [number, number, number?];
export const keyed = (f: number, keys: Key[], e: (t: number) => number = ease.inOut) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, to, d = 16] = keys[i];
    const p = ramp(f, a, a + d, e);
    if (p <= 0) break;
    v += (to - v) * p;
  }
  return v;
};

export const sheet: React.CSSProperties = { borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: "0 50px 110px -34px rgba(0,0,0,.85), 0 0 0 1px rgba(255,255,255,.10)" };

// ---------- kinetic type, absolutely placed ----------
type Mode = "slam" | "rise" | "left" | "right" | "drop";
export const T: React.FC<{
  t: string;
  at: number;
  y: number;
  x?: number;
  w?: number;
  size: number;
  color?: string;
  align?: "left" | "center" | "right";
  out?: number;
  mode?: Mode;
  weight?: number;
  glow?: string;
  shadow?: boolean;
  style?: React.CSSProperties;
}> = ({ t, at, y, x = 60, w = 960, size, color = "#fff", align = "center", out = Infinity, mode = "slam", weight = 800, glow, shadow = true, style }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 8) return null;
  const s = sp(f, at, { damping: 13, stiffness: 220, mass: 0.7 });
  const o = Math.min(1, (f - at + 1) / 3) * (Number.isFinite(out) ? 1 - ramp(f, out, out + 7) : 1);
  const tr = { slam: `scale(${1.55 - 0.55 * s})`, rise: `translateY(${(1 - s) * size * 0.9}px)`, left: `translateX(${(1 - s) * -260}px)`, right: `translateX(${(1 - s) * 260}px)`, drop: `translateY(${(1 - s) * -size * 1.1}px)` }[mode];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        textAlign: align,
        fontFamily: font(t),
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.1,
        letterSpacing: isEn(t) ? -size * 0.02 : 0,
        whiteSpace: "pre",
        color,
        opacity: o,
        transform: tr,
        transformOrigin: align === "left" ? "0% 50%" : align === "right" ? "100% 50%" : "50% 50%",
        filter: f - at < 5 ? `blur(${interpolate(f - at, [0, 5], [10, 0], clamp)}px)` : undefined,
        textShadow: glow ? `0 0 26px ${glow}, 0 0 70px ${glow}, 0 10px 34px rgba(0,0,0,.55)` : shadow ? "0 10px 34px rgba(0,0,0,.55)" : undefined,
        ...style,
      }}
    >
      {t}
    </div>
  );
};

// Digits in fixed columns, so a rolling number never jitters; words keep a real space between them.
export const Digits: React.FC<{ t: string; col?: number }> = ({ t, col = 0.6 }) => (
  <>
    {Array.from(t).map((ch, i) =>
      /[०-९]/.test(ch) ? (
        <span key={i} style={{ display: "inline-block", width: `${col}em`, textAlign: "center" }}>{ch}</span>
      ) : null,
    )}
  </>
);
// crore value → "२८ अर्ब ८५ करोड"
export const ArbaCrore: React.FC<{ v: number; suffix?: string; prefix?: string }> = ({ v, suffix = "", prefix = "" }) => {
  const a = Math.floor(v / 100 + 1e-6);
  const c = Math.floor(v - a * 100 + 1e-6);
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      {prefix ? <span style={{ marginRight: "0.22em" }}>{prefix}</span> : null}
      <Digits t={devNum(String(a).padStart(2, "0"))} />
      <span style={{ margin: "0 0.24em 0 0.2em" }}>अर्ब</span>
      <Digits t={devNum(String(c).padStart(2, "0"))} />
      <span style={{ marginLeft: "0.2em" }}>करोड{suffix}</span>
    </span>
  );
};

// Small honest chip, placed absolutely (larger than kit's Note so it reads on a phone).
export const Chip: React.FC<{ t: string; at: number; x?: number; y: number; w?: number; size?: number; tone?: "yellow" | "dark" | "mint" | "red" | "white" | "navy"; out?: number; style?: React.CSSProperties; icon?: React.ReactNode }> = ({ t, at, x = 60, y, w = 960, size = 38, tone = "yellow", out = Infinity, style, icon }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 8) return null;
  const s = sp(f, at, { damping: 12, stiffness: 240 });
  const c = {
    yellow: [L.yellow, L.ink, "none"],
    dark: ["rgba(5,11,24,.78)", "#dfe8f8", "1.5px solid rgba(169,205,255,.35)"],
    mint: [L.green, "#04281c", "none"],
    red: [L.red, "#fff", "none"],
    white: ["rgba(255,255,255,.95)", L.ink, "none"],
    navy: [L.navy, "#fff", "none"],
  }[tone];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.6) * (Number.isFinite(out) ? 1 - ramp(f, out, out + 7) : 1), ...style }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.32, padding: `${size * 0.2}px ${size * 0.62}px ${size * 0.3}px`, borderRadius: 999, background: c[0], color: c[1], border: c[2], fontFamily: F.dev, fontWeight: 800, fontSize: size, lineHeight: 1.25, whiteSpace: "nowrap", transform: `scale(${0.6 + 0.4 * s})`, boxShadow: "0 16px 40px -16px rgba(0,0,0,.7)" }}>
        {icon}
        {t}
      </div>
    </div>
  );
};

// ---------- backdrops ----------
// Perspective grid floor that keeps flowing toward the camera.
export const GridFloor: React.FC<{ color?: string; speed?: number; o?: number; top?: number }> = ({ color = "rgba(49,133,255,.5)", speed = 2.4, o = 1, top = 1060 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, overflow: "hidden", opacity: o, perspective: 620, perspectiveOrigin: "50% 0%", maskImage: "linear-gradient(180deg, transparent 0%, #000 45%)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 45%)" }}>
      <div style={{ position: "absolute", left: -1400, right: -1400, top: -40, height: 1500, transform: "rotateX(64deg)", transformOrigin: "50% 0%", backgroundImage: `linear-gradient(${color} 2.5px, transparent 2.5px), linear-gradient(90deg, ${color} 2.5px, transparent 2.5px)`, backgroundSize: "110px 110px", backgroundPosition: `${0}px ${(f * speed) % 110}px` }} />
    </div>
  );
};

export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 1 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, rgba(0,0,0,0) 68%)`, opacity: o, pointerEvents: "none" }} />
);

export const Rays: React.FC<{ cx?: number; cy?: number; n?: number; c: string; speed?: number; o?: number; r?: number }> = ({ cx = 540, cy = 860, n = 18, c, speed = 0.35, o = 1, r = 1800 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      <g transform={`translate(${cx} ${cy}) rotate(${f * speed})`}>
        {Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * Math.PI * 2;
          const b = a + Math.PI / n;
          return <path key={i} d={`M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r} L${Math.cos(b) * r} ${Math.sin(b) * r} Z`} fill={c} />;
        })}
      </g>
    </svg>
  );
};

// Sparks thrown from one point on a hit.
export const Sparks: React.FC<{ at: number; x: number; y: number; n?: number; c?: string; v?: number; life?: number; seed?: number }> = ({ at, x, y, n = 22, c = L.yellow, v = 20, life = 22, seed = 1 }) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0 || k > life) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = rand(seed + i * 3.3) * Math.PI * 2;
        const s = v * (0.4 + rand(seed + i * 5.9));
        const d = s * k * Math.exp(-k / 26);
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d + 0.35 * k * k;
        const len = 8 + 22 * Math.exp(-k / 6);
        return <line key={i} x1={px} y1={py} x2={px - Math.cos(a) * len} y2={py - Math.sin(a) * len} stroke={i % 4 === 0 ? "#fff" : c} strokeWidth={5} strokeLinecap="round" opacity={1 - k / life} />;
      })}
    </svg>
  );
};

// ---------- battery (one cell per hour) ----------
export const Battery: React.FC<{ x: number; y: number; w: number; h: number; level: number; cells?: number; labels?: string[]; color?: string; softLast?: boolean }> = ({ x, y, w, h, level, cells = 5, labels, color = L.green, softLast = false }) => {
  const f = useCurrentFrame();
  const pad = h * 0.09;
  const gap = h * 0.06;
  const cw = (w - pad * 2 - gap * (cells - 1)) / cells;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="evBatG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8dffdb" />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor="#12a878" />
        </linearGradient>
        <pattern id="evBatStripe" width={34} height={34} patternUnits="userSpaceOnUse" patternTransform={`translate(${(f * 1.6) % 34} 0) rotate(45)`}>
          <rect width={34} height={34} fill="rgba(55,233,176,.28)" />
          <rect width={15} height={34} fill="rgba(55,233,176,.85)" />
        </pattern>
      </defs>
      <g transform={`translate(${x} ${y})`}>
        <rect x={w + 4} y={h * 0.3} width={h * 0.12} height={h * 0.4} rx={h * 0.05} fill="#a9cdff" />
        <rect x={0} y={0} width={w} height={h} rx={h * 0.17} fill="rgba(8,20,44,.85)" stroke="#a9cdff" strokeWidth={h * 0.028} />
        {Array.from({ length: cells }).map((_, i) => {
          const p = Math.max(0, Math.min(1, level - i));
          const cx = pad + i * (cw + gap);
          const s = 0.8 + 0.2 * Math.min(1, p * 1.5);
          return (
            <g key={i}>
              <rect x={cx} y={pad} width={cw} height={h - pad * 2} rx={h * 0.09} fill="rgba(169,205,255,.08)" />
              {p > 0 ? (
                <g transform={`translate(${cx + cw / 2} ${h / 2}) scale(${s}) translate(${-(cx + cw / 2)} ${-h / 2})`} opacity={Math.min(1, p * 2)}>
                  <rect x={cx} y={pad} width={cw} height={h - pad * 2} rx={h * 0.09} fill={softLast && i === cells - 1 ? "url(#evBatStripe)" : "url(#evBatG)"} />
                  <rect x={cx + 8} y={pad + 8} width={cw - 16} height={(h - pad * 2) * 0.22} rx={h * 0.05} fill="rgba(255,255,255,.35)" />
                </g>
              ) : null}
              {labels ? (
                <text x={cx + cw / 2} y={h / 2 + h * 0.15} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={h * 0.4} fill={p > 0.5 ? "#04281c" : "rgba(169,205,255,.4)"}>{labels[i]}</text>
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ---------- lattice tower (origin = base centre), built up to `built` sections ----------
export const TowerG: React.FC<{ x: number; y: number; h: number; base: number; top: number; secs?: number; built?: number; c?: string; ghost?: number; antennas?: boolean; led?: string; sw?: number; rings?: string }> = ({ x, y, h, base, top, secs = 8, built = 99, c = "#8fa7d0", ghost = 0, antennas = true, led = L.red, sw = 7, rings }) => {
  const f = useCurrentFrame();
  const wAt = (t: number) => base + (top - base) * Math.pow(t, 0.8);
  const seg = (i: number) => {
    const t0 = i / secs;
    const t1 = (i + 1) / secs;
    const a = wAt(t0) / 2;
    const b = wAt(t1) / 2;
    const y0 = -h * t0;
    const y1 = -h * t1;
    return `M${-a} ${y0} L${-b} ${y1} M${a} ${y0} L${b} ${y1} M${-b} ${y1} L${b} ${y1} M${-a} ${y0} L${b} ${y1} M${a} ${y0} L${-b} ${y1}`;
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: secs }).map((_, i) => {
        const p = Math.max(0, Math.min(1, built - i));
        return (
          <g key={i}>
            {ghost > 0 && p < 1 ? <path d={seg(i)} fill="none" stroke="#a9cdff" strokeWidth={sw * 0.6} strokeDasharray="14 12" strokeDashoffset={-f * 0.8} opacity={Math.max(0, Math.min(1, ghost * secs - i + (secs - 1 - built))) * (0.55 + 0.25 * Math.sin(f / 5 + i))} strokeLinecap="round" /> : null}
            {p > 0 ? <path d={seg(i)} fill="none" stroke={c} strokeWidth={sw} opacity={p} strokeLinecap="round" /> : null}
          </g>
        );
      })}
      {antennas && built >= secs ? (
        <g transform={`translate(0 ${-h})`}>
          <rect x={-sw / 2} y={-h * 0.14} width={sw} height={h * 0.14} fill={c} />
          {[-1, 1].map((d) => (
            <g key={d}>
              <rect x={d * top * 0.9 - 9} y={-h * 0.03} width={18} height={h * 0.13} rx={6} fill="#eef4ff" />
              <rect x={d * top * 0.45 - 5} y={0} width={10} height={h * 0.09} rx={4} fill="#c5d3ea" />
            </g>
          ))}
          <circle cx={0} cy={-h * 0.15} r={9} fill={led} opacity={0.5 + 0.5 * Math.sin(f / 4)} />
          {rings
            ? [0, 1, 2].map((i) => {
                const t = ((f + i * 14) % 42) / 42;
                return <circle key={i} cx={0} cy={-h * 0.08} r={20 + t * h * 0.42} fill="none" stroke={rings} strokeWidth={5 * (1 - t) + 1} opacity={0.75 * (1 - t)} />;
              })
            : null}
        </g>
      ) : null}
    </g>
  );
};

// ---------- clocks ----------
const pol = (r: number, deg: number): [number, number] => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
export const wedge = (r: number, a: number, b: number) => {
  if (b - a >= 359.9) return `M0 ${-r} A${r} ${r} 0 1 1 -0.01 ${-r} Z`;
  const [x0, y0] = pol(r, a);
  const [x1, y1] = pol(r, b);
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};
// time in hours (24 h float); sector from `from` to `time` on the hour dial
export const ClockG: React.FC<{ x: number; y: number; r: number; time: number; from?: number; sector?: string; face?: string; ink?: string; rim?: string; numerals?: boolean; hour?: string }> = ({ x, y, r, time, from, sector = "rgba(255,65,77,.85)", face = "#fffdf8", ink = L.ink, rim = "#a9cdff", numerals = true, hour }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.09} fill={rim} />
    <circle r={r} fill={face} />
    {from !== undefined && time > from ? <path d={wedge(r * 0.98, from * 30, time * 30)} fill={sector} /> : null}
    {Array.from({ length: 60 }).map((_, i) => {
      const [ax, ay] = pol(r * (i % 5 ? 0.93 : 0.88), i * 6);
      const [bx, by] = pol(r * 0.97, i * 6);
      return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={ink} strokeWidth={i % 5 ? r * 0.01 : r * 0.026} strokeLinecap="round" opacity={i % 5 ? 0.45 : 0.9} />;
    })}
    {numerals
      ? Array.from({ length: 12 }).map((_, i) => {
          const [nx, ny] = pol(r * 0.72, (i + 1) * 30);
          return <text key={i} x={nx} y={ny + r * 0.065} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={r * 0.19} fill={ink}>{devNum(i + 1)}</text>;
        })
      : null}
    <g transform={`rotate(${time * 30})`}>
      <rect x={-r * 0.032} y={-r * 0.5} width={r * 0.064} height={r * 0.56} rx={r * 0.03} fill={hour ?? ink} />
    </g>
    <g transform={`rotate(${(time % 1) * 360})`}>
      <rect x={-r * 0.02} y={-r * 0.8} width={r * 0.04} height={r * 0.9} rx={r * 0.02} fill={L.cyan} />
    </g>
    <circle r={r * 0.06} fill={ink} />
    <circle r={r * 0.025} fill="#fff" />
  </g>
);

// Stopwatch: seconds shown as m:ss, one sweep of the ring = `full` seconds.
export const StopwatchG: React.FC<{ x: number; y: number; r: number; sec: number; full?: number; c?: string; rot?: number }> = ({ x, y, r, sec, full = 300, c = L.red, rot = 0 }) => {
  const p = Math.min(1, sec / full);
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const C = 2 * Math.PI * r * 0.86;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-r * 0.12} y={-r * 1.34} width={r * 0.24} height={r * 0.3} rx={r * 0.05} fill="#c9d3e6" />
      <rect x={-r * 0.24} y={-r * 1.4} width={r * 0.48} height={r * 0.16} rx={r * 0.07} fill="#eef3fb" />
      <g transform="rotate(42)">
        <rect x={-r * 0.08} y={-r * 1.28} width={r * 0.16} height={r * 0.26} rx={r * 0.05} fill="#c9d3e6" />
      </g>
      <circle r={r * 1.06} fill="#c9d3e6" />
      <circle r={r} fill="#101a33" />
      <circle r={r * 0.86} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={r * 0.13} />
      <circle r={r * 0.86} fill="none" stroke={c} strokeWidth={r * 0.13} strokeDasharray={`${C * p} ${C}`} transform="rotate(-90)" strokeLinecap="round" />
      {Array.from({ length: 10 }).map((_, i) => {
        const [ax, ay] = pol(r * 0.66, i * 36);
        const [bx, by] = pol(r * 0.73, i * 36);
        return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(255,255,255,.55)" strokeWidth={r * 0.025} strokeLinecap="round" />;
      })}
      <g transform={`rotate(${p * 360})`}>
        <rect x={-r * 0.015} y={-r * 0.72} width={r * 0.03} height={r * 0.2} fill="#fff" rx={2} />
      </g>
      <text y={r * 0.17} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={r * 0.56} fill="#fff">{`${devNum(m)}:${devNum(String(s).padStart(2, "0"))}`}</text>
    </g>
  );
};

// ---------- coins ----------
export const CoinG: React.FC<{ x: number; y: number; r: number; spin?: number; o?: number }> = ({ x, y, r, spin = 0, o = 1 }) => {
  const k = Math.abs(Math.cos(spin));
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <ellipse rx={r * Math.max(0.16, k)} ry={r} cx={r * 0.1} fill="#a8740f" />
      <ellipse rx={r * Math.max(0.14, k)} ry={r} fill={L.yellow} />
      <ellipse rx={r * 0.76 * Math.max(0.1, k)} ry={r * 0.76} fill="none" stroke="#c98f1a" strokeWidth={r * 0.08} />
      {k > 0.35 ? <text transform={`scale(${k} 1)`} y={r * 0.34} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={r * 0.95} fill="#8a5a08">रु</text> : null}
    </g>
  );
};

// ---------- phone (generic Android-like, illustrative) ----------
export const Phone: React.FC<{ w: number; h: number; children?: React.ReactNode; screen?: string; edge?: string; glow?: string; style?: React.CSSProperties }> = ({ w, h, children, screen = "#0d1730", edge = "#39496f", glow = "rgba(49,133,255,.4)", style }) => {
  const b = w * 0.035;
  return (
    <div style={{ position: "absolute", width: w, height: h, borderRadius: w * 0.125, background: `linear-gradient(135deg, #7e8db0 0%, ${edge} 18%, #1a2440 55%, ${edge} 88%, #93a2c6 100%)`, boxShadow: `0 60px 120px -30px rgba(0,0,0,.85), 0 0 130px -20px ${glow}`, ...style }}>
      <div style={{ position: "absolute", right: -5, top: h * 0.2, width: 7, height: h * 0.075, borderRadius: 4, background: "#5a6a90" }} />
      <div style={{ position: "absolute", right: -5, top: h * 0.3, width: 7, height: h * 0.13, borderRadius: 4, background: "#5a6a90" }} />
      <div style={{ position: "absolute", inset: 5, borderRadius: w * 0.117, background: "#04070f" }} />
      <div style={{ position: "absolute", inset: b, borderRadius: w * 0.095, overflow: "hidden", background: screen }}>
        {children}
        <div style={{ position: "absolute", left: "50%", top: w * 0.03, width: w * 0.052, height: w * 0.052, marginLeft: -w * 0.026, borderRadius: "50%", background: "#02040a", boxShadow: "0 0 0 2px rgba(255,255,255,.08)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, rgba(255,255,255,.13) 0%, rgba(255,255,255,0) 26%)", pointerEvents: "none" }} />
      </div>
    </div>
  );
};

export const StatusBar: React.FC<{ w: number; time?: string; bars?: number; net?: string; ink?: string; rec?: boolean }> = ({ w, time = "७:४२", bars = 4, net = "4G", ink = "#fff", rec = false }) => {
  const f = useCurrentFrame();
  const s = w * 0.062;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: w * 0.125, display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${w * 0.06}px`, color: ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: s * 0.35, fontFamily: F.dev, fontWeight: 800, fontSize: s }}>
        {time}
        {rec ? <span style={{ width: s * 0.56, height: s * 0.56, borderRadius: "50%", background: L.red, opacity: f % 16 < 10 ? 1 : 0.25 }} /> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: s * 0.3 }}>
        <span style={{ fontFamily: F.en, fontWeight: 800, fontSize: s * 0.8 }}>{net}</span>
        <svg width={s * 1.15} height={s} viewBox="0 0 23 20">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 6} y={15 - i * 5} width={4.4} height={5 + i * 5} rx={1.2} fill={ink} opacity={i < bars ? 1 : 0.28} />
          ))}
        </svg>
        <svg width={s * 1.3} height={s * 0.72} viewBox="0 0 26 14">
          <rect x={0.8} y={0.8} width={21} height={12.4} rx={3} fill="none" stroke={ink} strokeWidth={1.6} />
          <rect x={3} y={3} width={13} height={8} rx={1.4} fill={ink} />
          <rect x={23} y={4.4} width={2.6} height={5.2} rx={1} fill={ink} />
        </svg>
      </div>
    </div>
  );
};

// A generic page that never arrives: skeleton blocks, a stuck bar, a spinner; `fail` 0..1 fades in
// the "page didn't open" state.
export const StuckPage: React.FC<{ w: number; h: number; fail?: number; load?: number; spin?: boolean }> = ({ w, h, fail = 0, load = 0.2, spin = true }) => {
  const f = useCurrentFrame();
  const u = w / 100;
  return (
    <div style={{ position: "absolute", left: 0, top: w * 0.125, width: w, height: h, background: "#f3f6fc" }}>
      <div style={{ position: "absolute", left: 4 * u, right: 4 * u, top: 3 * u, height: 13 * u, borderRadius: 7 * u, background: "#e1e8f5", display: "flex", alignItems: "center", gap: 3 * u, padding: `0 ${5 * u}px` }}>
        <svg width={6 * u} height={6 * u} viewBox="0 0 24 24"><circle cx={10} cy={10} r={7} fill="none" stroke="#6d7c9c" strokeWidth={2.6} /><line x1={15.5} y1={15.5} x2={22} y2={22} stroke="#6d7c9c" strokeWidth={2.6} strokeLinecap="round" /></svg>
        <div style={{ height: 3 * u, width: 42 * u, borderRadius: 2 * u, background: "#c3cee2" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 19 * u, width: w, height: 1.5 * u, background: "#dbe4f3" }}>
        <div style={{ width: `${load * 100}%`, height: "100%", background: fail > 0.5 ? L.red : L.cyan }} />
      </div>
      <div style={{ position: "absolute", left: 4 * u, right: 4 * u, top: 25 * u, opacity: 1 - 0.75 * fail }}>
        {[38, 6, 6, 28, 6, 6, 28].map((hh, i) => (
          <div key={i} style={{ height: hh * u, width: i % 3 === 2 ? "62%" : "100%", marginBottom: 4 * u, borderRadius: 3 * u, background: `linear-gradient(90deg, #dde5f3, rgba(255,255,255,${0.35 + 0.35 * Math.sin(f / 5 - i * 0.7)}), #dde5f3)` }} />
        ))}
      </div>
      {spin && fail < 1 ? (
        <svg width={34 * u} height={34 * u} viewBox="0 0 100 100" style={{ position: "absolute", left: 33 * u, top: h * 0.36, opacity: 1 - fail }}>
          <circle cx={50} cy={50} r={38} fill="rgba(255,255,255,.9)" stroke="#d3def0" strokeWidth={11} />
          <circle cx={50} cy={50} r={38} fill="none" stroke={L.cyan} strokeWidth={11} strokeLinecap="round" strokeDasharray="70 400" transform={`rotate(${f * 13} 50 50)`} />
        </svg>
      ) : null}
      {fail > 0 ? (
        <div style={{ position: "absolute", left: 8 * u, right: 8 * u, top: h * 0.27, padding: `${7 * u}px 0 ${8 * u}px`, borderRadius: 7 * u, background: "#fff", boxShadow: "0 20px 50px -20px rgba(9,23,47,.5)", textAlign: "center", opacity: fail, transform: `scale(${0.8 + 0.2 * fail})` }}>
          <svg width={30 * u} height={26 * u} viewBox="0 0 60 52">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${8 + i * 8} ${18 + i * 9} Q30 ${2 + i * 11} ${52 - i * 8} ${18 + i * 9}`} fill="none" stroke={L.red} strokeWidth={5} strokeLinecap="round" opacity={0.35} />
            ))}
            <circle cx={30} cy={46} r={4.6} fill={L.red} />
            <line x1={10} y1={48} x2={50} y2={6} stroke={L.red} strokeWidth={5.5} strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 11.5 * u, color: L.ink, lineHeight: 1.25 }}>पेज खुलेन</div>
        </div>
      ) : null}
    </div>
  );
};

// ---------- icons (24×24 paths) ----------
export const Ico: React.FC<{ k: "clock" | "pin" | "rec" | "phone" | "ticket" | "shield" | "check" | "x" | "doc" | "save"; s: number; c?: string; bg?: string }> = ({ k, s, c = "#fff", bg = "#0b1a35" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
    {k === "clock" ? (<><circle cx={12} cy={12} r={9} /><path d="M12 7v5l3.4 2" /></>) : null}
    {k === "pin" ? (<><path d="M12 21.5s-7-6.3-7-11.6A7 7 0 0 1 19 9.900c0 5.300-7 11.600-7 11.600z" fill={c} /><circle cx={12} cy={9.8} r={2.7} fill={bg} stroke="none" /></>) : null}
    {k === "rec" ? (<><circle cx={12} cy={12} r={9.2} /><circle cx={12} cy={12} r={4.8} fill={c} stroke="none" /></>) : null}
    {k === "phone" ? <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .700-.2 1z" fill={c} stroke="none" /> : null}
    {k === "ticket" ? (<><path d="M3 7h18v3.300a1.800 1.800 0 0 0 0 3.400V17H3v-3.300a1.800 1.800 0 0 0 0-3.400z" /><path d="M9 10.500h6M9 13.500h4" /></>) : null}
    {k === "shield" ? (<><path d="M12 2.800 20 6v5.500c0 5-3.500 8.300-8 9.700-4.500-1.400-8-4.700-8-9.700V6z" /><path d="m8.600 12 2.400 2.400 4.400-4.700" /></>) : null}
    {k === "check" ? <path d="m4.500 12.500 5 5 10-11" strokeWidth={3.6} /> : null}
    {k === "x" ? <path d="M5.500 5.500l13 13M18.500 5.500l-13 13" strokeWidth={3.600} /> : null}
    {k === "doc" ? (<><path d="M6 2.800h8l4.500 4.500v14H6z" /><path d="M9 11h6M9 15h6" /></>) : null}
    {k === "save" ? <path d="M6 3h12v18l-6-4.600L6 21z" fill={c} /> : null}
  </svg>
);

// Ease a whole scene out (last `n` frames) or in.
export const Curtain: React.FC<{ o: number; c?: string }> = ({ o, c = L.night }) => (o > 0 ? <AbsoluteFill style={{ background: c, opacity: o }} /> : null);
