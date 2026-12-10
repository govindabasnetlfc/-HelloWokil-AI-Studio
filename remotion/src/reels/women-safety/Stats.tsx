import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { at } from "./timing";
import { Backdrop } from "./ui";

// "४ महिना" → "करिब २,८०० उजुरी" as 2,800 real dots (one per complaint), the label staying on
// screen with the number; at "कतिले समयमै सुरक्षा पाए?" the question replaces the number and the
// dots turn to "status unknown". It never says all were blackmail or all were ignored.
const COLS = 56;
const ROWS = 50; // 56 × 50 = 2,800
const GAP = 16;
const DEV = "०१२३४५६७८९";
const dev = (n: number) => {
  const s = Math.round(n).toString();
  const withComma = s.length > 3 ? `${s.slice(0, -3)},${s.slice(-3)}` : s;
  return withComma.replace(/\d/g, (d) => DEV[+d]);
};

export const Stats: React.FC<{ from: number; end: number }> = ({ from, end }) => {
  const f = useCurrentFrame();
  const months = at("चार महिनामा");
  const women = at("महिलामाथि");
  const digital = at("digital");
  const karib = at("करिब");
  const num = at("२,८००");
  const ganyau = at("गन्यौँ।");
  const kati = at("कतिले");

  const fillA = karib;
  const fillB = num + 36;
  const count = interpolate(f, [fillA, fillB], [0, 2800], { ...clamp, easing: ease.out });
  const unknown = ramp(f, kati - 4, kati + 18, ease.inOut);
  const numOut = interpolate(f, [kati - 6, kati + 2], [1, 0], clamp);
  const qIn = ramp(f, kati, kati + 10);
  const out = interpolate(f, [end - 6, end], [1, 0], clamp);
  const gridW = (COLS - 1) * GAP;

  return (
    <AbsoluteFill style={{ opacity: ramp(f, from - 2, from + 8) * out }}>
      <Backdrop glow="rgba(232,185,84,.10)" y={45} />
      {/* ४ महिना */}
      <div style={{ position: "absolute", left: 80, top: 200, display: "flex", alignItems: "baseline", gap: 18, fontFamily: F.dev, opacity: ramp(f, months - 2, months + 8) }}>
        <div style={{ fontWeight: 800, fontSize: 110, color: C.goldHi, lineHeight: 1 }}>४</div>
        <div style={{ fontWeight: 800, fontSize: 64, color: "#fff" }}>महिना</div>
        <div style={{ fontWeight: 600, fontSize: 28, color: C.text, marginLeft: 6 }}>चालु आर्थिक वर्षका पहिला</div>
      </div>
      {/* the label stays while the number shows */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 345, fontFamily: F.dev, fontWeight: 800, fontSize: 46, color: "#fff", opacity: ramp(f, women - 2, digital + 8) }}>
        महिलासँग सम्बन्धित <span style={{ color: C.goldHi }}>डिजिटल हिंसा</span>
      </div>

      {/* number → question, same place */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 430, height: 150, fontFamily: F.dev }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "baseline", gap: 20, opacity: ramp(f, karib - 2, karib + 8) * numOut }}>
          <span style={{ fontWeight: 700, fontSize: 48, color: C.text }}>करिब</span>
          <span style={{ fontWeight: 800, fontSize: 140, color: "#fff", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{dev(count)}</span>
          <span style={{ fontWeight: 800, fontSize: 60, color: C.goldHi }}>उजुरी</span>
        </div>
        {/* "गन्यौँ" tally mark */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: -10,
            padding: "6px 20px 10px",
            border: `4px solid ${C.goldHi}`,
            borderRadius: 14,
            color: C.goldHi,
            fontWeight: 800,
            fontSize: 44,
            transform: `rotate(-6deg) scale(${1.4 - 0.4 * ramp(f, ganyau - 2, ganyau + 6, ease.snap)})`,
            opacity: ramp(f, ganyau - 2, ganyau + 4) * numOut,
          }}
        >
          गनियो ✓
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", opacity: qIn, transform: `translateY(${(1 - qIn) * 20}px)` }}>
          <span style={{ fontWeight: 800, fontSize: 82, lineHeight: 1.15, color: "#fff" }}>
            कतिले <span style={{ color: C.goldHi }}>समयमै सुरक्षा</span> पाए?
          </span>
        </div>
      </div>

      {/* 2,800 dots */}
      <svg width={gridW + 20} height={(ROWS - 1) * GAP + 20} style={{ position: "absolute", left: (1080 - gridW) / 2 - 10, top: 640 }}>
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          // order: a soft diagonal wave with jitter, so the count reads as many separate complaints
          const order = (c / COLS) * 0.55 + (r / ROWS) * 0.45 + rand(i) * 0.12;
          const t = interpolate(count, [order * 2600, order * 2600 + 160], [0, 1], clamp);
          if (t <= 0) return <circle key={i} cx={10 + c * GAP} cy={10 + r * GAP} r={2} fill="rgba(255,255,255,.07)" />;
          const fill = unknown > 0 ? `rgba(${Math.round(232 - 120 * unknown)},${Math.round(185 - 60 * unknown)},${Math.round(84 + 80 * unknown)},${0.95 - 0.55 * unknown})` : C.gold;
          return <circle key={i} cx={10 + c * GAP} cy={10 + r * GAP} r={5.2 * t} fill={fill} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1450, fontFamily: F.dev, textAlign: "center" }}>
        <div style={{ fontWeight: 600, fontSize: 26, color: C.text, opacity: ramp(f, num + 10, num + 22) }}>एउटा थोप्ला = एउटा उजुरी</div>
        <div style={{ marginTop: 6, fontWeight: 500, fontSize: 22, color: C.textDim, opacity: ramp(f, num + 16, num + 28) }}>
          स्रोत: ABC News Nepal (डिसेम्बर २०२६), आधिकारिक तथ्यांक उद्धृत · सबै उजुरी blackmail का होइनन्
        </div>
      </div>
    </AbsoluteFill>
  );
};
