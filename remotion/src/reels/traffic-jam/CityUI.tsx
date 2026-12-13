// Traffic-jam reel, city animation: overlay UI (glass clock, week calendar, group windows and
// road chips, schedule card, load curves). Deterministic: everything is driven by props.
import React from "react";
import { interpolate } from "remotion";
import { Vignette, type CastKind } from "./Cast";
import { C, clamp, ease, F, ramp } from "./theme";

const DEV_DIGITS = "०१२३४५६७८९";
export const devNum = (s: string | number) => String(s).replace(/[0-9]/g, (d) => DEV_DIGITS[Number(d)]);

export const glass: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(22,38,74,0.78), rgba(11,20,40,0.72))",
  border: "1.5px solid rgba(255,226,160,0.28)",
  boxShadow: "0 18px 50px rgba(3,8,20,0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
  backdropFilter: "blur(14px)",
  WebkitBackdropFilter: "blur(14px)",
};

// ---------------- analog clock ----------------
// minutes: clock time in minutes since midnight (fractional), sec: seconds hand angle source
export const AnalogClock: React.FC<{ minutes: number; sec: number; size: number; label?: string; glow?: number }> = ({
  minutes, sec, size, label, glow = 0,
}) => {
  const hA = ((minutes / 60) % 12) * 30;
  const mA = (minutes % 60) * 6;
  const sA = sec * 6;
  const R = 100;
  const hand = (ang: number, len: number, w: number, col: string, tail = 10) => (
    <g transform={`rotate(${ang})`}>
      <path d={`M${-w / 2} ${tail} L${-w * 0.32} ${-len} Q0 ${-len - w} ${w * 0.32} ${-len} L${w / 2} ${tail} Z`} fill={col} />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="clkFace" cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#2a4274" stopOpacity={0.92} />
          <stop offset="0.6" stopColor="#13234a" stopOpacity={0.9} />
          <stop offset="1" stopColor="#0a1430" stopOpacity={0.94} />
        </radialGradient>
        <linearGradient id="clkGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.goldHi} />
          <stop offset="0.5" stopColor={C.gold} />
          <stop offset="1" stopColor={C.goldDeep} />
        </linearGradient>
        <linearGradient id="clkShine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.28} />
          <stop offset="0.5" stopColor="#fff" stopOpacity={0.02} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <filter id="clkSh" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#020611" floodOpacity="0.6" />
        </filter>
      </defs>
      {glow > 0 ? <circle r={R + 18} fill="none" stroke={C.gold} strokeWidth={6} opacity={glow * 0.5} /> : null}
      <circle r={R + 8} fill="url(#clkGold)" filter="url(#clkSh)" />
      <circle r={R + 2} fill="#0b1428" />
      <circle r={R} fill="url(#clkFace)" />
      {Array.from({ length: 60 }).map((_, i) => {
        const big = i % 5 === 0;
        const a = (i * 6 * Math.PI) / 180;
        const r0 = big ? R - 15 : R - 8, r1 = R - 3;
        return (
          <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * r1} y2={-Math.cos(a) * r1}
            stroke={big ? C.goldHi : "#8fa2c8"} strokeWidth={big ? 3.2 : 1.2} strokeLinecap="round" opacity={big ? 1 : 0.6} />
        );
      })}
      {[12, 3, 6, 9].map((n) => {
        const a = ((n % 12) * 30 * Math.PI) / 180;
        return (
          <text key={n} x={Math.sin(a) * (R - 31)} y={-Math.cos(a) * (R - 31)} textAnchor="middle" dominantBaseline="central"
            fontFamily={F.dev} fontWeight={800} fontSize={22} fill={C.cream}>{devNum(n)}</text>
        );
      })}
      {label ? (
        <text x={0} y={38} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={17} fill={C.goldHi} opacity={0.95}>{label}</text>
      ) : null}
      {hand(hA, 52, 9, "url(#clkGold)")}
      {hand(mA, 78, 6.5, "url(#clkGold)")}
      <g transform={`rotate(${sA})`}>
        <line x1={0} y1={18} x2={0} y2={-86} stroke={C.redSoft} strokeWidth={2.2} strokeLinecap="round" />
        <circle cx={0} cy={18} r={4} fill={C.redSoft} />
      </g>
      <circle r={7} fill="url(#clkGold)" />
      <circle r={2.6} fill="#0b1428" />
      <path d={`M${-R * 0.92} ${-R * 0.1} A ${R} ${R} 0 0 1 ${R * 0.92} ${-R * 0.1} Q 0 ${-R * 0.42} ${-R * 0.92} ${-R * 0.1} Z`} fill="url(#clkShine)" />
    </svg>
  );
};

// ticking second hand: snaps forward with a tiny overshoot every `every` frames
export const tickSec = (f: number, every = 15, start = 0) => {
  const n = Math.floor(f / every);
  const t = (f % every) / every;
  const snap = t < 0.25 ? interpolate(t, [0, 0.12, 0.25], [0, 1.15, 1], clamp) : 1;
  return start + n + snap;
};

// ---------------- week calendar ----------------
const DAYS: [string, string][] = [
  ["सोम", "MON"], ["मंगल", "TUE"], ["बुध", "WED"], ["बिही", "THU"], ["शुक्र", "FRI"], ["शनि", "SAT"], ["आइत", "SUN"],
];
export const WeekCalendar: React.FC<{ f: number; sat: number; sun: number; bida: number; mon?: number }> = ({ f, sat, sun, bida, mon = 1e9 }) => {
  const cellW = 118, gap = 10;
  const work = ramp(f, bida, bida + 14);
  return (
    <div style={{ ...glass, borderRadius: 30, padding: "22px 26px 26px", width: 7 * cellW + 6 * gap + 52 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: C.cream }}>यो हप्ता</div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 18, letterSpacing: 3, color: C.textDim }}>WEEK</div>
      </div>
      <div style={{ display: "flex", gap }}>
        {DAYS.map(([np, en], i) => {
          const hol = i === 5 ? ramp(f, sat - 2, sat + 8, ease.snap) : i === 6 ? ramp(f, sun - 2, sun + 8, ease.snap) : 0;
          const wk = i < 5 ? ramp(f, bida + i * 2, bida + i * 2 + 10) : 0;
          const mo = i === 0 ? ramp(f, mon - 2, mon + 8, ease.snap) : 0; // Monday morning: back to work
          const pop = 1 + 0.12 * Math.sin(Math.min(1, hol) * Math.PI) + 0.14 * Math.sin(Math.min(1, mo) * Math.PI);
          const bg = hol > 0 ? `rgba(229,56,59,${0.18 + hol * 0.62})` : mo > 0 ? `rgba(232,185,84,${0.12 + mo * 0.6})` : `rgba(255,255,255,${0.05 + wk * 0.05})`;
          return (
            <div key={en} style={{
              width: cellW, height: 132, borderRadius: 20, background: bg, transform: `scale(${pop})`,
              border: `1.5px solid ${hol > 0.3 ? "rgba(255,140,130,0.9)" : mo > 0.3 ? C.goldHi : wk > 0.3 ? "rgba(232,185,84,0.55)" : "rgba(255,255,255,0.12)"}`,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative",
              boxShadow: hol > 0.3 ? `0 0 ${24 * hol}px rgba(229,56,59,0.55)` : mo > 0.3 ? `0 0 ${28 * mo}px rgba(232,185,84,0.7)` : "none",
            }}>
              <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: mo > 0.5 ? C.ink950 : C.cream, lineHeight: 1.05 }}>{np}</div>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 15, letterSpacing: 2, color: hol > 0.3 ? "#ffd9d4" : C.textDim, marginTop: 4 }}>{en}</div>
              {hol > 0 ? (
                <div style={{
                  position: "absolute", bottom: -16, left: "50%", transform: `translateX(-50%) scale(${0.6 + hol * 0.4})`, opacity: Math.min(1, hol * 1.6),
                  background: C.jam, color: "#fff", fontFamily: F.dev, fontWeight: 800, fontSize: 22, padding: "1px 14px 3px", borderRadius: 999,
                  boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
                }}>बिदा</div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div style={{ position: "relative", height: 40, marginTop: 20 }}>
        <div style={{
          position: "absolute", left: 0, top: 6, height: 6, borderRadius: 3, width: (5 * cellW + 4 * gap) * work,
          background: `linear-gradient(90deg, ${C.goldDeep}, ${C.goldHi})`,
        }} />
        <div style={{
          position: "absolute", left: (5 * cellW + 4 * gap) / 2, top: 14, transform: "translateX(-50%)", opacity: work,
          fontFamily: F.dev, fontWeight: 800, fontSize: 25, color: C.goldHi, whiteSpace: "nowrap",
        }}>कार्य दिन · सबै एकै समयमा</div>
      </div>
    </div>
  );
};

// ---------------- group window (vignette) and road chip ----------------
export type GroupInfo = { kind: CastKind; np: string; en: string; color: string };
export const GROUPS: Record<string, GroupInfo> = {
  govt: { kind: "govt", np: "सरकारी कार्यालय", en: "Government office", color: "#7fb3ff" },
  school: { kind: "school", np: "स्कूल बस", en: "School bus", color: "#f2c230" },
  parents: { kind: "parents", np: "अभिभावक", en: "Parents", color: "#ff9fb0" },
  private: { kind: "private", np: "निजी कार्यालय", en: "Private office", color: "#9be3c0" },
  it: { kind: "it", np: "IT कम्पनी", en: "IT company", color: "#c4a8ff" },
};

export const GroupWindow: React.FC<{ g: GroupInfo; t: number; w: number }> = ({ g, t, w }) => {
  const h = (w * 300) / 420;
  return (
    <div style={{ width: w, position: "relative" }}>
      <div style={{ ...glass, borderRadius: 30, padding: 8, overflow: "hidden" }}>
        <div style={{ width: w - 16, height: h - 16 * (300 / 420), borderRadius: 23, overflow: "hidden", position: "relative" }}>
          <Vignette kind={g.kind} t={t} />
        </div>
      </div>
      <div style={{
        position: "absolute", left: 18, bottom: -26, display: "flex", alignItems: "center", gap: 10,
        background: C.ink950, border: `1.5px solid ${g.color}`, borderRadius: 999, padding: "4px 18px 7px 12px",
        boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
      }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: g.color, boxShadow: `0 0 10px ${g.color}` }} />
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 32, color: C.cream, lineHeight: 1.1, whiteSpace: "nowrap" }}>{g.np}</div>
      </div>
    </div>
  );
};

// docked chip on a road: thumbnail + label + live congestion dot
export const RoadChip: React.FC<{ g: GroupInfo; t: number; cong: string; badge?: React.ReactNode; dim?: number }> = ({ g, t, cong, badge, dim = 0 }) => (
  <div style={{
    ...glass, display: "flex", alignItems: "center", gap: 10, borderRadius: 22, padding: "6px 14px 6px 6px",
    border: `1.5px solid ${g.color}88`, opacity: 1 - dim * 0.35,
  }}>
    <div style={{ width: 76, height: 54, borderRadius: 16, overflow: "hidden", flexShrink: 0, position: "relative" }}>
      <div style={{ position: "absolute", left: -3, top: -3, width: 82, height: 60 }}>
        <Vignette kind={g.kind} t={t} />
      </div>
    </div>
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 25, color: C.cream, lineHeight: 1.05, whiteSpace: "nowrap" }}>{g.np}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 3 }}>
        <div style={{ width: 11, height: 11, borderRadius: 6, background: cong, boxShadow: `0 0 8px ${cong}` }} />
        {badge ?? <div style={{ fontFamily: F.en, fontWeight: 700, fontSize: 14, letterSpacing: 1, color: C.textDim }}>{g.en.toUpperCase()}</div>}
      </div>
    </div>
  </div>
);

export const Pill: React.FC<{ children: React.ReactNode; color?: string; bg?: string; size?: number; style?: React.CSSProperties }> = ({
  children, color = C.cream, bg = "rgba(11,20,40,0.72)", size = 24, style,
}) => (
  <div style={{
    display: "inline-flex", alignItems: "center", gap: 8, background: bg, color, borderRadius: 999,
    padding: `${size * 0.18}px ${size * 0.7}px ${size * 0.28}px`, fontFamily: F.dev, fontWeight: 800, fontSize: size,
    border: "1.5px solid rgba(255,226,160,0.3)", whiteSpace: "nowrap", boxShadow: "0 8px 22px rgba(0,0,0,0.35)", ...style,
  }}>{children}</div>
);

// ---------------- load curves (illustrative shape only, no numbers) ----------------
const bell = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2);
// x: hours (8..11). same = everyone at 9:00; spread = 8:30, 9:00, 10:00 + flexible IT
export const loadSame = (x: number) => 4 * bell(x, 9.0, 0.28) + 0.25;
export const loadSpread = (x: number) =>
  1.25 * bell(x, 8.5, 0.24) + 1.0 * bell(x, 9.0, 0.24) + 1.0 * bell(x, 10.0, 0.26) + 0.55 * bell(x, 9.4, 0.85) + 0.25;

export const LoadCurve: React.FC<{ fn: (x: number) => number; reveal: number; color: string; w: number; h: number; ref0?: number; showRef?: number }> = ({
  fn, reveal, color, w, h, ref0, showRef = 0,
}) => {
  const x0 = 7.75, x1 = 11;
  const maxY = 4.4;
  const pad = 30;
  const X = (x: number) => pad + ((x - x0) / (x1 - x0)) * (w - pad * 1.4);
  const Y = (y: number) => h - 34 - (y / maxY) * (h - 60);
  const n = 70;
  const xr = x0 + (x1 - x0) * reveal;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((xr - x0) * i) / n;
    pts.push(`${X(x).toFixed(1)},${Y(fn(x)).toFixed(1)}`);
  }
  const line = `M${pts.join("L")}`;
  const area = `${line}L${X(xr).toFixed(1)},${Y(0)}L${X(x0)},${Y(0)}Z`;
  const gid = `lc${color.replace("#", "")}`;
  return (
    <svg width={w} height={h}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.55} />
          <stop offset="1" stopColor={color} stopOpacity={0.04} />
        </linearGradient>
      </defs>
      <line x1={X(x0)} y1={Y(0)} x2={X(x1)} y2={Y(0)} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
      {[8, 9, 10, 11].map((t) => (
        <g key={t}>
          <line x1={X(t)} y1={Y(0)} x2={X(t)} y2={Y(0) + 7} stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
          <text x={X(t)} y={Y(0) + 26} textAnchor="middle" fontFamily={F.en} fontWeight={700} fontSize={17} fill={C.textDim}>{`${t}:00`}</text>
        </g>
      ))}
      {ref0 !== undefined && showRef > 0 ? (
        <line x1={X(x0)} y1={Y(ref0)} x2={X(x1)} y2={Y(ref0)} stroke={C.jam} strokeWidth={2} strokeDasharray="8 8" opacity={showRef * 0.9} />
      ) : null}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
      {reveal > 0.02 ? <circle cx={X(xr)} cy={Y(fn(xr))} r={7} fill={color} stroke="#fff" strokeWidth={2} /> : null}
    </svg>
  );
};
