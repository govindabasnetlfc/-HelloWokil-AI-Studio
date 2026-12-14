import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { F, P, devNum } from "./kit";

// Original illustrations for the Home Minister explainer. Every person here is fictional and has no
// face detail; nothing depicts a real person or the real supervisor.

const SKIN = ["#b77b55", "#9a6040", "#c98d64", "#a86d4b", "#8d5637"];

// One fictional bust (head + shoulders), flat with soft shading.
const Bust: React.FC<{ x: number; s: number; shirt: string; skin: string; hat?: "topi" | "cap" | "none"; shawl?: string; hair?: "short" | "long" | "grey" }> = ({ x, s, shirt, skin, hat = "none", shawl, hair = "short" }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <path d="M -120 380 C -118 290 -80 250 0 246 C 80 250 118 290 120 380 Z" fill={shirt} />
    <path d="M -120 380 C -118 300 -90 262 -40 252 L -30 380 Z" fill="rgba(0,0,0,.18)" />
    {shawl ? <path d="M -96 300 C -60 262 60 262 96 300 L 70 380 L -70 380 Z" fill={shawl} opacity={0.95} /> : null}
    <rect x={-20} y={210} width={40} height={44} rx={14} fill={skin} />
    <ellipse cx={0} cy={170} rx={58} ry={68} fill={skin} />
    <ellipse cx={-18} cy={150} rx={30} ry={40} fill="rgba(255,255,255,.08)" />
    {hair === "long" ? <path d="M -60 160 C -64 96 -20 94 0 96 C 30 94 66 100 60 170 C 74 210 70 250 50 262 L 40 200 C 44 160 30 140 0 138 C -30 140 -46 170 -44 210 L -54 262 C -72 240 -70 200 -60 160 Z" fill="#1c1a1f" /> : null}
    {hair === "short" ? <path d="M -58 160 C -60 108 -20 98 4 100 C 40 100 62 118 58 160 C 50 136 30 128 0 128 C -30 128 -50 140 -58 160 Z" fill="#1c1a1f" /> : null}
    {hair === "grey" ? <path d="M -58 160 C -60 108 -20 98 4 100 C 40 100 62 118 58 160 C 50 136 30 128 0 128 C -30 128 -50 140 -58 160 Z" fill="#cfd2d6" /> : null}
    {hat === "topi" ? (
      <g>
        <path d="M -56 128 C -50 84 -20 70 10 72 C 40 74 58 92 56 128 Z" fill="#7a2d2d" />
        <path d="M -56 128 C -50 84 -20 70 10 72 C 40 74 58 92 56 128 Z" fill="url(#dhaka)" opacity={0.65} />
      </g>
    ) : null}
    {hat === "cap" ? <path d="M -58 132 C -52 92 -16 84 6 84 C 40 86 58 104 58 132 L 96 136 C 90 146 70 146 58 144 Z" fill="#2f4f7a" /> : null}
  </g>
);

export const People: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ppl = [
    { x: 150, s: 0.95, shirt: "#3c5a80", hat: "topi" as const, hair: "short" as const },
    { x: 340, s: 0.88, shirt: "#8b3a4a", shawl: "#c9a227", hair: "long" as const },
    { x: 540, s: 1.0, shirt: "#2f6b4f", hat: "cap" as const, hair: "short" as const },
    { x: 740, s: 0.9, shirt: "#6b4a2f", hair: "grey" as const },
    { x: 930, s: 0.86, shirt: "#5a3f86", shawl: "#d65a3a", hair: "long" as const },
  ];
  return (
    <svg width={1080} height={380} viewBox="0 0 1080 380" style={{ position: "absolute", left: 0, bottom: 0 }}>
      <defs>
        <pattern id="dhaka" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#b23a3a" />
          <path d="M0 5 L5 0 L10 5 L5 10 Z" fill="#e7c35a" />
          <circle cx="5" cy="5" r="1.6" fill="#2f6b4f" />
        </pattern>
      </defs>
      {ppl.map((p, i) => {
        const s = f < at + i * 3 ? 0 : spring({ frame: f - at - i * 3, fps, config: { damping: 13, stiffness: 160 } });
        return (
          <g key={i} transform={`translate(0 ${(1 - s) * 220})`} opacity={Math.min(1, s * 1.4)}>
            <Bust x={p.x} s={p.s} shirt={p.shirt} skin={SKIN[i]} hat={p.hat} shawl={p.shawl} hair={p.hair} />
          </g>
        );
      })}
    </svg>
  );
};

// Hospital corridor in perspective with a closed toilet door, a mop and bucket and a wall clock.
// The person is a fictional silhouette standing outside the door (seen from behind), not locked in.
export const Corridor: React.FC<{ at: number; clockAt: number; dimmed?: boolean }> = ({ at, clockAt }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 16, ease.out);
  const tiles = Array.from({ length: 9 });
  return (
    <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ opacity: p }}>
      <defs>
        <linearGradient id="wallL" x1="0" x2="1">
          <stop offset="0" stopColor="#c9d3cf" />
          <stop offset="1" stopColor="#9fb0ab" />
        </linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a9592" />
          <stop offset="1" stopColor="#5d6765" />
        </linearGradient>
        <linearGradient id="door" x1="0" x2="1">
          <stop offset="0" stopColor="#3f6f8f" />
          <stop offset="1" stopColor="#2b5470" />
        </linearGradient>
        <radialGradient id="lamp" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="rgba(255,250,220,.55)" />
          <stop offset="1" stopColor="rgba(255,250,220,0)" />
        </radialGradient>
      </defs>
      {/* back wall + side walls */}
      <rect x={0} y={0} width={1080} height={1000} fill="#aebbb7" />
      <polygon points="0,0 330,230 330,700 0,1000" fill="url(#wallL)" />
      <polygon points="1080,0 750,230 750,700 1080,1000" fill="#b7c3bf" />
      <rect x={330} y={230} width={420} height={470} fill="#d4ddd9" />
      <polygon points="0,1000 330,700 750,700 1080,1000" fill="url(#floor)" />
      {tiles.map((_, i) => (
        <line key={i} x1={330 + (420 * i) / 8} y1={700} x2={-140 + (1360 * i) / 8} y2={1000} stroke="rgba(255,255,255,.12)" strokeWidth={2} />
      ))}
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={330 - 330 * t} y1={700 + 300 * t} x2={750 + 330 * t} y2={700 + 300 * t} stroke="rgba(255,255,255,.1)" strokeWidth={2} />
      ))}
      {/* green dado strip (Nepali hospital walls) */}
      <polygon points="0,700 330,560 330,700 0,1000" fill="rgba(38,110,90,.45)" />
      <polygon points="1080,700 750,560 750,700 1080,1000" fill="rgba(38,110,90,.45)" />
      <rect x={330} y={560} width={420} height={140} fill="rgba(38,110,90,.45)" />
      <ellipse cx={540} cy={230} rx={420} ry={140} fill="url(#lamp)" />
      <rect x={470} y={236} width={140} height={14} rx={7} fill="#fffbe6" opacity={0.9} />
      {/* the closed door on the right wall */}
      <polygon points="900,250 1010,180 1010,830 900,760" fill="url(#door)" stroke="#1e3a4e" strokeWidth={4} />
      <circle cx={918} cy={520} r={8} fill="#d8c37a" />
      <rect x={790} y={262} width={100} height={50} rx={8} fill="#fffdf8" stroke="#1e3a4e" strokeWidth={3} />
      <text x={840} y={297} fontFamily={F.dev} fontWeight={800} fontSize={25} fill="#1e3a4e" textAnchor="middle">
        शौचालय
      </text>
      {/* a padlock on the latch */}
      <g transform="translate(906 560)">
        <path d="M 0 -26 C 0 -46 30 -46 30 -26 L 30 -12" fill="none" stroke="#c6ccd4" strokeWidth={7} />
        <rect x={-6} y={-14} width={42} height={36} rx={7} fill="#e2b33f" />
      </g>
      {/* mop + bucket */}
      <g transform="translate(130 820)">
        <path d="M 40 -280 L 70 40" stroke="#8a6a43" strokeWidth={10} strokeLinecap="round" />
        <path d="M 30 30 C 50 70 100 70 120 40 L 70 30 Z" fill="#d9d4c3" />
        <path d="M 120 20 L 250 20 L 232 130 L 138 130 Z" fill="#2f7fc1" />
        <ellipse cx={185} cy={20} rx={65} ry={12} fill="#256a9f" />
      </g>
      {/* wall clock */}
      <WallClock x={540} y={420} r={92} start={clockAt} />
    </svg>
  );
};

export const WallClock: React.FC<{ x: number; y: number; r: number; start: number; sweep?: number; dur?: number }> = ({ x, y, r, start, sweep = 180, dur = 36 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: ease.inOut });
  const min = 90 + p * sweep; // the minute hand turns half a circle (30 minutes)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 10} fill="#1d2a3a" />
      <circle r={r} fill="#fffdf8" />
      {/* the 30 minutes as a red wedge */}
      <path d={`M 0 0 L 0 ${-r + 6} A ${r - 6} ${r - 6} 0 ${p > 0.999 ? 1 : 0} 1 ${Math.sin((p * sweep * Math.PI) / 180) * (r - 6)} ${-Math.cos((p * sweep * Math.PI) / 180) * (r - 6)} Z`} fill="rgba(227,20,31,.28)" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={Math.sin(a) * (r - 8)} y1={-Math.cos(a) * (r - 8)} x2={Math.sin(a) * (r - 20)} y2={-Math.cos(a) * (r - 20)} stroke="#1d2a3a" strokeWidth={i % 3 === 0 ? 6 : 3} />;
      })}
      <line x1={0} y1={0} x2={Math.sin(((360 * 0.33) * Math.PI) / 180) * r * 0.45} y2={-Math.cos(((360 * 0.33) * Math.PI) / 180) * r * 0.45} stroke="#1d2a3a" strokeWidth={8} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(((min - 90) * Math.PI) / 180) * r * 0.78} y2={-Math.cos(((min - 90) * Math.PI) / 180) * r * 0.78} stroke={P.red} strokeWidth={6} strokeLinecap="round" />
      <circle r={8} fill="#1d2a3a" />
    </g>
  );
};

// Winter tarp camp (no faces): ridge, blue/orange tarps on bamboo, smoke, falling frost.
export const TarpCamp: React.FC<{ at: number; w?: number; h?: number; frost?: boolean }> = ({ at, w = 1080, h = 900, frost = true }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 18, ease.out);
  const t = f - at;
  const tarps = [
    { x: 150, y: 640, s: 1.1, c: "#2d6fb5", c2: "#1f4f86" },
    { x: 470, y: 690, s: 1.3, c: "#e07b2c", c2: "#b45b18" },
    { x: 800, y: 650, s: 1.15, c: "#2d6fb5", c2: "#1f4f86" },
    { x: 330, y: 560, s: 0.8, c: "#c9c3b4", c2: "#9c9686" },
    { x: 660, y: 560, s: 0.75, c: "#2d6fb5", c2: "#1f4f86" },
  ];
  return (
    <svg width={w} height={h} viewBox="0 0 1080 900" preserveAspectRatio="xMidYMid slice" style={{ opacity: p }}>
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1530" />
          <stop offset="1" stopColor="#3b4f70" />
        </linearGradient>
      </defs>
      <rect width={1080} height={900} fill="url(#nightSky)" />
      <path d="M 0 420 L 140 300 L 260 360 L 420 220 L 560 330 L 700 250 L 860 340 L 1000 270 L 1080 320 L 1080 900 L 0 900 Z" fill="#26344d" />
      <path d="M 410 228 L 420 220 L 470 262 L 440 258 Z M 690 256 L 700 250 L 740 280 L 712 276 Z" fill="#dfe8f5" />
      <path d="M 0 520 C 200 470 380 520 540 500 C 720 478 900 520 1080 490 L 1080 900 L 0 900 Z" fill="#3a3a33" />
      <path d="M 0 760 C 300 730 700 760 1080 740 L 1080 900 L 0 900 Z" fill="#2a2a25" />
      {tarps.map((tp, i) => (
        <g key={i} transform={`translate(${tp.x} ${tp.y}) scale(${tp.s})`}>
          <path d="M -130 60 L 0 -70 L 130 60 Z" fill={tp.c} />
          <path d="M 0 -70 L 130 60 L 40 60 Z" fill={tp.c2} />
          <path d={`M -130 60 L 0 -70 L 130 60`} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={3} />
          <path d="M -40 60 L 0 0 L 30 60 Z" fill="#141414" opacity={0.8} />
          <line x1={0} y1={-70} x2={0} y2={-92} stroke="#8a6a43" strokeWidth={6} />
          {/* creases that flutter in the wind */}
          <path d={`M -90 ${20 + Math.sin(t / 6 + i) * 3} L -20 ${-40 + Math.sin(t / 5 + i) * 2}`} stroke="rgba(0,0,0,.18)" strokeWidth={3} />
        </g>
      ))}
      {/* a small fire with smoke */}
      <g transform="translate(600 800)">
        <path d="M -20 0 C -16 -30 0 -40 2 -62 C 14 -40 24 -28 20 0 Z" fill="#f2a33a" opacity={0.9 + Math.sin(t / 2) * 0.1} />
        {Array.from({ length: 6 }).map((_, i) => {
          const k = ((t * 0.9 + i * 22) % 130) / 130;
          return <circle key={i} cx={Math.sin(k * 6 + i) * 18 * k} cy={-70 - k * 300} r={14 + k * 40} fill="rgba(200,205,215,.18)" opacity={1 - k} />;
        })}
      </g>
      {frost
        ? Array.from({ length: 70 }).map((_, i) => {
            const x = rand(i * 3.1) * 1080;
            const sp = 1.2 + rand(i * 7.7) * 1.8;
            const y = ((rand(i * 1.9) * 900 + t * sp * 3) % 920) - 10;
            return <circle key={i} cx={x + Math.sin((t + i * 13) / 20) * 12} cy={y} r={1.5 + rand(i) * 2.6} fill="#e8f0ff" opacity={0.55} />;
          })
        : null}
    </svg>
  );
};

// 16-day campaign calendar (25 Nov – 10 Dec 2026), cells fill one by one.
export const Calendar16: React.FC<{ at: number; per?: number }> = ({ at, per = 1.2 }) => {
  const f = useCurrentFrame();
  const days = [25, 26, 27, 28, 29, 30, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 200px)", gap: 18 }}>
      {days.map((d, i) => {
        const p = ramp(f, at + i * per, at + i * per + 8, ease.out);
        return (
          <div
            key={i}
            style={{
              height: 130,
              borderRadius: 20,
              background: p > 0.5 ? "rgba(255,253,248,.95)" : "rgba(255,255,255,.08)",
              border: "1.5px solid rgba(255,255,255,.18)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${0.85 + 0.15 * p})`,
              opacity: 0.35 + 0.65 * p,
            }}
          >
            <div style={{ fontFamily: F.dev, fontWeight: 800, fontSize: 56, lineHeight: 1, color: p > 0.5 ? P.ink : "#fff" }}>{devNum(d)}</div>
            <div style={{ fontFamily: F.dev, fontWeight: 700, fontSize: 22, color: p > 0.5 ? P.sub : "rgba(255,255,255,.6)" }}>{i < 6 ? "नोभेम्बर" : "डिसेम्बर"}</div>
          </div>
        );
      })}
    </div>
  );
};

// A cutaway of a hospital corridor (left) and the toilet room beside it (right): the door between
// them is shut with a padlock on the corridor side, and a fictional cleaning worker (green uniform,
// no facial detail) stands inside, waiting. A wall clock in the corridor turns 30 minutes.
export const LockedToilet: React.FC<{ at: number; clockAt: number }> = ({ at, clockAt }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 16, ease.out);
  const t = f - at;
  const sway = Math.sin(t / 18) * 1.5;
  return (
    <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ opacity: p }}>
      <defs>
        <linearGradient id="lt-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a9592" />
          <stop offset="1" stopColor="#5d6765" />
        </linearGradient>
        <pattern id="lt-tiles" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#d9e7ea" />
          <path d="M 0 0 L 44 0 M 0 0 L 0 44" stroke="#b5c9cd" strokeWidth={2} />
        </pattern>
        <pattern id="lt-floortiles" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="#a9b4b2" />
          <path d="M 0 0 L 50 0 M 0 0 L 0 50" stroke="#8c9795" strokeWidth={2} />
        </pattern>
        <radialGradient id="lt-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="rgba(255,250,220,.5)" />
          <stop offset="1" stopColor="rgba(255,250,220,0)" />
        </radialGradient>
      </defs>
      {/* corridor (left) */}
      <rect x={0} y={0} width={560} height={1000} fill="#b7c4c0" />
      <polygon points="0,0 220,250 220,720 0,1000" fill="#c9d3cf" />
      <rect x={220} y={250} width={340} height={470} fill="#d4ddd9" />
      <polygon points="0,1000 220,720 560,720 560,1000" fill="url(#lt-floor)" />
      <polygon points="0,700 220,580 220,720 0,1000" fill="rgba(38,110,90,.45)" />
      <rect x={220} y={580} width={340} height={140} fill="rgba(38,110,90,.45)" />
      <ellipse cx={390} cy={250} rx={300} ry={120} fill="url(#lt-lamp)" />
      <rect x={330} y={256} width={120} height={12} rx={6} fill="#fffbe6" />
      <WallClock x={360} y={430} r={86} start={clockAt} />
      {/* mop + bucket left outside */}
      <g transform="translate(60 830)">
        <path d="M 40 -260 L 66 40" stroke="#8a6a43" strokeWidth={10} strokeLinecap="round" />
        <path d="M 28 30 C 48 66 96 66 114 40 L 66 30 Z" fill="#d9d4c3" />
        <path d="M 120 20 L 240 20 L 224 124 L 136 124 Z" fill="#2f7fc1" />
        <ellipse cx={180} cy={20} rx={60} ry={11} fill="#256a9f" />
      </g>
      {/* the wall between, with the shut door */}
      <rect x={540} y={170} width={40} height={830} fill="#9fb0ab" />
      <rect x={488} y={330} width={80} height={480} rx={6} fill="#2b5470" stroke="#1e3a4e" strokeWidth={5} />
      <rect x={498} y={300} width={70} height={36} rx={6} fill="#fffdf8" stroke="#1e3a4e" strokeWidth={3} />
      <text x={533} y={326} fontFamily={F.dev} fontWeight={800} fontSize={19} fill="#1e3a4e" textAnchor="middle">
        शौचालय
      </text>
      <g transform="translate(498 560)">
        <path d="M 0 -26 C 0 -46 30 -46 30 -26 L 30 -12" fill="none" stroke="#c6ccd4" strokeWidth={7} />
        <rect x={-6} y={-14} width={42} height={36} rx={7} fill="#e2b33f" />
        <circle cx={15} cy={4} r={4} fill="#7a5a12" />
      </g>
      {/* toilet room (right, cut away) */}
      <rect x={580} y={170} width={500} height={830} fill="url(#lt-tiles)" />
      <rect x={580} y={780} width={500} height={220} fill="url(#lt-floortiles)" />
      <rect x={580} y={170} width={500} height={830} fill="rgba(20,30,40,.18)" />
      <rect x={880} y={230} width={120} height={70} rx={6} fill="#3d5466" stroke="#8aa0ad" strokeWidth={5} />
      <rect x={888} y={238} width={104} height={54} fill="rgba(160,190,210,.5)" />
      {/* WC + sink */}
      <g transform="translate(930 700)">
        <rect x={-30} y={-120} width={90} height={60} rx={10} fill="#f4f6f6" stroke="#c4cccc" strokeWidth={3} />
        <path d="M -40 -50 C -40 10 80 10 80 -50 Z" fill="#f4f6f6" stroke="#c4cccc" strokeWidth={3} />
        <rect x={0} y={0} width={40} height={84} rx={8} fill="#e6eaea" stroke="#c4cccc" strokeWidth={3} />
      </g>
      <g transform="translate(700 520)">
        <path d="M -50 0 L 50 0 L 36 40 L -36 40 Z" fill="#f4f6f6" stroke="#c4cccc" strokeWidth={3} />
        <rect x={-6} y={40} width={12} height={110} fill="#c4cccc" />
        <rect x={-34} y={-120} width={68} height={90} rx={8} fill="rgba(200,225,235,.7)" stroke="#9fb3bb" strokeWidth={3} />
      </g>
      {/* the worker inside (fictional), standing by the shut door, waiting */}
      <g transform={`translate(${690 + sway} 600)`}>
        <ellipse cx={0} cy={360} rx={70} ry={14} fill="rgba(0,0,0,.18)" />
        <path d="M -26 360 L -20 250 L 20 250 L 26 360 Z" fill="#1f5f52" />
        <path d="M -48 260 C -50 170 -40 120 0 116 C 40 120 50 170 48 260 Z" fill="#2a8c7a" />
        <path d="M -48 170 C -66 210 -62 250 -52 270" stroke="#2a8c7a" strokeWidth={22} strokeLinecap="round" fill="none" />
        <path d="M 46 170 C 62 200 64 236 58 262" stroke="#2a8c7a" strokeWidth={22} strokeLinecap="round" fill="none" />
        <circle cx={-52} cy={274} r={12} fill="#9a6040" />
        <circle cx={58} cy={266} r={12} fill="#9a6040" />
        <rect x={-14} y={92} width={28} height={30} rx={10} fill="#9a6040" />
        <ellipse cx={0} cy={62} rx={40} ry={46} fill="#9a6040" />
        <path d="M -42 54 C -40 16 -10 6 6 8 C 30 10 44 28 42 54 C 32 40 14 34 0 34 C -16 34 -32 42 -42 54 Z" fill="#1c1a1f" />
        <path d="M -44 40 C -40 6 40 6 44 40 L 70 44 C 64 52 50 52 44 50 Z" fill="#2f4f7a" />
        <rect x={-18} y={150} width={36} height={14} rx={4} fill="#fffdf8" opacity={0.9} />
      </g>
    </svg>
  );
};

// Gen Z movement (Bhadra 2082), original illustration: a peaceful crowd of young people at dusk with
// Nepal flags, placards and phone lights, Kathmandu's temples and stupa on the skyline. Everyone is a
// fictional silhouette. `dawn` (0→1) warms the sky for the closing line.
const FLAG = "M 0 0 L 38 26 L 13 26 L 40 52 L 0 52 Z";
export const GenZCrowd: React.FC<{ t: number; dawn: number; w?: number; h?: number }> = ({ t, dawn, w = 1080, h = 1920 }) => {
  const sky = (a: string, b: string) => (dawn > 0 ? b : a);
  const rows = [
    { y: 1150, n: 13, s: 0.7, c: "#2a2442" },
    { y: 1280, n: 11, s: 0.92, c: "#211c36" },
    { y: 1450, n: 8, s: 1.2, c: "#18142a" },
    { y: 1670, n: 6, s: 1.6, c: "#100d1d" },
  ];
  const rim = `rgba(255,${190 + 40 * dawn},140,${0.55 + 0.3 * dawn})`;
  const signs = ["परिवर्तन", "सुशासन", "जवाफदेही", "#GenZ"];
  return (
    <svg width={w} height={h} viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="gz-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky("#0d1530", "#1d2f5c")} />
          <stop offset="0.55" stopColor={sky("#3a2a52", "#c0607a")} />
          <stop offset="0.85" stopColor={sky("#c2573f", "#ffc27a")} />
        </linearGradient>
        <radialGradient id="gz-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(255,236,180,1)" />
          <stop offset="1" stopColor="rgba(255,200,120,0)" />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#gz-sky)" />
      <rect width={1080} height={1920} fill="#ffd9a0" opacity={0.12 * dawn} />
      <circle cx={540} cy={1000 - dawn * 120} r={260 + dawn * 60} fill="url(#gz-sun)" opacity={0.35 + 0.55 * dawn} />
      {/* Kathmandu skyline: pagodas, a stupa, houses */}
      <path
        d="M 0 1100 L 0 1010 L 60 1010 L 60 980 L 120 980 L 120 1020 L 170 1020 L 170 960 L 150 960 L 195 925 L 240 960 L 220 960 L 220 1000 L 210 1000 L 245 975 L 280 1000 L 270 1000 L 270 1030 L 330 1030 L 330 990 L 380 990 L 380 1040 L 420 1040 L 420 1000 C 420 960 520 960 520 1000 L 470 1000 L 470 950 L 466 900 L 474 900 L 470 950 Z M 520 1000 L 560 1000 L 560 1030 L 610 1030 L 610 975 L 590 975 L 640 940 L 690 975 L 670 975 L 670 1010 L 655 1010 L 690 985 L 725 1010 L 715 1010 L 715 1040 L 780 1040 L 780 995 L 840 995 L 840 1025 L 900 1025 L 900 985 L 880 985 L 920 955 L 960 985 L 940 985 L 940 1030 L 1080 1030 L 1080 1100 Z"
        fill="#1b1730"
        opacity={0.95}
      />
      <rect x={0} y={1095} width={1080} height={825} fill="#1d1630" />
      {/* a large flag over the crowd */}
      <g transform={`translate(470 560) scale(4.2)`} opacity={0.92}>
        <line x1={0} y1={-4} x2={0} y2={120} stroke="#5a5068" strokeWidth={2.4} />
        <g transform={`skewY(${Math.sin(t / 8) * 5})`}>
          <path d={FLAG} fill="#DC143C" stroke="#003893" strokeWidth={3} />
          <circle cx={10} cy={14} r={4} fill="#fff" />
          <circle cx={10} cy={40} r={5} fill="#fff" />
        </g>
      </g>
      {/* the crowd, back to front */}
      {rows.map((r, ri) =>
        Array.from({ length: r.n }).map((_, i) => {
          const x = ((i + 0.5) / r.n) * 1080 + (rand(ri * 31 + i) - 0.5) * 60;
          const bob = Math.sin(t / (9 + ri) + i * 1.7) * 4 * r.s;
          const k = rand(ri * 17 + i * 3);
          const raise = k > 0.4;
          const hasFlag = k > 0.68;
          const hasSign = !hasFlag && k > 0.45 && k < 0.62 && ri >= 2;
          const wave = Math.sin(t / 6 + i) * 8;
          return (
            <g key={`${ri}-${i}`} transform={`translate(${x} ${r.y + bob}) scale(${r.s})`}>
              <path d="M -62 120 C -60 40 -40 20 0 20 C 40 20 60 40 62 120 Z" fill={r.c} stroke={rim} strokeWidth={3} />
              <ellipse cx={0} cy={-6} rx={30} ry={34} fill={r.c} stroke={rim} strokeWidth={3} />
              {raise ? <path d={`M 34 40 L 54 -40 L 58 -${92 + (hasSign ? 30 : 0)}`} stroke={r.c} strokeWidth={16} strokeLinecap="round" fill="none" /> : null}
              {raise && !hasFlag && !hasSign ? <circle cx={58} cy={-96} r={12} fill={r.c} /> : null}
              {hasFlag ? (
                <g transform={`translate(58 -200) scale(1.5)`}>
                  <line x1={0} y1={0} x2={0} y2={80} stroke="#5a5068" strokeWidth={4} />
                  <g transform={`skewY(${wave * 0.6})`}>
                    <path d={FLAG} fill="#DC143C" stroke="#003893" strokeWidth={4} />
                    <circle cx={10} cy={14} r={4} fill="#fff" />
                    <circle cx={10} cy={40} r={5} fill="#fff" />
                  </g>
                </g>
              ) : null}
              {hasSign ? (
                <g transform={`translate(58 -160) rotate(${wave * 0.25})`}>
                  <rect x={-92} y={-62} width={184} height={74} rx={8} fill="#fffdf8" />
                  <text x={0} y={-12} fontFamily={F.dev} fontWeight={800} fontSize={signs[(ri * 2 + i) % 4].startsWith("#") ? 36 : 38} fill="#b3121c" textAnchor="middle">
                    {signs[(ri * 2 + i) % 4]}
                  </text>
                </g>
              ) : null}
            </g>
          );
        }),
      )}
      {/* phone lights */}
      {Array.from({ length: 34 }).map((_, i) => {
        const x = rand(i * 5.3) * 1080;
        const y = 1080 + rand(i * 2.9) * 360;
        const tw = 0.5 + 0.5 * Math.sin(t / 5 + i * 2.1);
        return <circle key={i} cx={x} cy={y} r={3 + rand(i) * 3} fill="#fff7d6" opacity={(0.35 + 0.65 * tw) * (1 - dawn * 0.6)} />;
      })}
    </svg>
  );
};
