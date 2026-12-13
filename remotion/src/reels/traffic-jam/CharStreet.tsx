import React from "react";
import { C, F, rand } from "./theme";

// Kathmandu street backdrops for the cast vignettes (420 × 300), side view with layered parallax:
// sky + valley rim, brick and plaster houses with water tanks, poles and sagging wires, a near layer
// (shops / a government compound / a glass IT block), and the footpath or road the subject is on.
// `x` is the distance travelled (px at the ground layer); every layer tiles seamlessly.

const TILE = 840;
const wrap = (v: number) => ((v % TILE) + TILE) % TILE;

type Bld = { x: number; w: number; h: number; c: string; tank: boolean; win: number };
const row = (seed: number, hMin: number, hMax: number, cols: string[]): Bld[] => {
  const out: Bld[] = [];
  let x = 0, i = 0;
  while (x < TILE - 40) {
    const w = 44 + rand(seed + i * 3.1) * 46;
    out.push({ x, w: Math.min(w, TILE - x), h: hMin + rand(seed + i * 5.7) * (hMax - hMin), c: cols[Math.floor(rand(seed + i * 2.9) * cols.length)], tank: rand(seed + i * 7.3) > 0.4, win: Math.floor(rand(seed + i * 1.7) * 3) });
    x += w;
    i++;
  }
  return out;
};
const FAR = row(5, 60, 120, ["#9a8f8f", "#a39187", "#8f8c99", "#b09a86"]);
const MID = row(19, 90, 150, [C.brick, C.brickDark, "#b3826a", C.plasterShade, "#c9a27c", C.brickLight, "#d8c7a8"]);

const Tiled: React.FC<{ off: number; children: (dx: number) => React.ReactNode }> = ({ off, children }) => {
  const o = -wrap(off);
  return (
    <g>
      <g transform={`translate(${o} 0)`}>{children(0)}</g>
      <g transform={`translate(${o + TILE} 0)`}>{children(1)}</g>
    </g>
  );
};

const Houses: React.FC<{ list: Bld[]; base: number; far: boolean }> = ({ list, base, far }) => (
  <g>
    {list.map((b, i) => (
      <g key={i}>
        <rect x={b.x} y={base - b.h} width={b.w + 1} height={b.h} fill={b.c} />
        <rect x={b.x} y={base - b.h} width={b.w + 1} height={4} fill="#000" opacity={0.15} />
        {!far &&
          Array.from({ length: Math.floor(b.h / 30) }).map((_, r) =>
            Array.from({ length: Math.max(1, Math.floor(b.w / 26)) }).map((__, k) => (
              <rect key={`${r}-${k}`} x={b.x + 8 + k * 26} y={base - b.h + 12 + r * 30} width={12} height={14} rx={1} fill={(r + k + b.win) % 4 === 0 ? "#f3d9a0" : "#3b3340"} opacity={0.85} />
            )),
          )}
        {far && <rect x={b.x + 6} y={base - b.h + 10} width={b.w - 12} height={3} fill="#000" opacity={0.08} />}
        {b.tank && <rect x={b.x + b.w * 0.6} y={base - b.h - (far ? 7 : 11)} width={far ? 7 : 11} height={far ? 7 : 11} rx={2} fill={far ? "#555a66" : "#2b2e36"} />}
        {!far && b.win === 1 && <path d={`M ${b.x + 4} ${base - b.h} L ${b.x + 4} ${base - b.h - 10} M ${b.x + b.w - 6} ${base - b.h} L ${b.x + b.w - 6} ${base - b.h - 12}`} stroke="#5a5a5e" strokeWidth={1.4} />}
      </g>
    ))}
  </g>
);

export type StreetKind = "shops" | "govt" | "it" | "school";

export const Street: React.FC<{ id: string; x: number; kind: StreetKind; road: boolean }> = ({ id, x, kind, road }) => {
  const g = (n: string) => `${id}-${n}`;
  const groundY = road ? 226 : 236;
  return (
    <g>
      <defs>
        <linearGradient id={g("sky")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#8fb6da" />
          <stop offset="0.7" stopColor="#e9d6bd" />
          <stop offset="1" stopColor="#f4dcc0" />
        </linearGradient>
        <filter id={g("far")} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
        <linearGradient id={g("glassB")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#7fa6cf" />
          <stop offset="1" stopColor="#355a86" />
        </linearGradient>
        <linearGradient id={g("road")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#4a4e57" />
          <stop offset="1" stopColor="#30333a" />
        </linearGradient>
        <linearGradient id={g("path")} x1={0} x2={0} y1={0} y2={1}>
          <stop offset="0" stopColor="#b9b2a6" />
          <stop offset="1" stopColor="#8f887d" />
        </linearGradient>
      </defs>
      <rect width={420} height={300} fill={`url(#${g("sky")})`} />
      {/* valley rim + far houses (blurred) */}
      <g filter={`url(#${g("far")})`}>
        <Tiled off={x * 0.04}>{() => <path d="M 0 120 C 120 92 220 110 320 96 C 460 76 560 104 700 92 C 760 88 800 100 840 120 L 840 180 L 0 180 Z" fill="#9fb0c6" opacity={0.8} />}</Tiled>
        <Tiled off={x * 0.18}>{() => <Houses list={FAR} base={groundY - 30} far />}</Tiled>
      </g>
      {/* near buildings / compound */}
      <Tiled off={x * (kind === "govt" ? 0.32 : 0.45)}>
        {() => (
          <g>
            {kind === "it" ? (
              <g>
                <Houses list={MID.slice(0, 6)} base={groundY - 8} far={false} />
                <rect x={300} y={groundY - 196} width={300} height={190} fill={`url(#${g("glassB")})`} />
                {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M ${300 + i * 30} ${groundY - 196} L ${300 + i * 30} ${groundY - 6}`} stroke="#c9dcf0" strokeWidth={1.4} opacity={0.5} />)}
                {Array.from({ length: 7 }).map((_, i) => <path key={`h${i}`} d={`M 300 ${groundY - 196 + i * 28} L 600 ${groundY - 196 + i * 28}`} stroke="#1f3554" strokeWidth={2.4} opacity={0.6} />)}
                <path d="M 320 130 L 380 40 L 420 40 L 360 130 Z" fill="#ffffff" opacity={0.12} />
                <Houses list={MID.slice(9)} base={groundY - 8} far={false} />
              </g>
            ) : (
              <Houses list={MID} base={groundY - 8} far={false} />
            )}
            {kind === "govt" && (
              <g transform="translate(-110 0)">
                {/* government compound: plastered wall, gate pillars, the signboard */}
                <rect x={0} y={groundY - 54} width={TILE} height={48} fill="#e7dcc6" />
                <rect x={0} y={groundY - 58} width={TILE} height={6} fill="#b65a3c" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 105 + 40} y={groundY - 54} width={3} height={48} fill="#cbbd9f" />)}
                <rect x={150} y={groundY - 150} width={230} height={100} fill="#efe6d4" />
                {Array.from({ length: 2 }).map((_, r) => Array.from({ length: 6 }).map((__, k) => <rect key={`${r}${k}`} x={162 + k * 36} y={groundY - 138 + r * 40} width={20} height={26} fill="#5a4a3e" />))}
                <rect x={150} y={groundY - 154} width={230} height={8} fill="#b65a3c" />
                <rect x={420} y={groundY - 84} width={14} height={78} fill="#d9cdb4" />
                <rect x={520} y={groundY - 84} width={14} height={78} fill="#d9cdb4" />
                <rect x={434} y={groundY - 50} width={86} height={44} fill="#3a3d46" opacity={0.75} />
                {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={436 + i * 9.4} y={groundY - 50} width={2.4} height={44} fill="#1c1e24" />)}
                <rect x={404} y={groundY - 124} width={146} height={36} rx={4} fill="#1f3f8f" stroke="#e8ecf6" strokeWidth={2} />
                <text x={477} y={groundY - 99} textAnchor="middle" fontFamily={F.dev} fontWeight={800} fontSize={19} fill="#ffffff">सरकारी कार्यालय</text>
                <rect x={412} y={groundY - 88} width={4} height={6} fill="#9aa0a6" />
                <rect x={538} y={groundY - 88} width={4} height={6} fill="#9aa0a6" />
              </g>
            )}
            {kind !== "govt" && kind !== "it" && (
              <g>
                {/* shop shutters at street level */}
                {Array.from({ length: 14 }).map((_, i) => {
                  const sx = i * 60 + 6;
                  const open = rand(i * 4.1 + (kind === "school" ? 3 : 0)) > 0.45;
                  return (
                    <g key={i}>
                      <rect x={sx} y={groundY - 46} width={50} height={40} fill={open ? "#2e2a2c" : "#8d9096"} />
                      {!open && Array.from({ length: 6 }).map((__, k) => <path key={k} d={`M ${sx} ${groundY - 42 + k * 6} L ${sx + 50} ${groundY - 42 + k * 6}`} stroke="#6f7278" strokeWidth={1.2} />)}
                      {open && <rect x={sx + 6} y={groundY - 30} width={38} height={18} fill={["#c94b3a", "#3c8f6f", "#e0a43a", "#4b6fb3"][i % 4]} opacity={0.75} />}
                      <rect x={sx - 2} y={groundY - 58} width={54} height={11} fill={["#b8322b", "#1f5f8b", "#2f7a4a", "#c58a22"][(i * 3) % 4]} opacity={0.9} />
                    </g>
                  );
                })}
              </g>
            )}
          </g>
        )}
      </Tiled>
      {/* poles + sagging wires */}
      <Tiled off={x * 0.6}>
        {() => (
          <g>
            {[60, 340, 620].map((px) => (
              <g key={px}>
                <rect x={px} y={40} width={5} height={groundY - 34} fill="#6d6a66" />
                <rect x={px - 10} y={48} width={25} height={3} fill="#4d4a46" />
              </g>
            ))}
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M -220 ${52 + k * 5} Q -80 ${86 + k * 6} 62 ${52 + k * 5} Q 202 ${86 + k * 6} 342 ${52 + k * 5} Q 482 ${86 + k * 6} 622 ${52 + k * 5} Q 762 ${86 + k * 6} 902 ${52 + k * 5}`} fill="none" stroke="#2a2a2e" strokeWidth={1.1} opacity={0.7} />
            ))}
          </g>
        )}
      </Tiled>
      {/* ground */}
      {road ? (
        <g>
          <Tiled off={x * 0.92}>
            {() => (
              <g>
                <rect x={0} y={groundY - 12} width={TILE} height={10} fill="#a39c91" />
                <rect x={0} y={groundY - 3} width={TILE} height={4} fill="#5d5a55" />
                {Array.from({ length: 21 }).map((_, i) => <rect key={i} x={i * 40} y={groundY - 12} width={1.4} height={9} fill="#7d776e" />)}
              </g>
            )}
          </Tiled>
          <rect y={groundY} width={420} height={300 - groundY} fill={`url(#${g("road")})`} />
          <Tiled off={x}>
            {() => (
              <g>
                {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={i * 120} y={286} width={60} height={5} rx={2} fill={C.laneLine} opacity={0.75} />)}
                {Array.from({ length: 14 }).map((_, i) => <rect key={`p${i}`} x={i * 60 + rand(i) * 40} y={248 + rand(i * 3) * 30} width={14} height={1.6} fill="#5d616b" opacity={0.6} />)}
              </g>
            )}
          </Tiled>
        </g>
      ) : (
        <g>
          <rect y={groundY - 6} width={420} height={8} fill="#5d5a55" />
          <rect y={groundY + 2} width={420} height={300 - groundY} fill={`url(#${g("path")})`} />
          <Tiled off={x}>
            {() => (
              <g>
                {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M ${i * 40} ${groundY + 2} L ${i * 40 - 26} 300`} stroke="#6f695f" strokeWidth={1.4} opacity={0.6} />)}
                <path d={`M 0 ${groundY + 26} L ${TILE} ${groundY + 26}`} stroke="#6f695f" strokeWidth={1.2} opacity={0.5} />
              </g>
            )}
          </Tiled>
        </g>
      )}
    </g>
  );
};
