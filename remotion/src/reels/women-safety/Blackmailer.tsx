import React from "react";
import { staticFile } from "remotion";
import { C, F, ease, ramp, rand } from "../traffic-jam/theme";
import { PROP, SidePerson } from "../traffic-jam/RigSide";
import { seatPose } from "./Dispatch";

// "पुराना केस हेरेर आज blackmail गर्नेले पनि 'उजुरी गरे गरोस्, मलाई के हुन्छ र?'":
// an anonymous man in a dark room (hood up, no face, a silhouette lit only by his screen) scrolls
// through the old, unfinished cases — the real dated reports, small — and leans back, unbothered.
// Illustrative; not a real person.
const CAPS = ["ratopati-nirmala", "nagarik-garima", "ratopati-gunaso"];

export const Blackmailer: React.FC<{ f: number; from: number; ke: number; scroll0: number }> = ({ f, from, ke, scroll0 }) => {
  const P = PROP.adult;
  const relax = ramp(f, ke - 8, ke + 10, ease.inOut);
  const lean = 4 - relax * 16;
  const tap = relax < 0.5 ? Math.max(0, Math.sin(f * 0.9)) * 4 * (1 - relax * 2) : 0;
  const pose = seatPose(P, lean, [200, 200], relax > 0.5 ? [150, -180] : [250 + tap, -100], 8 - relax * 16);
  pose.armF = [-30 - relax * 120, 100 + relax * 20, 0];
  const scroll = Math.max(0, f - scroll0) * 1.6;
  const glow = 0.8 + 0.2 * Math.sin(f / 9);
  const inP = ramp(f, from, from + 12);
  return (
    <svg width={1080} height={640} viewBox="0 0 1080 640" style={{ position: "absolute", left: 0, top: 0, opacity: inP }}>
      <defs>
        <linearGradient id="bm-wall" x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#0b1020" />
          <stop offset="1" stopColor="#05080f" />
        </linearGradient>
        <radialGradient id="bm-glow" cx={0.62} cy={0.45} r={0.5}>
          <stop offset="0" stopColor="#5f8cff" stopOpacity={0.32} />
          <stop offset="1" stopColor="#5f8cff" stopOpacity={0} />
        </radialGradient>
        <filter id="bm-sil">
          <feColorMatrix type="matrix" values="0.16 0 0 0 0.02  0 0.18 0 0 0.03  0 0 0.26 0 0.07  0 0 0 1 0" />
        </filter>
        <clipPath id="bm-scr">
          <rect x={0} y={0} width={360} height={226} rx={6} />
        </clipPath>
      </defs>
      <rect width={1080} height={640} rx={36} fill="url(#bm-wall)" />
      {/* window with far city lights */}
      <rect x={70} y={60} width={300} height={250} rx={8} fill="#0d1630" stroke="#1c2540" strokeWidth={8} />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={84 + rand(i + 2) * 270} cy={180 + rand(i + 40) * 120} r={1.5 + rand(i) * 2.5} fill={i % 3 ? "#ffcf7a" : "#9cc3ff"} opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 25 + i))} />
      ))}
      <path d="M 220 60 V 310 M 70 185 H 370" stroke="#1c2540" strokeWidth={6} />
      <rect width={1080} height={640} rx={36} fill="url(#bm-glow)" opacity={glow} />
      {/* floor */}
      <rect x={0} y={560} width={1080} height={80} fill="#04060c" />
      {/* desk + monitor angled toward us */}
      <rect x={560} y={400} width={420} height={18} rx={4} fill="#1a2033" />
      <rect x={600} y={418} width={14} height={150} fill="#11151f" />
      <rect x={930} y={418} width={14} height={150} fill="#11151f" />
      <rect x={760} y={350} width={18} height={52} fill="#11151f" />
      <rect x={720} y={396} width={100} height={8} rx={3} fill="#11151f" />
      <g transform="translate(588 118) skewY(-6)">
        <rect x={-10} y={-10} width={380} height={246} rx={12} fill="#0b0e16" />
        <rect x={0} y={0} width={360} height={226} rx={6} fill="#f3efe6" />
        <g clipPath="url(#bm-scr)">
          <rect x={0} y={0} width={360} height={30} fill="#1b2340" />
          <text x={14} y={22} fontFamily={F.dev} fontWeight={800} fontSize={18} fill="#ffe2a0">
            पुराना केस · खोज
          </text>
          <g transform={`translate(10 ${40 - (scroll % 160)})`}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const cap = CAPS[i % 3];
              const h = 340 * (cap === "nagarik-garima" ? 447 / 1290 : 423 / 1290);
              return <image key={i} href={staticFile(`reels/women-safety/news/${cap}.png`)} x={0} y={i * 128} width={340} height={h} preserveAspectRatio="xMinYMin slice" />;
            })}
          </g>
        </g>
        <rect x={0} y={0} width={360} height={226} rx={6} fill="#5f8cff" opacity={0.08} />
      </g>
      {/* him: a seated silhouette, hood up */}
      <g transform="translate(330 400) scale(0.62)">
        <rect x={-80} y={-4} width={160} height={24} rx={10} fill="#0e1220" />
        <rect x={-104} y={-240} width={34} height={250} rx={14} fill="#121729" transform={`rotate(${-6 - relax * 8} -86 0)`} />
        <rect x={-6} y={20} width={14} height={120} fill="#0a0d16" />
        <path d="M -70 196 L 80 196 M 0 140 L -60 196 M 0 140 L 60 196" stroke="#0a0d16" strokeWidth={10} strokeLinecap="round" />
        <g filter="url(#bm-sil)">
          <SidePerson id="bm" pose={pose} outfit={{ top: "#3a4256", topSh: "#2a3142", bottom: "#2e3340", bottomSh: "#222632", shoes: "#151515", hood: true }} head={{ hair: "short" }} f={f} />
        </g>
        {/* rim light from the screen on the face side */}
        <path d={`M ${30 + lean * -2} ${-P.torso - 120} C ${70} ${-P.torso - 90} ${70} ${-P.torso - 30} ${40} ${-P.torso}`} fill="none" stroke="#7fa6ff" strokeWidth={5} opacity={0.35} />
      </g>
      <text x={1040} y={610} textAnchor="end" fontFamily={F.dev} fontWeight={700} fontSize={22} fill={C.textDim}>
        उदाहरणका लागि बनाइएको दृश्य
      </text>
    </svg>
  );
};
