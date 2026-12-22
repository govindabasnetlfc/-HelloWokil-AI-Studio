// 4G reel: the tower's equipment cabinet, cut open. Grid line in (dead), changeover switch, battery
// bank draining in a labelled time-lapse, radio racks whose lights go out one by one.
import React from "react";
import { F, rand } from "../traffic-jam/theme";
import { L } from "./kit";
import { mixC } from "./NetPaint";

const hex = (c: [number, number, number]) => `rgb(${c.map((v) => Math.round(v)).join(",")})`;
export const levelColor = (v: number) =>
  v > 55 ? hex(mixC([255, 212, 71], [55, 233, 176], Math.min(1, (v - 55) / 15))) : hex(mixC([255, 65, 77], [255, 212, 71], Math.max(0, Math.min(1, (v - 14) / 24))));

export const Cabinet: React.FC<{ f: number; level: number; shown: number; alive: number; flap: number }> = ({ f, level, shown, alive, flap }) => {
  const col = levelColor(level);
  const run = -f * 5;
  const glowI = 0.25 + 0.75 * alive;
  const LX = 372, LY = 118; // battery bank
  const RX = 706, RY = 96; // radio racks
  return (
    <svg viewBox="0 0 960 560" width={960} height={560} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="nc-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24406f" />
          <stop offset="1" stopColor="#14284f" />
        </linearGradient>
        <linearGradient id="nc-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2c52" />
          <stop offset="1" stopColor="#0c1732" />
        </linearGradient>
        <linearGradient id="nc-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f7fd" />
          <stop offset="1" stopColor="#a9b8d2" />
        </linearGradient>
        <linearGradient id="nc-bat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b4a6b" />
          <stop offset="0.4" stopColor="#27334f" />
          <stop offset="1" stopColor="#151d33" />
        </linearGradient>
        <linearGradient id="nc-rack" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#dfe7f4" />
          <stop offset="1" stopColor="#9fafca" />
        </linearGradient>
        <radialGradient id="nc-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#bfe6ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#bfe6ff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="nc-in"><path d="M26 34 H934 V512 H26 Z" /></clipPath>
      </defs>
      {/* roof slab, shell, plinth (the front wall is cut away) */}
      <path d="M-4 14 L34 -20 H926 L964 14 Z" fill="#dbe4f2" />
      <path d="M-4 14 H964 V36 H-4 Z" fill="url(#nc-shell)" />
      <path d="M-4 26 H964 V36 H-4 Z" fill="#3185FF" opacity={0.85} />
      <path d="M0 36 H26 V536 H0 Z M934 36 H960 V536 H934 Z" fill="url(#nc-shell)" />
      <path d="M-8 520 H968 V548 H-8 Z" fill="#8d9cb8" />
      <path d="M-8 548 H968 V560 H-8 Z" fill="#56637f" />
      {/* inside: back wall, side walls, floor */}
      <path d="M26 36 H934 V520 H26 Z" fill="#0d1a38" />
      <path d="M70 60 H890 V436 H70 Z" fill="url(#nc-wall)" />
      <path d="M26 36 L70 60 V436 L26 520 Z" fill="#10203f" />
      <path d="M934 36 L890 60 V436 L934 520 Z" fill="#0f1d3a" />
      <path d="M26 520 L70 436 H890 L934 520 Z" fill="url(#nc-floor)" />
      <path d="M26 36 H934 L890 60 H70 Z" fill="#1a3160" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${160 + i * 82} 60 V436`} stroke="#0c1a38" strokeOpacity={0.5} strokeWidth={2} />
      ))}
      {/* strip lamp */}
      <rect x={360} y={44} width={240} height={9} rx={4} fill={alive > 0.05 ? "#eaf7ff" : "#33456b"} opacity={0.4 + 0.6 * alive} />
      <path d="M70 60 H890 V436 H70 Z" fill="url(#nc-lamp)" opacity={alive} />

      {/* ---- grid line in: dead ---- */}
      <path d="M-70 138 C-30 138 10 150 74 150 H118" stroke="#0a1226" strokeWidth={17} fill="none" strokeLinecap="round" />
      <path d="M-70 138 C-30 138 10 150 74 150 H118" stroke="#67738f" strokeWidth={9} fill="none" strokeLinecap="round" />
      <g transform="translate(112 104)">
        <rect x={0} y={0} width={104} height={92} rx={10} fill="#c9d4e6" />
        <rect x={0} y={0} width={104} height={92} rx={10} fill="#0b1733" opacity={0.18} />
        <rect x={12} y={12} width={80} height={36} rx={5} fill="#16233f" />
        <path d="M24 38 L34 24 L42 38" stroke="#5a6988" strokeWidth={3} fill="none" />
        <rect x={52} y={24} width={30} height={12} rx={2} fill="#3a1520" />
        <circle cx={26} cy={68} r={8} fill={Math.sin(f * 0.5) > 0 ? L.red : "#6b1a26"} />
        <rect x={46} y={62} width={44} height={6} rx={3} fill="#8292ae" />
        <rect x={46} y={74} width={30} height={6} rx={3} fill="#8292ae" />
      </g>
      <g transform="translate(20 143)">
        <circle r={33} fill={L.red} />
        <circle r={33} fill="none" stroke="#fff" strokeWidth={4} />
        <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      </g>
      <path d="M164 196 V232" stroke="#67738f" strokeWidth={8} />
      {/* ---- changeover switch: thrown to the battery ---- */}
      <g transform="translate(102 232)">
        <rect x={0} y={0} width={124} height={132} rx={14} fill="url(#nc-rack)" />
        <rect x={10} y={10} width={104} height={112} rx={10} fill="#1a2747" />
        <circle cx={34} cy={36} r={8} fill="#48566f" />
        <circle cx={34} cy={98} r={8} fill={alive > 0.1 ? col : "#48566f"} />
        <circle cx={84} cy={67} r={9} fill="#c7d3e8" />
        <path d="M84 67 L38 96" stroke="#f3f7ff" strokeWidth={10} strokeLinecap="round" />
        <path d="M84 67 L38 38" stroke="#6b7a99" strokeWidth={4} strokeDasharray="5 8" />
      </g>
      {/* ---- energy: battery -> switch -> radios ---- */}
      <path d={`M226 330 H${LX - 20}`} stroke="#0a1226" strokeWidth={16} />
      <path d={`M226 330 H${LX - 20}`} stroke={alive > 0.05 ? col : "#3d4a66"} strokeWidth={8} />
      <path d={`M226 268 H318 V76 H${RX + 90} V${RY + 6}`} stroke="#0a1226" strokeWidth={16} fill="none" strokeLinejoin="round" />
      <path d={`M226 268 H318 V76 H${RX + 90} V${RY + 6}`} stroke={alive > 0.05 ? col : "#3d4a66"} strokeWidth={8} fill="none" strokeLinejoin="round" opacity={0.5 + 0.5 * alive} />
      {alive > 0.05 ? (
        <>
          <path d={`M${LX - 20} 330 H226`} stroke="#fff" strokeWidth={5} strokeDasharray="16 26" strokeDashoffset={run} opacity={0.9 * alive} />
          <path d={`M226 268 H318 V76 H${RX + 90} V${RY + 6}`} stroke="#fff" strokeWidth={5} strokeDasharray="16 26" strokeDashoffset={run} fill="none" opacity={0.9 * alive} />
        </>
      ) : null}

      {/* ---- battery bank ---- */}
      <g transform={`translate(${LX} ${LY})`}>
        <path d="M-14 -8 H274 V344 H-14 Z" fill="#0b152e" />
        <path d="M-14 -8 H-2 V344 H-14 Z M262 -8 H274 V344 H262 Z" fill="#8b9bb8" />
        {[0, 1].map((r) => (
          <g key={r} transform={`translate(0 ${118 + r * 112})`}>
            <path d="M-2 100 H262 V110 H-2 Z" fill="#7f8fad" />
            <path d="M-2 110 H262 V114 H-2 Z" fill="#33415f" />
            {[0, 1, 2].map((b) => {
              // cells empty from the top shelf down, together they show the level
              const own = Math.max(0, Math.min(1, (level / 100) * 2 - (1 - r)));
              const h = 62 * own;
              return (
                <g key={b} transform={`translate(${6 + b * 86} 14)`}>
                  <path d="M0 6 L6 0 H80 L76 6 Z" fill="#4c5c80" />
                  <rect x={0} y={6} width={76} height={80} rx={4} fill="url(#nc-bat)" />
                  <rect x={10} y={-6} width={13} height={9} rx={2} fill="#ff6a5e" />
                  <rect x={54} y={-6} width={13} height={9} rx={2} fill="#a9b7d2" />
                  <rect x={9} y={15} width={58} height={64} rx={5} fill="#070d1e" />
                  <rect x={10} y={16 + (62 - h)} width={56} height={h} rx={4} fill={col} opacity={0.35 + 0.65 * glowI} />
                  {h > 5 ? <rect x={10} y={16 + (62 - h)} width={56} height={5} rx={2.5} fill="#fff" opacity={0.75} /> : null}
                  <path d="M10 16 H28 L18 78 H10 Z" fill="#fff" opacity={0.09} />
                </g>
              );
            })}
            {r < 2 ? <path d="M16 8 C40 -12 70 -12 98 8 M102 8 C126 -12 156 -12 184 8" stroke="#ff6a5e" strokeWidth={4} fill="none" opacity={0.8} /> : null}
          </g>
        ))}
      </g>

      {/* ---- radio racks ---- */}
      <g transform={`translate(${RX} ${RY})`}>
        <path d="M-6 -4 H186 V366 H-6 Z" fill="#0b152e" />
        <path d="M0 2 H180 V360 H0 Z" fill="url(#nc-rack)" />
        <path d="M168 2 H180 V360 H168 Z" fill="#7f8fad" />
        {Array.from({ length: 6 }).map((_, u) => (
          <g key={u} transform={`translate(10 ${12 + u * 57})`}>
            <rect x={0} y={0} width={150} height={48} rx={6} fill="#1b2948" />
            <rect x={0} y={0} width={150} height={6} rx={3} fill="#33466f" />
            {u === 5 ? (
              [30, 76, 122].map((x) => (
                <g key={x} transform={`translate(${x} 27) rotate(${f * 23 * alive})`}>
                  <circle r={17} fill="#0a1226" />
                  {[0, 1, 2, 3].map((k) => (
                    <path key={k} d="M0 0 C5 -4 9 -10 4 -15 C-2 -13 -3 -6 0 0" fill="#6f82a8" transform={`rotate(${k * 90})`} />
                  ))}
                </g>
              ))
            ) : (
              Array.from({ length: 14 }).map((__, i) => {
                const th = 96 - (u * 14 + i) * 1.32 - rand(u * 5 + i) * 8;
                const on = alive > 0.05 && level > Math.max(0.5, 100 - th) * 0.9;
                const bl = on && Math.sin(f * (0.5 + rand(u * 20 + i) * 1.3) + i * 2) > -0.45;
                const c = i % 7 === 3 ? L.yellow : i % 5 === 2 ? "#6fb2ff" : L.green;
                return <rect key={i} x={12 + (i % 7) * 19} y={14 + Math.floor(i / 7) * 16} width={11} height={8} rx={2.5} fill={bl ? c : "#33425f"} />;
              })
            )}
          </g>
        ))}
        {/* feeder cables up through the roof to the antennas */}
        {[40, 62, 84].map((x, i) => (
          <path key={x} d={`M${x + 50} 2 C${x + 50} -40 ${x + 30 - i * 6} -60 ${x + 30 - i * 6} -132`} stroke={i === 1 ? "#27406f" : "#162444"} strokeWidth={9} fill="none" />
        ))}
      </g>
      {/* lights-out inside the cabinet */}
      <path d="M26 36 H934 V520 H26 Z" fill="#030817" opacity={0.62 * (1 - alive)} />

      {/* labels */}
      <g fontFamily={F.dev} fontWeight={700} fontSize={34} fill="#dfe8f8" textAnchor="middle">
        <text x={164} y={410}>बिजुली लाइन</text>
        <text x={164} y={446} fill={L.red} fontWeight={800}>बन्द</text>
        <text x={LX + 130} y={502}>Battery Bank</text>
        <text x={RX + 90} y={502}>Radio उपकरण</text>
      </g>
      {/* the reading, on the bank's own display */}
      <g transform={`translate(${LX + 130} ${LY + 46})`} opacity={shown}>
        <rect x={-126} y={-50} width={252} height={104} rx={18} fill="#050b1c" stroke={level > 0 ? col : L.red} strokeWidth={5} />
        <text x={0} y={37} textAnchor="middle" fontFamily={F.en} fontWeight={800} fontSize={102} letterSpacing={-4} fill={level > 0 ? col : L.red}>
          {Math.round(level)}%
        </text>
      </g>
      {/* the front wall slides away */}
      {flap < 1 ? (
        <g transform={`translate(${flap * 1010} 0) skewY(${flap * -4})`} opacity={1 - Math.max(0, flap - 0.75) * 4}>
          <rect x={0} y={34} width={960} height={488} rx={6} fill="#e4ebf6" />
          <rect x={0} y={60} width={960} height={34} fill="#3185FF" />
          <rect x={90} y={150} width={210} height={360} rx={8} fill="#cbd6e8" stroke="#94a5c2" strokeWidth={6} />
          <circle cx={272} cy={332} r={11} fill="#6c7c9b" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={440} y={180 + i * 30} width={380} height={14} rx={6} fill="#a8b7d1" />
          ))}
        </g>
      ) : null}
    </svg>
  );
};
