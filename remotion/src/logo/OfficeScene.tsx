import { interpolate } from "remotion";
import { easeInOut } from "../brand";

// A small law-firm office drawn in the logo's own style (navy fills, white sticker outline,
// red and brass accents). Coordinates are the logo container's (900 x 544), matched to where
// the lawyer sits while he is large and centred, so the official lawyer figure sits at this desk.
// Only drawn scenery: the logo itself is never redrawn.
const NAVY = "#00153a"; // sampled from the logo
const NAVY2 = "#0d2754";
const NAVY3 = "#1b3a73";
const RED = "#f50012"; // sampled from the logo
const BRASS = "#d9b779";
const IVORY = "#f7f4ed";
const LINE = { stroke: "#ffffff", strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const THIN = { stroke: "#ffffff", strokeWidth: 3, strokeLinejoin: "round" as const };

const clampP = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });

// Leaves while the pop-ups merge (46–64): each piece slides off its own way.
const exitOf = (f: number) => clampP(f, 44, 62);

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg
    viewBox="-260 -260 1420 1100"
    width={1420}
    height={1100}
    style={{ position: "absolute", left: -260, top: -260, overflow: "visible", ...style }}
  >
    {children}
  </svg>
);

const BOOKS = [
  [22, 96, NAVY3], [18, 110, RED], [26, 88, IVORY], [20, 104, BRASS], [24, 92, NAVY3], [18, 112, RED],
  [22, 100, IVORY], [26, 84, NAVY3], [20, 108, BRASS], [18, 96, RED], [24, 104, IVORY],
] as const;

const Shelf: React.FC = () => {
  const x0 = -130;
  const w = 240;
  const shelves = [130, 260, 390];
  return (
    <g>
      <rect x={x0} y={10} width={w} height={480} rx={14} fill={NAVY2} {...LINE} />
      {shelves.map((y, si) => {
        let x = x0 + 16;
        return (
          <g key={si}>
            {BOOKS.slice(si, si + 9).map(([bw, bh, c], i) => {
              const el = <rect key={i} x={x} y={y - bh} width={bw} height={bh} rx={3} fill={c} {...THIN} />;
              x += bw + 3;
              return el;
            })}
            <rect x={x0 + 6} y={y} width={w - 12} height={12} rx={4} fill={BRASS} {...THIN} />
          </g>
        );
      })}
    </g>
  );
};

const Window: React.FC = () => (
  <g>
    <rect x={800} y={20} width={210} height={290} rx={16} fill={NAVY3} {...LINE} />
    <rect x={816} y={36} width={178} height={258} rx={8} fill="url(#sky)" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={826 + i * 42} y={190 - (i % 3) * 30} width={34} height={104 + (i % 3) * 30} fill={NAVY} opacity={0.85} />
    ))}
    <line x1={905} y1={36} x2={905} y2={294} {...THIN} />
    <line x1={816} y1={160} x2={994} y2={160} {...THIN} />
  </g>
);

const Chair: React.FC = () => (
  <g>
    <rect x={110} y={150} width={150} height={340} rx={40} fill={NAVY} {...LINE} />
    <rect x={132} y={176} width={106} height={110} rx={26} fill={NAVY3} {...THIN} />
  </g>
);

const Desk: React.FC = () => (
  <g>
    <ellipse cx={430} cy={700} rx={470} ry={26} fill="#000" opacity={0.28} />
    <rect x={-30} y={484} width={920} height={34} rx={12} fill={NAVY3} {...LINE} />
    <rect x={4} y={518} width={852} height={170} rx={10} fill={NAVY2} {...LINE} />
    <line x1={80} y1={548} x2={820} y2={548} stroke={BRASS} strokeWidth={5} strokeLinecap="round" />
    <rect x={160} y={590} width={90} height={14} rx={7} fill={BRASS} {...THIN} />
    <rect x={650} y={590} width={90} height={14} rx={7} fill={BRASS} {...THIN} />
  </g>
);

const Lamp: React.FC<{ glow: number }> = ({ glow }) => (
  <g>
    <circle cx={60} cy={380} r={110} fill="url(#lampGlow)" opacity={glow} />
    <ellipse cx={20} cy={480} rx={40} ry={11} fill={BRASS} {...THIN} />
    <path d="M20 476 L38 392 L74 360" fill="none" stroke={BRASS} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M52 330 L106 326 L122 374 L44 380 Z" fill={RED} {...LINE} />
  </g>
);

const Files: React.FC = () => (
  <g>
    <rect x={768} y={458} width={118} height={26} rx={5} fill={IVORY} {...THIN} />
    <rect x={776} y={434} width={110} height={26} rx={5} fill={RED} {...THIN} />
    <rect x={764} y={410} width={116} height={26} rx={5} fill={BRASS} {...THIN} />
  </g>
);

// Behind the lawyer: shelf, window, chair.
export const OfficeBack: React.FC<{ frame: number }> = ({ frame: f }) => {
  const e = exitOf(f);
  const intro = clampP(f, 0, 14);
  return (
    <Svg style={{ opacity: intro * (1 - e), filter: `blur(${e * 6}px)` }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f6db8" />
          <stop offset="100%" stopColor="#1b3a73" />
        </linearGradient>
      </defs>
      <g transform={`translate(${-220 * e} 0)`}>
        <Shelf />
      </g>
      <g transform={`translate(${220 * e} 0)`}>
        <Window />
      </g>
      <g transform={`translate(${-60 * e} ${140 * e})`}>
        <Chair />
      </g>
    </Svg>
  );
};

// In front of the lawyer: desk (the laptop rests on it), lamp and files.
export const OfficeFront: React.FC<{ frame: number }> = ({ frame: f }) => {
  const e = exitOf(f);
  const intro = clampP(f, 0, 14);
  const glow = interpolate(Math.sin(f * 0.35), [-1, 1], [0.55, 0.85]);
  return (
    <Svg style={{ opacity: intro * (1 - e), filter: `blur(${e * 6}px)` }}>
      <defs>
        <radialGradient id="lampGlow">
          <stop offset="0%" stopColor={BRASS} stopOpacity={0.7} />
          <stop offset="100%" stopColor={BRASS} stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(0 ${200 * e})`}>
        <Desk />
        <Lamp glow={glow} />
        <Files />
      </g>
    </Svg>
  );
};
