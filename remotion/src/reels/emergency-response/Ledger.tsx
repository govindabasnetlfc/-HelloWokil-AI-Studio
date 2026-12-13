import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, findPhrase, scenes, toFrame, WORDS } from "./timing";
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
    ifso: at("भयो भने"),
    who: at("जिम्मेवार"),
    ko: at("को हो"),
    ho: toFrame(WORDS[findPhrase("को हो")!.i + 1].s),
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
  const dark = ramp(f, c.ifso, c.ifso + 10, ease.out);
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
      <div style={{ position: "absolute", left: 60, right: 60, top: 410, opacity: Math.min(1, card * 1.4), transform: `translateY(${(1 - card) * 60}px) scale(${1 - q * 0.06})`, filter: dark > 0 ? `blur(${dark * 10}px)` : undefined }}>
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

      {/* the pause: who is responsible? — full-screen kinetic type */}
      {dark > 0 ? <WhoOverlay f={f} c={c} dark={dark} /> : null}
    </AbsoluteFill>
  );
};

// "जिम्मेवार को?" — the question lands word by word with the voice: the screen goes dark on
// "भयो भने", "जिम्मेवार" slams in (shake), "को?" is stamped in gold with a shockwave, a red sweep on
// "हो?", and an empty "जिम्मेवार अधिकारी" field with a blinking caret.
const shake = (f: number, a: number, amp: number, len = 10) => {
  const k = f - a;
  if (k < 0 || k > len) return [0, 0];
  const d = (1 - k / len) * amp;
  return [Math.sin(k * 2.7) * d, Math.cos(k * 3.3) * d * 0.7];
};
const ROW = "जिम्मेवार को?  ·  ";
const WhoOverlay: React.FC<{ f: number; c: ReturnType<typeof ledgerCues>; dark: number }> = ({ f, c, dark }) => {
  const w1 = ramp(f, c.who, c.who + 7, ease.out); // slam
  const w2 = ramp(f, c.ko, c.ko + 6, ease.out); // stamp
  const sweep = ramp(f, c.ho, c.ho + 8, ease.inOut);
  const field = ramp(f, c.ho + 2, c.ho + 12, ease.snap);
  const kick = ramp(f, c.ifso, c.ifso + 8, ease.out);
  const [s1x, s1y] = shake(f, c.who + 5, 16);
  const [s2x, s2y] = shake(f, c.ko + 4, 22);
  const sx = s1x + s2x, sy = s1y + s2y;
  const caret = Math.floor(f / 8) % 2 === 0 ? 1 : 0;
  const wave = f - (c.ko + 4);
  const flash = Math.max(0, 1 - Math.abs(f - (c.who + 5)) / 4) * 0.25 + Math.max(0, 1 - Math.abs(f - (c.ko + 4)) / 4) * 0.3;
  const drift = (f - c.ifso) * 2.2;
  return (
    <AbsoluteFill style={{ opacity: dark, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, #16224a 0%, #070c1c 60%, #03050c 100%)" }} />
      {/* outlined rows drift behind */}
      <AbsoluteFill style={{ transform: "rotate(-8deg) scale(1.3)", opacity: 0.9 }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 60 + i * 210,
              left: -1200 + ((i % 2 ? drift : -drift) % 900),
              whiteSpace: "nowrap",
              fontFamily: F.dev,
              fontWeight: 800,
              fontSize: 150,
              color: "transparent",
              WebkitTextStroke: `2px rgba(232,185,84,${i === 4 ? 0 : 0.1})`,
            }}
          >
            {ROW.repeat(6)}
          </div>
        ))}
      </AbsoluteFill>
      {/* a huge slow "?" */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 1300, lineHeight: 1, color: "rgba(232,185,84,.07)", transform: `rotate(${-10 + (f - c.ifso) * 0.25}deg) scale(${1 + w2 * 0.06})` }}>?</div>
      {/* flash on impact */}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        {/* kicker */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: F.dev, fontWeight: 700, fontSize: 54, color: "rgba(255,255,255,.75)", opacity: kick, transform: `translateY(${(1 - kick) * 20}px)`, letterSpacing: 1 }}>
          <span style={{ color: "#ff6b5e" }}>लापरबाही</span> भयो भने…
        </div>
        {/* जिम्मेवार */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 650,
            textAlign: "center",
            fontFamily: F.dev,
            fontWeight: 800,
            fontSize: 200,
            lineHeight: 1.1,
            color: "#fff",
            opacity: w1,
            letterSpacing: (1 - w1) * 40,
            transform: `scale(${2.4 - 1.4 * w1})`,
            filter: `blur(${(1 - w1) * 18}px)`,
            textShadow: "0 0 40px rgba(255,255,255,.35), 0 18px 50px rgba(0,0,0,.6)",
          }}
        >
          जिम्मेवार
        </div>
        {/* shockwave behind को? */}
        {wave >= 0 && wave < 22 ? (
          <div style={{ position: "absolute", left: 540, top: 1060, width: 0, height: 0 }}>
            {[0, 6].map((d) => {
              const t = Math.max(0, Math.min(1, (wave - d) / 16));
              return t > 0 ? <div key={d} style={{ position: "absolute", left: -60 - t * 420, top: -60 - t * 420, width: 120 + t * 840, height: 120 + t * 840, borderRadius: 999, border: `${8 * (1 - t) + 2}px solid rgba(255,214,120,${(1 - t) * 0.8})` }} /> : null;
            })}
          </div>
        ) : null}
        {/* को? */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 900,
            textAlign: "center",
            fontFamily: F.dev,
            fontWeight: 800,
            fontSize: 300,
            lineHeight: 1,
            opacity: Math.min(1, w2 * 1.5),
            transform: `rotate(${-14 + 10 * w2}deg) scale(${3 - 2 * w2})`,
          }}
        >
          <span style={{ background: `linear-gradient(180deg, ${C.goldHi} 0%, #f5c862 55%, #c99a3a 100%)`, WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 30px rgba(255,200,90,.55))" }}>को?</span>
        </div>
        {/* red sweep on हो? */}
        <div style={{ position: "absolute", left: 300, top: 1240, width: 480 * sweep, height: 16, borderRadius: 8, background: "#e3141f", boxShadow: "0 0 24px rgba(227,20,31,.7)" }} />
        {/* the empty field */}
        <div style={{ position: "absolute", left: 120, right: 120, top: 1300, opacity: field, transform: `translateY(${(1 - field) * 30}px)` }}>
          <div style={{ padding: "22px 28px", borderRadius: 26, background: "rgba(255,255,255,.08)", border: "1.5px solid rgba(255,255,255,.22)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,.8)" }}>जिम्मेवार अधिकारी:</div>
            <div style={{ flex: 1, height: 48, borderBottom: "3px dashed rgba(255,255,255,.35)", position: "relative" }}>
              <div style={{ position: "absolute", left: 6, top: 4, width: 5, height: 42, background: C.goldHi, opacity: caret }} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
