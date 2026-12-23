import React from "react";
import { useCurrentFrame } from "remotion";
import { F, clamp, ease, ramp } from "../traffic-jam/theme";
import { interpolate } from "remotion";
import { devNum, sp } from "../internet-4g/EvParts";

// Our own Nepali wall calendar, laid out from the real months (पुस and कात्तिक २०८३).
export type Month = { title: string; sub: string; first: number; days: number; red: number[]; en: [number, number]; prev: number };
// first = weekday column of day 1 (0 = आइत); en = [AD date of day 1, days in that AD month]; prev = last day of the previous month
export const POUSH: Month = { title: "पुस २०८३", sub: "Dec / Jan 2026–27", first: 3, days: 30, red: [4, 5, 9, 10, 11, 12, 15, 18, 19, 25, 26, 27], en: [16, 31], prev: 29 };
export const KARTIK: Month = { title: "कात्तिक २०८३", sub: "Oct / Nov 2026", first: 0, days: 30, red: [1, 2, 3, 4, 5, 6, 7, 8, 14, 15, 21, 22, 23, 24, 25, 26, 28, 29, 30], en: [18, 31], prev: 31 };
export const WEEK = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
export const RED = "#d8232f";

export const CAL_W = 1000, HEAD = 176, WK = 62;
export const cellW = (CAL_W - 40) / 7;
export const cellAt = (m: Month, d: number, rowH = 138) => {
  const i = m.first + d - 1;
  return { x: 20 + (i % 7) * cellW, y: HEAD + WK + Math.floor(i / 7) * rowH, w: cellW, h: rowH };
};
export const calH = (m: Month, rowH = 138) => HEAD + WK + Math.ceil((m.first + m.days) / 7) * rowH + 24;

// redAt: frame a red date turns red (default: printed red). work: colour the working days from this frame.
export const MonthPage: React.FC<{ m: Month; rowH?: number; redAt?: (d: number) => number; workAt?: (d: number) => number; hot?: (d: number) => number; dim?: number; style?: React.CSSProperties; hide?: number[] }> = ({ m, rowH = 138, redAt, workAt, hot, dim = 0, style, hide = [] }) => {
  const f = useCurrentFrame();
  const H = calH(m, rowH);
  const rows = Math.ceil((m.first + m.days) / 7);
  return (
    <div style={{ position: "absolute", width: CAL_W, height: H, borderRadius: 30, background: "#fffdf9", boxShadow: "0 60px 130px -40px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.2)", ...style }}>
      {/* header + spiral holes */}
      <div style={{ position: "absolute", inset: 0, bottom: "auto", height: HEAD, borderRadius: "30px 30px 0 0", background: "linear-gradient(115deg, #e02a38 0%, #b9131f 78%)", overflow: "hidden" }}>
        <svg width={CAL_W} height={HEAD} style={{ position: "absolute", inset: 0, opacity: 0.2 }}>
          <path d={`M0 ${HEAD} L150 78 L230 118 L330 40 L420 104 L500 62 L640 128 L760 52 L860 112 L1000 60 V${HEAD} Z`} fill="#fff" />
        </svg>
        <div style={{ position: "absolute", left: 44, top: 42, fontFamily: F.dev, fontWeight: 800, fontSize: 92, lineHeight: 1.1, color: "#fff", whiteSpace: "nowrap" }}>{m.title}</div>
        <div style={{ position: "absolute", right: 40, top: 86, fontFamily: F.en, fontWeight: 800, fontSize: 33, color: "rgba(255,255,255,.88)" }}>{m.sub}</div>
      </div>
      {Array.from({ length: 11 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 62 + i * 85, top: -22, width: 15, height: 58, borderRadius: 9, background: "linear-gradient(90deg,#6d7687,#f4f7fc 45%,#7b8596)", boxShadow: "0 4px 6px rgba(0,0,0,.35)" }} />
      ))}
      {WEEK.map((w, i) => (
        <div key={w} style={{ position: "absolute", left: 20 + i * cellW, top: HEAD + 6, width: cellW, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 34, color: i === 0 || i === 6 ? RED : "#525d75" }}>{w}</div>
      ))}
      {Array.from({ length: rows * 7 }).map((_, i) => {
        const d = i - m.first + 1;
        const inM = d >= 1 && d <= m.days;
        const x = 20 + (i % 7) * cellW;
        const y = HEAD + WK + Math.floor(i / 7) * rowH;
        const isRed = inM && m.red.includes(d);
        const rp = isRed ? (redAt ? ramp(f, redAt(d), redAt(d) + 5) : 1) : 0;
        const pop = isRed && redAt ? sp(f, redAt(d), { damping: 9, stiffness: 260 }) : 1;
        const wp = inM && !isRed && workAt ? sp(f, workAt(d), { damping: 10, stiffness: 240 }) : 0;
        const hp = inM && hot ? hot(d) : 0;
        if (inM && hide.includes(d)) return <div key={i} style={{ position: "absolute", left: x + 4, top: y + 4, width: cellW - 8, height: rowH - 8, borderRadius: 16, background: "#ffe1e2" }} />;
        const en = ((m.en[0] - 1 + d - 1) % m.en[1]) + 1;
        return (
          <div key={i} style={{ position: "absolute", left: x + 4, top: y + 4, width: cellW - 8, height: rowH - 8, borderRadius: 16, opacity: (inM ? 1 : 0.3) * (1 - dim * (wp > 0 ? 0 : 1)), background: hp > 0 ? `rgba(255,65,77,${hp})` : redAt && isRed ? `rgba(255,65,77,${0.94 * rp})` : wp > 0 ? `rgba(55,233,176,${Math.min(1, wp)})` : isRed ? "#fff1f0" : "#f5f7fb", transform: `scale(${redAt && isRed ? (rp > 0 ? 0.82 + 0.18 * pop : 1) : wp > 0 ? 0.9 + 0.12 * wp : 1})`, boxShadow: wp > 0 ? "0 14px 34px -12px rgba(16,140,100,.8)" : undefined, zIndex: wp > 0 ? 2 : 1 }}>
            <div style={{ textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: rowH * 0.56, lineHeight: `${rowH * 0.86}px`, color: hp > 0.5 || (redAt && rp > 0.5) ? "#fff" : isRed && !redAt ? RED : wp > 0.3 ? "#04382a" : "#1c2740" }}>
              {devNum(inM ? d : d < 1 ? m.prev + d : d - m.days)}
            </div>
            <div style={{ position: "absolute", right: 10, top: 4, fontFamily: F.en, fontWeight: 700, fontSize: 19, color: hp > 0.5 || (redAt && rp > 0.5) ? "rgba(255,255,255,.85)" : "#8b94a9" }}>{inM ? en : ""}</div>
          </div>
        );
      })}
    </div>
  );
};

// One date card that flips open (paper back first) and takes a "बिदा" stamp.
export const DayCard: React.FC<{ at: number; n: string; day: string; ad: string; note: string; x: number; y: number; w: number; h: number; from?: { x: number; y: number }; tilt?: number; stampAt?: number; k?: number }> = ({ at, n, day, ad, note, x, y, w, h, from, tilt = 0, stampAt = at + 7, k = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = sp(f, at, { damping: 13, stiffness: 170, mass: 0.8 });
  const fl = ramp(f, at, at + 9, ease.inOut);
  const st = sp(f, stampAt, { damping: 11, stiffness: 320, mass: 0.6 });
  const px = from ? from.x + (x - from.x) * s : x;
  const py = from ? from.y + (y - from.y) * s : y;
  const front = fl > 0.5;
  const u = w / 470;
  const small = k; // 1 = compact (top strip)
  return (
    <div style={{ position: "absolute", left: px, top: py, width: w, height: h, perspective: 1400 }}>
      <div style={{ position: "absolute", inset: 0, transform: `rotateZ(${tilt * s}deg) rotateY(${(1 - fl) * 180}deg) scale(${0.4 + 0.6 * Math.min(1.08, s)})` }}>
        {front ? (
          <div style={{ position: "absolute", inset: 0, borderRadius: 34 * u, background: "#fffdf9", boxShadow: "0 40px 80px -30px rgba(0,0,0,.85)", overflow: "hidden" }}>
            <div style={{ height: 84 * u, background: "linear-gradient(110deg,#ff4a55,#cf1a28)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 47 * u, color: "#fff", lineHeight: 1 }}>{day}</div>
            <div style={{ textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: (small ? 176 : 200) * u, lineHeight: 1.12, color: RED }}>{n}</div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: (small ? 12 : 16) * u, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: (note.length > 16 ? 29 : 33) * u, color: "#37415a", whiteSpace: "nowrap" }}>{note}</div>
            <div style={{ position: "absolute", left: 22 * u, top: 96 * u, fontFamily: F.en, fontWeight: 800, fontSize: 24 * u, color: "#8a93a8" }}>{ad}</div>
            {st > 0 && !small ? (
              <div style={{ position: "absolute", right: 14 * u, top: 104 * u, padding: `${2 * u}px ${15 * u}px ${7 * u}px`, borderRadius: 12 * u, border: `${5 * u}px solid ${RED}`, color: RED, fontFamily: F.dev, fontWeight: 800, fontSize: 38 * u, lineHeight: 1.2, transform: `rotate(12deg) scale(${interpolate(st, [0, 1], [2.4, 1], clamp)})`, opacity: Math.min(1, st * 2), background: "rgba(255,253,249,.7)" }}>बिदा</div>
            ) : null}
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, borderRadius: 34 * u, background: "linear-gradient(120deg,#f0e9dc,#d9cfbd)", transform: "rotateY(180deg)" }} />
        )}
      </div>
    </div>
  );
};

// Celebration paper: ribbons and marigold petals from two corners.
export const Confetti: React.FC<{ at: number; n?: number; life?: number; seed?: number; o?: number }> = ({ at, n = 70, life = 80, seed = 2, o = 1 }) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0 || k > life) return null;
  const R = (i: number) => { const v = Math.sin(seed * 91.7 + i * 47.3) * 43758.5; return v - Math.floor(v); };
  const col = ["#FFD447", "#FF414D", "#37E9B0", "#ffffff", "#3185FF", "#ff9d2e"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o * interpolate(k, [life - 18, life], [1, 0], clamp), pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const left = i % 2 === 0;
        const a = (left ? -1.15 : -Math.PI + 1.15) + (R(i) - 0.5) * 1.0;
        const v = 34 + R(i + 100) * 44;
        const d = v * 14 * (1 - Math.exp(-k / 14));
        const x = (left ? -20 : 1100) + Math.cos(a) * d + Math.sin(k / 9 + i) * 18;
        const y = 1500 + Math.sin(a) * d + 0.32 * k * k * (0.5 + R(i + 7));
        const w = 14 + R(i + 3) * 18;
        const flat = Math.abs(Math.cos(k / (4 + R(i) * 4) + i));
        return i % 5 === 0 ? <circle key={i} cx={x} cy={y} r={w * 0.55} fill="#ff9d2e" opacity={0.95} /> : <rect key={i} x={-w / 2} y={-w * 0.32} width={w} height={w * 0.64 * (0.25 + 0.75 * flat)} fill={col[i % 6]} transform={`translate(${x} ${y}) rotate(${k * (4 + R(i) * 9) + i * 40})`} rx={2} />;
      })}
    </svg>
  );
};
