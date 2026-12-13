import React from "react";
import { C, F } from "./theme";

// Side-view vehicles for the cast vignettes (pixels at vignette scale, facing +x, origin on the
// ground midway between the wheels). Wheels take a rotation in degrees so rims and spokes turn with
// the distance travelled; `bob` lifts the body on its suspension.

export const Wheel: React.FC<{ r: number; rot: number; tire?: number; rim?: string; spokes?: number; wire?: boolean }> = ({ r, rot, tire = 0.27, rim = "#b9bfca", spokes = 5, wire = false }) => {
  const ri = r * (1 - tire);
  return (
    <g>
      <circle r={r} fill="#17181c" />
      <circle r={r - 1.4} fill="none" stroke="#2c2e35" strokeWidth={1.6} />
      <circle r={ri} fill="#2a2d35" />
      <g transform={`rotate(${rot})`}>
        {wire
          ? Array.from({ length: 18 }).map((_, i) => (
              <path key={i} d={`M 0 0 L ${Math.cos((i * 20 * Math.PI) / 180 + 0.2) * ri} ${Math.sin((i * 20 * Math.PI) / 180 + 0.2) * ri}`} stroke="#c9ced8" strokeWidth={0.7} opacity={0.85} />
            ))
          : Array.from({ length: spokes }).map((_, i) => (
              <path key={i} d={`M ${-ri * 0.11} ${-ri * 0.18} L ${-ri * 0.2} ${-ri * 0.94} L ${ri * 0.2} ${-ri * 0.94} L ${ri * 0.11} ${-ri * 0.18} Z`} fill={rim} transform={`rotate(${(i * 360) / spokes})`} />
            ))}
        <circle r={ri} fill="none" stroke={rim} strokeWidth={ri * 0.16} />
        <circle r={ri * 0.2} fill="#d9dde4" />
        <circle cx={ri * 0.5} cy={0} r={ri * 0.06} fill="#4a4e58" />
      </g>
      <path d={`M ${-r * 0.7} ${-r * 0.7} A ${r} ${r} 0 0 1 ${r * 0.3} ${-r * 0.95}`} fill="none" stroke="#ffffff" strokeWidth={1.2} opacity={0.18} />
    </g>
  );
};

// exhaust puffs drifting back from (x, y)
export const Puffs: React.FC<{ x: number; y: number; f: number; speed: number; scale?: number }> = ({ x, y, f, speed, scale = 1 }) => (
  <g>
    {[0, 1, 2, 3].map((k) => {
      const life = 24;
      const a = (((f + k * 6) % life) + life) % life / life;
      return <circle key={k} cx={x - a * (18 + speed * 6) * scale} cy={y - a * 6 * scale + Math.sin(f / 3 + k) * scale} r={(2 + a * 7) * scale} fill="#c9cdd4" opacity={0.42 * (1 - a)} />;
    })}
  </g>
);

// ---------- step-through scooter ----------
// seat (rider hip) ≈ (−44, −98), pillion ≈ (−76, −100), floorboard ≈ (−4…24, −42), grip ≈ (34, −124),
// pillion peg ≈ (−58, −48)
export const Scooter: React.FC<{ id: string; rot: number; body: string; bodyHi: string; bob: number; children?: React.ReactNode }> = ({ id, rot, body, bodyHi, bob, children }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("b")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={bodyHi} />
          <stop offset="0.6" stopColor={body} />
          <stop offset="1" stopColor="#1b1d24" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={1} rx={110} ry={5} fill="#000" opacity={0.35} />
      <path d="M -50 -30 L -96 -36" stroke="#8a8f99" strokeWidth={5} strokeLinecap="round" />
      <rect x={-84} y={-41} width={26} height={9} rx={4} fill="#5b606b" />
      <g transform="translate(-58 -24)"><Wheel r={24} rot={rot} /></g>
      <g transform="translate(62 -24)"><Wheel r={24} rot={rot} /></g>
      <g transform={`translate(0 ${-bob})`}>
        {/* far grip/mirror (behind) */}
        <path d="M 44 -124 L 52 -150" stroke="#2a2c33" strokeWidth={2.4} />
        <ellipse cx={53} cy={-154} rx={7} ry={4.5} fill="#2a2c33" />
        {/* front fork + mudguard */}
        <path d="M 50 -60 L 62 -24" stroke="#3a3d46" strokeWidth={7} strokeLinecap="round" />
        <path d="M 40 -34 C 46 -58 80 -58 86 -34" fill="none" stroke={`url(#${g("b")})`} strokeWidth={7} strokeLinecap="round" />
        {/* rear body + seat */}
        <path d="M -100 -56 C -102 -74 -92 -86 -76 -88 L -18 -88 C -10 -86 -8 -74 -12 -62 L -20 -42 L -34 -42 C -38 -62 -50 -66 -60 -66 C -72 -64 -80 -54 -82 -44 L -94 -44 Z" fill={`url(#${g("b")})`} />
        <path d="M -96 -64 C -70 -70 -40 -70 -14 -66" fill="none" stroke="#ffffff" strokeWidth={1.4} opacity={0.25} />
        <path d="M -90 -88 C -90 -98 -80 -100 -62 -100 L -24 -100 C -14 -100 -12 -94 -14 -88 Z" fill="#1c1d22" />
        <path d="M -84 -98 C -60 -102 -36 -102 -20 -99" fill="none" stroke="#ffffff" strokeWidth={1.2} opacity={0.15} />
        <path d="M -102 -70 L -98 -62 L -94 -70 Z" fill="#e0412f" />
        {/* floorboard */}
        <path d="M -22 -44 L 34 -44 L 32 -36 L -20 -36 Z" fill="#2a2c33" />
        {/* leg shield and front panel */}
        <path d="M 26 -38 C 30 -62 34 -92 40 -118 L 56 -118 C 58 -96 58 -70 54 -50 L 46 -38 Z" fill={`url(#${g("b")})`} />
        <path d="M 30 -48 C 33 -70 36 -96 41 -116" fill="none" stroke="#ffffff" strokeWidth={1.4} opacity={0.25} />
        <path d="M 36 -128 L 60 -128 C 64 -124 64 -116 58 -114 L 38 -114 Z" fill={`url(#${g("b")})`} />
        <ellipse cx={61} cy={-112} rx={4} ry={6} fill="#fff6d6" />
        <ellipse cx={58} cy={-92} rx={2.6} ry={3.4} fill="#f2a43a" />
        {/* near grip + mirror */}
        <path d="M 40 -124 L 28 -126" stroke="#1c1d22" strokeWidth={5} strokeLinecap="round" />
        <path d="M 44 -126 L 40 -150" stroke="#3a3d46" strokeWidth={2.4} />
        <ellipse cx={40} cy={-154} rx={7.5} ry={5} fill="#3a3d46" />
        <ellipse cx={41} cy={-155} rx={4} ry={2.4} fill="#9fb6d9" opacity={0.6} />
        {children}
      </g>
    </g>
  );
};

// ---------- commuter motorbike ----------
// seat (rider hip) ≈ (−36, −106), peg ≈ (−14, −48), grip ≈ (36, −128)
export const Motorbike: React.FC<{ id: string; rot: number; bob: number; children?: React.ReactNode }> = ({ id, rot, bob, children }) => {
  const g = (n: string) => `${id}-${n}`;
  return (
    <g>
      <defs>
        <linearGradient id={g("tank")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#4a5f8f" />
          <stop offset="0.5" stopColor="#243559" />
          <stop offset="1" stopColor="#121a2e" />
        </linearGradient>
        <linearGradient id={g("chrome")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#eef1f6" />
          <stop offset="0.5" stopColor="#9aa1ad" />
          <stop offset="1" stopColor="#5d636e" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={1} rx={118} ry={5} fill="#000" opacity={0.35} />
      <g transform="translate(-66 -28)"><Wheel r={28} rot={rot} rim="#2a2d35" spokes={5} wire /></g>
      <g transform="translate(70 -28)"><Wheel r={28} rot={rot} rim="#2a2d35" spokes={5} wire /></g>
      <g transform={`translate(0 ${-bob})`}>
        <path d="M 60 -118 L 74 -150" stroke="#2a2c33" strokeWidth={2.2} />
        <ellipse cx={75} cy={-153} rx={6} ry={4} fill="#2a2c33" />
        {/* swing arm, chain guard, fork */}
        <path d="M -18 -50 L -66 -30" stroke="#24262c" strokeWidth={7} strokeLinecap="round" />
        <path d="M -20 -56 L -66 -38" stroke="#3a3d46" strokeWidth={4} strokeLinecap="round" />
        <path d="M 54 -112 L 70 -28" stroke={`url(#${g("chrome")})`} strokeWidth={6} strokeLinecap="round" />
        <path d="M 48 -38 C 54 -62 88 -62 94 -40" fill="none" stroke="#1c1d22" strokeWidth={5} strokeLinecap="round" />
        {/* engine */}
        <rect x={-22} y={-74} width={50} height={38} rx={10} fill="#3a3d46" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-14 + i * 10} -70 L ${-14 + i * 10} -42`} stroke="#22242a" strokeWidth={2.4} />)}
        <circle cx={14} cy={-48} r={7} fill="#5b606b" />
        {/* exhaust */}
        <path d="M 2 -44 C -20 -40 -60 -46 -100 -54" fill="none" stroke={`url(#${g("chrome")})`} strokeWidth={7} strokeLinecap="round" />
        <path d="M -60 -50 L -104 -58" stroke="#3b3f48" strokeWidth={10} strokeLinecap="round" />
        {/* side panel, rear mudguard, tail */}
        <path d="M -86 -92 L -2 -92 L -12 -68 L -64 -70 Z" fill="#1d2a47" />
        <path d="M -100 -88 C -98 -96 -90 -98 -84 -96 L -84 -88 Z" fill="#1c1d22" />
        <path d="M -102 -94 L -96 -90 L -102 -86 Z" fill="#e0412f" />
        <path d="M -96 -60 C -100 -72 -94 -80 -84 -82" fill="none" stroke="#1c1d22" strokeWidth={4} />
        {/* seat + tank */}
        <path d="M -84 -94 C -84 -102 -74 -104 -54 -102 L 0 -100 C 6 -98 6 -92 0 -90 L -82 -88 Z" fill="#17181c" />
        <path d="M -2 -100 C 6 -118 40 -120 56 -106 C 58 -98 52 -90 42 -88 L 2 -88 Z" fill={`url(#${g("tank")})`} />
        <path d="M 6 -104 C 20 -110 36 -110 48 -104" fill="none" stroke={C.gold} strokeWidth={1.6} opacity={0.85} />
        <path d="M 8 -112 C 20 -116 32 -116 44 -112" fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.3} />
        {/* headlight + handlebar */}
        <path d="M 56 -120 C 66 -126 76 -120 76 -108 C 76 -98 66 -94 58 -98 Z" fill="#22242a" />
        <circle cx={71} cy={-108} r={6.5} fill="#fff4d0" />
        <path d="M 58 -122 C 54 -128 46 -130 34 -130" fill="none" stroke="#2a2c33" strokeWidth={4} strokeLinecap="round" />
        <path d="M 60 -118 L 56 -146" stroke="#3a3d46" strokeWidth={2.2} />
        <ellipse cx={56} cy={-150} rx={6.5} ry={4.5} fill="#3a3d46" />
        <ellipse cx={57} cy={-151} rx={3.4} ry={2.2} fill="#9fb6d9" opacity={0.6} />
        <circle cx={-14} cy={-48} r={3.5} fill="#5b606b" />
        {children}
      </g>
    </g>
  );
};

// ---------- school bus ----------
export const SchoolBus: React.FC<{ id: string; rot: number; bob: number; f: number }> = ({ id, rot, bob, f }) => {
  const g = (n: string) => `${id}-${n}`;
  const wins = [-150, -112, -74, -36, 2, 40, 78];
  return (
    <g>
      <defs>
        <linearGradient id={g("y")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#ffd84a" />
          <stop offset="0.55" stopColor="#f2bd1f" />
          <stop offset="1" stopColor="#c98f0e" />
        </linearGradient>
        <linearGradient id={g("glass")} x1={0} x2={0.4} y1={0} y2={1}>
          <stop offset="0" stopColor="#bcd2ea" />
          <stop offset="1" stopColor="#5d7a9e" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={1} rx={185} ry={6} fill="#000" opacity={0.35} />
      <g transform="translate(-104 -20)"><Wheel r={20} rot={rot} rim="#c9ced8" spokes={6} /></g>
      <g transform="translate(112 -20)"><Wheel r={20} rot={rot} rim="#c9ced8" spokes={6} /></g>
      <g transform={`translate(0 ${-bob})`}>
        {/* body with wheel arches */}
        <path d="M -176 -38 L -176 -112 C -176 -122 -170 -126 -160 -126 L 158 -126 C 170 -126 178 -118 180 -106 L 184 -66 L 184 -38 L 136 -38 C 134 -58 90 -58 88 -38 L -80 -38 C -82 -58 -126 -58 -128 -38 Z" fill={`url(#${g("y")})`} />
        <path d="M -176 -36 L 184 -36" stroke="#1d1f26" strokeWidth={7} />
        <path d="M -176 -72 L 184 -72" stroke="#1d1f26" strokeWidth={2.4} opacity={0.75} />
        <path d="M -170 -122 L 176 -122" stroke="#fff2b0" strokeWidth={2} opacity={0.6} />
        {/* windows with the kids */}
        {wins.map((x, i) => {
          const kid = [1, 1, 0, 1, 1, 1, 0][i];
          const bobK = Math.sin(f / 4.5 + i * 1.7) * 1.2;
          return (
            <g key={x}>
              <rect x={x} y={-114} width={32} height={34} rx={4} fill={`url(#${g("glass")})`} />
              {kid ? (
                <g transform={`translate(${x + 16} ${-86 + bobK})`}>
                  <path d="M -10 6 C -10 -2 -6 -6 0 -6 C 6 -6 10 -2 10 6 Z" fill={i % 2 ? "#3c6fb6" : "#e9eef6"} />
                  <circle cx={0} cy={-13} r={8.5} fill={C.skin} />
                  <path d={i % 3 === 1 ? "M -9 -14 C -10 -24 -2 -26 4 -24 C 8 -23 10 -19 9 -15 C 4 -18 -4 -18 -9 -14 Z" : "M -9 -12 C -10 -24 8 -26 9 -14 C 6 -18 -2 -20 -9 -12 Z"} fill={C.hair} />
                  <circle cx={3.5} cy={-13} r={1.1} fill="#1a1412" />
                  <path d="M 3 -8.5 C 4.5 -7.5 6 -8 6.5 -9" fill="none" stroke="#6d3a2a" strokeWidth={1} />
                </g>
              ) : null}
              <path d={`M ${x + 4} -110 L ${x + 14} -110 L ${x + 6} -84 L ${x + 2} -84 Z`} fill="#ffffff" opacity={0.25} />
            </g>
          );
        })}
        {/* door + driver window + windscreen edge */}
        <rect x={118} y={-114} width={24} height={72} rx={3} fill="#5d7a9e" stroke="#1d1f26" strokeWidth={2} />
        <path d="M 130 -114 L 130 -42" stroke="#1d1f26" strokeWidth={1.6} />
        <path d="M 148 -114 L 172 -114 C 176 -110 178 -100 178 -80 L 148 -80 Z" fill={`url(#${g("glass")})`} />
        <path d="M 180 -106 L 184 -66 L 186 -66 L 182 -108 Z" fill="#c98f0e" />
        <rect x={176} y={-60} width={10} height={8} rx={2} fill="#fff4d0" />
        <rect x={-180} y={-66} width={6} height={10} rx={2} fill="#e0412f" />
        {/* the sign on its side */}
        <text x={-4} y={-48} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={20} fill={C.ink800}>स्कूल बस</text>
        <path d="M -180 -110 L -186 -110 L -186 -80" fill="none" stroke="#1d1f26" strokeWidth={2} />
      </g>
    </g>
  );
};
