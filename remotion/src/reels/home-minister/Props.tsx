import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, ease, ramp, rand } from "../traffic-jam/theme";
import { F, P, devNum } from "./kit";

// Original illustrations for the Home Minister explainer. Every person here is fictional and has no
// face detail; nothing depicts a real person or the real supervisor.

const SKIN = ["#b77b55", "#9a6040", "#c98d64", "#a86d4b", "#8d5637"];

// One fictional bust (head + shoulders), flat with soft shading.
export const Bust: React.FC<{ x: number; s: number; shirt: string; skin: string; hat?: "topi" | "cap" | "none"; shawl?: string; hair?: "short" | "long" | "grey" }> = ({ x, s, shirt, skin, hat = "none", shawl, hair = "short" }) => (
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

// A cutaway of a hospital corridor (left) and the toilet room beside it (right). First only the shut,
// padlocked door is seen; at `revealAt` the wall wipes away and a fictional cleaning worker (green
// uniform, no facial detail) is seen waiting inside the dirty toilet, a hand on the door. Outside, a
// fictional police officer stands by (the secretariat said police were posted outside). The wall
// clock turns 30 minutes.
export const LockedToilet: React.FC<{ at: number; clockAt: number; revealAt?: number }> = ({ at, clockAt, revealAt }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 16, ease.out);
  const rv = ramp(f, revealAt ?? at + 10, (revealAt ?? at + 10) + 14, ease.inOut);
  const t = f - at;
  const flicker = 0.75 + 0.25 * (Math.sin(t * 1.7) > 0.85 ? 0.2 : 1);
  return (
    <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ opacity: p }}>
      <defs>
        <linearGradient id="lt-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a9592" />
          <stop offset="1" stopColor="#56605e" />
        </linearGradient>
        <pattern id="lt-tiles" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#d3e2e5" />
          <path d="M 0 0 L 44 0 M 0 0 L 0 44" stroke="#aec3c7" strokeWidth={2} />
        </pattern>
        <pattern id="lt-floortiles" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="#a3ada9" />
          <path d="M 0 0 L 50 0 M 0 0 L 0 50" stroke="#87918f" strokeWidth={2} />
        </pattern>
        <radialGradient id="lt-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="rgba(255,250,220,.5)" />
          <stop offset="1" stopColor="rgba(255,250,220,0)" />
        </radialGradient>
        <radialGradient id="lt-bulb" cx="0.5" cy="0.2" r="0.8">
          <stop offset="0" stopColor="rgba(255,244,200,.55)" />
          <stop offset="1" stopColor="rgba(255,244,200,0)" />
        </radialGradient>
        <clipPath id="lt-reveal">
          <rect x={580 + (1 - rv) * 500} y={170} width={500} height={830} />
        </clipPath>
      </defs>
      {/* corridor (left) */}
      <rect x={0} y={0} width={1080} height={1000} fill="#b7c4c0" />
      <polygon points="0,0 220,250 220,720 0,1000" fill="#c9d3cf" />
      <rect x={220} y={250} width={340} height={470} fill="#d4ddd9" />
      <polygon points="0,1000 220,720 580,720 580,1000" fill="url(#lt-floor)" />
      <polygon points="0,700 220,580 220,720 0,1000" fill="rgba(38,110,90,.45)" />
      <rect x={220} y={580} width={340} height={140} fill="rgba(38,110,90,.45)" />
      <ellipse cx={390} cy={250} rx={300} ry={120} fill="url(#lt-lamp)" />
      <rect x={330} y={256} width={120} height={12} rx={6} fill="#fffbe6" />
      <WallClock x={330} y={420} r={80} start={clockAt} />
      {/* mop + bucket */}
      <g transform="translate(30 840)">
        <path d="M 40 -250 L 66 40" stroke="#8a6a43" strokeWidth={10} strokeLinecap="round" />
        <path d="M 28 30 C 48 66 96 66 114 40 L 66 30 Z" fill="#d9d4c3" />
        <path d="M 118 20 L 226 20 L 212 116 L 132 116 Z" fill="#2f7fc1" />
        <ellipse cx={172} cy={20} rx={54} ry={10} fill="#256a9f" />
      </g>
      {/* a fictional police officer standing outside, back view */}
      <g transform="translate(400 600)">
        <ellipse cx={0} cy={330} rx={66} ry={12} fill="rgba(0,0,0,.2)" />
        <path d="M -24 330 L -18 220 L 18 220 L 24 330 Z" fill="#1d2f4f" />
        <path d="M -50 230 C -52 150 -40 104 0 100 C 40 104 52 150 50 230 Z" fill="#2c4a78" />
        <rect x={-50} y={176} width={100} height={12} fill="#1b1b1b" />
        <path d="M -50 140 C -64 180 -60 214 -50 236" stroke="#2c4a78" strokeWidth={20} strokeLinecap="round" fill="none" />
        <path d="M 50 140 C 64 180 60 214 50 236" stroke="#2c4a78" strokeWidth={20} strokeLinecap="round" fill="none" />
        <rect x={-12} y={78} width={24} height={26} rx={8} fill="#b77b55" />
        <ellipse cx={0} cy={50} rx={34} ry={38} fill="#1c1a1f" />
        <path d="M -40 34 C -38 -6 38 -6 40 34 L 46 40 L -46 40 Z" fill="#22385e" />
        <rect x={-42} y={34} width={84} height={8} rx={3} fill="#111" />
      </g>
      {/* the wall between, with the shut door */}
      <rect x={540} y={170} width={40} height={830} fill="#9fb0ab" />
      <rect x={480} y={330} width={88} height={480} rx={6} fill="#2b5470" stroke="#1e3a4e" strokeWidth={5} />
      <rect x={486} y={806} width={76} height={6} fill="#fff4c4" opacity={0.9} />
      <rect x={492} y={300} width={76} height={36} rx={6} fill="#fffdf8" stroke="#1e3a4e" strokeWidth={3} />
      <text x={530} y={326} fontFamily={F.dev} fontWeight={800} fontSize={19} fill="#1e3a4e" textAnchor="middle">
        शौचालय
      </text>
      <g transform="translate(490 560)">
        <path d="M 0 -26 C 0 -46 30 -46 30 -26 L 30 -12" fill="none" stroke="#c6ccd4" strokeWidth={7} />
        <rect x={-6} y={-14} width={42} height={36} rx={7} fill="#e2b33f" />
        <circle cx={15} cy={4} r={4} fill="#7a5a12" />
      </g>
      {/* the toilet room: closed wall first, then the cutaway */}
      <rect x={580} y={170} width={500} height={830} fill="#a9b8b3" />
      <g clipPath="url(#lt-reveal)">
        <rect x={580} y={170} width={500} height={830} fill="url(#lt-tiles)" />
        <rect x={580} y={780} width={500} height={220} fill="url(#lt-floortiles)" />
        {/* grime: it was dirty */}
        {[
          [640, 830, 40, 14],
          [760, 900, 60, 18],
          [930, 860, 46, 14],
          [700, 640, 18, 40],
          [1000, 560, 22, 50],
          [860, 420, 16, 34],
        ].map(([x, y, rx, ry], k) => (
          <ellipse key={k} cx={x} cy={y} rx={rx} ry={ry} fill="#7a6a4a" opacity={0.32} />
        ))}
        <rect x={580} y={170} width={500} height={830} fill="rgba(20,30,40,.2)" />
        <rect x={800} y={180} width={8} height={40} fill="#555" />
        <circle cx={804} cy={228} r={14} fill="#fff3c0" opacity={flicker} />
        <ellipse cx={804} cy={420} rx={300} ry={300} fill="url(#lt-bulb)" opacity={flicker} />
        <rect x={900} y={240} width={110} height={64} rx={6} fill="#3d5466" stroke="#8aa0ad" strokeWidth={5} />
        <rect x={907} y={247} width={96} height={50} fill="rgba(160,190,210,.5)" />
        {/* WC + sink */}
        <g transform="translate(950 700)">
          <rect x={-30} y={-120} width={90} height={60} rx={10} fill="#eef1f1" stroke="#c4cccc" strokeWidth={3} />
          <path d="M -40 -50 C -40 10 80 10 80 -50 Z" fill="#eef1f1" stroke="#c4cccc" strokeWidth={3} />
          <rect x={0} y={0} width={40} height={84} rx={8} fill="#e2e6e6" stroke="#c4cccc" strokeWidth={3} />
        </g>
        <g transform="translate(860 520)">
          <path d="M -46 0 L 46 0 L 34 38 L -34 38 Z" fill="#eef1f1" stroke="#c4cccc" strokeWidth={3} />
          <rect x={-6} y={38} width={12} height={110} fill="#c4cccc" />
        </g>
        {/* the worker, waiting, a hand on the shut door */}
        <g transform="translate(680 590)">
          <ellipse cx={0} cy={370} rx={70} ry={14} fill="rgba(0,0,0,.22)" />
          <path d="M -26 370 L -20 256 L 20 256 L 26 370 Z" fill="#1f5f52" />
          <path d="M -48 266 C -50 176 -40 126 0 122 C 40 126 50 176 48 266 Z" fill="#2a8c7a" />
          <path d="M -44 170 C -70 150 -88 120 -92 96" stroke="#2a8c7a" strokeWidth={22} strokeLinecap="round" fill="none" />
          <circle cx={-94} cy={90} r={12} fill="#9a6040" />
          <path d="M 46 176 C 58 210 58 240 52 268" stroke="#2a8c7a" strokeWidth={22} strokeLinecap="round" fill="none" />
          <circle cx={52} cy={272} r={12} fill="#9a6040" />
          <rect x={-14} y={98} width={28} height={30} rx={10} fill="#9a6040" />
          <g transform="rotate(-8 0 70)">
            <ellipse cx={-4} cy={70} rx={40} ry={46} fill="#9a6040" />
            <path d="M -46 62 C -44 24 -14 14 2 16 C 26 18 40 36 38 62 C 28 48 10 42 -4 42 C -20 42 -36 50 -46 62 Z" fill="#1c1a1f" />
            <path d="M -48 48 C -44 14 36 14 40 48 L 14 50 L -66 56 C -60 50 -54 48 -48 48 Z" fill="#2f4f7a" />
          </g>
          <rect x={10} y={156} width={30} height={16} rx={3} fill="#fffdf8" opacity={0.9} />
        </g>
      </g>
      {/* the cutaway edge */}
      {rv > 0 && rv < 1 ? <rect x={580 + (1 - rv) * 500 - 4} y={170} width={8} height={830} fill="#fffdf8" opacity={0.7} /> : null}
    </svg>
  );
};

// Gen Z movement (Bhadra 2082), original illustration: a peaceful crowd of young people at dusk turning
// to dawn, with Nepal flags, a "परिवर्तन" banner, placards and phone lights in front of Kathmandu's
// skyline (Dharahara, pagodas, Swayambhu on its hill). Everyone is fictional, without facial detail.
// `dawn` (0→1) warms the sky and the rim light.
const GZ_SHIRTS = ["#8b2f3c", "#2f6b6a", "#c08a2e", "#34508a", "#5d6b2f", "#6b3f86", "#b5533c", "#2c7a8f", "#7a2430", "#3d4f6b"];
const GZ_SKINS = ["#b77b55", "#9a6040", "#c98d64", "#a86d4b", "#8d5637"];
const GZ_SIGNS = ["परिवर्तन", "सुशासन", "जवाफदेही", "#GenZ"];

const WavingFlag: React.FC<{ t: number; seed: number; s?: number }> = ({ t, seed, s = 1 }) => {
  const w = Math.sin(t / 5 + seed) * 5;
  const w2 = Math.sin(t / 5 + seed + 1.3) * 5;
  return (
    <g transform={`scale(${s})`}>
      <line x1={0} y1={-4} x2={0} y2={110} stroke="#4a4152" strokeWidth={5} strokeLinecap="round" />
      <path d={`M 0 0 Q 22 ${12 + w} 44 ${30 + w2 * 0.5} L 16 ${30 + w * 0.3} Q 34 ${46 + w2} 48 ${64 + w} L 0 ${64 + w * 0.2} Z`} fill="#DC143C" stroke="#003893" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={11} cy={17} r={4.5} fill="#fff" />
      <circle cx={12} cy={47} r={6} fill="#fff" />
    </g>
  );
};

const GzPerson: React.FC<{ t: number; seed: number; shirt: string; skin: string; rim: string; kind: number; sign: string }> = ({ t, seed, shirt, skin, rim, kind, sign }) => {
  const bob = Math.sin(t / 9 + seed) * 4;
  const arm = Math.sin(t / 7 + seed) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* raised arm (behind the body) */}
      {kind === 1 || kind === 2 || kind === 3 ? (
        <path d={`M 34 44 C 52 10 ${56 + arm * 0.3} -40 ${58 + arm * 0.5} -86`} stroke={shirt} strokeWidth={22} strokeLinecap="round" fill="none" />
      ) : null}
      {kind === 1 ? <circle cx={58 + arm * 0.5} cy={-98} r={14} fill={skin} stroke={rim} strokeWidth={3} /> : null}
      {kind === 2 ? (
        <g transform={`translate(${58 + arm * 0.5} -168)`}>
          <WavingFlag t={t} seed={seed} s={1.25} />
        </g>
      ) : null}
      {kind === 3 ? (
        <g transform={`translate(${58 + arm * 0.5} -108)`}>
          <rect x={-10} y={-14} width={20} height={34} rx={4} fill="#11131a" />
          <rect x={-7} y={-11} width={14} height={26} rx={2} fill="#fff7d6" opacity={0.8 + 0.2 * Math.sin(t / 4 + seed)} />
          <circle cx={0} cy={0} r={26} fill="#fff7d6" opacity={0.12} />
        </g>
      ) : null}
      {kind === 4 ? (
        <g transform={`translate(0 -150) rotate(${arm * 0.4})`}>
          <line x1={-50} y1={40} x2={-50} y2={150} stroke="#6b5a3a" strokeWidth={6} />
          <line x1={50} y1={40} x2={50} y2={150} stroke="#6b5a3a" strokeWidth={6} />
          <rect x={-100} y={-40} width={200} height={84} rx={10} fill="#fffdf8" stroke="#d8cdb8" strokeWidth={3} />
          <text x={0} y={16} fontFamily={F.dev} fontWeight={800} fontSize={sign.startsWith("#") ? 40 : 42} fill="#b3121c" textAnchor="middle">
            {sign}
          </text>
        </g>
      ) : null}
      {/* body + head */}
      <path d="M -66 140 C -66 60 -44 30 0 28 C 44 30 66 60 66 140 Z" fill={shirt} />
      <path d="M -66 140 C -66 60 -44 30 0 28" fill="none" stroke={rim} strokeWidth={4} />
      <rect x={-12} y={8} width={24} height={26} rx={8} fill={skin} />
      <ellipse cx={0} cy={-12} rx={31} ry={36} fill={skin} />
      <path d={seed % 3 === 0 ? "M -32 -14 C -32 -52 32 -52 32 -14 C 22 -32 -22 -32 -32 -14 Z" : "M -33 -6 C -36 -56 36 -56 33 -6 C 30 -30 14 -38 0 -38 C -14 -38 -30 -30 -33 -6 Z"} fill="#17151c" />
      {seed % 5 === 0 ? <path d="M -33 -26 C -28 -58 30 -58 34 -26 Z" fill="#7a2d2d" /> : null}
      {seed % 7 === 3 ? <path d="M -34 -24 C -30 -56 30 -56 34 -24 L 58 -20 C 52 -12 40 -12 34 -14 Z" fill="#2f4f7a" /> : null}
      <path d="M -31 -12 C -31 -44 31 -44 31 -12" fill="none" stroke={rim} strokeWidth={3} />
    </g>
  );
};

export const GenZCrowd: React.FC<{ t: number; dawn: number; w?: number; h?: number }> = ({ t, dawn, w = 1080, h = 1920 }) => {
  const rim = `rgba(255,${180 + 50 * dawn},${120 + 40 * dawn},${0.55 + 0.35 * dawn})`;
  const rows = [
    { y: 1150, n: 15, s: 0.55, dark: 0.62 },
    { y: 1250, n: 12, s: 0.72, dark: 0.5 },
    { y: 1390, n: 9, s: 0.98, dark: 0.36 },
    { y: 1580, n: 7, s: 1.3, dark: 0.22 },
    { y: 1820, n: 5, s: 1.75, dark: 0.1 },
  ];
  const BANNER = (
    <>
      <g transform={`translate(540 ${1310 + Math.sin(t / 9) * 3})`}>
        <line x1={-250} y1={-40} x2={-250} y2={140} stroke="#6b5a3a" strokeWidth={7} />
        <line x1={250} y1={-40} x2={250} y2={140} stroke="#6b5a3a" strokeWidth={7} />
        <path d={`M -250 -40 Q 0 ${-28 + Math.sin(t / 6) * 6} 250 -40 L 250 40 Q 0 ${52 + Math.sin(t / 6 + 1) * 6} -250 40 Z`} fill="#fffdf8" stroke="#DC143C" strokeWidth={6} />
        <text x={0} y={22} fontFamily={F.dev} fontWeight={800} fontSize={60} fill="#b3121c" textAnchor="middle">
          परिवर्तन
        </text>
      </g>
    </>
  );
  return (
    <svg width={w} height={h} viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="gz2-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn > 0.5 ? "#23366a" : "#0e1631"} />
          <stop offset="0.5" stopColor={dawn > 0.5 ? "#b9617c" : "#40305c"} />
          <stop offset="0.8" stopColor={dawn > 0.5 ? "#ffc27a" : "#c55a42"} />
        </linearGradient>
        <radialGradient id="gz2-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(255,240,190,1)" />
          <stop offset="0.4" stopColor="rgba(255,210,140,.6)" />
          <stop offset="1" stopColor="rgba(255,190,120,0)" />
        </radialGradient>
        <linearGradient id="gz2-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(255,190,140,0)" />
          <stop offset="1" stopColor={`rgba(255,190,140,${0.1 + 0.12 * dawn})`} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#gz2-sky)" />
      <rect width={1080} height={1920} fill="#ffd9a0" opacity={0.1 * dawn} />
      {/* god rays */}
      <g opacity={0.04 + 0.1 * dawn} transform={`translate(540 ${1010 - dawn * 90})`}>
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d="M 0 0 L -14 -1100 L 14 -1100 Z" fill="#fff1c8" transform={`rotate(${-64 + i * 16 + Math.sin(t / 40 + i) * 1.5})`} />
        ))}
      </g>
      <circle cx={540} cy={1010 - dawn * 90} r={230 + dawn * 70} fill="url(#gz2-sun)" opacity={0.5 + 0.5 * dawn} />
      {/* birds */}
      {Array.from({ length: 5 }).map((_, i) => {
        const x = ((t * (1.2 + i * 0.2) + i * 230) % 1300) - 100;
        const y = 420 + i * 46 + Math.sin(t / 10 + i) * 10;
        const f = Math.sin(t / 3 + i) * 6;
        return <path key={i} d={`M ${x - 14} ${y - f} Q ${x - 6} ${y - 6} ${x} ${y} Q ${x + 6} ${y - 6} ${x + 14} ${y - f}`} stroke="#2a2036" strokeWidth={3} fill="none" opacity={0.6} />;
      })}
      {/* Swayambhu on its hill (left), Dharahara (right), pagodas */}
      <path d="M -40 1060 C 60 900 260 890 380 1060 Z" fill="#2a2340" />
      <g transform="translate(170 930)" fill="#2a2340">
        <path d="M -42 0 C -42 -50 42 -50 42 0 Z" />
        <rect x={-14} y={-74} width={28} height={26} />
        <path d="M -12 -74 L 0 -140 L 12 -74 Z" />
      </g>
      <g transform="translate(800 1060)" fill="#241e38">
        <rect x={-14} y={-260} width={28} height={260} />
        <path d="M -20 -260 C -20 -292 20 -292 20 -260 Z" />
        <rect x={-2} y={-320} width={4} height={36} />
        <rect x={-20} y={-180} width={40} height={10} />
      </g>
      <path
        d="M 0 1100 L 0 1030 L 60 1030 L 60 1005 L 120 1005 L 120 1035 L 300 1035 L 300 990 L 280 990 L 325 955 L 370 990 L 350 990 L 350 1020 L 340 1020 L 375 995 L 410 1020 L 400 1020 L 400 1045 L 470 1045 L 470 1000 L 520 1000 L 520 1040 L 600 1040 L 600 985 L 580 985 L 630 950 L 680 985 L 660 985 L 660 1015 L 645 1015 L 680 990 L 715 1015 L 705 1015 L 705 1045 L 760 1045 L 760 1060 L 840 1060 L 840 1010 L 900 1010 L 900 1040 L 960 1040 L 960 1000 L 940 1000 L 980 970 L 1020 1000 L 1000 1000 L 1000 1035 L 1080 1035 L 1080 1100 Z"
        fill="#211a33"
      />
      <rect x={0} y={1095} width={1080} height={825} fill="#1f1830" />
      {/* the crowd, back to front, with a warm haze between rows */}
      {rows.map((r, ri) => (
        <g key={ri}>
          {ri === 3 ? <g>{BANNER}</g> : null}
          {Array.from({ length: r.n }).map((_, i) => {
            const seed = ri * 31 + i * 7;
            const x = ((i + 0.5) / r.n) * 1080 + (rand(seed) - 0.5) * 50;
            const k = rand(seed + 3);
            const kind = ri === 4 ? (k > 0.6 ? 1 : 0) : k > 0.78 ? 2 : k > 0.62 ? 3 : k > 0.5 ? 1 : ri >= 2 && k > 0.4 ? 4 : 0;
            return (
              <g key={i} transform={`translate(${x} ${r.y}) scale(${r.s})`}>
                <GzPerson t={t} seed={seed} shirt={GZ_SHIRTS[(seed * 3) % GZ_SHIRTS.length]} skin={GZ_SKINS[seed % GZ_SKINS.length]} rim={rim} kind={kind} sign={GZ_SIGNS[(ri * 2 + i) % 4]} />
              </g>
            );
          })}
          <rect x={0} y={r.y - 160 * r.s} width={1080} height={420 * r.s} fill="#140f22" opacity={r.dark * 0.55} />
          <rect x={0} y={r.y - 120 * r.s} width={1080} height={240 * r.s} fill="url(#gz2-fog)" />
        </g>
      ))}
      {/* phone lights */}
      {Array.from({ length: 30 }).map((_, i) => {
        const x = rand(i * 5.3) * 1080;
        const y = 1100 + rand(i * 2.9) * 300;
        const tw = 0.5 + 0.5 * Math.sin(t / 5 + i * 2.1);
        return <circle key={i} cx={x} cy={y} r={3 + rand(i) * 3} fill="#fff7d6" opacity={(0.35 + 0.65 * tw) * (1 - dawn * 0.5)} />;
      })}
    </svg>
  );
};
