import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { L, Paper, Proposed, StepRow, usePop } from "./ui";

// Accountability: every emergency call leaves a record (proposed). Four ticked stages and three
// tiles (Response Time, Responsibility, Review). No numbers are invented: the timers show that time is
// recorded, not a value. Then the pause on "जिम्मेवार को हो?".

export const ledgerCues = () => {
  const s = scenes();
  return {
    from: s.ledger,
    to: s.govt,
    every: at("अनि हरेक"),
    record: at("record होस्"),
    picked: at("फोन उठ्यो"),
    when2: at("कति समयमा", 2),
    arrived: at("पुग्यो"),
    neglect: at("लापरबाही"),
    who: at("जिम्मेवार"),
  };
};

const Stopwatch: React.FC<{ f: number; run: [number, number]; size?: number }> = ({ f, run, size = 74 }) => {
  const t = interpolate(f, run, [0, 1], clamp);
  const a = t * 720;
  return (
    <svg width={size} height={size} viewBox="-50 -56 100 106">
      <rect x={-8} y={-56} width={16} height={10} rx={3} fill={L.ink} />
      <circle r={42} fill="#fff" stroke={L.ink} strokeWidth={6} />
      <path d={`M 0 0 L 0 -36 A 36 36 0 ${a % 360 > 180 ? 1 : 0} 1 ${Math.sin((a % 360) * Math.PI / 180) * 36} ${-Math.cos((a % 360) * Math.PI / 180) * 36} Z`} fill={L.blueSoft} opacity={t > 0 && t < 1 ? 1 : 0} />
      <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 32} y2={-Math.cos((a * Math.PI) / 180) * 32} stroke={L.red} strokeWidth={4} strokeLinecap="round" />
      <circle r={5} fill={L.ink} />
    </svg>
  );
};

export const Ledger: React.FC = () => {
  const f = useCurrentFrame();
  const c = ledgerCues();
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);
  const card = usePop(c.from + 2, true);
  const q = ramp(f, c.who - 4, c.who + 10, ease.out);
  const caret = Math.floor(f / 12) % 2 === 0 ? 1 : 0;
  const tiles: { en: string; np: string; at: number; icon: React.ReactNode }[] = [
    { en: "Response Time", np: "समय रेकर्ड", at: c.picked - 4, icon: <Stopwatch f={f} run={[c.picked - 4, c.arrived + 10]} /> },
    {
      en: "Responsibility",
      np: "को जिम्मेवार",
      at: c.neglect - 2,
      icon: (
        <svg width={74} height={74} viewBox="0 0 24 24">
          <circle cx={12} cy={8} r={4.6} fill={L.ink} />
          <path d="M3 21.5 C4 15.8 7.6 13.6 12 13.6 C16.4 13.6 20 15.8 21 21.5 Z" fill={L.ink} />
        </svg>
      ),
    },
    {
      en: "Review",
      np: "समीक्षा",
      at: c.neglect + 6,
      icon: (
        <svg width={74} height={74} viewBox="0 0 24 24">
          <rect x={4.5} y={3.5} width={15} height={18} rx={2.4} fill="none" stroke={L.ink} strokeWidth={2} />
          <rect x={8.5} y={2} width={7} height={3.6} rx={1.2} fill={L.ink} />
          <path d="M8 11 h8 M8 14.5 h8 M8 18 h5" stroke={L.ink} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      ),
    },
  ];
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out) }}>
      <Paper drift={(f - c.from) * 0.5} dim={q * 0.55} />
      <div style={{ position: "absolute", left: 60, top: 236, fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: L.ink, opacity: ramp(f, c.from, c.from + 10) }}>
        हरेक कलको <span style={{ color: L.blue }}>record</span>
      </div>
      <div style={{ position: "absolute", left: 60, top: 318 }}>
        <Proposed at={c.every + 4} />
      </div>

      {/* the record card */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 410, opacity: Math.min(1, card * 1.4), transform: `translateY(${(1 - card) * 60}px) scale(${1 - q * 0.04})` }}>
        <div style={{ borderRadius: 36, background: L.card, border: `1.5px solid ${L.line}`, boxShadow: "0 50px 90px -30px rgba(14,26,51,.45)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 32px", background: L.ink }}>
            <div>
              <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: 0.5 }}>Emergency Call Record</div>
              <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,.65)" }}>उदाहरण कल · काल्पनिक</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: F.en, fontWeight: 800, fontSize: 20, color: "#ff8a80", letterSpacing: 2 }}>
              <span style={{ width: 12, height: 12, borderRadius: 99, background: "#ff5a52", opacity: 0.5 + 0.5 * Math.sin(f / 3) }} />
              REC
            </div>
          </div>
          <div style={{ padding: "30px 34px", display: "flex", flexDirection: "column", gap: 22 }}>
            <StepRow label="Call Received" sub="फोन उठ्यो" on={c.record - 4} done={c.picked} size={36} />
            <StepRow label="Response Assigned" sub="टोली तोकियो" on={c.picked + 2} done={c.when2} size={36} />
            <StepRow label="Assistance Arrived" sub="प्रहरी पुग्यो" on={c.when2} done={c.arrived + 2} size={36} />
            <StepRow label="Follow-up Completed" sub="पछिसम्म सम्पर्क" on={c.arrived + 4} done={c.arrived + 14} size={36} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
          {tiles.map((t) => {
            const p = ramp(f, t.at, t.at + 10, ease.snap);
            return (
              <div key={t.en} style={{ flex: 1, padding: "20px 12px 18px", borderRadius: 28, background: L.card, border: `1.5px solid ${L.line}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: 0.35 + 0.65 * p, transform: `translateY(${(1 - p) * 16}px)` }}>
                {t.icon}
                <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 24, color: L.ink }}>{t.en}</div>
                <div style={{ fontFamily: F.dev, fontWeight: 600, fontSize: 22, color: L.sub }}>{t.np}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* the pause: who is responsible? */}
      {q > 0 ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 760, opacity: q, transform: `scale(${0.92 + 0.08 * q})` }}>
          <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 168, color: "#fff", textAlign: "center", lineHeight: 1.05, textShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
            जिम्मेवार <span style={{ color: C.goldHi }}>को?</span>
          </div>
          <div style={{ margin: "40px auto 0", width: 700, padding: "20px 26px", borderRadius: 22, background: "rgba(255,253,248,.96)", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 30, color: L.sub }}>जिम्मेवार अधिकारी:</div>
            <div style={{ flex: 1, height: 44, borderBottom: `3px dashed ${L.faint}`, position: "relative" }}>
              <div style={{ position: "absolute", left: 6, top: 4, width: 4, height: 38, background: L.ink, opacity: caret }} />
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
