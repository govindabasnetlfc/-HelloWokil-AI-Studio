import React from "react";
import { C, F } from "./theme";

// Props for the commuter scenes, drawn as small flat-vector objects with soft gradient shading.
// Each is in its own local units with the origin at its contact point (bottom centre) unless noted.

// ---------- phone ----------
// Portrait phone, centred at (0, 0), 100 × 206 units. `on` 0…1 lights the screen.
export const Phone: React.FC<{ id: string; on: number; time?: string; ampm?: string; ringing?: boolean; f?: number; off?: boolean }> = ({ id, on, time = "6:00", ampm = "AM", ringing = false, f = 0, off = false }) => {
  const g = (n: string) => `${id}-${n}`;
  const pulse = ringing ? 0.5 + 0.5 * Math.sin(f * 0.9) : 0;
  return (
    <g>
      <defs>
        <linearGradient id={g("scr")} x1={0} x2={0.4} y1={0} y2={1}>
          <stop offset="0" stopColor="#1b2b55" />
          <stop offset="0.55" stopColor="#101a36" />
          <stop offset="1" stopColor="#0a1124" />
        </linearGradient>
        <linearGradient id={g("glass")} x1={0} x2={1} y1={0} y2={1}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.16} />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-52} y={-105} width={104} height={210} rx={16} fill="#2c3343" />
      <rect x={-50} y={-103} width={100} height={206} rx={15} fill="#0d1018" />
      <rect x={-46} y={-99} width={92} height={198} rx={12} fill="#05070c" />
      <g opacity={on}>
        <rect x={-46} y={-99} width={92} height={198} rx={12} fill={`url(#${g("scr")})`} />
        {!off && (
          <g>
            <text x={0} y={-58} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={11} fill="#9fb3d9">अलार्म</text>
            <text x={-4} y={-14} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={36} fill="#ffffff" letterSpacing={-1}>{time}</text>
            <text x={36} y={-14} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={10} fill="#ffffff" opacity={0.85}>{ampm}</text>
            <text x={0} y={6} textAnchor="middle" fontFamily={F.dev} fontWeight={500} fontSize={10.5} fill="#c9d6f2">उठ्ने बेला भयो</text>
            {/* ring pulse around the stop button */}
            <circle cx={0} cy={62} r={17 + pulse * 7} fill="none" stroke={C.gold} strokeWidth={1.6} opacity={ringing ? 0.7 * (1 - pulse) : 0} />
            <circle cx={0} cy={62} r={17} fill={C.gold} />
            <rect x={-6} y={56} width={12} height={12} rx={2.5} fill="#2a1d08" />
            <text x={0} y={92} textAnchor="middle" fontFamily={F.dev} fontWeight={700} fontSize={9} fill="#9fb3d9">रोक्नुहोस्</text>
          </g>
        )}
      </g>
      <rect x={-46} y={-99} width={92} height={198} rx={12} fill={`url(#${g("glass")})`} />
      <rect x={-12} y={-96} width={24} height={6} rx={3} fill="#000" />
    </g>
  );
};

// ---------- motorcycle helmet (lying on its side, visor toward +x) ----------
export const Helmet: React.FC<{ id: string }> = ({ id }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <radialGradient id={g("shell")} cx={0.38} cy={0.3} r={0.8}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef0f3" />
          <stop offset="1" stopColor="#b9bec8" />
        </radialGradient>
        <linearGradient id={g("visor")} x1={0} x2={1} y1={0} y2={1}>
          <stop offset="0" stopColor="#3a4b6e" />
          <stop offset="0.5" stopColor="#151c2c" />
          <stop offset="1" stopColor="#0b0f19" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={82} ry={10} fill="#000" opacity={0.35} />
      <path d="M -74 -6 C -80 -60 -40 -112 14 -112 C 62 -112 86 -76 82 -34 C 80 -18 74 -8 64 -4 Z" fill={`url(#${g("shell")})`} />
      <path d="M 10 -84 C 40 -86 66 -72 74 -46 C 76 -34 70 -24 58 -22 C 40 -22 22 -30 12 -44 C 6 -56 4 -74 10 -84 Z" fill={`url(#${g("visor")})`} />
      <path d="M 22 -78 C 40 -78 56 -70 62 -58" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.35} />
      <path d="M -60 -40 C -40 -70 -10 -90 20 -96" fill="none" stroke={C.ink700} strokeWidth={9} strokeLinecap="round" opacity={0.85} />
      <path d="M -64 -10 C -30 -2 20 -2 64 -4" fill="none" stroke="#9aa1ad" strokeWidth={3} opacity={0.6} />
      <path d="M -10 -4 C -6 8 6 14 20 12" fill="none" stroke="#2b2f38" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

// ---------- backpack (standing, front view) ----------
export const Backpack: React.FC<{ id: string; slump?: number }> = ({ id, slump = 0 }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("body")} x1={0} x2={1}>
          <stop offset="0" stopColor="#141f38" />
          <stop offset="0.6" stopColor={C.ink700} />
          <stop offset="1" stopColor="#2a3c66" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={80} ry={11} fill="#000" opacity={0.4} />
      {/* straps behind */}
      <path d="M -44 -150 C -70 -120 -78 -60 -66 -6" fill="none" stroke="#a07c4c" strokeWidth={13} strokeLinecap="round" />
      <path d={`M -68 -4 C -72 -100 -66 -170 -20 -${196 - slump * 6} C 20 -${200 - slump * 6} 64 -176 70 -110 C 74 -60 72 -24 66 -4 C 30 4 -30 4 -68 -4 Z`} fill={`url(#${g("body")})`} />
      <path d="M -10 -200 C -10 -214 10 -214 10 -200" fill="none" stroke="#a07c4c" strokeWidth={6} />
      {/* front pocket + zips */}
      <path d="M -52 -12 C -56 -50 -50 -84 0 -88 C 50 -84 56 -50 52 -12 C 20 -6 -20 -6 -52 -12 Z" fill="#1b2948" />
      <path d="M -48 -70 C -30 -86 30 -86 48 -70" fill="none" stroke="#3b4f7e" strokeWidth={2.4} />
      <path d="M -60 -120 C -40 -150 40 -150 60 -120" fill="none" stroke="#3b4f7e" strokeWidth={2.4} />
      <rect x={38} y={-80} width={7} height={16} rx={3} fill={C.gold} />
      <rect x={46} y={-128} width={7} height={16} rx={3} fill="#c8a06a" />
      <path d="M 52 -150 C 64 -120 70 -60 64 -8" fill="none" stroke="#c8a06a" strokeWidth={12} strokeLinecap="round" />
      <path d="M -20 -186 C 10 -192 40 -180 54 -150" fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.12} />
    </g>
  );
};

// ---------- pillow / cushion (lying, centre at the contact point) ----------
export const Pillow: React.FC<{ id: string; dent?: number }> = ({ id, dent = 1 }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <radialGradient id={g("p")} cx={0.45} cy={0.35} r={0.75}>
          <stop offset="0" stopColor="#efe7da" />
          <stop offset="0.7" stopColor="#d3c6b2" />
          <stop offset="1" stopColor="#a89a86" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={110} ry={12} fill="#000" opacity={0.35} />
      <path d={`M -104 -6 C -112 -40 -96 -62 -60 -64 C -20 -${66 - dent * 14} 30 -${66 - dent * 14} 70 -64 C 104 -62 114 -38 106 -6 C 60 2 -60 2 -104 -6 Z`} fill={`url(#${g("p")})`} />
      <path d="M -80 -40 C -40 -34 30 -34 84 -42" fill="none" stroke="#a89a86" strokeWidth={2} opacity={0.6} />
      <path d="M -96 -8 C -100 -30 -92 -48 -70 -56" fill="none" stroke="#fff" strokeWidth={2.4} opacity={0.4} />
    </g>
  );
};

// ---------- coffee mug (origin at the base centre) ----------
export const Mug: React.FC<{ id: string; f: number; steam: number }> = ({ id, f, steam }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("m")} x1={0} x2={1}>
          <stop offset="0" stopColor="#c7ccd6" />
          <stop offset="0.5" stopColor="#f4f5f7" />
          <stop offset="1" stopColor="#bfc4ce" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={30} ry={6} fill="#000" opacity={0.3} />
      <path d="M 22 -48 C 40 -48 40 -18 22 -18" fill="none" stroke="#d8dce3" strokeWidth={7} />
      <path d="M -24 -60 L -22 -4 C -14 2 14 2 22 -4 L 24 -60 Z" fill={`url(#${g("m")})`} />
      <ellipse cx={0} cy={-60} rx={24} ry={6} fill="#e9ecf1" />
      <ellipse cx={0} cy={-59} rx={20} ry={4.5} fill="#4a2c1a" />
      <rect x={-22} y={-38} width={44} height={9} fill={C.ink700} opacity={0.85} />
      {steam > 0 &&
        [0, 1, 2].map((k) => {
          const ph = ((f + k * 11) % 33) / 33;
          return (
            <path
              key={k}
              d={`M ${-8 + k * 8} ${-66 - ph * 50} c ${-8 + Math.sin(ph * 6 + k) * 6} -10 ${10} -18 ${2} -30`}
              fill="none"
              stroke="#ffffff"
              strokeWidth={4}
              strokeLinecap="round"
              opacity={steam * 0.35 * Math.sin(ph * Math.PI)}
            />
          );
        })}
    </g>
  );
};

// ---------- pair of shoes (side view, neatly placed; origin at the contact point) ----------
export const Shoes: React.FC<{ id: string }> = ({ id }) => {
  const g = (n: string) => `${id}-${n}`;
  const shoe = (dx: number, dy: number, s: number) => (
    <g transform={`translate(${dx} ${dy}) scale(${s})`}>
      <path d="M -48 -4 C -50 -26 -44 -40 -30 -42 C -16 -44 -10 -34 4 -32 C 24 -30 44 -24 52 -12 C 56 -6 54 -2 50 -2 Z" fill={`url(#${g("s")})`} />
      <path d="M -50 -4 L 52 -3 L 52 3 C 20 5 -20 5 -50 3 Z" fill="#2b2420" />
      <path d="M -32 -40 C -24 -32 -14 -30 -4 -32" fill="none" stroke="#2b1a10" strokeWidth={6} strokeLinecap="round" />
      <path d="M 2 -30 L 10 -24 M 10 -30 L 18 -22" stroke="#e8d9c0" strokeWidth={1.6} />
      <path d="M 16 -28 C 30 -26 42 -20 48 -12" fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.25} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={g("s")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#9a6036" />
          <stop offset="1" stopColor="#6a3d1f" />
        </linearGradient>
      </defs>
      <ellipse cx={4} cy={2} rx={70} ry={9} fill="#000" opacity={0.35} />
      {shoe(14, -8, 0.95)}
      {shoe(0, 0, 1)}
    </g>
  );
};
