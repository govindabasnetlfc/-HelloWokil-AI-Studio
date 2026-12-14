import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, ramp } from "../traffic-jam/theme";
import { Bg, F, Glass, Hit, P } from "./kit";
import { at } from "./timing";

// S07 what should have been done ("काम गरेन? स्पष्टीकरण माग्नुस्, सम्झौताअनुसार कारबाही गर्नुस्।"):
// a closed door marked "मनपरी कारबाही?" against the lawful administrative steps, joined by lines with
// green checks. No penalty or contract outcome is named.
export const processCues = () => ({
  kaam: at("काम गरेन"),
  garena: at("गरेन?"),
  spasht: at("स्पष्टीकरण"),
  samjhauta: at("सम्झौताअनुसार"),
  karbahi: at("कारबाही"),
  garnus: at("गर्नुस्।"),
  end: at("हामीले कति"),
});

const StepIcon: React.FC<{ i: number }> = ({ i }) => {
  const st = { fill: "none", stroke: "#fff", strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={70} height={70} viewBox="0 0 70 70">
      {i === 0 ? (
        <g {...st}>
          <rect x={14} y={10} width={42} height={52} rx={6} />
          <path d="M 22 26 L 27 31 L 36 22 M 22 44 L 27 49 L 36 40 M 42 28 L 50 28 M 42 46 L 50 46" />
        </g>
      ) : null}
      {i === 1 ? (
        <g {...st}>
          <rect x={8} y={16} width={54} height={38} rx={6} />
          <path d="M 8 20 L 35 40 L 62 20" />
        </g>
      ) : null}
      {i === 2 ? (
        <g {...st}>
          <path d="M 16 8 L 46 8 L 56 18 L 56 62 L 16 62 Z" />
          <path d="M 24 28 L 48 28 M 24 38 L 48 38 M 24 50 C 30 44 34 56 40 48" />
        </g>
      ) : null}
      {i === 3 ? (
        <g {...st}>
          <line x1={35} y1={10} x2={35} y2={60} />
          <line x1={14} y1={20} x2={56} y2={20} />
          <path d="M 14 20 L 6 40 C 10 46 18 46 22 40 Z M 56 20 L 48 40 C 52 46 60 46 64 40 Z" />
          <line x1={22} y1={60} x2={48} y2={60} />
        </g>
      ) : null}
    </svg>
  );
};

const STEPS = ["सरसफाइको अनुगमन", "कम्पनीसँग स्पष्टीकरण", "सम्झौता र प्रमाण परीक्षण", "नियमअनुसार कारबाही"];

export const Process: React.FC = () => {
  const f = useCurrentFrame();
  const c = processCues();
  const times = [c.garena + 2, c.spasht, c.samjhauta, c.karbahi];
  const door = ramp(f, c.kaam + 4, c.kaam + 16, ease.out);
  const cross = ramp(f, c.spasht - 4, c.spasht + 6, ease.out);
  return (
    <AbsoluteFill>
      <Bg tone="navy" y={30} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
        <Hit text="काम गरेन?" at={c.kaam} size={120} color="#fff" />
      </div>
      {/* left: the arbitrary way */}
      <div style={{ position: "absolute", left: 40, top: 440, width: 330, opacity: door, transform: `translateX(${(1 - door) * -60}px)` }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: "#ffb4ae", textAlign: "center", marginBottom: 18 }}>मनपरी कारबाही?</div>
        <svg width={330} height={520} viewBox="0 0 330 520">
          <rect x={30} y={10} width={270} height={500} rx={10} fill="#2b4a62" stroke="#14283a" strokeWidth={8} />
          <rect x={60} y={50} width={210} height={180} rx={6} fill="rgba(255,255,255,.06)" />
          <rect x={60} y={270} width={210} height={200} rx={6} fill="rgba(255,255,255,.06)" />
          <circle cx={258} cy={270} r={12} fill="#d8c37a" />
          <g transform="translate(240 300)">
            <path d="M 0 -26 C 0 -46 30 -46 30 -26 L 30 -12" fill="none" stroke="#c6ccd4" strokeWidth={7} />
            <rect x={-6} y={-14} width={42} height={36} rx={7} fill="#e2b33f" />
          </g>
          <g opacity={cross} stroke={P.red} strokeWidth={22} strokeLinecap="round">
            <line x1={40} y1={60} x2={290} y2={460} />
            <line x1={290} y1={60} x2={40} y2={460} />
          </g>
        </svg>
      </div>
      {/* right: the lawful process */}
      <div style={{ position: "absolute", left: 400, top: 440, width: 640 }}>
        <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 40, color: P.greenHi, textAlign: "center", marginBottom: 18, opacity: ramp(f, c.garena, c.garena + 8) }}>कानुनी प्रक्रिया</div>
        {STEPS.map((t, i) => {
          const p = ramp(f, times[i], times[i] + 10, ease.out);
          const chk = ramp(f, times[i] + 8, times[i] + 16, ease.out);
          const line = i < 3 ? ramp(f, times[i] + 6, times[i + 1], ease.inOut) : 0;
          return (
            <div key={i} style={{ position: "relative" }}>
              <Glass style={{ height: 120, padding: "0 22px", display: "flex", alignItems: "center", gap: 18, opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * 60}px)`, border: p > 0.5 ? "2px solid rgba(65,217,141,.55)" : undefined }}>
                <div style={{ width: 84, height: 84, borderRadius: 20, background: p > 0.5 ? P.green : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <StepIcon i={i} />
                </div>
                <div style={{ flex: 1, fontFamily: F.dev, fontWeight: 800, fontSize: 38, color: "#fff", lineHeight: 1.15 }}>{t}</div>
                <svg width={50} height={50} viewBox="0 0 50 50" style={{ opacity: chk }}>
                  <circle cx={25} cy={25} r={22} fill={P.green} />
                  <path d="M 14 26 L 22 34 L 37 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray={40} strokeDashoffset={40 * (1 - chk)} />
                </svg>
              </Glass>
              {i < 3 ? (
                <div style={{ height: 46, display: "flex", justifyContent: "center" }}>
                  <div style={{ width: 6, height: 46 * line, background: P.greenHi, borderRadius: 3, boxShadow: `0 0 12px ${P.greenHi}` }} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
