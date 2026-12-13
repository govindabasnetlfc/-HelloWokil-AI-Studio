import React from "react";
import { F } from "../traffic-jam/theme";
import { SKIN } from "../traffic-jam/RigFace";

// A phone held in the caller's left hand (point of view): thumb resting on the left edge, four
// fingertips round the right edge (same anatomy as the traffic reel's alarm close-up). A plain call
// screen, no brand. Phone units: 100 × 206, centred at (0, 0).
export type CallState = "dial" | "ringing" | "connected";

const pad = (n: number) => String(n).padStart(2, "0");

export const CallPhone: React.FC<{ id: string; number: string; label: string; state: CallState; secs: number; f: number; ring: number }> = ({ id, number, label, state, secs, f, ring }) => {
  const g = (n: string) => `${id}-${n}`;
  const status = state === "connected" ? `जोडियो · ${pad(Math.floor(secs / 60))}:${pad(Math.floor(secs % 60))}` : state === "ringing" ? "घण्टी बज्दैछ…" : "कल गर्दै…";
  const dots = state === "ringing" ? ".".repeat(1 + (Math.floor(f / 8) % 3)) : "";
  return (
    <g>
      <defs>
        <linearGradient id={g("scr")} x1={0} x2={0.3} y1={0} y2={1}>
          <stop offset="0" stopColor="#1a2850" />
          <stop offset="0.55" stopColor="#0f1834" />
          <stop offset="1" stopColor="#0a1024" />
        </linearGradient>
        <linearGradient id={g("glass")} x1={0} x2={1} y1={0} y2={1}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.12} />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={g("skin")} x1={0} x2={1} y1={1} y2={0}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.55" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.light} />
        </linearGradient>
        <linearGradient id={g("tip")} x1={0} x2={1}>
          <stop offset="0" stopColor={SKIN.shade} />
          <stop offset="0.6" stopColor={SKIN.base} />
          <stop offset="1" stopColor={SKIN.light} />
        </linearGradient>
        <clipPath id={g("screen")}>
          <rect x={-46} y={-99} width={92} height={198} rx={12} />
        </clipPath>
      </defs>

      {/* ring waves behind the phone while it is ringing out */}
      {ring > 0 &&
        [0, 1, 2].map((i) => {
          const p = ((f / 26 + i / 3) % 1 + 1) % 1;
          return <rect key={i} x={-52 - p * 40} y={-105 - p * 40} width={104 + p * 80} height={210 + p * 80} rx={16 + p * 30} fill="none" stroke="#ffe2a0" strokeWidth={2.2 - p * 1.6} opacity={(1 - p) * 0.5 * ring} />;
        })}

      {/* four fingertips curling round the right edge (behind the phone) */}
      {[
        [-4, 19, 9],
        [15, 20, 10],
        [34, 19, 9],
        [52, 16.5, 6.5],
      ].map(([y, w, out], i) => (
        <g key={i} transform={`translate(${44 + out} ${y + 10})`}>
          <path d={`M -14 ${-w / 2} L 0 ${-w / 2} A ${w / 2} ${w / 2} 0 0 1 0 ${w / 2} L -14 ${w / 2} Z`} fill={`url(#${g("tip")})`} />
          <path d={`M -2 ${-w * 0.3} A ${w * 0.32} ${w * 0.32} 0 0 1 -2 ${w * 0.3}`} fill="none" stroke="#e0b394" strokeWidth={1.6} opacity={0.65} />
          <path d={`M -10 ${w / 2 - 0.5} L 1 ${w / 2 - 0.5}`} stroke={SKIN.deep} strokeWidth={1} opacity={0.45} />
        </g>
      ))}

      {/* phone body */}
      <rect x={-52} y={-105} width={104} height={210} rx={16} fill="#2c3346" />
      <rect x={-50.5} y={-103.5} width={101} height={207} rx={15} fill="#0c0f18" />
      <rect x={-46} y={-99} width={92} height={198} rx={12} fill={`url(#${g("scr")})`} />
      <g clipPath={`url(#${g("screen")})`}>
        <g opacity={0.8}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={26 + i * 2.6} y={-88 - i * 1.2} width={1.8} height={3 + i * 1.2} rx={0.5} fill="#cfd8ec" />
          ))}
          <rect x={37.5} y={-91.5} width={7.5} height={4.4} rx={1.2} fill="none" stroke="#cfd8ec" strokeWidth={0.7} />
          <rect x={38.4} y={-90.6} width={4.6} height={2.6} rx={0.6} fill="#cfd8ec" />
        </g>
        <rect x={-12} y={-96} width={24} height={6} rx={3} fill="#000" />
        <text x={0} y={-64} textAnchor="middle" fontFamily={F.dev} fontWeight={600} fontSize={8.4} fill={state === "connected" ? "#7fe0a8" : "#9fb3d9"}>
          {status}
          {dots}
        </text>
        <text x={0} y={-34} textAnchor="middle" fontFamily={/^[0-9]+$/.test(number) ? F.en : F.dev} fontWeight={800} fontSize={30} letterSpacing={-0.5} fill="#ffffff">
          {number}
        </text>
        <text x={0} y={-19} textAnchor="middle" fontFamily={F.dev} fontWeight={500} fontSize={8.4} fill="#9fb3d9">
          {label}
        </text>
        {/* voice level while connected */}
        {state === "connected" &&
          Array.from({ length: 13 }, (_, i) => {
            const h = 2 + Math.abs(Math.sin(f * 0.45 + i * 1.3) * Math.sin(f * 0.17 + i)) * 11;
            return <rect key={i} x={-30 + i * 5} y={4 - h / 2} width={2.6} height={h} rx={1.3} fill="#ffe2a0" opacity={0.85} />;
          })}
        {/* call buttons */}
        {[
          [-26, 38],
          [0, 38],
          [26, 38],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={9} fill="#ffffff" opacity={0.1} />
        ))}
        <path d="M -30 38 h 8 M -26 34 v 8" stroke="#cfd8ec" strokeWidth={1.2} opacity={0.7} />
        <rect x={-3.4} y={34.4} width={6.8} height={6.8} rx={1.4} fill="none" stroke="#cfd8ec" strokeWidth={1.1} opacity={0.7} />
        <path d="M 22 36 l 4 4 l 4 -4" fill="none" stroke="#cfd8ec" strokeWidth={1.2} opacity={0.7} />
        <circle cx={0} cy={72} r={12} fill="#e5383b" />
        <path d="M -6.5 73 c 4 -3.4 9 -3.4 13 0 l -1.6 2 c -0.6 0.6 -1.6 0.6 -2.2 0 l -0.6 -1.2 c -1.6 -0.6 -2.6 -0.6 -4.2 0 l -0.6 1.2 c -0.6 0.6 -1.6 0.6 -2.2 0 z" fill="#fff" />
      </g>
      <rect x={-46} y={-99} width={92} height={198} rx={12} fill={`url(#${g("glass")})`} />

      {/* thumb: its base wraps the left edge, the thumb lies across the lower-left of the screen */}
      {(() => {
        const baseX = -60, baseY = 84, tipX = -26, tipY = 46;
        const ang = Math.atan2(tipY - baseY, tipX - baseX);
        const len = Math.hypot(tipX - baseX, tipY - baseY) + 14;
        const deg = (ang * 180) / Math.PI;
        const tw = 27;
        return (
          <g>
            <path d={`M ${baseX - 18} ${baseY + 70} C ${baseX - 26} ${baseY + 30} ${baseX - 22} ${baseY - 2} ${baseX - 6} ${baseY - 12} C ${baseX + 8} ${baseY - 18} ${baseX + 16} ${baseY - 6} ${baseX + 18} ${baseY + 12} C ${baseX + 20} ${baseY + 40} ${baseX + 14} ${baseY + 70} ${baseX + 8} ${baseY + 90} Z`} fill={`url(#${g("skin")})`} />
            <g transform={`translate(${baseX} ${baseY}) rotate(${deg - 90})`}>
              <path d={`M ${-tw / 2} -6 C ${-tw / 2 - 1} ${len * 0.35} ${-tw * 0.47} ${len * 0.6} ${-tw * 0.42} ${len - 11} A ${tw * 0.42} ${tw * 0.42} 0 0 0 ${tw * 0.42} ${len - 11} C ${tw * 0.45} ${len * 0.6} ${tw / 2 + 1} ${len * 0.35} ${tw / 2} -6 Z`} fill={`url(#${g("tip")})`} />
              <path d={`M ${-tw * 0.36} ${len * 0.5} q ${tw * 0.36} ${-2.5} ${tw * 0.72} 0`} fill="none" stroke={SKIN.deep} strokeWidth={1} opacity={0.45} />
              <path d={`M ${-tw * 0.26} ${len - 24} C ${-tw * 0.28} ${len - 14} ${-tw * 0.22} ${len - 8.5} 0 ${len - 7.5} C ${tw * 0.22} ${len - 8.5} ${tw * 0.28} ${len - 14} ${tw * 0.26} ${len - 24} C ${tw * 0.12} ${len - 26} ${-tw * 0.12} ${len - 26} ${-tw * 0.26} ${len - 24} Z`} fill="#dcb29a" />
              <path d={`M ${tw * 0.44} ${len * 0.2} C ${tw * 0.48} ${len * 0.5} ${tw * 0.44} ${len * 0.75} ${tw * 0.36} ${len - 9}`} fill="none" stroke="#bcd0ff" strokeWidth={1.4} opacity={0.35} />
            </g>
          </g>
        );
      })()}
      {/* sleeve cuff of a kurta at the wrist */}
      <path d="M -104 196 C -98 170 -74 158 -44 166 C -40 182 -42 200 -46 220 L -108 220 Z" fill="#7c2a3c" />
      <path d="M -100 182 C -86 170 -64 166 -44 170" fill="none" stroke="#e8b954" strokeWidth={1.6} opacity={0.6} />
    </g>
  );
};
