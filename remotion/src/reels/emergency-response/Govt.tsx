import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Shot } from "../women-safety/Footage";
import { C, F, clamp, ease, ramp } from "../traffic-jam/theme";
import { at, scenes } from "./timing";
import { Illus, L, Rise, usePop } from "./ui";

// "सरकार, देश digital बनाउने कुरा धेरै सुनियो": real Kathmandu footage, DIGITAL NEPAL in light,
// digital promises multiplying; then "नागरिकको सुरक्षा" moves to the top of the priority list.

export const govtCues = () => {
  const s = scenes();
  return {
    from: s.govt,
    to: s.ending,
    sarkar: at("सरकार"),
    digital: at("digital"),
    heard: at("धेरै सुनियो"),
    now: at("अब नागरिकको"),
    safety: at("सुरक्षा पनि"),
    priority: at("priority"),
    put: at("राखौँ"),
  };
};

const ICONS = ["QR", "App", "Online", "e-Service", "Wi-Fi", "Digital ID", "Cloud", "e-Payment"];

export const Govt: React.FC = () => {
  const f = useCurrentFrame();
  const c = govtCues();
  const out = interpolate(f, [c.to - 8, c.to], [1, 0], clamp);
  const turn = ramp(f, c.now - 4, c.now + 12, ease.inOut);
  const dig = usePop(c.digital);
  const swap = ramp(f, c.priority, c.priority + 16, ease.inOut);
  return (
    <AbsoluteFill style={{ opacity: Math.min(ramp(f, c.from, c.from + 8), out) }}>
      <AbsoluteFill style={{ filter: `brightness(${1 - turn * 0.55}) blur(${turn * 10}px)` }}>
        <Sequence from={c.from} durationInFrames={c.to - c.from} layout="none">
          <Shot name="emergency-response/kathmandu-aerial-rooftops-hills-morning" from={3} dur={c.to - c.from} zoom={[1.3, 1.42]} objectPosition="50% 50%" grade="contrast(1.06) saturate(.95) brightness(.92)" />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,6,13,.55) 0%, rgba(3,6,13,0) 35%, rgba(3,6,13,0) 60%, rgba(3,6,13,.7) 100%)" }} />
      <Illus at={c.from + 2} style={{ bottom: 380 }}>काठमाडौं</Illus>

      {/* सरकार, */}
      <div style={{ position: "absolute", left: 60, top: 240, opacity: ramp(f, c.sarkar, c.sarkar + 8) * (1 - turn) }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 96, color: "#fff", textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>सरकार,</div>
      </div>
      {/* DIGITAL NEPAL */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: Math.min(1, dig * 1.4) * (1 - turn), transform: `scale(${0.85 + 0.15 * dig})` }}>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 132, letterSpacing: -2, lineHeight: 0.95, color: "#fff", textShadow: "0 0 40px rgba(120,180,255,.7)" }}>DIGITAL</div>
        <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 132, letterSpacing: -2, lineHeight: 0.95, color: "#8fc1ff", textShadow: "0 0 40px rgba(120,180,255,.7)" }}>NEPAL</div>
      </div>
      {/* digital promises multiply */}
      {ICONS.map((t, i) => {
        const a = c.digital + 6 + i * 3 + (i > 3 ? c.heard - c.digital - 12 : 0);
        const p = ramp(f, a, a + 10, ease.snap);
        const x = 90 + ((i * 263) % 860);
        const y = 980 + ((i * 131) % 330);
        return (
          <div key={t} style={{ position: "absolute", left: x, top: y + Math.sin((f + i * 20) / 18) * 8, opacity: p * (1 - turn), transform: `scale(${0.6 + 0.4 * p})`, padding: "10px 20px", borderRadius: 18, background: "rgba(20,40,80,.55)", backdropFilter: "blur(10px)", border: "1.5px solid rgba(143,193,255,.5)", fontFamily: F.en, fontWeight: 800, fontSize: 30, color: "#dcebff" }}>
            {t}
          </div>
        );
      })}

      {/* priority: citizens' safety moves to the top */}
      {turn > 0 ? (
        <AbsoluteFill style={{ opacity: turn }}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 300 }}>
            <Rise words={[["नागरिकको", c.now + 2], ["सुरक्षा?", c.safety]]} size={124} color="#fff" />
          </div>
          <div style={{ position: "absolute", left: 120, right: 120, top: 780, padding: "26px 30px", borderRadius: 34, background: "rgba(255,253,248,.96)", boxShadow: "0 50px 90px -30px rgba(0,0,0,.7)" }}>
            <div style={{ fontFamily: F.en, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: L.gold, marginBottom: 16 }}>PRIORITY</div>
            <div style={{ position: "relative", height: 220 }}>
              {[
                { t: "Digital Nepal", y0: 0, y1: 116, col: L.sub },
                { t: "नागरिकको सुरक्षा", y0: 116, y1: 0, col: L.ink, hot: true },
              ].map((r) => {
                const y = r.y0 + (r.y1 - r.y0) * swap;
                return (
                  <div key={r.t} style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", alignItems: "center", gap: 18, padding: "14px 18px", borderRadius: 20, background: r.hot ? `rgba(232,185,84,${0.1 + 0.25 * swap})` : "#f1ede3", border: r.hot ? `2px solid rgba(184,134,47,${0.3 + 0.7 * swap})` : "2px solid transparent", zIndex: r.hot ? 2 : 1, transform: r.hot ? `scale(${1 + 0.04 * Math.sin(swap * Math.PI)})` : undefined }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: r.hot && swap > 0.5 ? L.gold : "#d9d2c2", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 30 }}>
                      {r.hot ? (swap > 0.5 ? 1 : 2) : swap > 0.5 ? 2 : 1}
                    </div>
                    <div style={{ fontFamily: r.hot ? F.dev : F.en, fontWeight: 800, fontSize: 40, color: r.col }}>{r.t}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: F.dev, fontWeight: 800, fontSize: 56, color: C.goldHi, opacity: ramp(f, c.put, c.put + 10) }}>
            त्यही priority मा
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
