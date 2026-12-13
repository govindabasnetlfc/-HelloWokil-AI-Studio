import React from "react";
import { C, rand } from "./theme";

// Kathmandu seen from a window before sunrise: Himalayan snow line, the green hills, a stupa on its
// hill, a pagoda roof, dense brick houses with water tanks and rebar, prayer flags, tangled wires.
// Local units: 1400 × 760, horizon ~y 430. `dawn` 0 (blue pre-dawn) → 1 (sunrise), `f` for life.

export const mixC = (A: string, B: string, t: number) => {
  const pa = parseInt(A.slice(1), 16), pb = parseInt(B.slice(1), 16);
  const ch = (p: number, sh: number) => (p >> sh) & 255;
  const m = (sh: number) => Math.round(ch(pa, sh) + (ch(pb, sh) - ch(pa, sh)) * t);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
};

type House = { x: number; w: number; h: number; c: string; tank: boolean; rebar: boolean; floors: number };
const houses = (seed: number, n: number, x0: number, x1: number, hMin: number, hMax: number, cols: string[]): House[] => {
  const out: House[] = [];
  let x = x0;
  let i = 0;
  while (x < x1 && i < n) {
    const w = 46 + rand(seed + i * 3.7) * 70;
    const h = hMin + rand(seed + i * 5.1) * (hMax - hMin);
    out.push({ x, w, h, c: cols[Math.floor(rand(seed + i * 2.3) * cols.length)], tank: rand(seed + i * 9.1) > 0.45, rebar: rand(seed + i * 4.4) > 0.6, floors: Math.max(2, Math.round(h / 34)) });
    x += w - 6 + rand(seed + i * 1.9) * 10;
    i++;
  }
  return out;
};

const FAR = houses(11, 60, -20, 1420, 40, 95, ["#56607a", "#5d6478", "#646b80", "#4f586f"]);
const MID = houses(37, 40, -40, 1440, 90, 190, [C.brick, C.brickDark, "#8c4a35", C.plasterShade, "#b78b6a", C.brickLight]);

export const KtmView: React.FC<{ dawn: number; f: number; id: string; lights?: number }> = ({ dawn, f, id, lights = 1 }) => {
  const d = Math.max(0, Math.min(1, dawn));
  const night = 1 - d;
  const g = (n: string) => `${id}-${n}`;
  const skyTop = mixC("#0f1c3a", "#3b5d93", d);
  const skyMid = mixC("#253f6d", "#c98a8a", d);
  const skyLow = mixC("#5d76a3", "#ffc58a", d);
  const haze = mixC("#7d90b4", "#f2c9a0", d);
  const tint = (hex: string, k = 0.55) => mixC(hex, mixC("#233457", "#9a7d86", d), k * (0.6 + 0.4 * night));
  return (
    <g>
      <defs>
        <linearGradient id={g("sky")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={skyTop} />
          <stop offset="0.45" stopColor={skyMid} />
          <stop offset="0.62" stopColor={skyLow} />
          <stop offset="1" stopColor={haze} />
        </linearGradient>
        <radialGradient id={g("sun")} cx={0.5} cy={0.5} r={0.5}>
          <stop offset="0" stopColor="#fff2cf" stopOpacity={0.95} />
          <stop offset="0.25" stopColor="#ffd08a" stopOpacity={0.6} />
          <stop offset="1" stopColor="#ff9a5a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={g("snow")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={mixC("#c9d6ea", "#ffd9c8", d)} />
          <stop offset="1" stopColor={mixC("#8ea2c4", "#e8a99a", d)} />
        </linearGradient>
        <linearGradient id={g("hill1")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={mixC("#3a4f78", "#8a7a92", d)} />
          <stop offset="1" stopColor={mixC("#2c3d60", "#6e6a80", d)} />
        </linearGradient>
        <linearGradient id={g("hill2")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={mixC("#2a3b5c", "#5f6a5e", d)} />
          <stop offset="1" stopColor={mixC("#1f2c48", "#4a5548", d)} />
        </linearGradient>
        <linearGradient id={g("mist")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor={haze} stopOpacity={0} />
          <stop offset="1" stopColor={haze} stopOpacity={0.75} />
        </linearGradient>
      </defs>
      <rect x={-100} y={-100} width={1600} height={1000} fill={`url(#${g("sky")})`} />
      {/* a few fading stars */}
      {night > 0.05 &&
        Array.from({ length: 26 }).map((_, i) => (
          <circle key={i} cx={rand(i * 3.3) * 1400} cy={rand(i * 7.7) * 260 - 40} r={0.8 + rand(i) * 1.2} fill="#fff" opacity={night * (0.35 + 0.35 * Math.sin(f / 9 + i))} />
        ))}
      {/* sun rising behind the hills */}
      <circle cx={1060} cy={470 - d * 70} r={260} fill={`url(#${g("sun")})`} opacity={d} />
      <circle cx={1060} cy={470 - d * 70} r={26} fill="#fff4d8" opacity={Math.max(0, d * 1.6 - 0.6)} />
      {/* Himalaya */}
      <path
        d="M -40 430 L 40 392 L 90 405 L 160 352 L 205 372 L 250 338 L 300 366 L 360 330 L 420 376 L 470 360 L 520 392 L 600 350 L 650 364 L 700 322 L 745 352 L 800 340 L 860 378 L 930 356 L 990 392 L 1060 362 L 1120 384 L 1180 348 L 1240 370 L 1300 356 L 1440 400 L 1440 440 L -40 440 Z"
        fill={`url(#${g("snow")})`}
        opacity={0.9}
      />
      <path d="M 160 352 L 172 372 L 150 380 Z M 360 330 L 376 352 L 350 360 Z M 700 322 L 716 346 L 690 352 Z M 1180 348 L 1196 368 L 1170 374 Z" fill="#ffffff" opacity={0.35 + d * 0.3} />
      {/* hills */}
      <path d="M -40 470 C 120 400 250 420 380 440 C 520 400 640 395 760 430 C 900 405 1040 395 1180 425 C 1300 410 1380 420 1440 430 L 1440 520 L -40 520 Z" fill={`url(#${g("hill1")})`} />
      <path d="M -40 500 C 100 470 220 462 330 480 C 450 450 560 462 680 490 C 820 470 980 470 1120 492 C 1260 478 1360 486 1440 496 L 1440 560 L -40 560 Z" fill={`url(#${g("hill2")})`} />
      {/* stupa on its hill (left) */}
      <g transform="translate(250 458)">
        <path d="M -70 30 C -40 4 40 4 70 30 Z" fill={tint("#3c5a48")} />
        <ellipse cx={0} cy={8} rx={20} ry={13} fill={tint("#e9e6dc", 0.4)} />
        <rect x={-8} y={-10} width={16} height={8} fill={tint("#d7b25a", 0.35)} />
        <path d="M -5 -10 L 0 -34 L 5 -10 Z" fill={tint("#e0b85c", 0.3)} />
      </g>
      <rect x={-40} y={480} width={1480} height={120} fill={`url(#${g("mist")})`} />
      {/* far city */}
      {FAR.map((h, i) => (
        <g key={i}>
          <rect x={h.x} y={560 - h.h} width={h.w} height={h.h + 60} fill={tint(h.c, 0.35)} />
          {h.tank && <rect x={h.x + h.w * 0.6} y={560 - h.h - 9} width={9} height={9} rx={2} fill={tint("#1a1c22", 0.3)} />}
          {lights > 0 &&
            Array.from({ length: h.floors }).map((_, k) =>
              rand(i * 13 + k) > 0.62 ? (
                <rect key={k} x={h.x + 8 + rand(i + k) * (h.w - 20)} y={560 - h.h + 8 + k * 30} width={5} height={7} fill="#ffcf7a" opacity={night * lights * (0.75 + 0.25 * Math.sin(f / 20 + i))} />
              ) : null,
            )}
        </g>
      ))}
      {/* pagoda roof (mid-right) */}
      <g transform="translate(905 520)" fill={tint("#4a2a22", 0.45)}>
        <rect x={-30} y={-6} width={60} height={46} fill={tint("#7c3b28", 0.4)} />
        <path d="M -62 -4 L 62 -4 L 36 -26 L -36 -26 Z" />
        <rect x={-22} y={-40} width={44} height={16} fill={tint("#7c3b28", 0.4)} />
        <path d="M -48 -38 L 48 -38 L 26 -58 L -26 -58 Z" />
        <rect x={-15} y={-70} width={30} height={14} fill={tint("#7c3b28", 0.4)} />
        <path d="M -34 -68 L 34 -68 L 16 -86 L -16 -86 Z" />
        <path d="M -3 -86 L 0 -104 L 3 -86 Z" fill={tint("#d9a84a", 0.3)} />
      </g>
      {/* mid city: brick and plaster houses with tanks and rebar */}
      {MID.map((h, i) => {
        const top = 700 - h.h;
        return (
          <g key={i}>
            <rect x={h.x} y={top} width={h.w} height={h.h + 80} fill={tint(h.c, 0.5)} />
            <rect x={h.x} y={top} width={h.w} height={5} fill={tint("#000000", 0.6)} opacity={0.3} />
            {Array.from({ length: h.floors }).map((_, k) =>
              Array.from({ length: Math.max(1, Math.floor(h.w / 30)) }).map((__, j) => {
                const on = rand(i * 31 + k * 7 + j) > 0.68;
                return (
                  <rect
                    key={`${k}-${j}`}
                    x={h.x + 9 + j * 30}
                    y={top + 14 + k * 34}
                    width={13}
                    height={17}
                    fill={on ? "#ffc874" : tint("#1d2232", 0.4)}
                    opacity={on ? 0.35 + night * lights * 0.6 : 0.75}
                  />
                );
              }),
            )}
            {h.tank && (
              <g transform={`translate(${h.x + h.w * 0.3} ${top})`}>
                <rect x={0} y={-22} width={18} height={22} rx={4} fill={tint("#16171c", 0.25)} />
                <rect x={-1} y={-24} width={20} height={4} rx={2} fill={tint("#2a2c33", 0.25)} />
              </g>
            )}
            {h.rebar &&
              [0.2, 0.5, 0.8].map((p) => <line key={p} x1={h.x + h.w * p} x2={h.x + h.w * p + 1} y1={top} y2={top - 16} stroke={tint("#3a2a22", 0.4)} strokeWidth={1.6} />)}
          </g>
        );
      })}
      {/* prayer flags between two rooftops */}
      <g>
        <path d="M 180 560 Q 360 600 540 548" fill="none" stroke={tint("#2a2a30", 0.3)} strokeWidth={1.5} />
        {Array.from({ length: 16 }).map((_, i) => {
          const t = (i + 0.5) / 16;
          const x = 180 + 360 * t;
          const y = (1 - t) * (1 - t) * 560 + 2 * (1 - t) * t * 600 + t * t * 548;
          const cols = ["#3d6fd1", "#f2f2f2", "#d8382f", "#3c9a50", "#f2c230"];
          const wv = Math.sin(f / 6 + i * 0.9) * 3;
          return <path key={i} d={`M ${x - 9} ${y} L ${x + 9} ${y} L ${x + 8 + wv} ${y + 20} L ${x - 8 + wv} ${y + 19} Z`} fill={tint(cols[i % 5], 0.35)} />;
        })}
      </g>
      {/* tangled wires across the view */}
      <g fill="none" stroke={tint("#15161b", 0.2)} strokeWidth={2}>
        <path d="M -40 610 Q 400 680 1440 590" />
        <path d="M -40 628 Q 500 700 1440 612" strokeWidth={1.4} />
        <path d="M -40 590 Q 700 660 1440 640" strokeWidth={1.2} />
      </g>
    </g>
  );
};
