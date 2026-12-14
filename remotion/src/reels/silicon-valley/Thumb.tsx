import React from "react";
import { AbsoluteFill } from "remotion";
import { Grain, Logo } from "../traffic-jam/Chrome";
import { F, rand, useTrafficFonts } from "../traffic-jam/theme";
import { DataLines, TechBg, V } from "./kit";
import { DataGlobe } from "./Server";

// Thumbnail: SILICON VALLEY (the glowing data globe) on top, KATHMANDU VALLEY (a dusty road full of
// potholes, roof water tanks, tangled wires) below. Both "VALLEY" words are the same size, centred on
// the same axis. Everything that matters sits inside the centre 1080×1440 so the 3:4 grid crop keeps it.

// A broken-edged pothole in perspective: irregular rim, dark hole, muddy water with a sky glint.
const Pothole: React.FC<{ cx: number; cy: number; w: number; seed: number }> = ({ cx, cy, w, seed }) => {
  const h = w * 0.26;
  const pts = (k: number, jag: number) =>
    Array.from({ length: 34 }, (_, i) => {
      const a = (i / 34) * Math.PI * 2;
      const j = 1 + (rand(seed * 31 + i * 7.3) - 0.5) * jag;
      return `${(cx + Math.cos(a) * (w / 2) * k * j).toFixed(1)},${(cy + Math.sin(a) * (h / 2) * k * j).toFixed(1)}`;
    }).join(" ");
  return (
    <g>
      <polygon points={pts(1.22, 0.32)} fill="#8d7b5f" opacity={0.75} />
      <polygon points={pts(1.08, 0.26)} fill="#3b3128" />
      <polygon points={pts(0.92, 0.18)} fill="#211b15" />
      <ellipse cx={cx + w * 0.02} cy={cy + h * 0.1} rx={w * 0.38} ry={h * 0.3} fill="#5e6f70" opacity={0.9} />
      <ellipse cx={cx - w * 0.08} cy={cy + h * 0.02} rx={w * 0.16} ry={h * 0.06} fill="#e9d2a8" opacity={0.55} />
      {Array.from({ length: 5 }, (_, i) => (
        <polygon
          key={i}
          points={(() => {
            const a = rand(seed * 5 + i) * Math.PI * 2;
            const x = cx + Math.cos(a) * w * 0.62, y = cy + Math.sin(a) * h * 0.7;
            const s = w * 0.035;
            return `${x},${y} ${x + s},${y - s * 0.4} ${x + s * 1.3},${y + s * 0.3} ${x + s * 0.2},${y + s * 0.5}`;
          })()}
          fill="#4a3f33"
        />
      ))}
    </g>
  );
};

const House: React.FC<{ x: number; base: number; w: number; h: number; c: string; tank?: boolean; seed: number }> = ({ x, base, w, h, c, tank, seed }) => (
  <g>
    <rect x={x} y={base - h} width={w} height={h} fill={c} />
    {Array.from({ length: Math.floor(h / 46) }, (_, r) =>
      Array.from({ length: Math.max(1, Math.floor(w / 44)) }, (_, k) => (
        <rect key={`${r}-${k}`} x={x + 12 + k * 44} y={base - h + 16 + r * 46} width={20} height={24} fill={rand(seed + r * 3 + k) > 0.6 ? "#f6c46e" : "#3c2c22"} opacity={0.8} />
      )),
    )}
    {tank ? (
      <g>
        <rect x={x + w * 0.55} y={base - h - 34} width={30} height={34} rx={5} fill="#141414" />
        <rect x={x + w * 0.55 - 2} y={base - h - 38} width={34} height={7} rx={3} fill="#222" />
      </g>
    ) : null}
    <rect x={x - 4} y={base - h - 6} width={w + 8} height={8} fill="rgba(0,0,0,.25)" />
  </g>
);

const KtmRoad: React.FC = () => {
  const HZ = 360; // horizon (local y in the 960-tall bottom half)
  return (
    <svg width={1080} height={960} viewBox="0 0 1080 960" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="kr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98a4b" />
          <stop offset="0.55" stopColor="#e7b27a" />
          <stop offset="1" stopColor="#f3d2a2" />
        </linearGradient>
        <linearGradient id="kr-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a69273" />
          <stop offset="1" stopColor="#6c5d49" />
        </linearGradient>
        <radialGradient id="kr-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff1cf" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff1cf" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1080} height={HZ + 10} fill="url(#kr-sky)" />
      <circle cx={760} cy={HZ - 70} r={180} fill="url(#kr-sun)" />
      {/* hills */}
      <path d={`M0 ${HZ - 70} Q 180 ${HZ - 150} 380 ${HZ - 95} T 760 ${HZ - 120} T 1080 ${HZ - 80} V ${HZ} H 0 Z`} fill="#a77b55" opacity={0.6} />
      {/* houses on both sides, with black roof tanks */}
      {[
        { x: -20, w: 150, h: 230, c: "#b5684a", tank: true },
        { x: 120, w: 120, h: 170, c: "#d8b48a" },
        { x: 230, w: 110, h: 120, c: "#9a5a44", tank: true },
        { x: 740, w: 110, h: 130, c: "#c9a27a", tank: true },
        { x: 840, w: 120, h: 190, c: "#a95f43" },
        { x: 950, w: 150, h: 250, c: "#d1aa80", tank: true },
      ].map((b, i) => (
        <House key={i} x={b.x} base={HZ + 20} w={b.w} h={b.h} c={b.c} tank={b.tank} seed={i * 11} />
      ))}
      {/* road in perspective */}
      <polygon points={`470,${HZ} 610,${HZ} 1300,960 -220,960`} fill="url(#kr-road)" />
      <polygon points={`-220,960 470,${HZ} 340,${HZ} -220,${HZ + 150}`} fill="#8a7458" />
      <polygon points={`1300,960 610,${HZ} 740,${HZ} 1300,${HZ + 150}`} fill="#8a7458" />
      {/* worn centre line, mostly gone */}
      {[0.12, 0.3, 0.55].map((q, i) => {
        const y = HZ + q * (960 - HZ);
        const w = 6 + q * 22;
        return <rect key={i} x={540 - w / 2} y={y} width={w} height={14 + q * 40} fill="#efe6cf" opacity={0.35} />;
      })}
      {/* potholes, far to near */}
      <Pothole cx={520} cy={HZ + 40} w={90} seed={1} />
      <Pothole cx={610} cy={HZ + 90} w={140} seed={2} />
      <Pothole cx={420} cy={HZ + 150} w={210} seed={3} />
      <Pothole cx={700} cy={HZ + 250} w={300} seed={4} />
      <Pothole cx={330} cy={HZ + 390} w={430} seed={5} />
      <Pothole cx={820} cy={HZ + 520} w={420} seed={6} />
      {/* electricity pole with tangled wires */}
      <rect x={168} y={HZ - 300} width={16} height={330} fill="#4a4038" />
      <rect x={140} y={HZ - 280} width={72} height={10} fill="#4a4038" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M ${150 + (i % 4) * 16} ${HZ - 276 + i * 3} Q ${520 + i * 30} ${HZ - 190 + (i % 3) * 30} ${1080 + 20} ${HZ - 250 + i * 12}`}
          stroke="#2b241f"
          strokeWidth={2.2}
          fill="none"
          opacity={0.85}
        />
      ))}
      {/* dust */}
      <rect width={1080} height={960} fill="#e8c99b" opacity={0.12} />
    </svg>
  );
};


// Glass towers along the bottom of the top half: cyan window grids, lit edges.
const Towers: React.FC = () => {
  const T = [
    { x: -10, w: 120, h: 210 }, { x: 100, w: 90, h: 300 }, { x: 186, w: 130, h: 180 },
    { x: 770, w: 120, h: 260 }, { x: 880, w: 90, h: 200 }, { x: 960, w: 130, h: 330 },
  ];
  return (
    <svg width={1080} height={960} viewBox="0 0 1080 960" style={{ position: "absolute", inset: 0 }}>
      {T.map((t, i) => (
        <g key={i}>
          <rect x={t.x} y={960 - t.h} width={t.w} height={t.h} fill="#06162c" stroke="rgba(52,214,255,.55)" strokeWidth={2} />
          {Array.from({ length: Math.floor(t.h / 22) }, (_, r) => (
            <rect key={r} x={t.x + 8} y={960 - t.h + 10 + r * 22} width={t.w - 16} height={3} fill={V.cyan} opacity={0.12 + rand(i * 17 + r) * 0.35} />
          ))}
        </g>
      ))}
      <rect x={0} y={950} width={1080} height={10} fill="rgba(52,214,255,.25)" />
    </svg>
  );
};

const Title: React.FC<{ text: string; top: number; size: number; color: string; glow: string; spacing?: number }> = ({ text, top, size, color, glow, spacing = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: F.en, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: spacing, color, textShadow: glow, whiteSpace: "nowrap" }}>
    {text}
  </div>
);

export const Thumb: React.FC = () => {
  useTrafficFonts();
  const cyanGlow = "0 0 40px rgba(52,214,255,.8), 0 0 90px rgba(52,214,255,.4), 0 10px 30px rgba(0,0,0,.7)";
  const warmGlow = "0 0 30px rgba(255,150,60,.55), 0 10px 30px rgba(0,0,0,.75)";
  return (
    <AbsoluteFill style={{ background: V.techBg, overflow: "hidden" }}>
      {/* TOP: Silicon Valley */}
      <AbsoluteFill style={{ height: 960, overflow: "hidden" }}>
        <TechBg glow={1.4} />
        <DataGlobe lon0={84} lat0={22} R={330} cx={540} cy={420} arcs={1} land={1} f={90} />
        <DataLines speed={0} opacity={0.6} />
        <Towers />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,20,.1) 0%, rgba(2,8,20,.2) 40%, rgba(2,8,20,.75) 100%)" }} />
      </AbsoluteFill>
      {/* BOTTOM: Kathmandu Valley */}
      <AbsoluteFill style={{ top: 960, height: 960, overflow: "hidden" }}>
        <KtmRoad />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(30,16,6,.55) 0%, rgba(30,16,6,.15) 40%, rgba(0,0,0,0) 60%, rgba(20,10,4,.35) 100%)" }} />
      </AbsoluteFill>

      {/* seam */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 955, height: 10, background: `linear-gradient(90deg, ${V.cyan}, #fff 50%, ${V.amber})`, boxShadow: `0 0 26px ${V.cyan}, 0 0 44px rgba(255,180,94,.75)` }} />
      <div style={{ position: "absolute", left: 540 - 62, top: 960 - 62, width: 124, height: 124, borderRadius: 62, background: "#0b1224", border: "5px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.en, fontWeight: 800, fontSize: 52, color: "#fff", boxShadow: "0 0 40px rgba(255,255,255,.45)" }}>
        VS
      </div>

      {/* top title block */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "4px 26px 10px", borderRadius: 14, background: "rgba(3,20,40,.7)", border: `2px solid ${V.cyan}`, fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: V.cyanHi }}>सरकारको सपना</div>
      </div>
      <Title text="SILICON" top={470} size={150} color="#eafcff" glow={cyanGlow} />
      <Title text="VALLEY" top={618} size={190} color={V.cyan} glow={cyanGlow} spacing={4} />

      {/* bottom title block (VALLEY: same size, same axis) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1046, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ padding: "4px 24px 10px", borderRadius: 14, background: "rgba(40,20,6,.72)", border: `2px solid ${V.amber}`, fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: V.warm }}>जनताको सपना</div>
        <div style={{ padding: "2px 22px 10px", borderRadius: 14, background: V.yellow, transform: "rotate(-3deg)", fontFamily: F.dev, fontWeight: 800, fontSize: 52, color: "#2a1a05", boxShadow: "0 12px 30px rgba(0,0,0,.45)" }}>खाल्डोबिनाको</div>
      </div>
      <Title text="KATHMANDU" top={1136} size={136} color="#fff4e2" glow={warmGlow} />
      <Title text="VALLEY" top={1270} size={190} color={V.amber} glow={warmGlow} spacing={4} />

      <Logo />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
